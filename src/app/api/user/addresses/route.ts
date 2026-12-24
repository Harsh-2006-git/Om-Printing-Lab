import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { addUserAddress, getUserAddresses } from '@/lib/users';

const addressSchema = z.object({
  label: z.enum(['Home', 'Work', 'Other']).default('Home'),
  fullName: z.string().trim().min(2, 'Recipient name is required.').max(80),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s-]{10,16}$/, 'Please enter a valid 10-digit mobile number.'),
  street: z.string().trim().min(5, 'Please enter your complete street address.').max(200),
  landmark: z.string().trim().max(120).optional(),
  city: z.string().trim().min(2, 'City is required.').max(80),
  state: z.string().trim().min(2, 'State is required.').max(80),
  postalCode: z.string().trim().regex(/^\d{6}$/, 'Please enter a valid 6-digit Indian PIN code.'),
  country: z.string().trim().min(2).default('India'),
  isDefault: z.boolean().optional().default(false),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const addresses = await getUserAddresses(session.user.id);
  return NextResponse.json({ addresses });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = addressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid address details.' },
        { status: 400 }
      );
    }

    const addresses = await addUserAddress(session.user.id, {
      ...parsed.data,
      landmark: parsed.data.landmark || '',
    });

    if (!addresses) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, addresses }, { status: 201 });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }
    console.error('[user/addresses POST]', err);
    return NextResponse.json({ error: 'Failed to save address.' }, { status: 500 });
  }
}
