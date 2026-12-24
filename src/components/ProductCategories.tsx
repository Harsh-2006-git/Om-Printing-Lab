'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { CATEGORIES } from '@/data/products';

export const ProductCategories: React.FC = () => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <section className="bg-[#080808] py-24 sm:py-32 border-b border-[#292929] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-14 sm:mb-20">
          <span className="font-mono text-xs uppercase tracking-widest text-lime mb-2 block">
            // Core Architecture & Formats
          </span>
          <h2 className="font-editorial-tight text-5xl sm:text-7xl md:text-8xl text-[#F5F5F0] leading-[0.88] tracking-tightest">
            MADE FOR <br />
            <span className="text-lime">YOUR MEMORIES</span>
            <span className="text-white">.</span>
          </h2>
        </div>

        {/* Large Horizontal Text Rows */}
        <div className="border-t border-[#292929]">
          {CATEGORIES.map((cat, idx) => (
            <Link
              key={cat.id}
              href={`/collections?category=${cat.key}`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="group flex flex-col md:flex-row md:items-center justify-between py-7 sm:py-9 border-b border-[#222222] transition-all duration-300 relative px-2 sm:px-4"
            >
              {/* Left: Number and Category Title */}
              <div className="flex items-baseline gap-4 sm:gap-8">
                <span className="font-mono text-sm sm:text-lg text-[#858585] group-hover:text-lime transition-colors">
                  {cat.id} —
                </span>
                <span className="font-editorial text-3xl sm:text-5xl md:text-6xl uppercase tracking-tighter text-[#F5F5F0] group-hover:text-lime group-hover:translate-x-3 transition-all duration-300">
                  {cat.title}
                </span>
              </div>

              {/* Center: Description (revealed gracefully) */}
              <div className="hidden lg:block max-w-sm text-xs font-mono text-[#858585] group-hover:text-[#ccc] transition-colors">
                {cat.desc}
              </div>

              {/* Right: Items count and arrow */}
              <div className="flex items-center gap-4 mt-3 md:mt-0 justify-between md:justify-end">
                <span className="text-xs font-mono uppercase tracking-wider text-[#858585] group-hover:text-lime">
                  {cat.count}
                </span>
                <div className="w-10 h-10 rounded-full border border-[#333] group-hover:border-lime group-hover:bg-lime group-hover:text-[#080808] flex items-center justify-center text-[#F5F5F0] transition-all duration-300">
                  <ArrowUpRight className="w-5 h-5 group-hover:rotate-45 transition-transform" />
                </div>
              </div>

              {/* Subtle Lime Left Line on Hover */}
              <div
                className={`absolute left-0 top-0 bottom-0 w-[3px] bg-lime transition-all duration-300 ${
                  hoveredIdx === idx ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

