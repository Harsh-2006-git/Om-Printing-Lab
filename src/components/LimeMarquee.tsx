'use client';

import React from 'react';

export const LimeMarquee: React.FC = () => {
  const items = [
    'CUSTOM FRAMES',
    'PREMIUM PRINTING',
    'YOUR MEMORIES',
    'MADE TO LAST',
  ];

  // Repeat for seamless loop
  const repetitions = Array(8).fill(items).flat();

  return (
    <div className="w-full bg-lime text-[#080808] overflow-hidden py-3 sm:py-3.5 select-none border-y border-[#080808] shrink-0 z-20">
      <div className="marquee-track flex whitespace-nowrap">
        {repetitions.map((item, idx) => (
          <div key={idx} className="flex items-center">
            <span className="font-sans text-xs sm:text-[13px] md:text-[13.5px] tracking-[0.22em] uppercase font-black px-6 sm:px-10">
              {item}
            </span>
            <span className="text-xs sm:text-sm font-black text-[#080808]/80 select-none">
              ✦
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
