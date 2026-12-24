'use client';

import React from 'react';
import Link from 'next/link';
import {
  Frame,
  BookOpen,
  Printer,
  Camera,
  Palette,
  Ruler,
  Upload,
  ShoppingBag,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  MapPin,
  Clock,
  ShieldCheck,
  Sparkles,
  Package,
} from 'lucide-react';

const SERVICES = [
  {
    icon: Frame,
    title: 'Custom Photo Frames',
    desc: 'Solid wooden, minimal matte black, antique golden, collage, acrylic, and warm LED backlit frames crafted to exact sizes with crisp prints and protective glazing.',
    ctaLabel: 'Browse Frames',
    href: '/collections',
  },
  {
    icon: BookOpen,
    title: 'Wedding & Photo Albums',
    desc: 'Heirloom Karizma & layflat wedding albums, hardcover photobooks, birthday, baby milestone, and family memory albums with leather and acrylic cover boxes.',
    ctaLabel: 'View Album Collection',
    href: '/#photo-albums',
  },
  {
    icon: Printer,
    title: 'Corporate & Digital Printing',
    desc: 'In-house printing for ID cards, custom calendars, menus, flyers, banners, product label rolls, and gift sample kits produced on our AccurioPress C3070.',
    ctaLabel: 'Contact Printing Lab',
    href: '/contact',
  },
  {
    icon: Camera,
    title: 'Om Photography Studio',
    desc: 'Full event photography and cinematography for weddings, pre-wedding shoots, engagements, portraits, and family celebrations — book directly online.',
    ctaLabel: 'Visit om-photography.in',
    href: 'https://om-photography.in/',
    external: true,
  },
];

const HOW_TO_ORDER_STEPS = [
  {
    step: '01',
    icon: Frame,
    title: 'Pick a Frame or Open Customize Studio',
    desc: 'Browse our Shop or open the Customize page to start from classic wooden, modern oak, black, white, or golden frames.',
  },
  {
    step: '02',
    icon: Palette,
    title: 'Choose Color & Mat Background',
    desc: 'Preview wood finishes and mat board colors (White, Black, Brown, Cream, Grey, or No Mat) live before ordering.',
  },
  {
    step: '03',
    icon: Ruler,
    title: 'Select Your Frame Size',
    desc: 'Pick standard sizes from 4×6 in up to 16×20 in with live transparent pricing updating instantly.',
  },
  {
    step: '04',
    icon: Upload,
    title: 'Upload & Adjust Your Photo',
    desc: 'Drag & drop your photo (saved securely via Cloudinary), then drag, zoom, and rotate it right inside the live frame preview.',
  },
  {
    step: '05',
    icon: ShoppingBag,
    title: 'Checkout & Track Delivery',
    desc: 'Apply code SAVE50 for ₹50 OFF, pay securely via UPI / Card / Net Banking / COD, and track your handcrafted frame to your doorstep.',
  },
];

const LAB_EQUIPMENT = [
  {
    name: 'AccurioPress C3070 Printing Press',
    detail: 'High-resolution color-calibrated production press for rich album spreads & photo prints.',
  },
  {
    name: 'Thermal Roll Laminator',
    detail: 'Protective matte, gloss, and silk lamination guarding prints against moisture and fading.',
  },
  {
    name: 'Album Joint Making Press',
    detail: 'Precision crease & press finishing for durable 100% layflat wedding albums.',
  },
  {
    name: 'Heavy-Duty Hydraulic Paper Cutter',
    detail: 'Millimeter-accurate trimming for album spreads, prints, cards, and custom mats.',
  },
  {
    name: 'Creasing & Scoring Machine',
    detail: 'Clean crack-free folds for hardcover album spines, brochures, and gift menus.',
  },
  {
    name: 'Album Boxes & Sample Kits',
    detail: 'Leather and acrylic presentation boxes, calendar sets, and studio sample books.',
  },
];

export default function AboutPage() {
  return (
    <div className="bg-[#FAF7F2] min-h-screen text-[#20231F] pb-16">
      {/* 1. HERO + REAL STUDIO & PRINTING LAB PHOTO */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#E8F0DB] text-[#183B2B] text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Om Digital Printing Hub &amp; Studio
            </span>

            <h1 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#183B2B] leading-[1.15] tracking-tight">
              About Om Frames &amp; Om Photography
            </h1>

            <p className="text-sm sm:text-[15px] text-[#55524C] leading-relaxed">
              Based in <strong>Umaria, Madhya Pradesh</strong>, we combine our own full-service photography studio with an in-house digital printing &amp; framing lab. From capturing weddings and family celebrations to printing luxury layflat albums and handcrafted photo frames — every step happens under one roof with personal care.
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#3F483B] font-medium pt-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#183B2B]" />
                Purana Bus Stand, Station Road, Umaria
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#183B2B]" />
                10 AM – 8 PM (IST)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/custom-frames"
                className="inline-flex items-center gap-2 bg-[#183B2B] hover:bg-[#122D21] text-white text-xs sm:text-sm font-semibold px-6 py-3 rounded-full transition-colors shadow-soft"
              >
                <span>Customize a Frame</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="https://om-photography.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-white hover:bg-[#E8F0DB] border border-[#183B2B]/35 text-[#183B2B] text-xs sm:text-sm font-semibold px-5 py-3 rounded-full transition-colors"
              >
                <span>om-photography.in</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Real Printing Hub & Studio Layout Image */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-[#E6E1D8] p-2 sm:p-3 shadow-card overflow-hidden">
              <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#ECE6DA]">
                <img
                  src="/images/about-studio-lab.jpg"
                  alt="Om Digital Printing Hub inside view showing AccurioPress C3070 printing press, thermal roll laminator, hydraulic paper cutter, album joint making press, album boxes, and customer design counter"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="px-2 pt-2.5 pb-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5A5752]">
                <span className="font-semibold text-[#183B2B]">
                  Inside Our In-House Printing Hub &amp; Finishing Lab
                </span>
                <span>Printing · Lamination · Binding · Album Boxes · Design Desk</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. OUR SERVICES */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="inline-block text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#315B3C] mb-1.5">
            What We Do
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#183B2B] tracking-tight">
            Complete Framing, Printing &amp; Photography Services
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.title}
                className="bg-white rounded-2xl border border-[#E6E1D8] p-5 shadow-soft flex flex-col justify-between gap-4 hover:shadow-card transition-shadow"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#E8F0DB] text-[#183B2B] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-heading text-base font-bold text-[#20231F] mb-2">
                    {svc.title}
                  </h3>
                  <p className="text-xs text-[#5A5752] leading-relaxed">{svc.desc}</p>
                </div>

                {svc.external ? (
                  <a
                    href={svc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#183B2B] hover:underline"
                  >
                    <span>{svc.ctaLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <Link
                    href={svc.href}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#183B2B] hover:underline"
                  >
                    <span>{svc.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. HOW TO USE THE PLATFORM — STEP-BY-STEP CUSTOM ORDERING */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-white rounded-3xl border border-[#E6E1D8] p-6 sm:p-10 shadow-soft">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <span className="inline-block text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#315B3C] mb-1">
                How to Use Om Frames
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#183B2B] tracking-tight">
                How to Order Your Customized Frame
              </h2>
            </div>
            <Link
              href="/custom-frames"
              className="inline-flex items-center gap-1.5 bg-[#183B2B] hover:bg-[#122D21] text-white text-xs font-semibold px-5 py-2.5 rounded-full transition-colors whitespace-nowrap w-fit"
            >
              <span>Start Customizing Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {HOW_TO_ORDER_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-[#FAF7F2] rounded-2xl border border-[#ECE6DA] p-4 flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold text-[#183B2B] bg-[#E8F0DB] px-2.5 py-0.5 rounded-full">
                      Step {item.step}
                    </span>
                    <Icon className="w-4 h-4 text-[#315B3C]" />
                  </div>
                  <h3 className="text-[13px] font-bold text-[#20231F] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[11.5px] text-[#5A5752] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-5 border-t border-[#EFEAE2] flex flex-wrap items-center justify-between gap-3 text-xs text-[#3F483B]">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-[#315B3C]" />
                Free Shipping on orders above ₹999
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Package className="w-4 h-4 text-[#315B3C]" />
                Guaranteed delivery within 1 week
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="w-4 h-4 text-[#315B3C]" />
                Safe bubble-wrap &amp; corner-guard packing
              </span>
            </div>
            <Link
              href="/account"
              className="font-bold text-[#183B2B] hover:underline"
            >
              Sign in to save addresses &amp; wishlist →
            </Link>
          </div>
        </div>
      </section>

      {/* 4. INSIDE OUR IN-HOUSE PRINTING LAB */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-[#EDF1E5] rounded-3xl border border-[#D8E2C8] p-6 sm:p-10">
          <div className="max-w-2xl mb-6">
            <span className="inline-block text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#315B3C] mb-1">
              In-House Technology
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#183B2B] tracking-tight">
              Equipment Behind Every Print &amp; Album
            </h2>
            <p className="text-xs sm:text-sm text-[#43503F] mt-1">
              We own and operate our complete printing, lamination, creasing, cutting, and binding workflow — ensuring sharp color accuracy and fast turnaround.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {LAB_EQUIPMENT.map((eq) => (
              <div
                key={eq.name}
                className="bg-white rounded-2xl border border-[#DCE5CC] p-4 shadow-soft"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#315B3C] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-[13px] font-bold text-[#183B2B]">{eq.name}</h3>
                    <p className="text-[11.5px] text-[#5A5752] leading-relaxed mt-1">
                      {eq.detail}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. OM PHOTOGRAPHY STUDIO CTA */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#183B2B] rounded-3xl p-7 sm:p-10 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-card">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#E9A52D] mb-2">
              <Camera className="w-3.5 h-3.5" />
              Om Photography Studio · Umaria, MP
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold leading-snug">
              Planning a Wedding or Special Event?
            </h2>
            <p className="text-xs sm:text-sm text-[#DFE6DA] leading-relaxed mt-2">
              Beyond framing and album printing, our photography team covers weddings, pre-wedding shoots, candid &amp; cinematic films, portraits, and family celebrations. Explore our full portfolio and book directly online.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="https://om-photography.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#E9A52D] hover:bg-[#d89421] text-[#183B2B] text-xs sm:text-sm font-bold px-6 py-3 rounded-full transition-colors"
            >
              <span>Book Event · om-photography.in</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-semibold px-5 py-3 rounded-full transition-colors"
            >
              <span>Contact Studio</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
