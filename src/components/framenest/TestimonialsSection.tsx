'use client';

import React, { useState } from 'react';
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
  const [offset, setOffset] = useState(0);
  const total = TESTIMONIALS.length;
  const visible = [0, 1, 2].map((i) => TESTIMONIALS[(offset + i) % total]);

  return (
    <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-5">
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#20231F] tracking-tight">
          What Our <span className="text-[#315B3C]">Customers Say</span>
        </h2>
        <Link
          href="/product/premium-wooden-frame"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#20231F] hover:text-[#183B2B] transition-colors whitespace-nowrap"
        >
          <span>Read More Reviews</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Cards with Side Carousel Controls */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOffset((p) => (p - 1 + total) % total)}
          aria-label="Previous review"
          className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-[#E6E1D8] hover:border-[#183B2B] text-[#183B2B] items-center justify-center shadow-soft transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {visible.map((t) => (
            <div
              key={t.id}
              className="relative bg-white rounded-2xl border border-[#EFEAE2] shadow-soft p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-3.5 h-3.5 fill-[#E9A52D] text-[#E9A52D]"
                    />
                  ))}
                </div>

                <p className="text-[13px] text-[#3F423C] leading-relaxed">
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
                className="absolute top-4 right-5 font-serif text-4xl leading-none text-[#DAE5CB] select-none"
                aria-hidden="true"
              >
                &ldquo;
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setOffset((p) => (p + 1) % total)}
          aria-label="Next review"
          className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-[#E6E1D8] hover:border-[#183B2B] text-[#183B2B] items-center justify-center shadow-soft transition-all"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
