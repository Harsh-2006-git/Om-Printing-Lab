'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight, ImagePlus } from 'lucide-react';

interface HeroSlide {
  badge: string;
  title: string;
  mobileLines: [string, string];
  description: string;
  image: string;
  fullBleed?: boolean;
  wallBg?: string;
  primaryHref: string;
  primaryLabel: string;
}

const SLIDES: HeroSlide[] = [
  {
    badge: 'Handcrafted Solid Timber',
    title: 'Timeless Wooden Frames Made to Last',
    mobileLines: ['Timeless Wooden Frames', 'Made to Last'],
    description:
      'Archival printing and kiln-dried oak joinery delivered safely to your doorstep.',
    image: '/images/framenest/hero-main.jpg',
    fullBleed: false,
    wallBg: '#E7E0D3',
    primaryHref: '/collections?category=wooden',
    primaryLabel: 'Explore Wooden',
  },
  {
    badge: 'Turn Your Memories Into Art',
    title: 'Beautiful Photo Frames for Every Moment',
    mobileLines: ['Beautiful Photo Frames', 'for Every Moment'],
    description:
      'Shop premium frames or create custom ones with your favorite photos.',
    image: '/images/framenest/hero-slide-2.jpg',
    fullBleed: false,
    wallBg: '#E6DED0',
    primaryHref: '/collections',
    primaryLabel: 'Shop Collection',
  },
  {
    badge: 'Tell Your Story Together',
    title: 'Curated Gallery Walls & Collage Sets',
    mobileLines: ['Curated Gallery Walls &', 'Collage Sets'],
    description:
      'Arrange wedding, travel, and family snapshots into balanced wall layouts.',
    image: '/images/framenest/hero-slide-3.jpg',
    fullBleed: false,
    wallBg: '#EAE3D7',
    primaryHref: '/collections?category=collage',
    primaryLabel: 'Shop Collages',
  },
  {
    badge: 'Custom Studio Online',
    title: 'Upload, Customize & Preview in Seconds',
    mobileLines: ['Upload, Customize &', 'Preview in Seconds'],
    description:
      'Choose moulding color, mat border, and glass finish with instant preview.',
    image: '/images/framenest/hero-slide-4.jpg',
    fullBleed: false,
    wallBg: '#E9E2D5',
    primaryHref: '/custom-frames',
    primaryLabel: 'Start Customizing',
  },
];

export const HeroSection: React.FC = () => {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(id);
  }, []);

  const slide = SLIDES[active];

  return (
    <section
      className="relative w-full flex-1 h-full flex flex-col overflow-hidden border-b border-[#E6E1D8] transition-colors duration-500"
      style={{ backgroundColor: slide.wallBg || '#EFE8DC' }}
    >
      {/* ── MOBILE ONLY (< md): Stacked layout — fits completely with Categories inside 1 viewport ── */}
      <div className="md:hidden flex flex-col flex-1 min-h-0 w-full bg-[#EFE9DF] overflow-hidden">
        {/* 1. Heading (fixed 2 lines), details & 2 CTA buttons in 1 row */}
        <div className="px-4 pt-3 pb-2 text-left relative z-10 shrink-0">
          <span className="inline-block px-3 py-0.5 rounded-full border border-[#315B3C]/25 bg-white/90 text-[#183B2B] text-[10.5px] font-semibold tracking-wide mb-1.5">
            {slide.badge}
          </span>

          <h1 className="font-heading text-[clamp(25px,7.2vw,32px)] sm:text-[32px] leading-[1.15] font-bold text-[#183B2B] tracking-tight mb-3 w-full">
            <span className="block whitespace-nowrap">{slide.mobileLines[0]}</span>
            <span className="block whitespace-nowrap">{slide.mobileLines[1]}</span>
          </h1>

          <p className="text-[12px] sm:text-[13px] text-[#3F433B] leading-snug mb-3.5 font-medium line-clamp-2">
            {slide.description}
          </p>

          <div className="grid grid-cols-2 gap-2 w-full">
            <Link
              href={slide.primaryHref}
              className="inline-flex items-center justify-center gap-1 bg-[#183B2B] hover:bg-[#122D21] text-white text-[11.5px] sm:text-[12.5px] font-semibold px-2.5 py-2 rounded-full transition-all shadow-soft whitespace-nowrap overflow-hidden"
            >
              <span className="truncate">
                {slide.primaryLabel === 'Start Customizing' ? 'Customize Now' : slide.primaryLabel}
              </span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>

            {slide.primaryHref === '/custom-frames' ? (
              <Link
                href="/collections"
                className="inline-flex items-center justify-center gap-1 bg-white border border-[#183B2B]/35 text-[#183B2B] text-[11.5px] sm:text-[12.5px] font-semibold px-2.5 py-2 rounded-full transition-all whitespace-nowrap overflow-hidden"
              >
                <span className="truncate">Shop Frames</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            ) : (
              <Link
                href="/custom-frames"
                className="inline-flex items-center justify-center gap-1 bg-white border border-[#183B2B]/35 text-[#183B2B] text-[11.5px] sm:text-[12.5px] font-semibold px-2.5 py-2 rounded-full transition-all whitespace-nowrap overflow-hidden"
              >
                <ImagePlus className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Customize Frame</span>
              </Link>
            )}
          </div>
        </div>

        {/* 2. Scrolling image banner — auto-sizes to fill remaining viewport height cleanly */}
        <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-[#EFE9DF]">
          <img
            key={`${slide.image}-mobile`}
            src={slide.image}
            alt={slide.title}
            className="absolute inset-0 w-full h-full object-cover object-[76%_50%] transition-opacity duration-500"
          />

          {/* Seamless top blend from #EFE9DF text block into photo */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[#EFE9DF] via-[#EFE9DF]/50 to-transparent pointer-events-none"
          />

          {/* Seamless bottom blend from photo into #FAF7F2 page background */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#FAF7F2] via-[#FAF7F2]/40 to-transparent pointer-events-none"
          />

          {/* Subtle left edge feather so frame sits naturally centered */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#EFE9DF]/45 to-transparent pointer-events-none"
          />

          {/* Compact mobile pagination dots */}
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 bg-[#183B2B]/25 backdrop-blur-sm px-2.5 py-1 rounded-full">
            {SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActive(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all ${active === idx ? 'w-5 bg-[#183B2B]' : 'w-1.5 bg-white/80'
                  }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ── DESKTOP / TABLET (md+): Exact original hero — 100% UNCHANGED ── */}
      <div className="hidden md:flex relative w-full flex-1 min-h-[300px] lg:min-h-0 items-center">
        {slide.fullBleed ? (
          <img
            key={slide.image}
            src={slide.image}
            alt={slide.title}
            className="absolute inset-0 w-full h-full object-cover object-[50%_42%]"
          />
        ) : (
          <>
            <img
              key={`${slide.image}-bg`}
              src={slide.image}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover object-center scale-110 blur-3xl opacity-95 pointer-events-none"
            />
            <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
              <div className="absolute inset-0 bg-gradient-to-r from-[#E6DDD0]/45 via-[#ECE5D9]/25 to-transparent" />
              <div
                className="absolute -top-20 -left-24 w-[440px] h-[440px] rounded-full opacity-40"
                style={{
                  background:
                    'radial-gradient(ellipse at 35% 35%, rgba(112,96,76,0.48) 0%, rgba(146,130,108,0.18) 52%, transparent 76%)',
                  filter: 'blur(22px)',
                }}
              />
              <div
                className="absolute -top-1/3 left-[10%] w-[260px] h-[170%] opacity-45"
                style={{
                  background:
                    'linear-gradient(to right, transparent 0%, rgba(255,249,235,0.8) 40%, rgba(255,246,225,0.5) 62%, transparent 100%)',
                  transform: 'rotate(26deg)',
                  filter: 'blur(26px)',
                }}
              />
            </div>

            <div
              className="hidden md:flex absolute inset-y-0 right-0 md:-translate-x-[3%] lg:-translate-x-[6%] h-full w-auto max-w-[82%] items-center justify-end pointer-events-none overflow-hidden"
              style={{
                maskImage:
                  'linear-gradient(to right, transparent 0%, black 38%, black 88%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, black 38%, black 88%, transparent 100%)',
              }}
            >
              <img
                key={slide.image}
                src={slide.image}
                alt={slide.title}
                className="h-full w-auto max-w-none object-contain object-right"
              />
            </div>
          </>
        )}

        <div className="relative z-10 w-full max-w-[1380px] mx-auto px-10 lg:px-14 py-8 lg:py-6">
          <div className="max-w-lg lg:max-w-[500px]">
            <span className="inline-block px-3.5 py-1 rounded-full border border-[#315B3C]/40 bg-white/80 text-[#183B2B] text-[11px] font-semibold tracking-wide mb-4">
              {slide.badge}
            </span>

            <h1 className="font-heading text-4xl lg:text-[44px] font-bold text-[#183B2B] leading-[1.12] tracking-tight mb-3.5">
              {slide.title}
            </h1>

            <p className="text-[15px] text-[#2F332C] leading-relaxed max-w-md mb-6 font-medium">
              {slide.description}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={slide.primaryHref}
                className="inline-flex items-center gap-2 bg-[#183B2B] hover:bg-[#122D21] text-white text-sm font-semibold px-6 py-3 rounded-full transition-all shadow-soft"
              >
                <span>{slide.primaryLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/custom-frames"
                className="inline-flex items-center gap-2 bg-white/85 hover:bg-white border border-[#183B2B]/50 text-[#183B2B] text-sm font-semibold px-5 py-3 rounded-full transition-all"
              >
                <ImagePlus className="w-4 h-4" />
                <span>Customize Your Frame</span>
              </Link>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActive((p) => (p - 1 + SLIDES.length) % SLIDES.length)}
          aria-label="Previous slide"
          className="flex absolute left-3 lg:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#183B2B] items-center justify-center shadow-soft transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setActive((p) => (p + 1) % SLIDES.length)}
          aria-label="Next slide"
          className="flex absolute right-3 lg:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#183B2B] items-center justify-center shadow-soft transition-all"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActive(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${active === idx ? 'w-5 bg-[#183B2B]' : 'w-2 bg-white/85 hover:bg-white'
                }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
