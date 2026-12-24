'use client';

import React from 'react';
import {
  Camera,
  Clapperboard,
  Image as ImageIcon,
  CalendarCheck,
  ArrowRight,
} from 'lucide-react';

const STUDIO_URL = 'https://om-photography.in/';

const STUDIO_SERVICES = [
  { icon: Camera, label: 'Wedding &\nPre-Wedding\nShoots' },
  { icon: Clapperboard, label: 'Candid &\nCinematic Films' },
  { icon: ImageIcon, label: 'Portraits &\nEvent Coverage' },
  { icon: CalendarCheck, label: 'Direct Online\nEvent Booking' },
];

export const PhotographyStudioSection: React.FC = () => {
  return (
    <div
      id="our-studio"
      className="scroll-mt-20 relative w-full bg-[#EFF2E8] rounded-b-3xl border border-t-0 border-[#DDE4D2] overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Column */}
        <div className="lg:col-span-6 p-6 sm:p-10 lg:pl-12 lg:pr-6 flex flex-col justify-center relative z-10">
          <div className="inline-flex items-center gap-2 text-xs sm:text-[13px] font-semibold text-[#183B2B] mb-2.5">
            <Camera className="w-4 h-4 text-[#183B2B]" />
            <span>Om Photography Studio · Umaria, MP</span>
          </div>

          <h2 className="font-heading text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#20231F] leading-[1.18] tracking-[-0.02em] mb-3.5">
            We Have Our Own Photography Studio
          </h2>

          <p className="text-sm sm:text-[14.5px] text-[#3B4237] leading-relaxed max-w-lg mb-6">
            Planning a wedding, pre-wedding shoot, engagement, or family celebration? Explore our full photography portfolio, reels, packages, and book our team directly on our studio website.
          </p>

          {/* 4 Service Highlights with vertical dividers */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-3 mb-7">
            {STUDIO_SERVICES.map((svc, idx) => {
              const Icon = svc.icon;
              return (
                <div
                  key={svc.label}
                  className={`flex items-start gap-2 pr-2 ${
                    idx > 0 ? 'sm:pl-3 sm:border-l sm:border-[#D4DBC8]' : ''
                  }`}
                >
                  <Icon className="w-4 h-4 text-[#183B2B] shrink-0 mt-0.5 stroke-[1.7]" />
                  <span className="text-[11px] font-semibold text-[#20231F] leading-tight whitespace-pre-line">
                    {svc.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* CTAs */}
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={STUDIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#183B2B] hover:bg-[#122D21] text-white text-xs sm:text-sm font-semibold px-6 py-3 rounded-full transition-all shadow-soft"
            >
              <span>Book Event · om-photography.in</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <a
              href={STUDIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#183B2B] hover:underline"
            >
              <span>View portfolio &amp; check availability</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Right Column: Exact Reference Overlapping 3-Print Collage */}
        <div className="lg:col-span-6 relative min-h-[240px] sm:min-h-[310px] lg:min-h-[340px] overflow-hidden flex items-center bg-[#EFF2E8]">
          <img
            src="/images/albums/studio-collage.jpg?v=2"
            alt="Printed photographs collage from Om Photography Studio featuring an Indian wedding couple, romantic sunset silhouette, and DSLR camera"
            loading="lazy"
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#EFF2E8] to-transparent pointer-events-none"
          />
        </div>
      </div>
    </div>
  );
};
