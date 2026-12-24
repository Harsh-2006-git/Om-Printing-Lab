import { SEARCH_CATALOG_PRODUCTS } from '@/data/catalogSearch';
import { SHOWCASE_PRODUCTS } from '@/data/frameCustomizer';
import { PRODUCTS } from '@/data/products';

export interface WishlistProductItem {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  image: string;
  rating: number;
  reviewsLabel: string;
  badge?: string;
  inStock: boolean;
  summary: string;
}

export function resolveWishlistProduct(id: string): WishlistProductItem | null {
  const catalogMatch = SEARCH_CATALOG_PRODUCTS.find((p) => p.id === id);
  if (catalogMatch) {
    const discountPercent =
      catalogMatch.originalPrice > catalogMatch.price
        ? Math.round(
            ((catalogMatch.originalPrice - catalogMatch.price) / catalogMatch.originalPrice) * 100
          )
        : 0;
    return {
      id: catalogMatch.id,
      name: catalogMatch.name,
      category: catalogMatch.category,
      price: catalogMatch.price,
      originalPrice: catalogMatch.originalPrice,
      discountPercent,
      image: catalogMatch.image,
      rating: catalogMatch.rating,
      reviewsLabel: catalogMatch.reviewsLabel,
      badge: catalogMatch.badge,
      inStock: catalogMatch.inStock,
      summary: catalogMatch.summary,
    };
  }

  const showcaseMatch = SHOWCASE_PRODUCTS[id];
  if (showcaseMatch) {
    return {
      id: showcaseMatch.id,
      name: showcaseMatch.name,
      category: showcaseMatch.categoryLabel,
      price: showcaseMatch.basePrice,
      originalPrice: showcaseMatch.originalPrice,
      discountPercent: showcaseMatch.discountPercent,
      image: showcaseMatch.gallery[0]?.src || '/images/framenest/prod-wooden.jpg',
      rating: showcaseMatch.rating,
      reviewsLabel:
        showcaseMatch.reviewsCount >= 1000
          ? `${(showcaseMatch.reviewsCount / 1000).toFixed(1)}k`
          : String(showcaseMatch.reviewsCount),
      badge: showcaseMatch.badge,
      inStock: true,
      summary: `${showcaseMatch.categoryLabel} / ${showcaseMatch.material}`,
    };
  }

  const legacyMatch = PRODUCTS.find((p) => p.id === id);
  if (legacyMatch) {
    const price = Math.max(299, Math.round(legacyMatch.startingPrice * 4));
    const originalPrice = Math.round(price * 1.4);
    const discountPercent = Math.round(((originalPrice - price) / originalPrice) * 100);
    return {
      id: legacyMatch.id,
      name: legacyMatch.name,
      category: legacyMatch.categoryLabel,
      price,
      originalPrice,
      discountPercent,
      image: legacyMatch.image,
      rating: legacyMatch.rating,
      reviewsLabel: String(legacyMatch.reviewsCount),
      badge: legacyMatch.badge,
      inStock: legacyMatch.inStock,
      summary: `${legacyMatch.dimensions} / ${legacyMatch.finish}`,
    };
  }

  return null;
}

export function resolveWishlistProducts(ids: string[]): WishlistProductItem[] {
  const items: WishlistProductItem[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) continue;
    const item = resolveWishlistProduct(id);
    if (item) {
      seen.add(id);
      items.push(item);
    }
  }
  return items;
}
