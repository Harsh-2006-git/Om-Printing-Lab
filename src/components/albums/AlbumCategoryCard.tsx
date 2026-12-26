'use client';

import React from 'react';
import { ArrowRight, LucideIcon } from 'lucide-react';

export interface AlbumCategoryItem {
  id: string;
  title: string;
  description: string;
  image: string;
  icon: LucideIcon;
  href: string;
}

interface AlbumCategoryCardProps {
  item: AlbumCategoryItem;
}

export const AlbumCategoryCard: React.FC<AlbumCategoryCardProps> = ({ item }) => {
  const Icon = item.icon;
  const isExternal = item.href.startsWith('http');

  const cardInner = (
    <>
      {/* Full-Width Pure-White Studio Album View */}
      <div className="relative h-[126px] sm:h-[180px] lg:h-[205px] w-full bg-white p-2 sm:p-3 flex items-center justify-center overflow-hidden">
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
        />
        {/* Subtle corner arrow badge on mobile so lower text gets full width */}
        <span className="sm:hidden absolute top-2 right-2 w-6 h-6 rounded-full bg-[#FAF8F4]/95 border border-[#E2DDD3] text-[#183B2B] flex items-center justify-center shadow-sm">
          <ArrowRight className="w-3 h-3" />
        </span>
      </div>

      {/* Balanced Lower Details */}
      <div className="p-2.5 sm:px-3.5 sm:py-3 flex items-start sm:items-center justify-between gap-2 sm:gap-2.5 flex-1">
        <div className="flex items-start gap-1.5 sm:gap-2 min-w-0 flex-1">
          <div className="hidden sm:block mt-0.5 text-[#183B2B] shrink-0">
            <Icon className="w-4 h-4 stroke-[1.8]" />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-[12px] sm:text-[13px] font-bold text-[#20231F] leading-snug group-hover:text-[#183B2B] transition-colors line-clamp-2 sm:line-clamp-1">
              {item.title}
            </h4>
            <p className="text-[10.5px] sm:text-[11px] text-[#6C675E] leading-snug mt-0.5 line-clamp-2 sm:line-clamp-1">
              {item.description}
            </p>
          </div>
        </div>

        <span className="hidden sm:flex w-7 h-7 rounded-full border border-[#D8D1C4] bg-white group-hover:bg-[#183B2B] group-hover:border-[#183B2B] group-hover:text-white text-[#20231F] items-center justify-center shrink-0 transition-all">
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </>
  );

  const className =
    'group bg-[#F5F1E9] hover:bg-white rounded-xl border border-[#E8E2D6] hover:border-[#315B3C]/40 shadow-soft hover:shadow-card overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-0.5';

  if (isExternal) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className={className}>
        {cardInner}
      </a>
    );
  }

  return (
    <a href={item.href} className={className}>
      {cardInner}
    </a>
  );
};
