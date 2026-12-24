import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import {
  getConfiguredAdminCredentials,
  safeCompare,
  setAdminCookie,
  signAdminToken,
} from '@/lib/admin-auth';
import { findUserByEmail } from '@/lib/users';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid admin email.'),
  password: z.string().min(1, 'Please enter your password.'),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid credentials.' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const password = parsed.data.password;
    const configured = getConfiguredAdminCredentials();

    let authenticatedAdmin: { email: string; name: string } | null = null;

    // 1. Check configured .env.local admin credentials (constant-time compare)
    if (safeCompare(email, configured.email) && safeCompare(password, configured.password)) {
      authenticatedAdmin = { email: configured.email, name: 'Studio Admin' };
    }

    // 2. Or allow a MongoDB user with role === 'admin' and valid bcrypt password
    if (!authenticatedAdmin) {
      const dbUser = await findUserByEmail(email);
      if (dbUser && dbUser.role === 'admin' && dbUser.passwordHash) {
        const ok = await bcrypt.compare(password, dbUser.passwordHash);
        if (ok) {
          authenticatedAdmin = { email: dbUser.email, name: dbUser.name || 'Admin' };
        }
      }
    }

    if (!authenticatedAdmin) {
      return NextResponse.json(
        { error: 'Invalid admin email or password.' },
        { status: 401 }
      );
    }

    const token = signAdminToken({
      email: authenticatedAdmin.email,
      name: authenticatedAdmin.name,
      role: 'admin',
    });

    const res = NextResponse.json({
      success: true,
      admin: { ...authenticatedAdmin, role: 'admin' },
    });
    setAdminCookie(res, token);
    return res;
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }
    console.error('[admin/auth/login POST]', err);
    return NextResponse.json({ error: 'Admin login failed.' }, { status: 500 });
  }
}
