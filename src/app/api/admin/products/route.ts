import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/mongodb';
import { AdminProduct, listAdminProducts } from '@/lib/admin-store';

export const dynamic = 'force-dynamic';

const createProductSchema = z.object({
  name: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(60),
  size: z.string().trim().min(2).max(40).default('12 × 18 in'),
  price: z.number().positive().max(100000),
  originalPrice: z.number().positive().max(200000).optional(),
  badge: z.string().trim().max(40).optional(),
  image: z.string().trim().min(1).default('/images/framenest/prod-wooden.jpg'),
  description: z.string().trim().max(500).default('Handcrafted frame from Om Photography & Printing Lab.'),
  inStock: z.boolean().optional().default(true),
});

export async function GET() {
  const { response } = requireAdmin();
  if (response) return response;

  const products = await listAdminProducts();
  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  const { response } = requireAdmin();
  if (response) return response;

  try {
    const body = await req.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid product details.' },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const slugBase = parsed.data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const id = `${slugBase}-${crypto.randomBytes(2).toString('hex')}`;

    const product: AdminProduct = {
      id,
      name: parsed.data.name,
      category: parsed.data.category,
      size: parsed.data.size,
      price: Math.round(parsed.data.price),
      originalPrice: Math.round(parsed.data.originalPrice || parsed.data.price * 1.4),
      badge: parsed.data.badge || undefined,
      image: parsed.data.image,
      description: parsed.data.description,
      inStock: parsed.data.inStock,
      createdAt: now,
      updatedAt: now,
    };

    const db = await getDb();
    await db.collection<AdminProduct>('products').insertOne({ ...product });
    return NextResponse.json({ success: true, product }, { status: 201 });
  } catch (err) {
    console.error('[admin/products POST]', err);
    return NextResponse.json({ error: 'Failed to create product.' }, { status: 500 });
  }
}
