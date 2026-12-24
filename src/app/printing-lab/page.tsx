'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { PrintingLab } from '@/components/PrintingLab';
import { PRINT_PAPERS } from '@/data/materials';
import { Check, ArrowRight, ShieldCheck, Sparkles, Award } from 'lucide-react';

export default function PrintingLabPage() {
  return (
    <div className="bg-[#FAF7F2] min-h-screen pt-8 text-[#15172D]">
      {/* Intro Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 border-b border-gray-200">
        <div className="flex items-center gap-2 mb-3">
          <span className="w-2 h-2 rounded-full bg-[#7138C8] animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider text-[#7138C8]">
            Archival Laboratory · ISO 9706 Certified
          </span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-[#15172D] tracking-tight leading-[1.05] mb-5">
          Fine Art <span className="text-[#7138C8]">Giclée Printing Lab</span>.
        </h1>

        <p className="text-sm sm:text-base text-gray-600 max-w-2xl leading-relaxed">
          We operate an advanced archival printing facility combining UltraChrome PRO12 mineral pigment suspension with 100% cotton European rag papers. Zero fading for over 100 years.
        </p>
      </div>

      {/* Main Process Timeline Component */}
      <PrintingLab />

      {/* Deep Dive: Paper Substrates Grid */}
      <section className="py-20 sm:py-24 border-b border-gray-200 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#7138C8] bg-[#F3EEFF] px-3 py-1 rounded-full mb-2 inline-block">
            Archival Substrates & Papers
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#15172D]">
            Museum Substrate Comparison
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PRINT_PAPERS.map((paper) => (
            <div
              key={paper.id}
              className="bg-white rounded-3xl border border-[#EFE8FC] p-6 shadow-sm flex flex-col justify-between"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#7138C8] block mb-2">
                  Archival Cotton
                </span>
                <h3 className="text-lg font-bold text-[#15172D] mb-2">
                  {paper.name}
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed mb-6">
                  {paper.description}
                </p>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs font-semibold">
                <span className="text-gray-500">Upgrade Option</span>
                <span className="text-[#7138C8] font-bold">
                  {paper.priceModifier > 0 ? `+₹${paper.priceModifier * 10}` : 'Standard Included'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Call To Action */}
      <section className="py-20 text-center bg-white border-b border-[#EFE8FC]">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#15172D] mb-3">
            Ready to Print Your Photos?
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mb-8">
            Upload your favorite photos from your phone or camera and let our laboratory calibrate them for museum display.
          </p>
          <Link
            href="/custom-frames"
            className="inline-flex items-center gap-2 bg-[#7138C8] hover:bg-[#5E2CA5] text-white px-8 py-3.5 rounded-2xl text-xs font-bold transition-all shadow-md shadow-purple-500/20"
          >
            <span>Start Custom Photo Print Order</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
