import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { getAllOrders } from '@/lib/orders';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { response } = requireAdmin();
  if (response) return response;

  const orders = await getAllOrders();
  return NextResponse.json({ orders });
}
