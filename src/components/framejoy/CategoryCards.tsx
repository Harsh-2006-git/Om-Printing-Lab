'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface CategoryCardItem {
  id: string;
  title: string;
  href: string;
  bgColor: string;
  borderColor: string;
  image: string;
}

const CATEGORY_CARDS: CategoryCardItem[] = [
  {
    id: 'photo-frames',
    title: 'Photo Frames',
    href: '/collections?category=wooden',
    bgColor: '#F1EFF9',
    borderColor: '#E4DEF5',
    image: '/images/category-photo-frame.jpg',
  },
  {
    id: 'photo-prints',
    title: 'Photo Prints',
    href: '/printing-lab',
    bgColor: '#E8F0FE',
    borderColor: '#D6E4FC',
    image: '/images/category-photo-prints.jpg',
  },
  {
    id: 'collage-frames',
    title: 'Collage Frames',
    href: '/collections?category=collage',
    bgColor: '#E6F5F2',
    borderColor: '#D0ECE6',
    image: '/images/category-collage-frame.jpg',
  },
  {
    id: 'canvas-prints',
    title: 'Canvas Prints',
    href: '/collections?category=canvas',
    bgColor: '#FFF3E6',
    borderColor: '#FCE4CD',
    image: '/images/category-canvas-print.jpg',
  },
  {
    id: 'wall-decor',
    title: 'Wall Decor',
    href: '/collections?category=gallery-wall',
    bgColor: '#FCE8EC',
    borderColor: '#F7D2DB',
    image: '/images/category-wall-decor.jpg',
  },
  {
    id: 'gifts',
    title: 'Gifts',
    href: '/collections?category=minimalist',
    bgColor: '#EAF5E9',
    borderColor: '#D5EBD4',
    image: '/images/category-gifts.jpg',
  },
];

export const CategoryCards: React.FC = () => {
  return (
    <section className="w-full bg-white py-2 lg:py-2.5 select-none shrink-0 border-t border-gray-100/80">
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-16 2xl:px-24">
        
        {/* Six Horizontally Aligned Category Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3 lg:gap-3.5 xl:gap-4">
          {CATEGORY_CARDS.map((card) => {
            return (
              <Link
                key={card.id}
                href={card.href}
                style={{
                  backgroundColor: card.bgColor,
                  borderColor: card.borderColor,
                }}
                className="group relative flex items-center justify-between p-2 sm:p-2.5 lg:p-2.5 xl:p-3 rounded-2xl border shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:-translate-y-1 hover:shadow-hover transition-all duration-200 cursor-pointer overflow-hidden h-[62px] sm:h-[68px] lg:h-[70px]"
              >
                {/* LEFT: Authentic Generated Product Image (Sleek Compact Size) */}
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden shrink-0 bg-white/80 shadow-sm flex items-center justify-center p-0.5">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="w-full h-full object-cover rounded-lg transform group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                {/* RIGHT: Category Title & Circular Arrow Button */}
                <div className="flex items-center justify-between flex-1 pl-2 sm:pl-2.5 min-w-0">
                  <span className="text-xs sm:text-[13px] lg:text-xs xl:text-sm font-bold text-[#15172D] leading-tight group-hover:text-[#7138C8] transition-colors truncate">
                    {card.title}
                  </span>

                  {/* Circular Arrow Button */}
                  <div className="w-6 h-6 sm:w-6.5 sm:h-6.5 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-700 group-hover:bg-[#7138C8] group-hover:text-white transition-all shrink-0 ml-1.5">
                    <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>

              </Link>
            );
          })}
        </div>

      </div>
    </section>
  );
};
