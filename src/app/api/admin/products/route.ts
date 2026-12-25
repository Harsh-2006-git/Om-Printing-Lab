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
  size: z.string().trim().min(1).max(40).default('12 × 18 in'),
  sizes: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  colors: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  material: z.string().trim().max(60).optional(),
  orientation: z.string().trim().max(60).optional(),
  frameThickness: z.string().trim().max(40).optional(),
  glassType: z.string().trim().max(60).optional(),
  mountingType: z.string().trim().max(60).optional(),
  sku: z.string().trim().max(60).optional(),
  stockQty: z.number().int().min(0).max(100000).optional(),
  price: z.number().positive().max(100000),
  originalPrice: z.number().positive().max(200000).optional(),
  badge: z.string().trim().max(40).optional(),
  image: z.string().trim().min(1).optional(),
  images: z.array(z.string().trim().min(1)).max(12).optional(),
  description: z.string().trim().max(1500).default('Handcrafted frame from Om Photography & Printing Lab.'),
  features: z.array(z.string().trim().min(1).max(160)).max(15).optional(),
  inStock: z.boolean().optional().default(true),
});

export async function GET(req: Request) {
  const { response } = requireAdmin();
  if (response) return response;

  try {
    const { searchParams } = new URL(req.url);
    const pageParam = searchParams.get('page');
    const category = (searchParams.get('category') || 'all').trim();
    const q = (searchParams.get('q') || '').trim();

    if (!pageParam) {
      const products = await listAdminProducts();
      return NextResponse.json({
        products,
        total: products.length,
        page: 1,
        limit: products.length || 12,
        totalPages: 1,
      });
    }

    const page = Math.max(1, parseInt(pageParam, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '12', 10) || 12));

    const db = await getDb();
    const col = db.collection<AdminProduct>('products');

    const filter: Record<string, unknown> = {};
    if (category && category !== 'all') {
      filter.category = category;
    }
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: rx }, { category: rx }, { size: rx }, { sku: rx }];
    }

    const [products, total, catAgg] = await Promise.all([
      col
        .find(filter, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
      col.countDocuments(filter),
      col
        .aggregate<{
          _id: string;
          count: number;
          inStock: number;
          avgPrice: number;
          image: string;
        }>([
          {
            $group: {
              _id: '$category',
              count: { $sum: 1 },
              inStock: { $sum: { $cond: ['$inStock', 1, 0] } },
              avgPrice: { $avg: '$price' },
              image: { $first: '$image' },
            },
          },
          { $sort: { count: -1 } },
        ])
        .toArray(),
    ]);

    const categories = catAgg.map((c) => ({
      name: c._id || 'Uncategorized',
      count: c.count,
      inStock: c.inStock,
      avgPrice: Math.round(c.avgPrice || 0),
      image: c.image || '/images/framenest/prod-wooden.jpg',
    }));

    return NextResponse.json({
      products,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      categories,
    });
  } catch (err) {
    console.error('[admin/products GET]', err);
    return NextResponse.json({ error: 'Failed to load products.' }, { status: 500 });
  }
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

    const gallery = Array.from(
      new Set(
        [
          ...(parsed.data.images || []),
          ...(parsed.data.image ? [parsed.data.image] : []),
        ].filter(Boolean)
      )
    );
    const primaryImage =
      parsed.data.images?.[0] ||
      parsed.data.image ||
      gallery[0] ||
      '/images/framenest/prod-wooden.jpg';
    const finalImages = gallery.length > 0 ? gallery : [primaryImage];

    const product: AdminProduct = {
      id,
      name: parsed.data.name,
      category: parsed.data.category,
      size: parsed.data.size,
      sizes: parsed.data.sizes && parsed.data.sizes.length > 0 ? parsed.data.sizes : [parsed.data.size],
      colors: parsed.data.colors || [],
      material: parsed.data.material || undefined,
      orientation: parsed.data.orientation || undefined,
      frameThickness: parsed.data.frameThickness || undefined,
      glassType: parsed.data.glassType || undefined,
      mountingType: parsed.data.mountingType || undefined,
      sku: parsed.data.sku || undefined,
      stockQty: parsed.data.stockQty,
      price: Math.round(parsed.data.price),
      originalPrice: Math.round(parsed.data.originalPrice || parsed.data.price * 1.4),
      badge: parsed.data.badge || undefined,
      image: primaryImage,
      images: finalImages,
      description: parsed.data.description,
      features: parsed.data.features || [],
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
