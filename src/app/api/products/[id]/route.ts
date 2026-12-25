import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { toCategorySlug } from '@/lib/productsClient';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const db = await getDb();
    const p = await db
      .collection('products')
      .findOne({ id: params.id }, { projection: { _id: 0 } });

    if (!p) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    const images =
      Array.isArray(p.images) && p.images.length > 0
        ? p.images
        : p.image
        ? [String(p.image)]
        : [];
    const reviewsCount = Number(p.reviewsCount) || 120;

    return NextResponse.json({
      product: {
        ...p,
        id: String(p.id),
        name: String(p.name || 'Untitled Frame'),
        category: String(p.category || 'Wooden Frames'),
        categorySlug: String(p.categorySlug || toCategorySlug(String(p.category || ''))),
        size: String(p.size || '12 × 18 in'),
        sizes: Array.isArray(p.sizes) && p.sizes.length > 0 ? p.sizes : [String(p.size || '12 × 18 in')],
        colors: Array.isArray(p.colors) ? p.colors : ['Natural Wood', 'Black'],
        material: String(p.material || 'Solid Wood'),
        price: Number(p.price) || 0,
        originalPrice: Number(p.originalPrice) || Number(p.price) || 0,
        image: images[0] || String(p.image || ''),
        images,
        description: String(p.description || ''),
        features: Array.isArray(p.features) ? p.features : [],
        inStock: p.inStock !== false,
        rating: Number(p.rating) || 4.8,
        reviewsCount,
        reviewsLabel:
          p.reviewsLabel ||
          (reviewsCount >= 1000
            ? `${(reviewsCount / 1000).toFixed(1).replace(/\.0$/, '')}k`
            : String(reviewsCount)),
        popularity: Number(p.popularity) || 80,
      },
    });
  } catch (err) {
    console.error('[api/products/[id] GET]', err);
    return NextResponse.json({ error: 'Failed to load product.' }, { status: 500 });
  }
}
