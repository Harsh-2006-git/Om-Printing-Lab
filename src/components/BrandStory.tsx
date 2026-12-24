'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Compass, Shield, Award, Heart, CheckCircle2 } from 'lucide-react';

export const BrandStory: React.FC = () => {
  return (
    <section className="bg-white py-20 sm:py-28 border-b border-[#EFE8FC] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Workshop Photos */}
          <div className="lg:col-span-6 relative">
            {/* Primary Craftsperson Photo */}
            <div className="relative w-full max-w-[480px] h-[440px] sm:h-[520px] rounded-3xl overflow-hidden shadow-lg border border-[#EFE8FC] group">
              <Image
                src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=85"
                alt="FrameJoy Master Artisan in workshop"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

              <div className="absolute bottom-5 left-5 z-10 text-xs font-semibold text-white/90 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full">
                FrameJoy Artisans · Handcrafted Workshop
              </div>
            </div>

            {/* Overlapping Smaller Detail Photo (Bottom Right) */}
            <div className="absolute -bottom-6 -right-2 sm:-right-4 w-[180px] sm:w-[220px] h-[200px] sm:h-[240px] rounded-2xl border-4 border-white bg-white shadow-2xl overflow-hidden group">
              <Image
                src="https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=600&q=85"
                alt="Close up of hand-carved hardwood corner joint"
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute top-2 right-2 bg-[#7138C8] text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                Hand-Planed
              </div>
            </div>
          </div>

          {/* Right Column: Editorial Typography & Brand Narrative */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <span className="text-xs font-bold uppercase tracking-wider text-[#7138C8] bg-[#F3EEFF] px-3 py-1 rounded-full w-fit mb-4">
              Our Story & Promise
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#15172D] leading-[1.1] tracking-tight mb-6">
              Turning Your Digital Moments Into <span className="text-[#7138C8]">Timeless Wall Art</span>.
            </h2>

            {/* Purple Highlighted Core Quote */}
            <blockquote className="border-l-4 border-[#7138C8] pl-5 my-3 bg-[#FAF7F2] p-4 rounded-r-2xl">
              <p className="text-base sm:text-lg font-medium text-[#15172D] leading-snug italic">
                &ldquo;A photograph stuck in your phone gallery is easily forgotten. A memory framed in solid timber and archival glass brings daily joy to your home.&rdquo;
              </p>
            </blockquote>

            <div className="space-y-3.5 text-xs sm:text-sm text-gray-600 leading-relaxed my-5">
              <p>
                At FrameJoy, we believe that your most precious moments deserve more than ephemeral screen time. Whether it is a wedding day, a milestone birthday, your baby&apos;s first steps, or a family vacation, our mission is to make custom photo framing delightfully effortless, affordable, and museum-grade.
              </p>
              <p>
                We source only certified sustainably harvested natural hardwoods, employ 12-color archival giclée inks that never fade, and engineer zero-breakage armored packaging to deliver straight to your door across India.
              </p>
            </div>

            <div className="pt-5 border-t border-gray-100 flex flex-wrap items-center gap-6">
              <Link
                href="/collections"
                className="inline-flex items-center gap-2 bg-[#7138C8] hover:bg-[#5E2CA5] text-white px-6 py-3 rounded-2xl text-xs font-bold transition-all shadow-md shadow-purple-500/20"
              >
                <span>Shop Framed Prints</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <span className="text-xs font-semibold text-gray-500">
                Delivering Joy Across 19,000+ PIN Codes in India
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
