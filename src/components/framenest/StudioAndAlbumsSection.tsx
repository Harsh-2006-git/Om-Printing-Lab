'use client';

import React from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Camera,
  ExternalLink,
  CheckCircle2,
  ArrowRight,
  MessageCircle,
} from 'lucide-react';

const WHATSAPP_ALBUM_URL =
  'https://wa.me/916265303386?text=Hi%20Om%20Photography,%20I%27d%20like%20to%20inquire%20about%20wedding%20%2F%20photo%20album%20printing!';

export const StudioAndAlbumsSection: React.FC = () => {
  return (
    <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-12">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
        <div>
          <span className="inline-block text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#315B3C] mb-1">
            More From Om Photography
          </span>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#20231F] tracking-tight">
            Album Printing &amp; <span className="text-[#315B3C]">Photography Studio</span>
          </h2>
        </div>
        <a
          href="https://om-photography.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#183B2B] hover:underline whitespace-nowrap"
        >
          <span>Visit om-photography.in</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Two-column feature cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Card 1: Wedding & All Types of Album Printing */}
        <div className="bg-[#E8F0DB] border border-[#D4E2BE] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-soft">
          <div>
            <div className="w-11 h-11 rounded-xl bg-white border border-[#D4E2BE] flex items-center justify-center text-[#183B2B] mb-4 shadow-sm">
              <BookOpen className="w-5 h-5" />
            </div>

            <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#315B3C]">
              In-House Printing Lab
            </span>
            <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#183B2B] mt-1 mb-2.5 leading-snug">
              Wedding &amp; All Types of Photo Album Printing
            </h3>
            <p className="text-xs sm:text-sm text-[#3F4B3B] leading-relaxed mb-4">
              Along with custom frames, we design and print heirloom-quality wedding albums, Karizma &amp; layflat photobooks, birthday albums, baby milestone books, and family memory albums right at our studio lab.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#20231F] font-medium">
              {[
                'Luxury Wedding Albums',
                'Layflat & Hardcover Photobooks',
                'Birthday, Baby & Travel Albums',
                'Matte, Gloss & Silk Finish Pages',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#315B3C] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={WHATSAPP_ALBUM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#183B2B] hover:bg-[#122D21] text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-full transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Get Album Quote</span>
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 bg-white hover:bg-[#FAF7F2] border border-[#183B2B]/35 text-[#183B2B] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              <span>Contact Lab</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Card 2: Own Photography Studio — om-photography.in */}
        <div className="bg-[#183B2B] border border-[#122D21] rounded-2xl p-6 sm:p-7 text-white flex flex-col justify-between gap-6 shadow-soft relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[#E9A52D]/10 blur-3xl pointer-events-none"
          />

          <div className="relative z-10">
            <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#E9A52D] mb-4">
              <Camera className="w-5 h-5" />
            </div>

            <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#E9A52D]">
              Om Photography Studio · Umaria, MP
            </span>
            <h3 className="font-heading text-xl sm:text-2xl font-bold text-white mt-1 mb-2.5 leading-snug">
              We Have Our Own Photography Studio
            </h3>
            <p className="text-xs sm:text-sm text-[#E0E8DB]/90 leading-relaxed mb-4">
              Planning a wedding, pre-wedding shoot, engagement, or family celebration? Explore our full photography portfolio, reels, packages, and book our team directly on our studio website.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-white/90 font-medium">
              {[
                'Wedding & Pre-Wedding Shoots',
                'Candid & Cinematic Films',
                'Portraits & Event Coverage',
                'Direct Online Event Booking',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#E9A52D] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-3">
            <a
              href="https://om-photography.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#E9A52D] hover:bg-[#d89421] text-[#183B2B] text-xs sm:text-sm font-bold px-5 py-2.5 rounded-full transition-colors shadow-sm"
            >
              <span>Book Event · om-photography.in</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <span className="text-[11px] text-white/70">
              View portfolio &amp; check availability
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
