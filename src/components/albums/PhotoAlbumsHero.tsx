'use client';

import React from 'react';
import Link from 'next/link';
import {
  Printer,
  Gem,
  Star,
  Zap,
  ArrowRight,
  PhoneCall,
} from 'lucide-react';

const WHATSAPP_ALBUM_URL =
  "https://wa.me/916265303386?text=Hi%20Om%20Photography,%20I'd%20like%20to%20inquire%20about%20wedding%20%2F%20photo%20album%20printing!";

const HIGHLIGHTS = [
  { icon: Gem, label: 'Premium Quality', shortLabel: 'Premium Quality' },
  { icon: Printer, label: 'High-Resolution\nPrinting', shortLabel: 'HD Lab Printing' },
  { icon: Star, label: 'Custom Designs', shortLabel: 'Custom Designs' },
  { icon: Zap, label: 'Fast Delivery', shortLabel: 'Fast Delivery' },
];

export const PhotoAlbumsHero: React.FC = () => {
  return (
    <div className="relative w-full bg-[#F8F6F1] rounded-none sm:rounded-t-3xl overflow-hidden border-y sm:border border-b-0 border-[#E6E1D8]">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[340px] lg:min-h-[410px]">
        {/* Left Column: Text + Highlights + CTAs */}
        <div className="lg:col-span-6 px-4 py-6 sm:p-10 lg:pl-12 lg:pr-6 flex flex-col justify-center relative z-10">
          <span className="inline-flex items-center gap-2 self-start px-3.5 py-1 rounded-full bg-[#E8F0DB] text-[#183B2B] text-[11px] sm:text-xs font-semibold mb-3.5 sm:mb-4">
            <Printer className="w-3.5 h-3.5 text-[#183B2B]" />
            <span>In-House Printing Lab</span>
          </span>

          <h2 className="font-heading text-[26px] sm:text-4xl lg:text-[42px] font-bold text-[#20231F] leading-[1.16] tracking-[-0.02em] mb-3 sm:mb-4">
            Wedding &amp; All Types of Photo Album Printing
          </h2>

          <p className="text-[13px] sm:text-[15px] text-[#3E3C37] leading-relaxed max-w-lg mb-5 sm:mb-6">
            Along with custom frames, we design and print heirloom-quality wedding{' '}
            <span className="font-semibold underline decoration-[#B5C69A] decoration-2 underline-offset-4">
              albums, Karizma &amp; layflat
            </span>{' '}
            photobooks, birthday albums, baby milestone books, and family memory albums right at our studio lab.
          </p>

          {/* 4 Service Highlights — neat mini pills on mobile, vertical dividers on sm+ */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-0 sm:gap-y-3 mb-5 sm:mb-7">
            {HIGHLIGHTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`flex items-center gap-2 bg-white/85 sm:bg-transparent border border-[#E5DFD3] sm:border-0 rounded-xl sm:rounded-none p-2.5 sm:p-0 sm:pr-2 ${
                    idx > 0 ? 'sm:pl-3 sm:border-l sm:border-[#DFDACF]' : ''
                  }`}
                >
                  <span className="w-7 h-7 sm:w-auto sm:h-auto rounded-lg sm:rounded-none bg-[#E8F0DB] sm:bg-transparent flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-[#183B2B] stroke-[1.7]" />
                  </span>
                  <span className="text-[11px] font-semibold text-[#20231F] leading-tight whitespace-nowrap sm:whitespace-pre-line">
                    <span className="sm:hidden">{item.shortLabel}</span>
                    <span className="hidden sm:inline">{item.label}</span>
                  </span>
                </div>
              );
            })}
          </div>

          {/* CTA Buttons — desktop only (moved below image on mobile) */}
          <div className="hidden lg:flex flex-wrap items-center gap-3">
            <a
              href={WHATSAPP_ALBUM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#183B2B] hover:bg-[#122D21] text-white text-sm font-semibold px-6 py-3 rounded-full transition-all shadow-soft whitespace-nowrap"
            >
              <span>Get Album Quote</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </a>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 bg-[#EEF3E4] hover:bg-[#E2EAD2] border border-[#C7D3B5] text-[#183B2B] text-sm font-semibold px-5 py-3 rounded-full transition-all whitespace-nowrap"
            >
              <PhoneCall className="w-3.5 h-3.5 shrink-0" />
              <span>Contact Lab</span>
            </Link>
          </div>
        </div>

        {/* Right Column: Full-bleed wedding album hero image */}
        <div className="lg:col-span-6 relative min-h-[225px] sm:min-h-[340px] lg:min-h-0 flex items-stretch overflow-hidden bg-[#F8F6F1]">
          <img
            src="/images/albums/album-hero.jpg?v=2"
            alt="Hardcover Indian wedding photo album titled Our Wedding Story"
            className="w-full h-full object-cover object-center sm:object-left"
          />
          <div
            aria-hidden="true"
            className="lg:hidden absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[#F8F6F1] to-transparent pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#F8F6F1] to-transparent pointer-events-none"
          />
        </div>

        {/* Mobile / Tablet Only: CTA buttons placed cleanly after the album image */}
        <div className="lg:hidden px-4 py-4 bg-[#F8F6F1] grid grid-cols-2 gap-2.5">
          <a
            href={WHATSAPP_ALBUM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 bg-[#183B2B] hover:bg-[#122D21] text-white text-[12px] font-semibold px-3 py-2.5 rounded-full transition-all shadow-soft whitespace-nowrap"
          >
            <span>Get Album Quote</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </a>

          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-1.5 bg-[#EEF3E4] hover:bg-[#E2EAD2] border border-[#C7D3B5] text-[#183B2B] text-[12px] font-semibold px-3 py-2.5 rounded-full transition-all whitespace-nowrap"
          >
            <PhoneCall className="w-3.5 h-3.5 shrink-0" />
            <span>Contact Lab</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
