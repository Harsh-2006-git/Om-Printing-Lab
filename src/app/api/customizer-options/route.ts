import { NextResponse } from 'next/server';
import { getCustomizerOptions } from '@/lib/customizer-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const options = await getCustomizerOptions();
  return NextResponse.json(options);
}
