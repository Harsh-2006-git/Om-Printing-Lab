import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { getDb } from '@/lib/mongodb';

export const runtime = 'nodejs';

const verifyOtpSchema = z.object({
  email: z.string().trim().email('Invalid email address.'),
  otp: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit verification code.'),
});

function hashOtp(email: string, otp: string): string {
  return crypto
    .createHash('sha256')
    .update(`${email.toLowerCase()}:${otp}:${process.env.NEXTAUTH_SECRET || 'om-frames-otp'}`)
    .digest('hex');
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = verifyOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid OTP input.' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const otp = parsed.data.otp;
    const db = await getDb();
    const col = db.collection('email_otps');

    const record = await col.findOne({ email });
    if (!record) {
      return NextResponse.json(
        { error: 'No OTP found for this email. Please send a new code.' },
        { status: 400 }
      );
    }

    if (new Date(record.expiresAt).getTime() < Date.now()) {
      await col.deleteOne({ email });
      return NextResponse.json(
        { error: 'OTP has expired. Please request a new code.' },
        { status: 400 }
      );
    }

    if ((record.attempts || 0) >= 5) {
      await col.deleteOne({ email });
      return NextResponse.json(
        { error: 'Too many invalid attempts. Please request a new OTP.' },
        { status: 429 }
      );
    }

    const expectedBuf = Buffer.from(String(record.otpHash), 'hex');
    const actualBuf = Buffer.from(hashOtp(email, otp), 'hex');
    const matches =
      expectedBuf.length === actualBuf.length && crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!matches) {
      await col.updateOne({ email }, { $inc: { attempts: 1 } });
      return NextResponse.json(
        { error: 'Incorrect OTP code. Please check and try again.' },
        { status: 400 }
      );
    }

    await col.deleteOne({ email });

    // Record verification timestamp on logged-in user if applicable
    const session = await getServerSession(authOptions);
    if (session?.user?.id) {
      await db.collection('users').updateOne(
        { id: session.user.id },
        { $set: { verifiedCheckoutEmail: email, emailVerifiedAt: new Date() } }
      );
    }

    return NextResponse.json({
      success: true,
      verifiedEmail: email,
    });
  } catch (err) {
    console.error('[auth/verify-otp POST]', err);
    return NextResponse.json(
      { error: 'Verification failed. Please try again.' },
      { status: 500 }
    );
  }
}
