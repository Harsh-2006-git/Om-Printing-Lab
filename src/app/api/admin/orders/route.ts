import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/mongodb';
import { Order } from '@/types';

export const dynamic = 'force-dynamic';

const ORDER_STATUSES = [
  'Received',
  'Printing',
  'Custom Joinery',
  'Glass Mounting',
  'Quality Check',
  'Shipped',
  'Delivered',
];

export async function GET(req: Request) {
  const { response } = requireAdmin();
  if (response) return response;

  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '12', 10) || 12));
    const status = (searchParams.get('status') || 'all').trim();
    const q = (searchParams.get('q') || '').trim();

    const db = await getDb();
    const col = db.collection<Order>('orders');

    const filter: Record<string, unknown> = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { id: rx },
        { 'customer.fullName': rx },
        { 'customer.email': rx },
        { 'customer.phone': rx },
      ];
    }

    const [orders, total, statusAgg] = await Promise.all([
      col
        .find(filter, { projection: { _id: 0 } })
        .sort({ createdAt: -1, date: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
      col.countDocuments(filter),
      col.aggregate<{ _id: string; count: number }>([{ $group: { _id: '$status', count: { $sum: 1 } } }]).toArray(),
    ]);

    const statusCounts: Record<string, number> = {};
    for (const st of ORDER_STATUSES) statusCounts[st] = 0;
    let totalAll = 0;
    for (const row of statusAgg) {
      statusCounts[row._id] = row.count;
      totalAll += row.count;
    }

    return NextResponse.json({
      orders,
      total,
      totalAll,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      statusCounts,
    });
  } catch (err) {
    console.error('[admin/orders GET]', err);
    return NextResponse.json({ error: 'Failed to load orders.' }, { status: 500 });
  }
}
