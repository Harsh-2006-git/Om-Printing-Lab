import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { SHOWCASE_REELS } from '@/data/reels';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = await getDb();
    const customReels = await db
      .collection('reels')
      .find({}, { projection: { _id: 0 } })
      .sort({ id: 1 })
      .toArray();

    if (customReels.length > 0) {
      return NextResponse.json(customReels);
    }

    return NextResponse.json(SHOWCASE_REELS);
  } catch (error: unknown) {
    console.error('[api/reels GET]', error);
    return NextResponse.json(SHOWCASE_REELS);
  }
}
