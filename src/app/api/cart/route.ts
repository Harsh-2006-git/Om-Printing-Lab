import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { clearUserCart, getUserCart, saveUserCart } from '@/lib/carts';
import { CartItem } from '@/types';

const cartItemSchema = z.object({
  cartItemId: z.string().min(1),
  productId: z.string().optional(),
  isCustom: z.boolean(),
  name: z.string().min(1),
  summary: z.string().default(''),
  price: z.number().nonnegative(),
  quantity: z.number().int().positive().max(99),
  image: z.string().min(1),
  customDetails: z.any().optional(),
});

const saveCartSchema = z.object({
  items: z.array(cartItemSchema).max(50),
  couponCode: z.string().max(40).optional().default(''),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const cart = await getUserCart(session.user.id);
  return NextResponse.json(cart);
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = saveCartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid cart data.' },
        { status: 400 }
      );
    }

    const cart = await saveUserCart(
      session.user.id,
      parsed.data.items as CartItem[],
      parsed.data.couponCode
    );
    return NextResponse.json({ success: true, ...cart });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }
    console.error('[cart PUT]', err);
    return NextResponse.json({ error: 'Failed to save cart.' }, { status: 500 });
  }
}

export async function DELETE() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await clearUserCart(session.user.id);
  return NextResponse.json({ success: true, items: [], couponCode: '' });
}
