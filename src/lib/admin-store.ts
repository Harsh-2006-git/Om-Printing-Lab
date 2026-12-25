import { getDb } from '@/lib/mongodb';

export interface AdminProduct {
  id: string;
  name: string;
  category: string;
  size: string;
  sizes?: string[];
  colors?: string[];
  material?: string;
  orientation?: string;
  frameThickness?: string;
  glassType?: string;
  mountingType?: string;
  sku?: string;
  stockQty?: number;
  price: number;
  originalPrice: number;
  badge?: string;
  image: string;
  images?: string[];
  description: string;
  features?: string[];
  inStock: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCoupon {
  code: string;
  discountPercent: number;
  description: string;
  active: boolean;
  usageCount: number;
  createdAt: string;
}

const DEFAULT_PRODUCTS: Omit<AdminProduct, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'premium-wooden-frame',
    name: 'Premium Wooden Frame',
    category: 'Wooden Frames',
    size: '12 × 18 in',
    price: 499,
    originalPrice: 799,
    badge: 'Best Seller',
    image: '/images/framenest/prod-wooden.jpg',
    description: 'Solid kiln-dried wooden frame with archival photo print.',
    inStock: true,
  },
  {
    id: 'collage-photo-frame',
    name: 'Collage Photo Frame',
    category: 'Collage Frames',
    size: '12 × 24 in',
    price: 699,
    originalPrice: 999,
    badge: 'Trending',
    image: '/images/framenest/prod-collage.jpg',
    description: 'Multi-opening matte black gallery collage frame.',
    inStock: true,
  },
  {
    id: 'minimal-black-frame',
    name: 'Minimal Black Frame',
    category: 'Wall Frames',
    size: '8 × 10 in',
    price: 299,
    originalPrice: 499,
    badge: 'Top Rated',
    image: '/images/framenest/prod-black.jpg',
    description: 'Sleek matte-black border for modern interiors.',
    inStock: true,
  },
  {
    id: 'couple-frame',
    name: 'Classic Acrylic Frame',
    category: 'Acrylic Frames',
    size: '8 × 12 in',
    price: 599,
    originalPrice: 999,
    badge: 'Popular',
    image: '/images/framenest/prod-couple.jpg',
    description: 'Glossy classic acrylic mount with vivid color clarity.',
    inStock: true,
  },
  {
    id: 'led-photo-frame',
    name: 'LED Light Frame',
    category: 'Light Frames (LED)',
    size: '8 × 12 in',
    price: 1149,
    originalPrice: 1799,
    badge: 'Gift Pick',
    image: '/images/framenest/prod-led.jpg',
    description: 'Warm amber backlit wooden lightbox frame.',
    inStock: true,
  },
];

const DEFAULT_COUPONS: Omit<AdminCoupon, 'createdAt'>[] = [
  { code: 'FRAME20', discountPercent: 20, description: 'Flat 20% off custom frames', active: true, usageCount: 42 },
  { code: 'WELCOME10', discountPercent: 10, description: 'First order welcome offer', active: true, usageCount: 95 },
  { code: 'JOY50', discountPercent: 50, description: 'Special festive promotion', active: false, usageCount: 18 },
];

export async function listAdminProducts(): Promise<AdminProduct[]> {
  const db = await getDb();
  const col = db.collection<AdminProduct>('products');
  const count = await col.countDocuments();
  if (count === 0) {
    const now = new Date().toISOString();
    await col.insertMany(DEFAULT_PRODUCTS.map((p) => ({ ...p, createdAt: now, updatedAt: now })));
  }
  return col.find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
}

export async function listAdminCoupons(): Promise<AdminCoupon[]> {
  const db = await getDb();
  const col = db.collection<AdminCoupon>('coupons');
  const count = await col.countDocuments();
  if (count === 0) {
    const now = new Date().toISOString();
    await col.insertMany(DEFAULT_COUPONS.map((c) => ({ ...c, createdAt: now })));
  }
  return col.find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
}
