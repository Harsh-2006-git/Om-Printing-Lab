import { NextResponse } from 'next/server';
import { z } from 'zod';
import { sendContactInquiryEmails } from '@/lib/mailer';

export const runtime = 'nodejs';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.').max(100),
  email: z.string().trim().email('Please enter a valid email address.'),
  phone: z.string().trim().max(24).optional().default(''),
  eventDate: z.string().trim().max(40).optional().default(''),
  location: z.string().trim().max(120).optional().default(''),
  message: z.string().trim().min(5, 'Please share a short message or event details.').max(2000),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please check your form details.' },
        { status: 400 }
      );
    }

    await sendContactInquiryEmails(parsed.data);

    return NextResponse.json({
      success: true,
      message: 'Booking inquiry sent! Check your email for confirmation.',
    });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }
    console.error('[api/contact POST]', err);
    return NextResponse.json(
      { error: 'Unable to send email right now. Please try WhatsApp or call +91 62653 03386.' },
      { status: 500 }
    );
  }
}
