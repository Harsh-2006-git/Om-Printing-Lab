import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/mongodb';
import { AdminCoupon, listAdminCoupons } from '@/lib/admin-store';

export const dynamic = 'force-dynamic';

const createCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, 'Code must be at least 3 characters.')
    .max(24)
    .regex(/^[A-Za-z0-9_-]+$/, 'Only letters, numbers, - and _ allowed.'),
  discountPercent: z.number().int().min(1).max(80),
  description: z.string().trim().max(160).optional().default('Special offer'),
});

export async function GET() {
  const { response } = requireAdmin();
  if (response) return response;

  const coupons = await listAdminCoupons();
  return NextResponse.json({ coupons });
}

export async function POST(req: Request) {
  const { response } = requireAdmin();
  if (response) return response;

  try {
    const body = await req.json();
    const parsed = createCouponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid coupon details.' },
        { status: 400 }
      );
    }

    const code = parsed.data.code.toUpperCase();
    const db = await getDb();
    const existing = await db.collection<AdminCoupon>('coupons').findOne({ code });
    if (existing) {
      return NextResponse.json({ error: `Coupon ${code} already exists.` }, { status: 409 });
    }

    const coupon: AdminCoupon = {
      code,
      discountPercent: parsed.data.discountPercent,
      description: parsed.data.description,
      active: true,
      usageCount: 0,
      createdAt: new Date().toISOString(),
    };
    await db.collection<AdminCoupon>('coupons').insertOne({ ...coupon });
    return NextResponse.json({ success: true, coupon }, { status: 201 });
  } catch (err) {
    console.error('[admin/coupons POST]', err);
    return NextResponse.json({ error: 'Failed to create coupon.' }, { status: 500 });
  }
}
