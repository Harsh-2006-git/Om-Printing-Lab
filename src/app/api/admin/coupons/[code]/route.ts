import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/mongodb';
import { AdminCoupon } from '@/lib/admin-store';

const patchCouponSchema = z.object({
  active: z.boolean().optional(),
  discountPercent: z.number().int().min(1).max(80).optional(),
  description: z.string().trim().max(160).optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: { code: string } }
) {
  const { response } = requireAdmin();
  if (response) return response;

  try {
    const body = await req.json();
    const parsed = patchCouponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid coupon update.' }, { status: 400 });
    }

    const db = await getDb();
    const updated = await db
      .collection<AdminCoupon>('coupons')
      .findOneAndUpdate(
        { code: params.code.toUpperCase() },
        { $set: parsed.data },
        { returnDocument: 'after', projection: { _id: 0 } }
      );

    if (!updated) {
      return NextResponse.json({ error: 'Coupon not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, coupon: updated });
  } catch (err) {
    console.error('[admin/coupons PATCH]', err);
    return NextResponse.json({ error: 'Failed to update coupon.' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { code: string } }
) {
  const { response } = requireAdmin();
  if (response) return response;

  const db = await getDb();
  const res = await db.collection('coupons').deleteOne({ code: params.code.toUpperCase() });
  if (res.deletedCount === 0) {
    return NextResponse.json({ error: 'Coupon not found.' }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
