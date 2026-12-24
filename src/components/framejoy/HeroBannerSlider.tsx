'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { 
  ArrowRight, 
  ChevronLeft, 
  ChevronRight, 
  Truck, 
  ShieldCheck, 
  RotateCcw,
  Sparkles,
  Layers,
  Palette,
  Heart
} from 'lucide-react';

interface SlideData {
  id: number;
  badge: string;
  badgeIcon: React.ElementType;
  titleLine1: string;
  titleGradient: string;
  description: string;
  ctaText: string;
  ctaHref: string;
  image: string;
  benefits: {
    icon: React.ElementType;
    title: string;
    subtitle: string;
  }[];
}

const SLIDES: SlideData[] = [
  {
    id: 1,
    badge: 'Custom Frames • Photo Prints • Wall Decor',
    badgeIcon: Sparkles,
    titleLine1: 'Custom Photo Frames',
    titleGradient: '& Prints',
    description: 'Turn your memories into beautiful frames — perfect for home, gifts & more!',
    ctaText: 'Shop Now',
    ctaHref: '/custom-frames',
    image: '/images/hero-banner-1-couple.jpg',
    benefits: [
      {
        icon: Truck,
        title: 'Free Delivery',
        subtitle: 'Across India',
      },
      {
        icon: ShieldCheck,
        title: 'Premium Quality',
        subtitle: 'Frames',
      },
      {
        icon: RotateCcw,
        title: 'Easy Returns',
        subtitle: '& Refunds',
      },
    ],
  },
  {
    id: 2,
    badge: 'Nature & Scenics • Canvas Prints',
    badgeIcon: Palette,
    titleLine1: 'Scenic Landscape Art',
    titleGradient: '& Wall Decor',
    description: 'Breathtaking mountain lake vistas, vibrant sunflower prints, and inspiring wall decor.',
    ctaText: 'Explore Canvas',
    ctaHref: '/collections?category=canvas',
    image: '/images/hero-banner-2-lake-dock.jpg',
    benefits: [
      {
        icon: Truck,
        title: 'Free Delivery',
        subtitle: 'All Postal Codes',
      },
      {
        icon: ShieldCheck,
        title: '12-Color Giclée',
        subtitle: 'Never Fades',
      },
      {
        icon: RotateCcw,
        title: 'Solid Timber',
        subtitle: 'Deep Joinery',
      },
    ],
  },
  {
    id: 3,
    badge: 'Multi-Photo Sets • Milestone Collages',
    badgeIcon: Layers,
    titleLine1: 'Handcrafted Collage Grids',
    titleGradient: '& Sets',
    description: 'Celebrate milestone journeys, family gatherings, and wedding memories in cohesive 9-photo gallery frames.',
    ctaText: 'Build Collage',
    ctaHref: '/collections?category=collage',
    image: '/images/hero-banner-3-collage.jpg',
    benefits: [
      {
        icon: Truck,
        title: 'Safe Packaging',
        subtitle: 'Zero Breakage',
      },
      {
        icon: ShieldCheck,
        title: 'Museum Mat Board',
        subtitle: 'Acid-Free Cotton',
      },
      {
        icon: RotateCcw,
        title: 'Doorstep Returns',
        subtitle: '7-Day Guarantee',
      },
    ],
  },
  {
    id: 4,
    badge: 'Modern Typography • Minimalist Botanicals',
    badgeIcon: Heart,
    titleLine1: 'Aesthetic Good Vibes',
    titleGradient: '& Wall Framing',
    description: 'Positive typography artwork, elegant botanical monstera leaves, and heart motifs to brighten any corner.',
    ctaText: 'Shop Wall Decor',
    ctaHref: '/collections?category=gallery-wall',
    image: '/images/hero-banner-4-good-vibes.jpg',
    benefits: [
      {
        icon: Truck,
        title: 'Express Shipping',
        subtitle: '48-Hour Dispatch',
      },
      {
        icon: ShieldCheck,
        title: 'Clarity Glass',
        subtitle: '99% UV Shield',
      },
      {
        icon: RotateCcw,
        title: 'Ready to Hang',
        subtitle: 'Hardware Included',
      },
    ],
  },
];

export const HeroBannerSlider: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  }, []);

  // Automatic carousel rotation (every 5 seconds)
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      nextSlide();
    }, 5000);
    return () => clearInterval(interval);
  }, [nextSlide, isPaused]);

  const slide = SLIDES[currentSlide];
  const BadgeIcon = slide.badgeIcon;

  return (
    <div 
      className="relative w-full h-full flex-1 flex flex-col justify-center bg-[#FAF7F2] overflow-hidden select-none border-b border-amber-100/40"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Content Layer: Left Text + Right Scaled-Down Image Container */}
      <div className="relative w-full h-full flex flex-col md:flex-row items-center justify-between z-10">
        
        {/* LEFT CONTENT */}
        <div className="w-full md:w-[48%] lg:w-[46%] xl:w-[44%] flex flex-col justify-center py-4 lg:py-6 pl-6 sm:pl-10 md:pl-12 lg:pl-16 xl:pl-24 2xl:pl-32 pr-4 sm:pr-6">
          
          {/* Small Badge */}
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#EFE8FC] border border-[#E0D3F8] text-[#7138C8] text-xs font-semibold w-fit mb-3 shadow-sm animate-in fade-in duration-300">
            <BadgeIcon className="w-3.5 h-3.5 text-[#7138C8]" />
            <span>{slide.badge}</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-3xl sm:text-4xl lg:text-[44px] xl:text-[50px] 2xl:text-[54px] font-extrabold text-[#15172D] tracking-tight leading-[1.12] mb-3">
            {slide.titleLine1}{' '}
            <span className="bg-gradient-to-r from-[#7138C8] via-[#8B5CF6] to-[#A855F7] bg-clip-text text-transparent font-black block sm:inline">
              {slide.titleGradient}
            </span>
          </h1>

          {/* Description */}
          <p className="text-sm sm:text-base lg:text-lg text-gray-700 font-medium leading-relaxed max-w-lg mb-5 lg:mb-6 line-clamp-2 sm:line-clamp-none">
            {slide.description}
          </p>

          {/* Purple Shop Now Button */}
          <div className="flex items-center gap-4 mb-5 lg:mb-7">
            <Link
              href={slide.ctaHref}
              className="inline-flex items-center justify-center gap-2 bg-[#7138C8] hover:bg-[#5E2CA5] text-white text-sm sm:text-base font-semibold px-7 sm:px-8 py-3 sm:py-3.5 rounded-full shadow-purple hover:shadow-lg transition-all duration-200 active:scale-95 group"
            >
              <span>{slide.ctaText}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Three Service Benefits with subtle vertical dividers */}
          <div className="pt-3.5 border-t border-gray-300/80 flex items-center justify-between gap-2 max-w-lg">
            {slide.benefits.map((benefit, bIdx) => {
              const BIcon = benefit.icon;
              return (
                <React.Fragment key={bIdx}>
                  <div className="flex items-center gap-2.5 group">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#EFE8FC] flex items-center justify-center text-[#7138C8] shrink-0">
                      <BIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs sm:text-[13px] font-bold text-[#15172D] leading-tight">
                        {benefit.title}
                      </span>
                      <span className="text-[11px] sm:text-xs text-gray-600 font-medium">
                        {benefit.subtitle}
                      </span>
                    </div>
                  </div>
                  {bIdx < slide.benefits.length - 1 && (
                    <div className="h-6 w-px bg-gray-300 hidden sm:block" aria-hidden="true" />
                  )}
                </React.Fragment>
              );
            })}
          </div>

        </div>

        {/* RIGHT CONTENT: Elegantly Proportioned Scaled-Down Lifestyle Image Container */}
        <div className="w-full md:w-[52%] lg:w-[54%] xl:w-[56%] h-full flex items-center justify-end pr-4 sm:pr-8 md:pr-10 lg:pr-14 xl:pr-20 py-3 sm:py-4 lg:py-6">
          <div className="relative w-full max-w-[540px] sm:max-w-[600px] md:max-w-[650px] lg:max-w-[720px] xl:max-w-[780px] h-[260px] sm:h-[310px] md:h-[350px] lg:h-[400px] xl:h-[430px] rounded-2xl md:rounded-3xl overflow-hidden shadow-card border border-amber-200/50 bg-[#FAF7F2]">
            <img
              key={slide.image}
              src={slide.image}
              alt={slide.titleLine1}
              loading="eager"
              fetchPriority="high"
              decoding="sync"
              className="w-full h-full object-cover object-right animate-in fade-in duration-300"
            />
          </div>
        </div>

      </div>

      {/* Background prefetch cache for instant top-priority loading of all slide images */}
      <div className="hidden" aria-hidden="true">
        {SLIDES.map((s) => (
          <img key={s.id} src={s.image} alt="" loading="eager" fetchPriority="high" />
        ))}
      </div>

      {/* LEFT / RIGHT Slider Navigation Arrows on outer desktop edges */}
      <button
        onClick={prevSlide}
        aria-label="Previous Slide"
        className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-gray-700 hover:text-[#7138C8] shadow-lg flex items-center justify-center transition-all duration-200 z-20 active:scale-90 hover:scale-105"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={nextSlide}
        aria-label="Next Slide"
        className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-gray-700 hover:text-[#7138C8] shadow-lg flex items-center justify-center transition-all duration-200 z-20 active:scale-90 hover:scale-105"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Four Pagination Dots at Bottom Center */}
      <div className="absolute bottom-2 sm:bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
        {SLIDES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlide(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-1.5 sm:h-2 transition-all duration-300 rounded-full ${
              currentSlide === idx
                ? 'w-5 sm:w-6 bg-[#7138C8]'
                : 'w-1.5 sm:w-2 bg-gray-300 hover:bg-gray-400'
            }`}
          />
        ))}
      </div>

    </div>
  );
};
