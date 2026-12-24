import { CartItem } from '@/types';
import { getDb } from '@/lib/mongodb';

export interface StoredCart {
  userId?: string;
  items: CartItem[];
  couponCode: string;
  updatedAt: string;
}

async function cartsCollection() {
  const db = await getDb();
  return db.collection<StoredCart>('carts');
}

export async function getUserCart(userId: string): Promise<StoredCart> {
  const col = await cartsCollection();
  const entry = await col.findOne({ userId }, { projection: { _id: 0 } });
  if (!entry || !Array.isArray(entry.items)) {
    return { items: [], couponCode: '', updatedAt: new Date().toISOString() };
  }
  return entry;
}

export async function saveUserCart(
  userId: string,
  items: CartItem[],
  couponCode: string
): Promise<StoredCart> {
  const col = await cartsCollection();
  const entry: StoredCart = {
    userId,
    items,
    couponCode: (couponCode || '').trim().toUpperCase(),
    updatedAt: new Date().toISOString(),
  };
  await col.updateOne({ userId }, { $set: entry }, { upsert: true });
  return entry;
}

export async function clearUserCart(userId: string): Promise<void> {
  const col = await cartsCollection();
  await col.updateOne(
    { userId },
    { $set: { userId, items: [], couponCode: '', updatedAt: new Date().toISOString() } },
    { upsert: true }
  );
}
