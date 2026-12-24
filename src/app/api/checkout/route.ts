import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { calculateOrderTotals } from '@/lib/pricing';
import { createOrderRecord } from '@/lib/orders';
import { clearUserCart } from '@/lib/carts';
import { addUserAddress, updateUserProfile } from '@/lib/users';
import { CartItem, Order, PaymentDetails, PaymentMethodId } from '@/types';

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        cartItemId: z.string().min(1),
        productId: z.string().optional(),
        isCustom: z.boolean(),
        name: z.string().min(1),
        summary: z.string().default(''),
        price: z.number().positive(),
        quantity: z.number().int().positive().max(99),
        image: z.string().min(1),
        customDetails: z.any().optional(),
      })
    )
    .min(1, 'Your cart is empty. Please add frames before checking out.'),
  customer: z.object({
    fullName: z.string().trim().min(2, 'Full name is required.').max(80),
    email: z.string().trim().email('Please enter a valid email address.'),
    phone: z
      .string()
      .trim()
      .regex(/^[+]?[\d\s-]{10,16}$/, 'Please enter a valid 10-digit mobile number.'),
    address: z.string().trim().min(5, 'Please enter your complete street address.').max(200),
    landmark: z.string().trim().max(120).optional(),
    city: z.string().trim().min(2, 'City is required.').max(80),
    state: z.string().trim().min(2, 'State is required.').max(80),
    postalCode: z.string().trim().regex(/^\d{6}$/, 'Please enter a valid 6-digit Indian PIN code.'),
    country: z.string().trim().min(2).default('India'),
    addressLabel: z.enum(['Home', 'Work', 'Other']).optional(),
  }),
  couponCode: z.string().max(40).optional(),
  payment: z.object({
    method: z.enum(['upi', 'card', 'netbanking', 'cod']),
    upiId: z.string().trim().max(80).optional(),
    bankName: z.string().trim().max(80).optional(),
    cardLast4: z.string().trim().regex(/^\d{4}$/).optional(),
  }),
  saveAddress: z.boolean().optional().default(false),
});

const PAYMENT_METHOD_LABELS: Record<PaymentMethodId, string> = {
  upi: 'UPI / QR Code',
  card: 'Credit / Debit Card',
  netbanking: 'Net Banking',
  cod: 'Cash on Delivery',
};

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid checkout details.' },
        { status: 400 }
      );
    }

    const { items, customer, couponCode, payment, saveAddress } = parsed.data;

    // Validate payment-specific fields
    if (payment.method === 'upi') {
      if (!payment.upiId || !/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(payment.upiId)) {
        return NextResponse.json(
          { error: 'Please enter a valid UPI ID (e.g. name@okhdfcbank).' },
          { status: 400 }
        );
      }
    }
    if (payment.method === 'card' && !payment.cardLast4) {
      return NextResponse.json(
        { error: 'Please enter valid card details.' },
        { status: 400 }
      );
    }
    if (payment.method === 'netbanking' && !payment.bankName) {
      return NextResponse.json(
        { error: 'Please select a bank for Net Banking.' },
        { status: 400 }
      );
    }

    // Recompute totals authoritatively on the server
    const totals = calculateOrderTotals(items, couponCode);

    const now = new Date();
    const orderId = `ORD-${crypto.randomInt(100000, 999999)}-FJ`;
    const trackingNumber = `BD-EX-${crypto.randomInt(10000000, 99999999)}`;
    const deliveryDate = new Date(now);
    deliveryDate.setDate(deliveryDate.getDate() + 5);
    const estimatedDelivery = deliveryDate.toISOString().split('T')[0];

    const isCod = payment.method === 'cod';
    const paymentId = isCod
      ? `cod_${crypto.randomBytes(5).toString('hex')}`
      : `pay_${crypto.randomBytes(6).toString('hex')}`;
    const providerOrderId = `order_rzp_${crypto.randomBytes(6).toString('hex')}`;

    const paymentDetails: PaymentDetails = {
      method: payment.method,
      methodLabel: PAYMENT_METHOD_LABELS[payment.method],
      status: isCod ? 'Pending (COD)' : 'Paid',
      paymentId,
      providerOrderId,
      amount: totals.total,
      currency: 'INR',
      ...(payment.method === 'upi' ? { upiId: payment.upiId } : {}),
      ...(payment.method === 'netbanking' ? { bankName: payment.bankName } : {}),
      ...(payment.method === 'card' ? { cardLast4: payment.cardLast4 } : {}),
      ...(isCod ? {} : { paidAt: now.toISOString() }),
    };

    const orderRecord: Order = {
      id: orderId,
      userId: session?.user?.id || null,
      date: now.toISOString().split('T')[0],
      createdAt: now.toISOString(),
      status: 'Received',
      customer: {
        ...customer,
        email: customer.email.trim().toLowerCase(),
      },
      items: items as CartItem[],
      subtotal: totals.subtotal,
      discount: totals.discountAmount,
      couponCode: totals.couponCode || undefined,
      handlingFee: totals.handlingFee,
      shipping: totals.shippingAmount,
      total: totals.total,
      paymentMethod: isCod
        ? 'Cash on Delivery'
        : `${PAYMENT_METHOD_LABELS[payment.method]}${
            payment.cardLast4 ? ` (•••• ${payment.cardLast4})` : ''
          }`,
      paymentId,
      payment: paymentDetails,
      trackingNumber,
      estimatedDelivery,
    };

    await createOrderRecord(orderRecord);

    // Sync user profile phone, optional new address, and clear persisted cart
    if (session?.user?.id) {
      if (saveAddress) {
        await addUserAddress(session.user.id, {
          label: customer.addressLabel || 'Home',
          fullName: customer.fullName,
          phone: customer.phone,
          street: customer.address,
          landmark: customer.landmark || '',
          city: customer.city,
          state: customer.state,
          postalCode: customer.postalCode,
          country: customer.country || 'India',
          isDefault: false,
        });
      }
      await updateUserProfile(session.user.id, { phone: customer.phone });
      await clearUserCart(session.user.id);
    }

    return NextResponse.json({
      success: true,
      order: orderRecord,
      razorpayOrder: {
        id: providerOrderId,
        amount: totals.total * 100, // paise
        currency: 'INR',
        receipt: orderId,
      },
    });
  } catch (error: unknown) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }
    console.error('[checkout POST]', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Checkout processing failed' },
      { status: 500 }
    );
  }
}
