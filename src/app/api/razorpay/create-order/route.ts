import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { calculateOrderTotals } from '@/lib/pricing';
import { getRazorpayClient, getRazorpayKeys } from '@/lib/razorpay';

export const runtime = 'nodejs';

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().optional(),
        price: z.number().positive(),
        quantity: z.number().int().positive().max(99),
      })
    )
    .min(1, 'Your cart is empty.'),
  couponCode: z.string().max(40).optional(),
  customerEmail: z.string().trim().email().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid order details.' },
        { status: 400 }
      );
    }

    const totals = calculateOrderTotals(parsed.data.items, parsed.data.couponCode);
    if (totals.total <= 0) {
      return NextResponse.json({ error: 'Order total must be greater than ₹0.' }, { status: 400 });
    }

    const amountPaise = Math.round(totals.total * 100);
    const receipt = `om_${crypto.randomBytes(6).toString('hex')}`;

    const razorpay = getRazorpayClient();
    const { keyId } = getRazorpayKeys();

    const rzpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt,
      notes: {
        store: 'Om Frames',
        couponCode: totals.couponCode || 'none',
        customerEmail: parsed.data.customerEmail || '',
      },
    });

    return NextResponse.json({
      success: true,
      orderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId,
      totalInr: totals.total,
    });
  } catch (err) {
    console.error('[razorpay/create-order POST]', err);
    const message =
      err instanceof Error && err.message.includes('Missing RAZORPAY')
        ? err.message
        : 'Unable to initiate Razorpay payment. Please try again.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
