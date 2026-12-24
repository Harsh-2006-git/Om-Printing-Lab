import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/mongodb';
import { listAdminCoupons, listAdminProducts } from '@/lib/admin-store';
import { Order } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { response } = requireAdmin();
  if (response) return response;

  try {
    const db = await getDb();
    const [orders, customersCount, products, coupons] = await Promise.all([
      db
        .collection<Order>('orders')
        .find({}, { projection: { _id: 0 } })
        .sort({ createdAt: -1, date: -1 })
        .toArray(),
      db.collection('users').countDocuments(),
      listAdminProducts(),
      listAdminCoupons(),
    ]);

    const totalRevenue = orders.reduce((s, o) => s + (o.total || 0), 0);
    const paidRevenue = orders
      .filter((o) => (o.payment?.status || 'Paid') === 'Paid')
      .reduce((s, o) => s + (o.total || 0), 0);
    const codPending = orders
      .filter((o) => o.payment?.status === 'Pending (COD)')
      .reduce((s, o) => s + (o.total || 0), 0);

    const statusCounts: Record<string, number> = {
      Received: 0,
      Printing: 0,
      'Custom Joinery': 0,
      'Glass Mounting': 0,
      'Quality Check': 0,
      Shipped: 0,
      Delivered: 0,
    };
    for (const o of orders) {
      statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
    }

    return NextResponse.json({
      kpis: {
        totalRevenue,
        paidRevenue,
        codPending,
        totalOrders: orders.length,
        activeOrders: orders.filter((o) => o.status !== 'Delivered').length,
        totalCustomers: customersCount,
        totalProducts: products.length,
        activeCoupons: coupons.filter((c) => c.active).length,
      },
      statusCounts,
      recentOrders: orders.slice(0, 6),
    });
  } catch (err) {
    console.error('[admin/overview GET]', err);
    return NextResponse.json({ error: 'Failed to load dashboard metrics.' }, { status: 500 });
  }
}
