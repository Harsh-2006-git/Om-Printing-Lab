import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { toCategorySlug } from '@/lib/productsClient';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = (searchParams.get('category') || '').trim().toLowerCase();
    const search = (searchParams.get('search') || '').trim().toLowerCase();

    const db = await getDb();
    const rawProducts = await db
      .collection('products')
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .toArray();

    let products = rawProducts.map((p) => {
      const images =
        Array.isArray(p.images) && p.images.length > 0
          ? p.images
          : p.image
          ? [String(p.image)]
          : [];
      const reviewsCount = Number(p.reviewsCount) || 120;
      return {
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
        summary:
          p.summary ||
          `${p.size || '12 × 18 in'}${p.colors?.[0] ? ` / ${p.colors[0]}` : ''}${
            p.material ? ` / ${p.material}` : ''
          }`,
      };
    });

    if (category) {
      products = products.filter(
        (p) =>
          p.categorySlug.toLowerCase() === category ||
          p.category.toLowerCase() === category ||
          p.category.toLowerCase().includes(category)
      );
    }

    if (search) {
      products = products.filter((p) =>
        `${p.name} ${p.category} ${p.material} ${p.description} ${(p.colors || []).join(' ')} ${(p.sizes || []).join(' ')}`
          .toLowerCase()
          .includes(search)
      );
    }

    return NextResponse.json({ products });
  } catch (err) {
    console.error('[api/products GET]', err);
    return NextResponse.json({ error: 'Failed to load products.' }, { status: 500 });
  }
}
