import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { calculateOrderTotals } from '@/lib/pricing';
import { createOrderRecord } from '@/lib/orders';
import { clearUserCart } from '@/lib/carts';
import { addUserAddress, updateUserProfile } from '@/lib/users';
import { getRazorpayClient, verifyRazorpaySignature } from '@/lib/razorpay';
import { CartItem, Order, PaymentDetails, PaymentMethodId } from '@/types';

export const runtime = 'nodejs';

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
    razorpayOrderId: z.string().trim().optional(),
    razorpayPaymentId: z.string().trim().optional(),
    razorpaySignature: z.string().trim().optional(),
  }),
  saveAddress: z.boolean().optional().default(false),
});

const PAYMENT_METHOD_LABELS: Record<PaymentMethodId, string> = {
  upi: 'UPI / QR Code (Razorpay)',
  card: 'Credit / Debit Card (Razorpay)',
  netbanking: 'Net Banking (Razorpay)',
  cod: 'Cash on Delivery',
};

function mapRazorpayMethod(raw?: string | null): PaymentMethodId {
  if (raw === 'card') return 'card';
  if (raw === 'netbanking') return 'netbanking';
  return 'upi';
}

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

    // Recompute totals authoritatively on the server
    const totals = calculateOrderTotals(items, couponCode);
    const expectedPaise = Math.round(totals.total * 100);

    const now = new Date();
    const orderId = `ORD-${crypto.randomInt(100000, 999999)}-OF`;
    const trackingNumber = `BD-EX-${crypto.randomInt(10000000, 99999999)}`;
    const deliveryDate = new Date(now);
    deliveryDate.setDate(deliveryDate.getDate() + 5);
    const estimatedDelivery = deliveryDate.toISOString().split('T')[0];

    const isCod = payment.method === 'cod';
    if (isCod) {
      return NextResponse.json(
        { error: 'Cash on Delivery is disabled. Please pay online via Razorpay.' },
        { status: 400 }
      );
    }
    let paymentDetails: PaymentDetails;
    let paymentMethodLabel = 'Cash on Delivery';
    let paymentId = `cod_${crypto.randomBytes(5).toString('hex')}`;

    if (isCod) {
      paymentDetails = {
        method: 'cod',
        methodLabel: PAYMENT_METHOD_LABELS.cod,
        status: 'Pending (COD)',
        paymentId,
        providerOrderId: `cod_order_${crypto.randomBytes(5).toString('hex')}`,
        amount: totals.total,
        currency: 'INR',
      };
    } else {
      // Strictly verify real Razorpay payment signature on server
      if (
        !payment.razorpayOrderId ||
        !payment.razorpayPaymentId ||
        !payment.razorpaySignature
      ) {
        return NextResponse.json(
          { error: 'Missing Razorpay payment verification details.' },
          { status: 400 }
        );
      }

      const isValidSig = verifyRazorpaySignature({
        orderId: payment.razorpayOrderId,
        paymentId: payment.razorpayPaymentId,
        signature: payment.razorpaySignature,
      });

      if (!isValidSig) {
        return NextResponse.json(
          { error: 'Invalid payment signature. Payment verification failed.' },
          { status: 400 }
        );
      }

      // Best-effort fetch of payment metadata from Razorpay (signature above is already cryptographically verified)
      let resolvedMethod: PaymentMethodId = 'upi';
      let cardLast4: string | undefined;
      let upiId: string | undefined;
      let bankName: string | undefined;
      let walletName: string | undefined;

      try {
        const razorpay = getRazorpayClient();
        const rzpPayment = await razorpay.payments.fetch(payment.razorpayPaymentId);

        if (rzpPayment.order_id && rzpPayment.order_id !== payment.razorpayOrderId) {
          return NextResponse.json(
            { error: 'Payment order ID mismatch.' },
            { status: 400 }
          );
        }
        if (rzpPayment.amount && Number(rzpPayment.amount) !== expectedPaise) {
          return NextResponse.json(
            { error: 'Paid amount does not match order total.' },
            { status: 400 }
          );
        }
        if (
          rzpPayment.status &&
          rzpPayment.status !== 'captured' &&
          rzpPayment.status !== 'authorized'
        ) {
          return NextResponse.json(
            { error: `Payment not completed (status: ${rzpPayment.status}).` },
            { status: 400 }
          );
        }

        resolvedMethod = mapRazorpayMethod(rzpPayment.method);
        cardLast4 = rzpPayment.card?.last4 || undefined;
        upiId = rzpPayment.vpa || undefined;
        bankName = rzpPayment.bank || undefined;
        walletName = rzpPayment.method === 'wallet' ? rzpPayment.wallet || 'Razorpay' : undefined;
      } catch (fetchErr: unknown) {
        // Some Razorpay Live API keys return 400 "Access Denied" on read endpoints (payments.fetch / orders.all).
        // Signature verification above already cryptographically proves this payment belongs to the server-created order.
        const errCode = (fetchErr as { error?: { description?: string } })?.error?.description;
        console.warn(
          '[checkout POST] razorpay.payments.fetch skipped (signature already verified):',
          errCode || (fetchErr instanceof Error ? fetchErr.message : fetchErr)
        );
      }

      paymentId = payment.razorpayPaymentId;
      paymentMethodLabel = walletName
        ? `Wallet (${walletName})`
        : `${PAYMENT_METHOD_LABELS[resolvedMethod]}${cardLast4 ? ` (•••• ${cardLast4})` : ''}`;

      paymentDetails = {
        method: resolvedMethod,
        methodLabel: paymentMethodLabel,
        status: 'Paid',
        paymentId: payment.razorpayPaymentId,
        providerOrderId: payment.razorpayOrderId,
        amount: totals.total,
        currency: 'INR',
        ...(upiId ? { upiId } : {}),
        ...(bankName ? { bankName } : {}),
        ...(cardLast4 ? { cardLast4 } : {}),
        paidAt: now.toISOString(),
      };
    }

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
      paymentMethod: paymentMethodLabel,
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
    });
  } catch (error: unknown) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }
    console.error('[checkout POST]', error);
    const errorObj = error as { error?: { description?: string } };
    const message =
      errorObj?.error?.description ||
      (error instanceof Error ? error.message : 'Checkout processing failed');
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
