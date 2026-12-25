import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/mongodb';
import { AdminProduct } from '@/lib/admin-store';

const updateProductSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  category: z.string().trim().min(2).max(60).optional(),
  size: z.string().trim().min(1).max(40).optional(),
  sizes: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  colors: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  material: z.string().trim().max(60).optional(),
  orientation: z.string().trim().max(60).optional(),
  frameThickness: z.string().trim().max(40).optional(),
  glassType: z.string().trim().max(60).optional(),
  mountingType: z.string().trim().max(60).optional(),
  sku: z.string().trim().max(60).optional(),
  stockQty: z.number().int().min(0).max(100000).optional(),
  price: z.number().positive().max(100000).optional(),
  originalPrice: z.number().positive().max(200000).optional(),
  badge: z.string().trim().max(40).optional(),
  image: z.string().trim().min(1).optional(),
  images: z.array(z.string().trim().min(1)).max(12).optional(),
  description: z.string().trim().max(1500).optional(),
  features: z.array(z.string().trim().min(1).max(160)).max(15).optional(),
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

    const patch: Record<string, unknown> = {
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    };
    if (Array.isArray(parsed.data.images) && parsed.data.images.length > 0) {
      patch.image = parsed.data.images[0];
    }

    const db = await getDb();
    const updated = await db
      .collection<AdminProduct>('products')
      .findOneAndUpdate(
        { id: params.id },
        { $set: patch },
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
