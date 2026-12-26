'use client';

import React from 'react';
import { Camera, ExternalLink } from 'lucide-react';

const STUDIO_URL = 'https://om-photography.in/';

const MARQUEE_ITEMS = [
  'We Have Our Own Photography Studio — Om Photography · Umaria, MP',
  'Wedding & Pre-Wedding Shoots',
  'Candid & Cinematic Films',
  'Portraits & Event Coverage',
  'Direct Online Event Booking at om-photography.in',
];

export const PhotographyStudioSection: React.FC = () => {
  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div
      id="our-studio"
      className="scroll-mt-20 relative w-full bg-[#183B2B] text-white rounded-none sm:rounded-b-3xl border-y sm:border border-t-0 border-[#122D21] overflow-hidden"
    >
      <a
        href={STUDIO_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Visit Om Photography Studio at om-photography.in"
        className="block py-3 overflow-hidden group"
      >
        <div className="animate-marquee items-center gap-8 whitespace-nowrap">
          {repeated.map((text, idx) => (
            <span
              key={`${text}-${idx}`}
              className="inline-flex items-center gap-2.5 text-xs sm:text-[13px] font-medium tracking-wide text-[#F3F5EE] group-hover:text-white transition-colors"
            >
              <Camera className="w-3.5 h-3.5 text-[#E9A52D] shrink-0" />
              <span>{text}</span>
              {idx % MARQUEE_ITEMS.length === MARQUEE_ITEMS.length - 1 && (
                <ExternalLink className="w-3 h-3 text-[#E9A52D] shrink-0" />
              )}
              <span className="ml-5 w-1.5 h-1.5 rounded-full bg-[#E9A52D]/60 shrink-0" />
            </span>
          ))}
        </div>
      </a>
    </div>
  );
};
