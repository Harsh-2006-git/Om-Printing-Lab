import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin-auth';

export async function GET() {
  const admin = getAdminSession();
  if (!admin) {
    return NextResponse.json({ authenticated: false, admin: null }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    admin: { email: admin.email, name: admin.name, role: admin.role },
  });
}
