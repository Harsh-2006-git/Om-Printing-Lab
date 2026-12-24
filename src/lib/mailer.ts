import nodemailer from 'nodemailer';

export interface ContactInquiryPayload {
  name: string;
  email: string;
  phone?: string;
  eventDate?: string;
  location?: string;
  message: string;
}

function getSmtpConfig() {
  const user = (process.env.SMTP_USER || '').trim();
  const rawPass = (process.env.SMTP_PASS || '').trim().replace(/^["']|["']$/g, '');
  const pass = rawPass.replace(/\s+/g, '');

  if (!user || !pass) {
    throw new Error('Missing SMTP_USER or SMTP_PASS environment variables.');
  }
  return { user, pass };
}

export function createMailTransporter() {
  const { user, pass } = getSmtpConfig();
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function sendContactInquiryEmails(data: ContactInquiryPayload) {
  const { user } = getSmtpConfig();
  const transporter = createMailTransporter();

  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safePhone = escapeHtml(data.phone || 'Not provided');
  const safeEventDate = escapeHtml(data.eventDate || 'Not specified');
  const safeLocation = escapeHtml(data.location || 'Not specified');
  const safeMessage = escapeHtml(data.message).replace(/\n/g, '<br/>');

  // 1. Send notification to Om Photography Studio inbox
  const studioHtml = `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:0 auto;background:#FAF7F2;border:1px solid #E6E1D8;border-radius:16px;overflow:hidden;">
      <div style="background:#183B2B;color:#FFFFFF;padding:24px 28px;">
        <p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#E9A52D;font-weight:700;">New Booking / Contact Inquiry</p>
        <h2 style="margin:0;font-size:22px;font-weight:700;">Om Frames · Om Photography</h2>
      </div>
      <div style="padding:24px 28px;color:#20231F;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:8px 0;color:#77736D;width:140px;font-weight:600;">Full Name</td><td style="padding:8px 0;font-weight:700;">${safeName}</td></tr>
          <tr><td style="padding:8px 0;color:#77736D;font-weight:600;">Email</td><td style="padding:8px 0;"><a href="mailto:${safeEmail}" style="color:#183B2B;">${safeEmail}</a></td></tr>
          <tr><td style="padding:8px 0;color:#77736D;font-weight:600;">Phone</td><td style="padding:8px 0;">${safePhone}</td></tr>
          <tr><td style="padding:8px 0;color:#77736D;font-weight:600;">Event Date</td><td style="padding:8px 0;">${safeEventDate}</td></tr>
          <tr><td style="padding:8px 0;color:#77736D;font-weight:600;">Event Location</td><td style="padding:8px 0;">${safeLocation}</td></tr>
        </table>
        <div style="margin-top:18px;padding:16px;background:#FFFFFF;border:1px solid #E6E1D8;border-radius:12px;">
          <p style="margin:0 0 8px;font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#315B3C;font-weight:700;">Event Details / Message</p>
          <p style="margin:0;font-size:14px;line-height:1.6;color:#20231F;">${safeMessage}</p>
        </div>
        <p style="margin:20px 0 0;font-size:12px;color:#77736D;">Hit Reply to respond directly to <strong>${safeName}</strong> (${safeEmail}).</p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"Om Frames Website" <${user}>`,
    to: user,
    replyTo: data.email,
    subject: `New Inquiry from ${data.name}${data.eventDate ? ` · ${data.eventDate}` : ''}`,
    html: studioHtml,
  });

  // 2. Send warm confirmation receipt to customer
  const customerHtml = `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:0 auto;background:#FAF7F2;border:1px solid #E6E1D8;border-radius:16px;overflow:hidden;">
      <div style="background:#183B2B;color:#FFFFFF;padding:24px 28px;">
        <p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#E9A52D;font-weight:700;">Thank You For Reaching Out</p>
        <h2 style="margin:0;font-size:22px;font-weight:700;">We Received Your Inquiry!</h2>
      </div>
      <div style="padding:24px 28px;color:#20231F;font-size:14px;line-height:1.65;">
        <p style="margin-top:0;">Hi <strong>${safeName}</strong>,</p>
        <p>Thank you for contacting <strong>Om Frames &amp; Om Photography Studio</strong>. Our team has received your inquiry and will get back to you within <strong>1 hour</strong> during studio hours (10 AM – 7 PM IST, Mon–Sat).</p>
        <div style="margin:18px 0;padding:14px 16px;background:#E8F0DB;border-radius:12px;font-size:13px;color:#183B2B;">
          <strong>Summary:</strong><br/>
          Event Date: ${safeEventDate}<br/>
          Location: ${safeLocation}<br/>
          Phone: ${safePhone}
        </div>
        <p style="margin-bottom:4px;">Need an instant answer? Call or WhatsApp us at <strong>+91 62653 03386</strong>.</p>
        <p style="margin:16px 0 0;color:#77736D;font-size:12px;">Warm regards,<br/><strong>Om Photography Studio &amp; Printing Lab</strong><br/>Umaria, Madhya Pradesh, India</p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"Om Photography Studio" <${user}>`,
    to: data.email,
    subject: 'We received your inquiry — Om Frames & Om Photography Studio',
    html: customerHtml,
  });
}
