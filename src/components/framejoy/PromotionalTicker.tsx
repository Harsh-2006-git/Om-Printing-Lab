'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Megaphone, Truck, Star, Gift } from 'lucide-react';

interface PromoMessage {
  icon: React.ElementType;
  text: string;
}

const PROMO_MESSAGES: PromoMessage[] = [
  {
    icon: Megaphone,
    text: 'Flat 50% OFF on Custom Frames',
  },
  {
    icon: Truck,
    text: 'Free Delivery all over India',
  },
  {
    icon: Star,
    text: 'Turn Your Memories into Timeless Decor',
  },
  {
    icon: Gift,
    text: 'Special Offers on Personalized Gifts',
  },
];

export const PromotionalTicker: React.FC = () => {
  return (
    <div className="relative w-full bg-[#F3EEFF] border-b border-[#EFE8FC] overflow-hidden select-none shrink-0">
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-16 2xl:px-24">
        <div className="flex items-center justify-between h-8 sm:h-9">
          
          {/* Left indicator dot matching mockup */}
          <div className="hidden sm:flex items-center gap-1.5 pl-1 pr-3 shrink-0">
            <span className="w-2 h-2 rounded-full bg-[#7138C8] animate-pulse" />
          </div>

          {/* Continuously Scrolling Ticker Track */}
          <div className="flex-1 overflow-hidden relative mx-2">
            <div className="promo-ticker-track flex items-center">
              {[...PROMO_MESSAGES, ...PROMO_MESSAGES, ...PROMO_MESSAGES, ...PROMO_MESSAGES].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#15172D] whitespace-nowrap cursor-pointer hover:text-[#7138C8] transition-colors pr-8 sm:pr-10 shrink-0"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#7138C8] shrink-0" />
                    <span>{item.text}</span>
                    <span className="text-gray-300 ml-4 font-normal">|</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Purple Shop Now Button matching mockup */}
          <div className="pl-3 shrink-0">
            <Link
              href="/collections"
              className="inline-flex items-center gap-1 bg-[#7138C8] hover:bg-[#5E2CA5] text-white text-xs font-semibold px-3.5 sm:px-4 py-1.5 rounded-full shadow-sm hover:shadow transition-all duration-200 active:scale-95 whitespace-nowrap"
            >
              <span>Shop Now</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};
