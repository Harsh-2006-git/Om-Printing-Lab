'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { BrandStory } from '@/components/BrandStory';
import { StatsSection } from '@/components/StatsSection';
import { Shield, Sparkles, Compass, ArrowRight, Award, Heart, CheckCircle2 } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="bg-[#FAF7F2] min-h-screen pt-8 pb-20 text-[#15172D]">
      {/* Intro Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 border-b border-gray-200">
        <div className="flex items-center gap-2 mb-3">
          <span className="w-2 h-2 rounded-full bg-[#7138C8] animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider text-[#7138C8]">
            About FrameJoy · Handcrafted in India
          </span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-[#15172D] tracking-tight leading-[1.05] mb-5">
          Framing Your Best Moments With <br className="hidden sm:inline" />
          <span className="text-[#7138C8]">Love & Master Craftsmanship</span>.
        </h1>

        <p className="text-sm sm:text-base text-gray-600 max-w-2xl leading-relaxed">
          From cherished wedding photos and unforgettable travel snaps to contemporary art prints, FrameJoy brings gallery-quality framing directly to your doorstep.
        </p>
      </div>

      {/* Brand Story Component */}
      <BrandStory />

      {/* 3 Core Craft Principles */}
      <section className="py-20 sm:py-24 border-b border-gray-200 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-[#7138C8] bg-[#F3EEFF] px-3 py-1 rounded-full inline-block mb-2">
            The FrameJoy Standard
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#15172D]">
            Why 50,000+ Indian Homes Trust Us
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-3xl border border-[#EFE8FC] shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-[#F3EEFF] text-[#7138C8] flex items-center justify-center font-bold text-lg mb-5">
              01
            </div>
            <h3 className="text-xl font-bold text-[#15172D] mb-3">
              100% Solid Natural Wood
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              We never use plastic corners or cheap foam mouldings. Every single frame is cut from solid ash, oak, and pine, hand-joined with reinforced corner splines.
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-[#EFE8FC] shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-[#F3EEFF] text-[#7138C8] flex items-center justify-center font-bold text-lg mb-5">
              02
            </div>
            <h3 className="text-xl font-bold text-[#15172D] mb-3">
              Ultra-Clear Glazing
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              We use optical-grade UV-filtering acrylic and museum glass that cuts glare and protects photographic dyes from sunlight degradation.
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-[#EFE8FC] shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-[#F3EEFF] text-[#7138C8] flex items-center justify-center font-bold text-lg mb-5">
              03
            </div>
            <h3 className="text-xl font-bold text-[#15172D] mb-3">
              100-Year Color Permanence
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Every 100% cotton rag print is produced with 12-colour UltraChrome mineral pigment inks, certified against discoloration for generations.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <StatsSection />

      {/* Ready to Frame CTA */}
      <section className="py-20 text-center bg-white border-b border-[#EFE8FC]">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#15172D] mb-3">
            Ready to Frame Your Story?
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mb-8 max-w-md mx-auto">
            Upload your photo or choose from our best-selling collections. We handle printing, custom framing, and doorstep delivery.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/custom-frames"
              className="inline-flex items-center gap-2 bg-[#7138C8] text-white px-8 py-3.5 rounded-2xl text-xs font-bold hover:bg-[#5E2CA5] transition-all shadow-md shadow-purple-500/20"
            >
              <span>Frame Your Own Photo</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 bg-[#F3EEFF] text-[#7138C8] hover:bg-[#EFE8FC] px-8 py-3.5 rounded-2xl text-xs font-bold transition-colors"
            >
              <span>Explore All Art Prints</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
