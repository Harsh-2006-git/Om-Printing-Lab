import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/mongodb';
import { AdminProduct } from '@/lib/admin-store';

const updateProductSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  category: z.string().trim().min(2).max(60).optional(),
  size: z.string().trim().min(2).max(40).optional(),
  price: z.number().positive().max(100000).optional(),
  originalPrice: z.number().positive().max(200000).optional(),
  badge: z.string().trim().max(40).optional(),
  image: z.string().trim().min(1).optional(),
  description: z.string().trim().max(500).optional(),
  inStock: z.boolean().optional(),
});

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const { response } = requireAdmin();
  if (response) return response;

  try {
    const body = await req.json();
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid product update.' },
        { status: 400 }
      );
    }

    const db = await getDb();
    const updated = await db
      .collection<AdminProduct>('products')
      .findOneAndUpdate(
        { id: params.id },
        { $set: { ...parsed.data, updatedAt: new Date().toISOString() } },
        { returnDocument: 'after', projection: { _id: 0 } }
      );

    if (!updated) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, product: updated });
  } catch (err) {
    console.error('[admin/products PUT]', err);
    return NextResponse.json({ error: 'Failed to update product.' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const { response } = requireAdmin();
  if (response) return response;

  const db = await getDb();
  const res = await db.collection('products').deleteOne({ id: params.id });
  if (res.deletedCount === 0) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
