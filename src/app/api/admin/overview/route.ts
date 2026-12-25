import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/mongodb';
import { listAdminProducts } from '@/lib/admin-store';
import { buildDashboardAnalytics, DateRangeKey } from '@/lib/admin-analytics';
import { Order } from '@/types';
import { StoredUser } from '@/lib/users';

export const dynamic = 'force-dynamic';

const VALID_RANGES: DateRangeKey[] = ['7D', '30D', '3M', '1Y'];

export async function GET(req: Request) {
  const { response } = requireAdmin();
  if (response) return response;

  try {
    const { searchParams } = new URL(req.url);
    const rawRange = (searchParams.get('range') || '30D').toUpperCase() as DateRangeKey;
    const range: DateRangeKey = VALID_RANGES.includes(rawRange) ? rawRange : '30D';

    const db = await getDb();
    const [orders, users, products] = await Promise.all([
      db
        .collection<Order>('orders')
        .find({}, { projection: { _id: 0 } })
        .sort({ createdAt: -1, date: -1 })
        .toArray(),
      db
        .collection<StoredUser>('users')
        .find({}, { projection: { _id: 0, id: 1, name: 1, email: 1, createdAt: 1 } })
        .sort({ createdAt: -1 })
        .toArray(),
      listAdminProducts(),
    ]);

    const customerRows = users.map((u) => {
      const emailLower = (u.email || '').toLowerCase();
      const userOrders = orders.filter(
        (o) => o.userId === u.id || (o.customer?.email || '').toLowerCase() === emailLower
      );
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        ordersCount: userOrders.length,
        totalSpent: userOrders.reduce((s, o) => s + (o.total || 0), 0),
        createdAt: u.createdAt,
      };
    });

    const analytics = buildDashboardAnalytics(orders, customerRows, products, range);

    return NextResponse.json({
      analytics,
      recentOrders: orders.slice(0, 5),
      ordersCount: orders.length,
      range,
    });
  } catch (err) {
    console.error('[admin/overview GET]', err);
    return NextResponse.json({ error: 'Failed to load dashboard metrics.' }, { status: 500 });
  }
}
