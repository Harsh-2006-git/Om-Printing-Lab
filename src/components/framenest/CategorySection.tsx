'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CATEGORIES } from '@/data/categories';

export const CategorySection: React.FC = () => {
  const mobileLoop = [...CATEGORIES, ...CATEGORIES];

  return (
    <section className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-6 lg:pt-4 lg:pb-5 shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-3.5">
        <h2 className="font-heading text-[21px] sm:text-2xl font-bold text-[#20231F] tracking-tight">
          Shop by <span className="text-[#315B3C]">Category</span>
        </h2>
        <Link
          href="/collections"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#20231F] hover:text-[#183B2B] transition-colors whitespace-nowrap"
        >
          <span className="lg:hidden">View All</span>
          <span className="hidden lg:inline">View All Categories</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* MOBILE ONLY: Larger, richer seamless auto-scrolling category strip */}
      <div className="lg:hidden overflow-hidden -mx-4 px-4 pb-1">
        <div className="animate-cat-marquee">
          {mobileLoop.map((cat, idx) => (
            <Link
              key={`${cat.id}-${idx}`}
              href={cat.href}
              className="group shrink-0 w-[152px] sm:w-[168px] bg-white rounded-2xl border border-[#EFEAE2] shadow-soft overflow-hidden flex flex-col mr-3.5"
            >
              <div className="aspect-[1/1] w-full overflow-hidden bg-[#F5F2EC]">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="px-2.5 py-3 text-center bg-white flex-1 flex items-center justify-center">
                <span className="text-[12.5px] font-semibold text-[#20231F] leading-tight">
                  {cat.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* DESKTOP (lg+): Exact original 8-column static horizontal grid — UNCHANGED */}
      <div className="hidden lg:grid lg:grid-cols-8 gap-3.5 pb-2">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.id}
            href={cat.href}
            className="group bg-white rounded-2xl border border-[#EFEAE2] shadow-soft hover:shadow-card overflow-hidden transition-all duration-300 hover:-translate-y-0.5 flex flex-col"
          >
            <div className="aspect-[5/4] w-full overflow-hidden bg-[#F5F2EC]">
              <img
                src={cat.image}
                alt={cat.name}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="px-2 py-2.5 text-center bg-white flex-1 flex items-center justify-center">
              <span className="text-[11.5px] font-semibold text-[#20231F] group-hover:text-[#183B2B] leading-tight">
                {cat.name}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
