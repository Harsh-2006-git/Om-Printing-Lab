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
  Home,
  ChevronRight,
  Layers,
  Award,
  Truck,
  Phone,
  Scissors,
  BookMarked,
  Sliders,
  Box,
  BadgePercent,
} from 'lucide-react';

const MAPS_URL =
  'https://www.google.com/search?client=ms-android-xiaomi-rvo2b&sca_esv=598771579&sxsrf=ACQVn0-D-HT2u5mkksMuOOz7zgfWYIi8iA:1705402659306&q=om+photography+studio+umaria&ludocid=15290579333970816527&ibp=gwp;0,7&lsig=AB86z5WoWqUIwEp0XlGIRlX2IOa7&kgs=9f3f4c0e2129f922&shndl=-1&shem=lcsnce,lsp&source=sh/x/loc/act/m1/2&fbclid=PARlRTSAODu9tleHRuA2FlbQIxMQBzcnRjBmFwcF9pZA8xMjQwMjQ1NzQyODc0MTQAAafMKLMGpgkVXFGnHl9WDfB8Hsbk8gj1Cx7fNUL8ViaIB6PjBW8rcjryHSnYxA_aem_9mav3X1IKAYqLf86BLoKSQ#lpg=cid:CgIgAQ%3D%3D';

const HIGHLIGHTS = [
  {
    icon: Layers,
    value: 'All Under 1 Roof',
    label: 'Capture, Print, Frame & Bind',
  },
  {
    icon: Printer,
    value: 'AccurioPress',
    label: 'C3070 Color-Calibrated Lab',
  },
  {
    icon: Truck,
    value: 'All-India Delivery',
    label: 'Breakage-Free Corner Packing',
  },
  {
    icon: BadgePercent,
    value: 'Flat ₹100 + ₹50 OFF',
    label: 'Delivery, Packing & GST Included',
  },
];

const SERVICES = [
  {
    icon: Frame,
    tag: 'Framing Studio',
    image: '/images/framenest/prod-wooden.jpg',
    title: 'Custom Photo Frames',
    desc: 'Solid wooden, minimal matte black, antique golden, collage, acrylic, and warm LED backlit frames crafted to exact sizes with crisp prints and protective glazing.',
    ctaLabel: 'Browse Frames',
    href: '/collections',
  },
  {
    icon: BookOpen,
    tag: 'Heirloom Books',
    image: '/images/albums/album-wedding-hd.jpg',
    title: 'Wedding & Photo Albums',
    desc: 'Luxury Karizma & layflat wedding albums, hardcover photobooks, birthday, baby milestone, and family memory albums with leather and acrylic cover boxes.',
    ctaLabel: 'View Album Collection',
    href: '/#photo-albums',
  },
  {
    icon: Printer,
    tag: 'Digital Print Lab',
    image: '/images/albums/studio-collage.jpg',
    title: 'Corporate & Digital Printing',
    desc: 'In-house printing for ID cards, custom calendars, menus, flyers, banners, product label rolls, and gift sample kits produced on our AccurioPress C3070.',
    ctaLabel: 'Contact Printing Lab',
    href: '/contact',
  },
  {
    icon: Camera,
    tag: 'Event Coverage',
    image: '/images/albums/studio-camera.jpg',
    title: 'Om Photography Studio',
    desc: 'Full event photography and cinematography for weddings, pre-wedding shoots, engagements, portraits, and family celebrations — book directly online.',
    ctaLabel: 'Visit om-photography.in',
    href: 'https://om-photography.in/',
    external: true,
  },
];

const CRAFTSMANSHIP_POINTS = [
  {
    icon: Award,
    title: 'Archival Color-Accurate Prints',
    desc: 'Calibrated on our in-house production press for rich skin tones, deep blacks, and long-lasting clarity.',
  },
  {
    icon: Frame,
    title: 'Hand-Joined Mouldings & Mats',
    desc: 'Every frame corner is miter-cut, joined, and fitted with crisp mat boards and clean backing stands.',
  },
  {
    icon: ShieldCheck,
    title: 'Multi-Layer Breakage Protection',
    desc: 'Corner guards, thick bubble wrap, and sturdy corrugated outer boxes keep glass frames safe across India.',
  },
  {
    icon: Clock,
    title: 'Direct Lab Turnaround',
    desc: 'No middlemen or outsourcing — your photo moves straight from our design desk to printing and framing.',
  },
];

const HOW_TO_ORDER_STEPS = [
  {
    step: '01',
    icon: Frame,
    title: 'Pick a Frame or Open Studio',
    desc: 'Browse our Shop or open Customize Frames to start from wooden, oak, black, white, golden, or acrylic styles.',
  },
  {
    step: '02',
    icon: Palette,
    title: 'Choose Color & Mat',
    desc: 'Preview wood finishes and mat board colors (White, Black, Brown, Cream, Grey, or No Mat) live before ordering.',
  },
  {
    step: '03',
    icon: Ruler,
    title: 'Select Frame Size',
    desc: 'Choose standard sizes from 4×6 in up to 16×20 in with transparent live pricing updating instantly.',
  },
  {
    step: '04',
    icon: Upload,
    title: 'Upload & Position Photo',
    desc: 'Upload your photo to preview inside the frame instantly — drag, zoom, and rotate until the crop feels perfect.',
  },
  {
    step: '05',
    icon: ShoppingBag,
    title: 'Checkout & Live Tracking',
    desc: 'Get flat ₹100 all-in delivery + auto-applied SAVE50 (₹50 OFF), pay securely via Razorpay, and track every lab step.',
  },
];

const LAB_EQUIPMENT = [
  {
    num: '01',
    icon: Printer,
    name: 'AccurioPress C3070 Printing Press',
    detail: 'High-resolution color-calibrated production press for rich album spreads & photo prints.',
  },
  {
    num: '02',
    icon: Layers,
    name: 'Thermal Roll Laminator',
    detail: 'Protective matte, gloss, and silk lamination guarding prints against moisture and fading.',
  },
  {
    num: '03',
    icon: BookMarked,
    name: 'Album Joint Making Press',
    detail: 'Precision crease & press finishing for durable 100% layflat wedding albums.',
  },
  {
    num: '04',
    icon: Scissors,
    name: 'Heavy-Duty Hydraulic Paper Cutter',
    detail: 'Millimeter-accurate trimming for album spreads, prints, cards, and custom mats.',
  },
  {
    num: '05',
    icon: Sliders,
    name: 'Creasing & Scoring Machine',
    detail: 'Clean crack-free folds for hardcover album spines, brochures, and gift menus.',
  },
  {
    num: '06',
    icon: Box,
    name: 'Album Boxes & Sample Kits',
    detail: 'Leather and acrylic presentation boxes, calendar sets, and studio sample books.',
  },
];

export default function AboutPage() {
  return (
    <div className="bg-[#FAF7F2] min-h-screen text-[#20231F] pb-14 sm:pb-20">
      {/* 1. EDITORIAL HERO + REAL STUDIO & PRINTING LAB PHOTO */}
      <section className="relative overflow-hidden border-b border-[#EAE3D7] bg-gradient-to-b from-[#F3F7EE] via-[#FAF7F2] to-[#FAF7F2] h-[calc(100svh-64px)] min-h-[520px] max-h-[820px] flex flex-col sm:block sm:h-auto sm:min-h-0 sm:max-h-none">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#DCE8D1]/45 blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 -left-24 w-64 h-64 rounded-full bg-[#E9A52D]/10 blur-2xl pointer-events-none" />

        <div className="relative w-full max-w-[1320px] mx-auto px-3.5 sm:px-6 lg:px-8 pt-3 sm:pt-8 pb-3.5 sm:pb-12 flex-1 min-h-0 flex flex-col sm:block">
          {/* Breadcrumb */}
          <nav
            className="flex items-center gap-1.5 text-[11px] sm:text-xs text-[#6E6A63] mb-2.5 sm:mb-7 shrink-0"
            aria-label="Breadcrumb"
          >
            <Link href="/" className="inline-flex items-center gap-1 hover:text-[#183B2B]">
              <Home className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#A7A195]" />
            <span className="font-semibold text-[#183B2B]">About Us</span>
          </nav>

          <div className="flex-1 min-h-0 flex flex-col gap-3.5 lg:grid lg:grid-cols-12 lg:gap-10 lg:items-center">
            {/* Left Copy */}
            <div className="lg:col-span-5 space-y-2.5 sm:space-y-4 shrink-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 sm:px-3.5 sm:py-1 rounded-full bg-white border border-[#D4DFCC] text-[#183B2B] text-[9.5px] sm:text-[11px] font-bold uppercase tracking-wider shadow-sm">
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#E9A52D] shrink-0" />
                <span>Om Digital Printing Hub &amp; Studio</span>
              </span>

              <h1 className="font-heading text-[22px] sm:text-4xl lg:text-[44px] font-bold text-[#183B2B] leading-[1.16] sm:leading-[1.12] tracking-tight">
                Crafting Frames &amp;{' '}
                <span className="text-[#315B3C]">Heirloom</span>{' '}
                <br className="sm:hidden" />
                <span className="text-[#315B3C]">Memories</span> Under One Roof
              </h1>

              <p className="text-[12.5px] sm:text-[15px] text-[#55524C] leading-[1.48] sm:leading-relaxed">
                Based in <strong>Umaria, Madhya Pradesh</strong>, we unite our full-service
                photography studio with an in-house digital printing &amp; framing lab — crafting
                wedding albums and custom frames with personal care.
              </p>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2 pt-0.5 text-[10.5px] sm:text-[11.5px] text-[#2F3E33] font-semibold">
                <span className="inline-flex items-center justify-center sm:justify-start gap-1 sm:gap-1.5 bg-white border border-[#E2DDD3] px-2.5 py-1.5 sm:px-3 rounded-full shadow-sm min-w-0">
                  <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#183B2B] shrink-0" />
                  <span className="sm:hidden truncate">Purana Bus Stand</span>
                  <span className="hidden sm:inline">Purana Bus Stand, Umaria</span>
                </span>
                <span className="inline-flex items-center justify-center sm:justify-start gap-1 sm:gap-1.5 bg-white border border-[#E2DDD3] px-2.5 py-1.5 sm:px-3 rounded-full shadow-sm whitespace-nowrap">
                  <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#183B2B] shrink-0" />
                  <span className="sm:hidden">10 AM – 8 PM</span>
                  <span className="hidden sm:inline">10 AM – 8 PM (IST)</span>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 pt-1 sm:pt-2">
                <Link
                  href="/custom-frames"
                  className="inline-flex items-center justify-center gap-1.5 bg-[#183B2B] hover:bg-[#122D21] text-white text-[11.5px] sm:text-sm font-bold px-3.5 sm:px-6 py-2.5 sm:py-3 rounded-full transition-all shadow-md shadow-[#183B2B]/15 whitespace-nowrap"
                >
                  <span>Customize Frame</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                </Link>
                <a
                  href="https://om-photography.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-[#E8F0DB] border border-[#183B2B]/30 text-[#183B2B] text-[11.5px] sm:text-sm font-bold px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-full transition-colors whitespace-nowrap"
                >
                  <span>om-photography.in</span>
                  <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                </a>
              </div>
            </div>

            {/* Right Framed Studio Showcase — fills exact remaining mobile hero height */}
            <div className="lg:col-span-7 flex-1 min-h-0 flex flex-col sm:block">
              <div className="relative bg-white rounded-2xl sm:rounded-3xl border border-[#E2DDD3] p-1.5 sm:p-3 shadow-lg flex-1 min-h-0 flex flex-col sm:block">
                <div className="relative flex-1 min-h-[160px] sm:flex-none sm:aspect-[16/9] w-full rounded-xl sm:rounded-2xl overflow-hidden bg-[#ECE6DA]">
                  <img
                    src="/images/about-studio-lab.jpg"
                    alt="Om Digital Printing Hub inside view showing AccurioPress C3070 printing press, thermal roll laminator, hydraulic paper cutter, album joint making press, album boxes, and customer design counter"
                    className="w-full h-full object-cover object-center"
                  />
                  {/* Desktop gradient caption overlay */}
                  <div className="hidden sm:block absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F241A]/85 via-[#0F241A]/35 to-transparent p-5 text-white">
                    <div className="flex flex-wrap items-end justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#E9C46A]">
                          In-House Production Lab
                        </p>
                        <p className="text-sm font-bold">
                          Printing · Lamination · Binding · Album Boxes · Design Desk
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm border border-white/25 px-3 py-1 rounded-full text-[11px] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#E9C46A]" />
                        Direct Lab Quality
                      </span>
                    </div>
                  </div>
                </div>

                {/* Mobile clean caption strip below photo (keeps full lab image unobstructed) */}
                <div className="sm:hidden px-2 pt-2 pb-1 flex items-center justify-between gap-2 shrink-0">
                  <div className="min-w-0">
                    <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#315B3C]">
                      In-House Production Lab
                    </p>
                    <p className="text-[10.5px] font-semibold text-[#183B2B] truncate">
                      Printing · Lamination · Binding · Design Desk
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 bg-[#E8F0DB] text-[#183B2B] px-2 py-0.5 rounded-full text-[9.5px] font-bold shrink-0">
                    <CheckCircle2 className="w-3 h-3 text-[#315B3C]" />
                    Direct Lab
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1B. 4-CARD AT-A-GLANCE HIGHLIGHTS STRIP (Starts cleanly below hero on mobile) */}
      <section className="max-w-[1320px] mx-auto px-3.5 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.value}
                className="bg-white rounded-2xl border border-[#E6E0D5] px-3 py-2.5 sm:px-5 sm:py-4 flex items-center gap-2.5 sm:gap-3 shadow-sm"
              >
                <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl bg-[#E8F0DB] text-[#183B2B] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[12px] sm:text-[15px] font-extrabold text-[#183B2B] leading-tight truncate">
                    {item.value}
                  </p>
                  <p className="text-[10px] sm:text-[11.5px] text-[#6E6A63] leading-snug line-clamp-1 mt-0.5">
                    {item.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. OUR SERVICES (Photo-Header Cards) */}
      <section className="max-w-[1320px] mx-auto px-3.5 sm:px-6 lg:px-8 pt-8 sm:pt-14 pb-8 sm:pb-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-3 mb-4 sm:mb-8">
          <div className="max-w-2xl">
            <span className="inline-block text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#315B3C] mb-1 sm:mb-1.5">
              What We Do
            </span>
            <h2 className="font-heading text-[20px] sm:text-3xl font-bold text-[#183B2B] leading-tight tracking-tight">
              Complete Framing, Printing &amp; Photography Services
            </h2>
          </div>
          <Link
            href="/collections"
            className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-xs font-bold text-[#183B2B] hover:underline shrink-0 w-fit"
          >
            <span>Explore Full Shop</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
          {SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.title}
                className="group bg-white rounded-2xl border border-[#E6E0D5] overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-row sm:flex-col justify-between"
              >
                <div className="contents sm:block">
                  {/* Image: compact left thumb on mobile, top banner on sm+ */}
                  <div className="relative w-[112px] shrink-0 sm:w-full sm:aspect-[16/10] bg-[#ECE6DA] overflow-hidden">
                    <img
                      src={svc.image}
                      alt={svc.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                    <span className="hidden sm:inline-flex absolute top-3 left-3 items-center gap-1 bg-white/95 backdrop-blur-sm text-[#183B2B] text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                      <Icon className="w-3 h-3 shrink-0" />
                      <span>{svc.tag}</span>
                    </span>
                  </div>

                  {/* Mobile unified content + action column */}
                  <div className="flex-1 min-w-0 p-3 sm:p-5 flex flex-col justify-between sm:block">
                    <div>
                      <span className="sm:hidden inline-flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider text-[#315B3C] mb-0.5">
                        <Icon className="w-2.5 h-2.5 shrink-0" />
                        <span>{svc.tag}</span>
                      </span>
                      <h3 className="font-heading text-[13.5px] sm:text-base font-bold text-[#183B2B] leading-snug mb-1 sm:mb-1.5">
                        {svc.title}
                      </h3>
                      <p className="text-[11px] sm:text-[12px] text-[#5A5752] leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
                        {svc.desc}
                      </p>
                    </div>

                    <div className="mt-2 sm:hidden">
                      {svc.external ? (
                        <a
                          href={svc.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#183B2B] bg-[#F2F6EE] px-2.5 py-1 rounded-full whitespace-nowrap"
                        >
                          <span>{svc.ctaLabel}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ) : (
                        <Link
                          href={svc.href}
                          className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#183B2B] bg-[#F2F6EE] px-2.5 py-1 rounded-full whitespace-nowrap"
                        >
                          <span>{svc.ctaLabel}</span>
                          <ArrowRight className="w-3 h-3 shrink-0" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                {/* Desktop footer CTA */}
                <div className="hidden sm:block px-5 pb-5 pt-0">
                  {svc.external ? (
                    <a
                      href={svc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#183B2B] bg-[#F2F6EE] hover:bg-[#183B2B] hover:text-white px-3.5 py-2 rounded-full transition-colors whitespace-nowrap"
                    >
                      <span>{svc.ctaLabel}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  ) : (
                    <Link
                      href={svc.href}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#183B2B] bg-[#F2F6EE] hover:bg-[#183B2B] hover:text-white px-3.5 py-2 rounded-full transition-colors whitespace-nowrap"
                    >
                      <span>{svc.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. WHY CHOOSE OM FRAMES — CRAFTSMANSHIP SPLIT */}
      <section className="max-w-[1320px] mx-auto px-3.5 sm:px-6 lg:px-8 pb-8 sm:pb-14">
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E2DDD3] overflow-hidden shadow-md grid grid-cols-1 lg:grid-cols-12">
          {/* Left Visual Panel */}
          <div className="lg:col-span-5 relative bg-[#F2F0EB] flex flex-col">
            <div className="relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:flex-1 lg:min-h-[380px] overflow-hidden">
              <img
                src="/images/frames/profiles-row.jpg"
                alt="Om Frames handcrafted wood and metallic frame moulding profiles"
                className="w-full h-full object-cover object-center"
              />
              <div className="hidden lg:block absolute inset-0 bg-gradient-to-t from-[#122D21]/75 via-[#122D21]/10 to-transparent" />
              <div className="hidden lg:flex absolute bottom-5 left-5 right-5 bg-white/95 backdrop-blur-sm rounded-2xl p-3.5 border border-[#E2DDD3] shadow-lg items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#183B2B] text-[#E9C46A] flex items-center justify-center shrink-0 shadow-sm">
                  <Award className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-extrabold text-[#183B2B] leading-tight">
                    Handcrafted Quality Guarantee
                  </p>
                  <p className="text-[11px] text-[#5A5752] mt-0.5 truncate">
                    Every frame inspected before dispatch from our Umaria lab
                  </p>
                </div>
              </div>
            </div>

            {/* Mobile/tablet clean guarantee strip below photo (never covers frame profiles) */}
            <div className="lg:hidden px-3.5 py-2.5 bg-[#F4F8F1] border-t border-[#E1E8DB] flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#183B2B] text-[#E9C46A] flex items-center justify-center shrink-0">
                <Award className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[12px] font-extrabold text-[#183B2B] leading-tight">
                  Handcrafted Quality Guarantee
                </p>
                <p className="text-[10.5px] text-[#5A5752] truncate">
                  Every frame inspected before dispatch from our lab
                </p>
              </div>
            </div>
          </div>

          {/* Right Craftsmanship Content */}
          <div className="lg:col-span-7 p-4 sm:p-8 lg:p-10 flex flex-col justify-center bg-gradient-to-br from-white via-white to-[#F7FAF4]">
            <div className="mb-4 sm:mb-6">
              <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#315B3C] bg-[#EDF3E6] border border-[#D8E4CB] px-3 py-1 rounded-full mb-2">
                <Sparkles className="w-3 h-3 text-[#E9A52D]" />
                Why Families Trust Us
              </span>
              <h2 className="font-heading text-[21px] sm:text-3xl font-bold text-[#183B2B] leading-[1.18] tracking-tight">
                Built With Studio Craft,{' '}
                <span className="text-[#315B3C]">Not Mass-Market Shortcuts</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5">
              {CRAFTSMANSHIP_POINTS.map((pt, idx) => {
                const Icon = pt.icon;
                return (
                  <div
                    key={pt.title}
                    className="group rounded-2xl bg-white border border-[#E6E0D5] hover:border-[#BFD0B2] hover:shadow-md p-3.5 sm:p-4 transition-all flex items-start gap-3"
                  >
                    <div className="relative shrink-0">
                      <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#EEF5E7] group-hover:bg-[#183B2B] text-[#183B2B] group-hover:text-white flex items-center justify-center transition-colors shadow-sm">
                        <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                      </span>
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#183B2B] text-[#E9C46A] text-[8.5px] font-extrabold flex items-center justify-center ring-2 ring-white">
                        {idx + 1}
                      </span>
                    </div>

                    <div className="min-w-0 space-y-1">
                      <h3 className="text-[13px] sm:text-[13.5px] font-extrabold text-[#183B2B] leading-snug">
                        {pt.title}
                      </h3>
                      <p className="text-[11px] sm:text-[11.5px] text-[#5A5752] leading-relaxed">
                        {pt.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Subtle Bottom Trust Ribbon */}
            <div className="mt-4 sm:mt-5 pt-3.5 sm:pt-4 border-t border-[#EAE5DA] flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10.5px] sm:text-[11.5px] font-semibold text-[#315B3C]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                100% In-House QC
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                Corner-Guard Packing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                Direct Umaria Lab
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. HOW TO ORDER YOUR CUSTOMIZED FRAME */}
      <section className="max-w-[1320px] mx-auto px-3.5 sm:px-6 lg:px-8 pb-8 sm:pb-14">
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E2DDD3] p-4 sm:p-8 lg:p-9 shadow-md bg-gradient-to-b from-white to-[#FBFBF8]">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5 sm:mb-8">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#315B3C] bg-[#EDF3E6] border border-[#D8E4CB] px-3 py-1 rounded-full mb-2">
                <Sparkles className="w-3 h-3 text-[#E9A52D]" />
                How to Use Om Frames
              </span>
              <h2 className="font-heading text-[21px] sm:text-3xl font-bold text-[#183B2B] leading-tight tracking-tight">
                Order Your Customized Frame in{' '}
                <span className="text-[#315B3C]">5 Simple Steps</span>
              </h2>
            </div>
            <Link
              href="/custom-frames"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 bg-[#183B2B] hover:bg-[#122D21] text-white text-xs font-bold px-5 py-2.5 rounded-full transition-all whitespace-nowrap shrink-0 shadow-md shadow-[#183B2B]/15"
            >
              <span>Start Customizing Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Mobile Vertical Timeline Stepper (< lg) */}
          <div className="lg:hidden relative space-y-2.5">
            <div className="absolute left-[15px] top-5 bottom-5 w-[2px] bg-gradient-to-b from-[#183B2B] via-[#8AA67E] to-[#D6E3CC] pointer-events-none" />
            {HOW_TO_ORDER_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="relative flex items-start gap-3">
                  <span className="relative z-10 w-8 h-8 rounded-full bg-[#183B2B] text-[#E9C46A] text-[10.5px] font-extrabold flex items-center justify-center shrink-0 ring-4 ring-white shadow-sm mt-2">
                    {item.step}
                  </span>
                  <div className="flex-1 min-w-0 rounded-2xl bg-[#FAF8F4] border border-[#EAE3D7] px-3.5 py-2.5 flex items-start gap-2.5">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[12.5px] font-extrabold text-[#183B2B] leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-[#5A5752] leading-snug mt-0.5">{item.desc}</p>
                    </div>
                    <span className="w-8 h-8 rounded-xl bg-white border border-[#E2DDD3] text-[#315B3C] flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Connected 5-Column Horizontal Cards (lg+) */}
          <div className="hidden lg:block relative">
            <div className="absolute top-[30px] left-[9%] right-[9%] h-[2px] bg-gradient-to-r from-[#D7E3CE] via-[#183B2B]/50 to-[#D7E3CE] pointer-events-none" />
            <div className="grid grid-cols-5 gap-4 relative z-10">
              {HOW_TO_ORDER_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="group bg-[#FAF8F4] hover:bg-white border border-[#EAE3D7] hover:border-[#BFD0B2] hover:shadow-md rounded-2xl p-4 flex flex-col gap-3 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-9 h-9 rounded-full bg-[#183B2B] text-[#E9C46A] text-[11px] font-extrabold flex items-center justify-center shadow-sm ring-4 ring-white">
                        {item.step}
                      </span>
                      <span className="w-9 h-9 rounded-xl bg-white group-hover:bg-[#E8F0DB] border border-[#E2DDD3] group-hover:border-[#CFE0B8] text-[#315B3C] flex items-center justify-center transition-colors">
                        <Icon className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-[13.5px] font-extrabold text-[#183B2B] leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-[11.5px] text-[#5A5752] leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Clean Assurance Pill Strip */}
          <div className="mt-5 sm:mt-7 pt-4 sm:pt-5 border-t border-[#EFEAE2] space-y-3">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5 text-[10.5px] sm:text-[11.5px]">
              <div className="flex items-center gap-2 rounded-xl bg-[#F4F8F1] border border-[#E0E8D9] px-2.5 py-2 sm:px-3 sm:py-2.5 text-[#183B2B] font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#315B3C] shrink-0" />
                <span className="leading-tight">Flat ₹100 all-in Delivery, Packing &amp; GST</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#F4F8F1] border border-[#E0E8D9] px-2.5 py-2 sm:px-3 sm:py-2.5 text-[#183B2B] font-semibold">
                <BadgePercent className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#315B3C] shrink-0" />
                <span className="leading-tight">Extra ₹50 OFF auto-applied (SAVE50)</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#F4F8F1] border border-[#E0E8D9] px-2.5 py-2 sm:px-3 sm:py-2.5 text-[#183B2B] font-semibold">
                <Package className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#315B3C] shrink-0" />
                <span className="leading-tight">Delivery target within 1 week</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#F4F8F1] border border-[#E0E8D9] px-2.5 py-2 sm:px-3 sm:py-2.5 text-[#183B2B] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#315B3C] shrink-0" />
                <span className="leading-tight">Razorpay secured online checkout</span>
              </div>
            </div>

            <div className="flex justify-center sm:justify-end">
              <Link
                href="/account"
                className="inline-flex items-center gap-1 text-[11.5px] sm:text-xs font-bold text-[#183B2B] hover:underline"
              >
                <span>Sign in for order tracking &amp; wishlist</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. INSIDE OUR IN-HOUSE PRINTING LAB */}
      <section className="max-w-[1320px] mx-auto px-3.5 sm:px-6 lg:px-8 pb-8 sm:pb-14">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#EEF3E6] via-[#EBF0E2] to-[#E2EAD5] rounded-2xl sm:rounded-3xl border border-[#D3DEC3] p-4 sm:p-8 lg:p-10 shadow-sm">
          <div className="hidden sm:block absolute -right-20 -top-20 w-64 h-64 rounded-full bg-white/40 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-4 sm:mb-7">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#315B3C] bg-white/90 border border-[#CFDCB9] px-3 py-1 rounded-full mb-2 shadow-sm">
                <Printer className="w-3 h-3 text-[#183B2B]" />
                In-House Technology
              </span>
              <h2 className="font-heading text-[21px] sm:text-3xl font-bold text-[#183B2B] leading-tight tracking-tight">
                Equipment Behind Every{' '}
                <span className="text-[#315B3C]">Print &amp; Album</span>
              </h2>
              <p className="text-[11.5px] sm:text-sm text-[#43503F] mt-1.5 leading-relaxed">
                We own and operate our complete printing, lamination, creasing, cutting, and binding
                workflow — ensuring sharp color accuracy and consistent finishing.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 bg-white border border-[#C9D7B6] text-[#183B2B] text-[10.5px] sm:text-[11px] font-bold px-3 sm:px-3.5 py-1.5 rounded-full w-fit shrink-0 shadow-sm">
              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#E9A52D]" />
              6 Core Production Machines
            </span>
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
            {LAB_EQUIPMENT.map((eq) => {
              const Icon = eq.icon;
              return (
                <div
                  key={eq.name}
                  className="group bg-white rounded-2xl border border-[#D8E2C8] hover:border-[#A8BF90] p-3.5 sm:p-5 shadow-sm hover:shadow-md transition-all flex items-start gap-3 sm:gap-3.5"
                >
                  <div className="relative shrink-0">
                    <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-[#EEF5E7] group-hover:bg-[#183B2B] text-[#183B2B] group-hover:text-white flex items-center justify-center transition-colors shadow-sm">
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <span className="absolute -top-1.5 -right-1.5 px-1 h-4 min-w-[18px] rounded-full bg-[#183B2B] text-[#E9C46A] text-[8.5px] font-mono font-extrabold flex items-center justify-center ring-2 ring-white">
                      {eq.num}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[12.5px] sm:text-[13.5px] font-extrabold text-[#183B2B] leading-snug">
                      {eq.name}
                    </h3>
                    <p className="text-[11px] sm:text-[11.5px] text-[#5A5752] leading-snug sm:leading-relaxed mt-1">
                      {eq.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. OM PHOTOGRAPHY STUDIO & VISIT US CTA */}
      <section className="max-w-[1320px] mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden bg-[#183B2B] rounded-2xl sm:rounded-3xl p-5 sm:p-10 text-white shadow-lg border border-[#244E3B]">
          <div className="absolute -right-16 -top-20 w-72 h-72 rounded-full bg-[#E9A52D]/15 blur-3xl pointer-events-none" />
          <div className="absolute -left-20 -bottom-24 w-72 h-72 rounded-full bg-[#4A8B64]/20 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-xl space-y-3">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#E9C46A]">
                <Camera className="w-3.5 h-3.5" />
                Om Photography Studio · Umaria, MP
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold leading-snug">
                Planning a Wedding or Special Event?
              </h2>
              <p className="text-xs sm:text-sm text-[#DFE6DA] leading-relaxed">
                Beyond framing and album printing, our photography team covers weddings, pre-wedding
                shoots, candid &amp; cinematic films, portraits, and family celebrations. Visit our
                studio or book online.
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-[11.5px] text-[#CBE0D2]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#E9C46A]" />
                  Purana Bus Stand, Station Road, Umaria
                </span>
                <a
                  href="tel:+916265303386"
                  className="inline-flex items-center gap-1.5 hover:text-white font-semibold"
                >
                  <Phone className="w-3.5 h-3.5 text-[#E9C46A]" />
                  +91 62653 03386
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0 w-full lg:w-auto">
              <a
                href="https://om-photography.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-[#E9A52D] hover:bg-[#d89421] text-[#183B2B] text-xs sm:text-sm font-extrabold px-5 sm:px-6 py-3 rounded-full transition-colors whitespace-nowrap"
              >
                <span>Book Event</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <Link
                href="/contact"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-semibold px-5 py-3 rounded-full transition-colors whitespace-nowrap"
              >
                <span>Contact Studio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 bg-white/5 hover:bg-white/15 border border-white/15 text-[#E2ECE5] text-xs font-semibold px-4 py-3 rounded-full transition-colors whitespace-nowrap"
              >
                <MapPin className="w-3.5 h-3.5 text-[#E9C46A]" />
                <span>Directions</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
