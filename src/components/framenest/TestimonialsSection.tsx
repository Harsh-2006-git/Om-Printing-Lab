'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, Star, ChevronLeft, ChevronRight, BadgeCheck } from 'lucide-react';
import { TESTIMONIALS } from '@/data/testimonials';

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export const TestimonialsSection: React.FC = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragRef = useRef({ active: false, startX: 0, startScroll: 0 });

  // Doubled list creates an invisible seamless horizontal loop
  const loopedTestimonials = [...TESTIMONIALS, ...TESTIMONIALS];

  const pauseTemporarily = (ms = 1800) => {
    pausedRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      pausedRef.current = false;
    }, ms);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const speed = 0.55; // smooth readable speed (px per frame)

    const step = () => {
      if (el && !pausedRef.current && !dragRef.current.active) {
        el.scrollLeft += speed;
        const half = el.scrollWidth / 2;
        if (half > 0 && el.scrollLeft >= half) {
          el.scrollLeft -= half;
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const handleManualScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const half = el.scrollWidth / 2;
    if (half <= 0) return;
    // Keep manual backward/forward scroll looping seamlessly too
    if (el.scrollLeft >= half) {
      el.scrollLeft -= half;
    }
  };

  const scrollByCards = (dir: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    pauseTemporarily(2500);
    const amount = Math.max(290, el.clientWidth * 0.72);
    if (dir === 'left' && el.scrollLeft <= 10) {
      el.scrollLeft = el.scrollWidth / 2;
    }
    el.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    dragRef.current = {
      active: true,
      startX: e.pageX - el.offsetLeft,
      startScroll: el.scrollLeft,
    };
    pausedRef.current = true;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    scrollRef.current.scrollLeft = dragRef.current.startScroll - (x - dragRef.current.startX);
  };

  const endMouseDrag = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    pauseTemporarily(1500);
  };

  return (
    <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-10 sm:pb-12">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-4 sm:mb-5">
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#20231F] tracking-tight">
          What Our <span className="text-[#315B3C]">Customers Say</span>
        </h2>
        <Link
          href="/product/premium-wooden-frame"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#20231F] hover:text-[#183B2B] transition-colors whitespace-nowrap"
        >
          <span className="sm:hidden">More Reviews</span>
          <span className="hidden sm:inline">Read More Reviews</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Horizontal Auto-Scrolling + Swipe/Drag Track */}
      <div className="relative">
        <button
          type="button"
          onClick={() => scrollByCards('left')}
          aria-label="Previous review"
          className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-[#E6E1D8] hover:border-[#183B2B] hover:bg-[#183B2B] hover:text-white text-[#183B2B] items-center justify-center shadow-soft transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div
          ref={scrollRef}
          onScroll={handleManualScroll}
          onMouseEnter={() => {
            pausedRef.current = true;
          }}
          onMouseLeave={() => {
            dragRef.current.active = false;
            pausedRef.current = false;
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={endMouseDrag}
          onTouchStart={() => {
            pausedRef.current = true;
          }}
          onTouchEnd={() => pauseTemporarily(2000)}
          className="flex gap-3.5 sm:gap-5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 py-1.5 cursor-grab active:cursor-grabbing select-none"
        >
          {loopedTestimonials.map((t, idx) => (
            <div
              key={`${t.id}-${idx}`}
              className="relative shrink-0 w-[82vw] max-w-[320px] sm:w-[340px] lg:w-[400px] lg:max-w-none bg-white rounded-2xl border border-[#EFEAE2] shadow-soft p-4 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5 sm:space-y-3">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: t.rating }).map((_, starIdx) => (
                    <Star
                      key={starIdx}
                      className="w-3.5 h-3.5 fill-[#E9A52D] text-[#E9A52D]"
                    />
                  ))}
                </div>

                <p className="text-[12.5px] sm:text-[13px] text-[#3F423C] leading-relaxed">
                  &ldquo;{t.review}&rdquo;
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#F0ECE4]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-full bg-[#E8F0DB] border border-[#D4E2BE] text-[#183B2B] text-xs font-bold flex items-center justify-center shrink-0">
                    {getInitials(t.name)}
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-[#20231F] leading-tight truncate">
                      {t.name}
                    </h4>
                    <p className="text-[10.5px] text-[#77736D] truncate">
                      {t.city} · {t.date}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#315B3C] bg-[#EAF1DF] px-2 py-0.5 rounded-full shrink-0">
                  <BadgeCheck className="w-3 h-3" />
                  Verified
                </span>
              </div>

              <span
                className="absolute top-3.5 right-4 font-serif text-4xl leading-none text-[#DAE5CB] select-none pointer-events-none"
                aria-hidden="true"
              >
                &ldquo;
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollByCards('right')}
          aria-label="Next review"
          className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-[#E6E1D8] hover:border-[#183B2B] hover:bg-[#183B2B] hover:text-white text-[#183B2B] items-center justify-center shadow-soft transition-all"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
