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
  const [showAllMobile, setShowAllMobile] = useState(false);

  const items =
    activeFilter === 'all'
      ? FRAME_TYPES_SHOWCASE
      : FRAME_TYPES_SHOWCASE.filter((item) => item.category === activeFilter);

  const hasMoreOnMobile = activeFilter === 'all' && items.length > 6;

  return (
    <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-10 sm:pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-3 mb-3.5 sm:mb-4">
        <div>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#20231F] tracking-tight">
            Explore Frame <span className="text-[#315B3C]">Styles &amp; Views</span>
          </h2>
          <p className="text-[11.5px] sm:text-xs text-[#77736D] mt-0.5 leading-snug">
            Clean studio views — front, 3/4 angled depth, corner joinery, and rear easel stand.
          </p>
        </div>

        <Link
          href="/custom-frames"
          className="inline-flex items-center gap-1 text-[11.5px] sm:text-xs font-semibold text-[#183B2B] bg-[#E8F0DB] sm:bg-transparent px-3.5 py-1.5 sm:p-0 rounded-full hover:underline whitespace-nowrap w-fit shrink-0 self-center sm:self-auto"
        >
          <span>Try Live Customizer</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Compact Filter Pills (edge-to-edge smooth scroll on mobile) */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-2 mb-3 sm:mb-4">
        {FILTERS.map((f) => {
          const isActive = activeFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setActiveFilter(f.id);
                setShowAllMobile(false);
              }}
              className={`px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-[11.5px] font-semibold whitespace-nowrap shrink-0 transition-all border ${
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
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
        {items.map((item, idx) => (
          <Link
            key={item.id}
            href={item.productHref}
            className={`group bg-white rounded-2xl border border-[#EFEAE2] hover:border-[#315B3C]/50 shadow-soft hover:shadow-card p-2.5 sm:p-3 flex flex-col justify-between transition-all duration-300 ${
              hasMoreOnMobile && !showAllMobile && idx >= 6 ? 'hidden sm:flex' : 'flex'
            }`}
          >
            <div className="relative aspect-[5/4] sm:aspect-square w-full flex items-center justify-center bg-white overflow-hidden">
              <img
                src={item.image}
                alt={`${item.title} — ${item.viewLabel}`}
                loading="lazy"
                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 mix-blend-multiply"
              />
            </div>
            <div className="pt-2 sm:pt-2.5 text-center border-t border-[#F4F0E8] mt-1.5 sm:mt-2">
              <p className="text-[11.5px] sm:text-[12px] font-semibold text-[#20231F] leading-tight line-clamp-1 group-hover:text-[#183B2B]">
                {item.title}
              </p>
              <span className="inline-block mt-1 px-2 py-0.5 sm:p-0 rounded-full bg-[#FAF7F2] sm:bg-transparent text-[9.5px] sm:text-[10px] font-medium text-[#6E6A63] sm:text-[#77736D]">
                {item.viewLabel}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Mobile-only Show More / Less toggle when viewing all 12 frames */}
      {hasMoreOnMobile && (
        <div className="mt-4 flex justify-center sm:hidden">
          <button
            type="button"
            onClick={() => setShowAllMobile((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-white border border-[#183B2B]/30 text-[#183B2B] text-xs font-bold shadow-soft active:scale-95 transition-transform"
          >
            <span>{showAllMobile ? 'Show Less Views' : `View All ${items.length} Views`}</span>
            <ArrowRight
              className={`w-3.5 h-3.5 transition-transform ${showAllMobile ? '-rotate-90' : ''}`}
            />
          </button>
        </div>
      )}
    </section>
  );
};
