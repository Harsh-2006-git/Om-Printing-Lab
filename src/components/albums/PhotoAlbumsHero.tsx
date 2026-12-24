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
  { icon: Gem, label: 'Premium\nQuality' },
  { icon: Printer, label: 'High-Resolution\nPrinting' },
  { icon: Star, label: 'Custom Designs' },
  { icon: Zap, label: 'Fast Delivery' },
];

export const PhotoAlbumsHero: React.FC = () => {
  return (
    <div className="relative w-full bg-[#F8F6F1] rounded-t-3xl overflow-hidden border border-b-0 border-[#E6E1D8]">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[370px] lg:min-h-[410px]">
        {/* Left Column: Text + Highlights + CTAs */}
        <div className="lg:col-span-6 p-6 sm:p-10 lg:pl-12 lg:pr-6 flex flex-col justify-center relative z-10">
          <span className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-[#E8F0DB] text-[#183B2B] text-xs font-semibold mb-4">
            <Printer className="w-3.5 h-3.5 text-[#183B2B]" />
            <span>In-House Printing Lab</span>
          </span>

          <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#20231F] leading-[1.18] tracking-[-0.02em] mb-4">
            Wedding &amp; All Types of Photo Album Printing
          </h2>

          <p className="text-sm sm:text-[15px] text-[#3E3C37] leading-relaxed max-w-lg mb-6">
            Along with custom frames, we design and print heirloom-quality wedding{' '}
            <span className="font-semibold underline decoration-[#B5C69A] decoration-2 underline-offset-4">
              albums, Karizma &amp; layflat
            </span>{' '}
            photobooks, birthday albums, baby milestone books, and family memory albums right at our studio lab.
          </p>

          {/* 4 Service Highlights with vertical dividers matching reference */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-3 mb-7">
            {HIGHLIGHTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`flex items-center gap-2 pr-2 ${
                    idx > 0 ? 'sm:pl-3 sm:border-l sm:border-[#DFDACF]' : ''
                  }`}
                >
                  <Icon className="w-5 h-5 text-[#183B2B] shrink-0 stroke-[1.6]" />
                  <span className="text-[11px] font-semibold text-[#20231F] leading-tight whitespace-pre-line">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={WHATSAPP_ALBUM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#183B2B] hover:bg-[#122D21] text-white text-xs sm:text-sm font-semibold px-6 py-3 rounded-full transition-all shadow-soft"
            >
              <span>Get Album Quote</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 bg-[#EEF3E4] hover:bg-[#E2EAD2] border border-[#C7D3B5] text-[#183B2B] text-xs sm:text-sm font-semibold px-5 py-3 rounded-full transition-all"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Contact Lab</span>
            </Link>
          </div>
        </div>

        {/* Right Column: Exact Reference Wedding Album Hero Image */}
        <div className="lg:col-span-6 relative min-h-[260px] sm:min-h-[340px] lg:min-h-0 flex items-stretch overflow-hidden bg-[#F8F6F1]">
          <img
            src="/images/albums/album-hero.jpg?v=2"
            alt="Hardcover Indian wedding photo album titled Our Wedding Story"
            className="w-full h-full object-cover object-left"
          />
          {/* Subtle top/left feather into cream bg so crop arc merges seamlessly */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#F8F6F1] to-transparent pointer-events-none"
          />
        </div>
      </div>
    </div>
  );
};
