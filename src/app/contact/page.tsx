'use client';

import React, { useState } from 'react';
import {
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  MapPin,
  Clock,
  Calendar,
  ArrowUpRight,
} from 'lucide-react';
import {
  WhatsAppLogo,
  GmailLogo,
  GoogleMapsLogo,
  PhoneLogo,
  InstagramLogo,
  GoogleLogo,
  YouTubeLogo,
  PlaybookLogo,
} from '@/components/framenest/SocialBrandIcons';

const MAPS_URL =
  'https://www.google.com/search?client=ms-android-xiaomi-rvo2b&sca_esv=598771579&sxsrf=ACQVn0-D-HT2u5mkksMuOOz7zgfWYIi8iA:1705402659306&q=om+photography+studio+umaria&ludocid=15290579333970816527&ibp=gwp;0,7&lsig=AB86z5WoWqUIwEp0XlGIRlX2IOa7&kgs=9f3f4c0e2129f922&shndl=-1&shem=lcsnce,lsp&source=sh/x/loc/act/m1/2&fbclid=PARlRTSAODu9tleHRuA2FlbQIxMQBzcnRjBmFwcF9pZA8xMjQwMjQ1NzQyODc0MTQAAafMKLMGpgkVXFGnHl9WDfB8Hsbk8gj1Cx7fNUL8ViaIB6PjBW8rcjryHSnYxA_aem_9mav3X1IKAYqLf86BLoKSQ#lpg=cid:CgIgAQ%3D%3D';

const WHATSAPP_URL =
  'https://wa.me/916265303386?text=Hi%20Om%20Photography,%20I%27d%20like%20to%20inquire%20about%20your%20services!';

const SOCIAL_LINKS = [
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/om_photography_03?igsh=eWxqdmxkazBiczV3&utm_source=qr',
    Logo: InstagramLogo,
  },
  {
    name: 'Google',
    href: MAPS_URL,
    Logo: GoogleLogo,
  },
  {
    name: 'YouTube',
    href: 'https://m.youtube.com/@omphotographystudio.official?fbclid=PAZnRzaAODu_NleHRuA2FlbQIxMQBzcnRjBmFwcF9pZA8xMjQwMjQ1NzQyODc0MTQAAac9p8kszjJx8y0vAuXY93OJy0jVchfefxxybdYoADD-1rke0ziUeEv6WUcqAQ_aem_4oboO1MZffI7ucoZx3GI4A',
    Logo: YouTubeLogo,
  },
  {
    name: 'Playbook',
    href: 'https://www.playbook.com/s/om-photography-studio/qaRvyLkianwVsDc7af7s9beB?fbclid=PAZnRzaAODvBZleHRuA2FlbQIxMQBzcnRjBmFwcF9pZA8xMjQwMjQ1NzQyODc0MTQAAadt_floTsP79qOiPtl_cqlNNvQjJ9FB1z4e0hreXr38Ha4nie0xD-bFL2QsrA_aem_536eCA57LsptfeKiZ_AtvQ',
    Logo: PlaybookLogo,
  },
];

const EXPLORE_LINKS = [
  { label: 'Home', href: 'https://om-photography.in/' },
  { label: 'Portfolio', href: 'https://om-photography.in/#portfolio' },
  { label: 'Services', href: 'https://om-photography.in/#services' },
  { label: 'About Us', href: 'https://om-photography.in/#about' },
];

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          eventDate: eventDate.trim(),
          location: location.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({
          type: 'err',
          text: data?.error || 'Could not send inquiry. Please try WhatsApp or call us directly.',
        });
      } else {
        setFeedback({
          type: 'ok',
          text: 'Booking inquiry sent! We emailed you a confirmation and will reply within 1 hour.',
        });
        setName('');
        setEmail('');
        setPhone('');
        setEventDate('');
        setLocation('');
        setMessage('');
      }
    } catch {
      setFeedback({
        type: 'err',
        text: 'Network error. Please try again or reach us on WhatsApp.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF7F2] min-h-screen py-10 sm:py-14 text-[#20231F]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#E8F0DB] text-[#183B2B] text-[11px] font-bold uppercase tracking-widest mb-3">
            <Calendar className="w-3.5 h-3.5" />
            Om Frames · Om Photography Studio
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#183B2B] tracking-tight leading-tight">
            Contact &amp; Booking
          </h1>
          <p className="text-sm sm:text-[15px] text-[#5A5752] mt-2.5 leading-relaxed">
            Ready to begin your love story? Share your details below and we&apos;ll craft a bespoke package tailored to your vision, wedding day, albums, or custom photo frames.
          </p>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
          {/* LEFT: Contact Channels + Socials + Explore */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-3xl border border-[#E6E1D8] p-5 sm:p-6 shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-bold text-[#183B2B]">
                  Contact Channels
                </h2>
                <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Fast Reply
                </span>
              </div>

              {/* WhatsApp Instant */}
              <div className="rounded-2xl bg-[#F3F8F1] border border-[#DCE8D4] p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0">
                    <WhatsAppLogo className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#183B2B]">WhatsApp Instant</p>
                    <p className="text-[11px] text-[#5A5752] truncate">Chat for quick support</p>
                  </div>
                </div>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#183B2B] hover:bg-[#122D21] text-white text-[11px] font-semibold px-3.5 py-2 rounded-full transition-colors whitespace-nowrap shrink-0"
                >
                  Chat Now
                </a>
              </div>

              {/* Email Inquiry */}
              <a
                href="mailto:om.photography.2003@gmail.com"
                className="rounded-2xl bg-[#FAF7F2] hover:bg-[#F3EFE8] border border-[#E6E1D8] p-3.5 flex items-center justify-between gap-3 transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0">
                    <GmailLogo className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#20231F]">Email Inquiry</p>
                    <p className="text-[11px] text-[#5A5752] truncate">
                      om.photography.2003@gmail.com
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#77736D] group-hover:text-[#183B2B] shrink-0" />
              </a>

              {/* Umaria Studio */}
              <div className="rounded-2xl bg-[#FAF7F2] border border-[#E6E1D8] p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0">
                    <GoogleMapsLogo className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#20231F]">Umaria Studio</p>
                    <p className="text-[11px] text-[#5A5752] truncate">
                      Umaria, Madhya Pradesh, India
                    </p>
                  </div>
                </div>
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white hover:bg-[#E8F0DB] border border-[#D4CEBE] text-[#183B2B] text-[11px] font-semibold px-3 py-1.5 rounded-full transition-colors whitespace-nowrap shrink-0"
                >
                  Navigate
                </a>
              </div>

              {/* Direct Call & Hours */}
              <a
                href="tel:+916265303386"
                className="rounded-2xl bg-[#FAF7F2] hover:bg-[#F3EFE8] border border-[#E6E1D8] p-3.5 flex items-center justify-between gap-3 transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0">
                    <PhoneLogo className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#20231F]">Direct Call &amp; Hours</p>
                    <p className="text-[12px] font-semibold text-[#183B2B]">+91 62653 03386</p>
                    <p className="text-[10.5px] text-[#77736D] inline-flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      10am – 7pm IST (Mon–Sat)
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#77736D] group-hover:text-[#183B2B] shrink-0" />
              </a>

              {/* Social Profiles */}
              <div className="pt-3 border-t border-[#EFEAE2]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#77736D] mb-3">
                  Social Profiles
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {SOCIAL_LINKS.map(({ name: sName, href, Logo }) => (
                    <a
                      key={sName}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center gap-1.5 py-2.5 px-1 rounded-xl bg-[#FAF7F2] hover:bg-[#E8F0DB] border border-[#EFEAE2] transition-colors"
                    >
                      <Logo className="w-5 h-5" />
                      <span className="text-[10px] font-semibold text-[#20231F]">{sName}</span>
                    </a>
                  ))}
                </div>
              </div>

              {/* Explore Studio Website Links */}
              <div className="pt-3 border-t border-[#EFEAE2] flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-[#77736D] text-[11px] uppercase tracking-wider mr-1">
                  Explore:
                </span>
                {EXPLORE_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 rounded-full bg-[#E8F0DB] hover:bg-[#183B2B] text-[#183B2B] hover:text-white text-[11px] font-semibold transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Booking Inquiry Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E6E1D8] p-6 sm:p-8 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5 pb-4 border-b border-[#EFEAE2]">
              <div>
                <h2 className="font-heading text-xl font-bold text-[#183B2B]">
                  Booking Inquiry
                </h2>
                <p className="text-xs text-[#77736D] mt-0.5">
                  Sent instantly to our studio inbox via email.
                </p>
              </div>
              <a
                href="https://om-photography.in/email-templates"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#315B3C] hover:text-[#183B2B] hover:underline"
              >
                <span>Preview Templates →</span>
              </a>
            </div>

            {feedback && (
              <div
                role="alert"
                className={`mb-5 p-3.5 rounded-xl border text-xs font-semibold flex items-start gap-2.5 ${
                  feedback.type === 'ok'
                    ? 'bg-[#E8F0DB] border-[#C5D9A9] text-[#183B2B]'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {feedback.type === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#315B3C]" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#20231F] block mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] focus:border-[#183B2B] focus:bg-white text-sm outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#20231F] block mb-1">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] focus:border-[#183B2B] focus:bg-white text-sm outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#20231F] block mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] focus:border-[#183B2B] focus:bg-white text-sm outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#20231F] block mb-1">
                    Event Date
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] focus:border-[#183B2B] focus:bg-white text-sm outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#20231F] block mb-1">
                  Event Location (City)
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Umaria, Jabalpur, Katni, Rewa..."
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] focus:border-[#183B2B] focus:bg-white text-sm outline-none transition-colors"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#20231F] block mb-1">
                  Event Details / Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your event, album printing requirement, or custom frame sizing..."
                  className="w-full p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] focus:border-[#183B2B] focus:bg-white text-sm outline-none resize-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#183B2B] hover:bg-[#122D21] disabled:opacity-60 text-white text-xs sm:text-sm font-bold uppercase tracking-wider px-8 py-3.5 rounded-full transition-all shadow-soft"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending Inquiry...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Booking Inquiry</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Card: Studio Map & Directions */}
        <div className="bg-white rounded-3xl border border-[#E6E1D8] overflow-hidden shadow-soft">
          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EFEAE2]">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E8F0DB] text-[#183B2B] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold text-[#183B2B]">
                  Studio Map &amp; Directions
                </h3>
                <p className="text-xs text-[#5A5752]">
                  Visit us for face-to-face consultation and album walkthroughs — Purana Bus Stand, Station Road, Umaria, Madhya Pradesh.
                </p>
              </div>
            </div>
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#183B2B] hover:bg-[#122D21] text-white text-xs font-semibold px-5 py-2.5 rounded-full transition-colors whitespace-nowrap shrink-0"
            >
              <span>Get Directions</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="w-full h-[280px] sm:h-[340px] bg-[#EFEAE2]">
            <iframe
              title="Om Photography Studio Umaria Location Map"
              src="https://maps.google.com/maps?q=Om%20Photography%20Studio%20Umaria%20Madhya%20Pradesh&t=&z=14&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="border-0 w-full h-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
