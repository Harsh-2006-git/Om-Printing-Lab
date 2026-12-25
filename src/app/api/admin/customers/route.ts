import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/mongodb';
import { StoredUser } from '@/lib/users';
import { Order } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { response } = requireAdmin();
  if (response) return response;

  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '15', 10) || 15));
    const q = (searchParams.get('q') || '').trim();

    const db = await getDb();
    const userCol = db.collection<StoredUser>('users');

    const filter: Record<string, unknown> = {};
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
    }

    const [users, total] = await Promise.all([
      userCol
        .find(filter, { projection: { _id: 0, passwordHash: 0 } })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
      userCol.countDocuments(filter),
    ]);

    // Fetch order stats ONLY for the visible page of customers
    const userIds = users.map((u) => u.id);
    const userEmails = users.map((u) => u.email.toLowerCase());
    const relatedOrders =
      users.length > 0
        ? await db
            .collection<Order>('orders')
            .find(
              {
                $or: [
                  { userId: { $in: userIds } },
                  { 'customer.email': { $in: userEmails } },
                ],
              },
              {
                projection: {
                  _id: 0,
                  userId: 1,
                  total: 1,
                  date: 1,
                  createdAt: 1,
                  'customer.email': 1,
                },
              }
            )
            .toArray()
        : [];

    const enriched = users.map((u) => {
      const emailLower = u.email.toLowerCase();
      const userOrders = relatedOrders.filter(
        (o) => o.userId === u.id || (o.customer?.email || '').toLowerCase() === emailLower
      );
      const sortedOrders = [...userOrders].sort((a, b) =>
        String(b.createdAt || b.date || '').localeCompare(String(a.createdAt || a.date || ''))
      );
      const addrs = Array.isArray(u.addresses) ? u.addresses : [];
      const defaultAddr = addrs.find((a) => a.isDefault) || addrs[0];
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        image: u.image || '',
        phone: u.phone || '',
        alternatePhone: u.alternatePhone || '',
        role: u.role || 'user',
        providers: u.providers || [],
        addressesCount: addrs.length,
        primaryLocation: defaultAddr
          ? [defaultAddr.city, defaultAddr.state].filter(Boolean).join(', ')
          : '',
        ordersCount: userOrders.length,
        totalSpent: userOrders.reduce((s, o) => s + (o.total || 0), 0),
        lastOrderDate: sortedOrders[0]?.date || '',
        createdAt: u.createdAt,
      };
    });

    return NextResponse.json({
      customers: enriched,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    console.error('[admin/customers GET]', err);
    return NextResponse.json({ error: 'Failed to load customers.' }, { status: 500 });
  }
}
