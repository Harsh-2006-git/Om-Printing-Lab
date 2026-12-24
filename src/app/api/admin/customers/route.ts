import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/mongodb';
import { StoredUser } from '@/lib/users';
import { Order } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { response } = requireAdmin();
  if (response) return response;

  const db = await getDb();
  const [users, orders] = await Promise.all([
    db
      .collection<StoredUser>('users')
      .find({}, { projection: { _id: 0, passwordHash: 0 } })
      .sort({ createdAt: -1 })
      .toArray(),
    db
      .collection<Order>('orders')
      .find({}, { projection: { _id: 0, userId: 1, total: 1, 'customer.email': 1 } })
      .toArray(),
  ]);

  const enriched = users.map((u) => {
    const emailLower = u.email.toLowerCase();
    const userOrders = orders.filter(
      (o) => o.userId === u.id || (o.customer?.email || '').toLowerCase() === emailLower
    );
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone || '',
      alternatePhone: u.alternatePhone || '',
      role: u.role || 'user',
      providers: u.providers || [],
      addressesCount: Array.isArray(u.addresses) ? u.addresses.length : 0,
      ordersCount: userOrders.length,
      totalSpent: userOrders.reduce((s, o) => s + (o.total || 0), 0),
      createdAt: u.createdAt,
    };
  });

  return NextResponse.json({ customers: enriched });
}
