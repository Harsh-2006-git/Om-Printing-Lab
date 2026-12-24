import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { getAdminSession } from '@/lib/admin-auth';
import { getOrderById, updateOrderStatus } from '@/lib/orders';
import { OrderStatus } from '@/types';

const statusSchema = z.object({
  status: z.enum([
    'Received',
    'Printing',
    'Custom Joinery',
    'Glass Mounting',
    'Quality Check',
    'Shipped',
    'Delivered',
  ]),
});

export async function GET(
  _req: Request,
  { params }: { params: { orderId: string } }
) {
  const order = await getOrderById(params.orderId);
  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  if (order.userId) {
    const session = await getServerSession(authOptions);
    const sameUser = session?.user?.id && session.user.id === order.userId;
    const sameEmail =
      session?.user?.email &&
      order.customer?.email &&
      session.user.email.toLowerCase() === order.customer.email.toLowerCase();
    const isAdmin = session?.user?.role === 'admin';
    if (!sameUser && !sameEmail && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  }

  return NextResponse.json({ order });
}

export async function PATCH(
  req: Request,
  { params }: { params: { orderId: string } }
) {
  try {
    const admin = getAdminSession();
    const session = admin ? null : await getServerSession(authOptions);
    if (!admin && session?.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Admin authentication required.' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = statusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid order status.' }, { status: 400 });
    }

    const updated = await updateOrderStatus(params.orderId, parsed.data.status as OrderStatus);
    if (!updated) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, order: updated });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }
    console.error('[orders/[orderId] PATCH]', err);
    return NextResponse.json({ error: 'Failed to update order status.' }, { status: 500 });
  }
}
