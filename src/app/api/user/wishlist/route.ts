import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { getUserWishlist, setUserWishlist, toggleUserWishlist } from '@/lib/users';

const toggleSchema = z.object({
  productId: z.string().trim().min(1, 'Product ID is required.').max(100),
});

const replaceSchema = z.object({
  wishlist: z.array(z.string().trim().min(1).max(100)).max(100),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const wishlist = await getUserWishlist(session.user.id);
  return NextResponse.json({ wishlist });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid product ID.' },
        { status: 400 }
      );
    }

    const result = await toggleUserWishlist(session.user.id, parsed.data.productId);
    if (!result) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }
    console.error('[user/wishlist POST]', err);
    return NextResponse.json({ error: 'Failed to update wishlist.' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = replaceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid wishlist data.' },
        { status: 400 }
      );
    }

    const wishlist = await setUserWishlist(session.user.id, parsed.data.wishlist);
    if (wishlist === null) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, wishlist });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }
    console.error('[user/wishlist PUT]', err);
    return NextResponse.json({ error: 'Failed to sync wishlist.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId')?.trim();

    if (productId) {
      const current = await getUserWishlist(session.user.id);
      const next = current.filter((id) => id !== productId);
      const wishlist = await setUserWishlist(session.user.id, next);
      if (wishlist === null) {
        return NextResponse.json({ error: 'User not found.' }, { status: 404 });
      }
      return NextResponse.json({ success: true, wishlist });
    }

    const wishlist = await setUserWishlist(session.user.id, []);
    if (wishlist === null) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, wishlist });
  } catch (err) {
    console.error('[user/wishlist DELETE]', err);
    return NextResponse.json({ error: 'Failed to clear wishlist.' }, { status: 500 });
  }
}
