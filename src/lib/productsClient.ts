import { AdminProduct } from '@/lib/admin-store';
import { SearchCatalogProduct } from '@/data/catalogSearch';

export interface LiveProduct extends AdminProduct {
  categorySlug: string;
  rating: number;
  reviewsCount: number;
  reviewsLabel: string;
  popularity: number;
  isNew?: boolean;
  summary: string;
}

const SLUG_MAP: Record<string, string> = {
  'wooden frames': 'wooden',
  'acrylic frames': 'acrylic',
  'collage frames': 'collage',
  'couple frames': 'couple',
  'family frames': 'family',
  'wall frames': 'minimalist',
  'personalized frames': 'personalized',
  'light frames (led)': 'personalized',
  'tabletop frames': 'wooden',
};

export function toCategorySlug(category: string): string {
  const lower = (category || '').trim().toLowerCase();
  return SLUG_MAP[lower] || lower.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'wooden';
}

function normalizeMaterial(raw?: string): 'Wood' | 'Metal' | 'Acrylic' | 'Plastic' {
  const v = (raw || '').toLowerCase();
  if (v.includes('acrylic')) return 'Acrylic';
  if (v.includes('metal')) return 'Metal';
  if (v.includes('plastic')) return 'Plastic';
  return 'Wood';
}

function formatReviewsLabel(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(count);
}

export function normalizeSizeChip(s: string): string {
  return s
    .replace(/\s*in(ches)?\s*$/i, '')
    .replace(/\s*×\s*/g, '×')
    .replace(/\s*x\s*/gi, '×')
    .trim();
}

export function toCatalogCardProduct(p: LiveProduct): SearchCatalogProduct {
  const normalizedSizes =
    Array.isArray(p.sizes) && p.sizes.length > 0
      ? p.sizes.map(normalizeSizeChip)
      : [normalizeSizeChip(p.size || '12×18')];

  const badgeAllowed = ['Best Seller', 'Trending', 'Top Rated', 'New Arrival', 'Sale'] as const;
  const matchedBadge = badgeAllowed.find(
    (b) => b.toLowerCase() === (p.badge || '').trim().toLowerCase()
  );

  return {
    id: p.id,
    name: p.name,
    category: p.category,
    categorySlug: p.categorySlug || toCategorySlug(p.category),
    price: Number(p.price) || 0,
    originalPrice: Number(p.originalPrice) || Number(p.price) || 0,
    badge: matchedBadge,
    rating: Number(p.rating) || 4.8,
    reviewsCount: Number(p.reviewsCount) || 120,
    reviewsLabel: p.reviewsLabel || formatReviewsLabel(Number(p.reviewsCount) || 120),
    image: (Array.isArray(p.images) && p.images[0]) || p.image || '/images/framenest/prod-wooden.jpg',
    colors:
      Array.isArray(p.colors) && p.colors.length > 0 ? p.colors : ['Natural Wood', 'Black'],
    sizes: normalizedSizes,
    material: normalizeMaterial(p.material),
    inStock: p.inStock !== false,
    popularity: Number(p.popularity) || 80,
    isNew: Boolean(p.isNew || (p.badge || '').toLowerCase().includes('new')),
    description: p.description || '',
    summary:
      p.summary ||
      `${p.size || '12 × 18 in'}${p.colors?.[0] ? ` / ${p.colors[0]}` : ''}${
        p.material ? ` / ${p.material}` : ''
      }`,
  };
}
