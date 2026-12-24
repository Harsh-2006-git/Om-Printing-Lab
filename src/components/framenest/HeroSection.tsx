'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight, ImagePlus } from 'lucide-react';

interface HeroSlide {
  badge: string;
  title: string;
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
      className="relative w-full h-full flex flex-col overflow-hidden border-b border-[#E6E1D8] transition-colors duration-500"
      style={{ backgroundColor: slide.wallBg || '#EFE8DC' }}
    >
      <div className="relative w-full flex-1 min-h-[300px] lg:min-h-0 flex items-center">
        {slide.fullBleed ? (
          /* Slide 1: Keep hero-main.jpg full-bleed with its real natural plaster sunlight */
          <img
            key={slide.image}
            src={slide.image}
            alt={slide.title}
            className="absolute inset-0 w-full h-full object-cover object-[50%_42%]"
          />
        ) : (
          /* Slides 1–4: Blurred same-image wall backdrop + sharp uncropped photo on the right -> zero seam anywhere */
          <>
            {/* Pixel-matched blurred background from the exact same image so tones match on left, right, top & bottom */}
            <img
              key={`${slide.image}-bg`}
              src={slide.image}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover object-center scale-110 blur-3xl opacity-95 pointer-events-none"
            />
            {/* Gentle sunlit plaster warmth + soft top-left corner shadow & subtle diagonal sunbeam */}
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

            {/* Sharp full-height uncropped photo seamlessly feathered on both sides */}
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

            {/* Mobile fallback full-bleed with light fade */}
            <div className="md:hidden absolute inset-0">
              <img
                key={`${slide.image}-m`}
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover object-right opacity-35"
              />
            </div>
          </>
        )}

        {/* Content */}
        <div className="relative z-10 w-full max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-8 lg:py-6">
          <div className="max-w-lg lg:max-w-[500px]">
            <span className="inline-block px-3.5 py-1 rounded-full border border-[#315B3C]/40 bg-white/80 text-[#183B2B] text-[11px] font-semibold tracking-wide mb-4">
              {slide.badge}
            </span>

            <h1 className="font-heading text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#183B2B] leading-[1.12] tracking-tight mb-3.5">
              {slide.title}
            </h1>

            <p className="text-sm sm:text-[15px] text-[#2F332C] leading-relaxed max-w-md mb-6 font-medium">
              {slide.description}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={slide.primaryHref}
                className="inline-flex items-center gap-2 bg-[#183B2B] hover:bg-[#122D21] text-white text-xs sm:text-sm font-semibold px-6 py-3 rounded-full transition-all shadow-soft"
              >
                <span>{slide.primaryLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/custom-frames"
                className="inline-flex items-center gap-2 bg-white/85 hover:bg-white border border-[#183B2B]/50 text-[#183B2B] text-xs sm:text-sm font-semibold px-5 py-3 rounded-full transition-all"
              >
                <ImagePlus className="w-4 h-4" />
                <span>Customize Your Frame</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Left / Right Arrows */}
        <button
          type="button"
          onClick={() => setActive((p) => (p - 1 + SLIDES.length) % SLIDES.length)}
          aria-label="Previous slide"
          className="hidden sm:flex absolute left-3 lg:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#183B2B] items-center justify-center shadow-soft transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setActive((p) => (p + 1) % SLIDES.length)}
          aria-label="Next slide"
          className="hidden sm:flex absolute right-3 lg:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#183B2B] items-center justify-center shadow-soft transition-all"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Pagination Dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActive(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                active === idx ? 'w-5 bg-[#183B2B]' : 'w-2 bg-white/85 hover:bg-white'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
