import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getAdminSession } from '@/lib/admin-auth';
import { getAllOrders, getOrdersForUser } from '@/lib/orders';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get('scope');

  if (scope === 'all') {
    const admin = getAdminSession();
    const session = admin ? null : await getServerSession(authOptions);
    if (!admin && session?.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Admin authentication required.' }, { status: 401 });
    }
    const orders = await getAllOrders();
    return NextResponse.json({ orders });
  }

  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const orders = await getOrdersForUser({
    userId: session.user.id,
    email: session.user.email,
  });

  return NextResponse.json({ orders });
}
