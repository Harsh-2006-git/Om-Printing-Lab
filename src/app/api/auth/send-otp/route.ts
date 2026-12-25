import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/mongodb';
import { createMailTransporter } from '@/lib/mailer';

export const runtime = 'nodejs';

const sendOtpSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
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
    const parsed = sendOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid email address.' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const db = await getDb();
    const col = db.collection('email_otps');

    // Simple 30-second cooldown to prevent accidental double-sends
    const existing = await col.findOne({ email });
    if (existing?.lastSentAt && Date.now() - new Date(existing.lastSentAt).getTime() < 30_000) {
      const waitSec = Math.ceil((30_000 - (Date.now() - new Date(existing.lastSentAt).getTime())) / 1000);
      return NextResponse.json(
        { error: `Please wait ${waitSec}s before requesting another OTP.` },
        { status: 429 }
      );
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const otpHash = hashOtp(email, otp);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000); // 10 minutes

    await col.updateOne(
      { email },
      {
        $set: {
          email,
          otpHash,
          attempts: 0,
          lastSentAt: now,
          expiresAt,
        },
      },
      { upsert: true }
    );

    const smtpUser = (process.env.SMTP_USER || '').trim();
    const transporter = createMailTransporter();

    await transporter.sendMail({
      from: `"Om Frames Verification" <${smtpUser}>`,
      to: email,
      subject: `${otp} is your Om Frames verification code`,
      html: `
        <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:480px;margin:0 auto;background:#FAF7F2;border:1px solid #E6E1D8;border-radius:16px;overflow:hidden;">
          <div style="background:#183B2B;color:#FFFFFF;padding:22px 24px;text-align:center;">
            <p style="margin:0 0 4px;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#E9A52D;font-weight:700;">Email Verification</p>
            <h2 style="margin:0;font-size:20px;font-weight:700;">Om Frames</h2>
          </div>
          <div style="padding:26px 24px;color:#20231F;text-align:center;">
            <p style="margin:0 0 14px;font-size:13.5px;color:#5A5752;">Use this 6-digit code to verify your email for checkout &amp; invoice updates:</p>
            <div style="display:inline-block;padding:12px 26px;background:#E8F0DB;border:1.5px solid #183B2B;border-radius:12px;font-size:28px;font-weight:800;letter-spacing:8px;color:#183B2B;">
              ${otp}
            </div>
            <p style="margin:16px 0 0;font-size:11.5px;color:#77736D;">This code expires in <strong>10 minutes</strong>. Do not share it with anyone.</p>
          </div>
        </div>
      `,
    });

    return NextResponse.json({
      success: true,
      message: `Verification code sent to ${email}`,
    });
  } catch (err) {
    console.error('[auth/send-otp POST]', err);
    return NextResponse.json(
      { error: 'Unable to send OTP right now. Please try Google Sign-In instead.' },
      { status: 500 }
    );
  }
}
