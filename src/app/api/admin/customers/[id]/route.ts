import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/mongodb';

const roleSchema = z.object({
  role: z.enum(['user', 'admin']),
});

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const { response } = requireAdmin();
  if (response) return response;

  try {
    const body = await req.json();
    const parsed = roleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid role.' }, { status: 400 });
    }

    const db = await getDb();
    const updated = await db
      .collection('users')
      .findOneAndUpdate(
        { id: params.id },
        { $set: { role: parsed.data.role, updatedAt: new Date().toISOString() } },
        { returnDocument: 'after', projection: { _id: 0, passwordHash: 0 } }
      );

    if (!updated) {
      return NextResponse.json({ error: 'Customer not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, customer: updated });
  } catch (err) {
    console.error('[admin/customers PATCH]', err);
    return NextResponse.json({ error: 'Failed to update customer role.' }, { status: 500 });
  }
}
