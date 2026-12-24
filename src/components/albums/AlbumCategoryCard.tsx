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
      {/* Crisp Compact Upper Image matching native 2.2:1 album crop ratio */}
      <div className="relative aspect-[2.2/1] w-full bg-[#ECE6DA] overflow-hidden">
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />
      </div>

      {/* Compact Lower Details */}
      <div className="px-3 py-2.5 flex items-center justify-between gap-2 flex-1">
        <div className="flex items-start gap-2 min-w-0">
          <div className="mt-0.5 text-[#183B2B] shrink-0">
            <Icon className="w-4 h-4 stroke-[1.8]" />
          </div>
          <div className="min-w-0">
            <h4 className="text-[12.5px] font-bold text-[#20231F] leading-tight group-hover:text-[#183B2B] transition-colors line-clamp-1">
              {item.title}
            </h4>
            <p className="text-[10.5px] text-[#6C675E] leading-snug mt-0.5 line-clamp-1">
              {item.description}
            </p>
          </div>
        </div>

        <span className="w-6 h-6 rounded-full border border-[#D8D1C4] bg-white group-hover:bg-[#183B2B] group-hover:border-[#183B2B] group-hover:text-white text-[#20231F] flex items-center justify-center shrink-0 transition-all">
          <ArrowRight className="w-3 h-3" />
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
