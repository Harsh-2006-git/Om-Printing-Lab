'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { FRAME_TYPES_SHOWCASE, FrameGalleryItem } from '@/data/frameCustomizer';

const FILTERS: { id: 'all' | FrameGalleryItem['category']; label: string }[] = [
  { id: 'all', label: 'All Views (12)' },
  { id: 'wooden', label: 'Wooden' },
  { id: 'mono', label: 'Black & White' },
  { id: 'gold', label: 'Golden' },
  { id: 'specialty', label: 'Collage, Acrylic & LED' },
  { id: 'details', label: 'Corners & Back Stand' },
];

export const FrameTypesShowcase: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<'all' | FrameGalleryItem['category']>('all');

  const items =
    activeFilter === 'all'
      ? FRAME_TYPES_SHOWCASE
      : FRAME_TYPES_SHOWCASE.filter((item) => item.category === activeFilter);

  return (
    <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <div>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#20231F] tracking-tight">
            Explore Frame <span className="text-[#315B3C]">Styles &amp; Views</span>
          </h2>
          <p className="text-xs text-[#77736D] mt-0.5">
            Clean studio views — front, 3/4 angled depth, corner joinery, and rear easel stand.
          </p>
        </div>

        <Link
          href="/custom-frames"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#183B2B] hover:underline whitespace-nowrap"
        >
          <span>Try Live Customizer</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Compact Filter Pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-4">
        {FILTERS.map((f) => {
          const isActive = activeFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setActiveFilter(f.id)}
              className={`px-3.5 py-1.5 rounded-full text-[11.5px] font-semibold whitespace-nowrap transition-all border ${
                isActive
                  ? 'bg-[#183B2B] text-white border-[#183B2B] shadow-sm'
                  : 'bg-white text-[#3F483B] border-[#E6E1D8] hover:border-[#315B3C] hover:text-[#183B2B]'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Pure-White Isolated Frame Cutout Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
        {items.map((item) => (
          <Link
            key={item.id}
            href={item.productHref}
            className="group bg-white rounded-2xl border border-[#EFEAE2] hover:border-[#315B3C]/50 shadow-soft hover:shadow-card p-3 flex flex-col justify-between transition-all duration-300"
          >
            <div className="relative aspect-square w-full flex items-center justify-center bg-white overflow-hidden">
              <img
                src={item.image}
                alt={`${item.title} — ${item.viewLabel}`}
                loading="lazy"
                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 mix-blend-multiply"
              />
            </div>
            <div className="pt-2.5 text-center border-t border-[#F4F0E8] mt-2">
              <p className="text-[12px] font-semibold text-[#20231F] leading-tight line-clamp-1 group-hover:text-[#183B2B]">
                {item.title}
              </p>
              <p className="text-[10px] font-medium text-[#77736D] mt-0.5">
                {item.viewLabel}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
