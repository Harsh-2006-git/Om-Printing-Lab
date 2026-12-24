import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/mongodb';
import { Order } from '@/types';

const patchSchema = z.object({
  status: z
    .enum([
      'Received',
      'Printing',
      'Custom Joinery',
      'Glass Mounting',
      'Quality Check',
      'Shipped',
      'Delivered',
    ])
    .optional(),
  paymentStatus: z.enum(['Paid', 'Pending (COD)', 'Failed', 'Refunded']).optional(),
  trackingNumber: z.string().trim().max(80).optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: { orderId: string } }
) {
  const { response } = requireAdmin();
  if (response) return response;

  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid order update.' },
        { status: 400 }
      );
    }

    const $set: Record<string, unknown> = {};
    if (parsed.data.status) $set.status = parsed.data.status;
    if (parsed.data.trackingNumber !== undefined) {
      $set.trackingNumber = parsed.data.trackingNumber;
    }
    if (parsed.data.paymentStatus) {
      $set['payment.status'] = parsed.data.paymentStatus;
      if (parsed.data.paymentStatus === 'Paid') {
        $set['payment.paidAt'] = new Date().toISOString();
      }
    }

    const db = await getDb();
    const updated = await db
      .collection<Order>('orders')
      .findOneAndUpdate(
        { id: params.orderId },
        { $set },
        { returnDocument: 'after', projection: { _id: 0 } }
      );

    if (!updated) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, order: updated });
  } catch (err) {
    console.error('[admin/orders PATCH]', err);
    return NextResponse.json({ error: 'Failed to update order.' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { orderId: string } }
) {
  const { response } = requireAdmin();
  if (response) return response;

  const db = await getDb();
  const res = await db.collection('orders').deleteOne({ id: params.orderId });
  if (res.deletedCount === 0) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
