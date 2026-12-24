import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { findUserById, toPublicUser, updateUserProfile } from '@/lib/users';

const phoneRegex = /^[+]?[\d\s-]{10,16}$/;

const profileUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(80, 'Full name must be 80 characters or fewer.'),
  phone: z
    .string()
    .trim()
    .refine((v) => v === '' || phoneRegex.test(v), 'Please enter a valid 10-digit phone number.')
    .optional(),
  alternatePhone: z
    .string()
    .trim()
    .refine(
      (v) => v === '' || phoneRegex.test(v),
      'Please enter a valid alternate phone number.'
    )
    .optional(),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await findUserById(session.user.id);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  return NextResponse.json({ user: toPublicUser(user) });
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid profile details.' },
        { status: 400 }
      );
    }

    const updated = await updateUserProfile(session.user.id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, user: updated });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }
    console.error('[user/profile PUT]', err);
    return NextResponse.json({ error: 'Failed to update profile.' }, { status: 500 });
  }
}
