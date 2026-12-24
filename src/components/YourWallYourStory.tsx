'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Sparkles, ArrowRight, Eye, Camera } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { DEFAULT_PRESET_PHOTOS } from '@/data/materials';

export const YourWallYourStory: React.FC = () => {
  const { openRoomPreview } = useCart();

  const handleLaunchRoomPreview = () => {
    openRoomPreview({
      photoUrl: DEFAULT_PRESET_PHOTOS[0].url,
      photoFileName: 'monochrome_architectural.jpg',
      size: '20x24',
      frameColor: 'natural-oak',
      frameThickness: 'classic',
      matBoard: 'polar-white',
      matWidthInches: 2.0,
      glass: 'archival-uv',
      paper: 'fine-art-matte',
      zoom: 1,
      cropPosition: { x: 0, y: 0 },
      totalPrice: 285,
    });
  };

  return (
    <section className="relative bg-[#080808] py-28 sm:py-36 border-b border-[#292929] overflow-hidden">
      {/* Background Graphic Sun Accent */}
      <div
        className="graphic-sun w-[380px] h-[380px] sm:w-[500px] sm:h-[500px] -right-24 top-12 opacity-35 blur-[2px]"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-16 pb-8 border-b border-[#292929]">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-lime mb-3 block">
              // Interior Architecture & Scale
            </span>
            <h2 className="font-editorial-tight text-6xl sm:text-8xl lg:text-9xl text-[#F5F5F0] leading-[0.85] tracking-tightest">
              YOUR WALL<span className="text-lime">.</span> <br />
              YOUR STORY<span className="text-[#F04423]">.</span>
            </h2>
          </div>

          <div className="mt-8 lg:mt-0 max-w-md">
            <p className="text-sm sm:text-base text-[#858585] mb-6 leading-relaxed">
              Don&apos;t guess the dimensions. Experience how custom-milled frames harmonize with your home lighting, ceiling proportions, and interior furnishings before precision cutting begins.
            </p>
            <button
              onClick={handleLaunchRoomPreview}
              className="inline-flex items-center gap-3 bg-lime text-[#080808] px-6 py-3.5 text-xs font-mono font-bold uppercase tracking-wider hover:bg-white transition-all shadow-[0_0_20px_rgba(212,255,0,0.25)]"
            >
              <Camera className="w-4 h-4" />
              <span>PREVIEW IT IN YOUR ROOM</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Large Cinematic Interior Showcase */}
        <div className="relative w-full h-[460px] sm:h-[620px] md:h-[720px] border border-[#292929] overflow-hidden group">
          <Image
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85"
            alt="Interior gallery wall showcasing museum frames"
            fill
            unoptimized
            className="object-cover img-monochrome group-hover:scale-[1.02] transition-transform duration-1000"
          />

          {/* Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/40" />

          {/* Interactive Floating Tags on the wall frames */}
          <div className="absolute top-1/4 left-1/3 z-20 group/tag">
            <div className="relative">
              <div className="w-3.5 h-3.5 rounded-full bg-lime animate-ping absolute inset-0 opacity-75" />
              <div className="w-3.5 h-3.5 rounded-full bg-lime relative z-10 cursor-pointer" />
              <div className="absolute left-6 -top-2 bg-[#0c0c0c]/95 backdrop-blur-md border border-lime px-3 py-1.5 whitespace-nowrap opacity-0 group-hover/tag:opacity-100 transition-opacity">
                <span className="text-[11px] font-mono text-lime uppercase font-bold block">
                  Matte Black 24×36&quot;
                </span>
                <span className="text-[10px] font-mono text-[#858585]">
                  Museum Acrylic · Fine Art Rag
                </span>
              </div>
            </div>
          </div>

          <div className="absolute bottom-1/3 right-1/4 z-20 group/tag">
            <div className="relative">
              <div className="w-3.5 h-3.5 rounded-full bg-lime animate-ping absolute inset-0 opacity-75" />
              <div className="w-3.5 h-3.5 rounded-full bg-lime relative z-10 cursor-pointer" />
              <div className="absolute left-6 -top-2 bg-[#0c0c0c]/95 backdrop-blur-md border border-lime px-3 py-1.5 whitespace-nowrap opacity-0 group-hover/tag:opacity-100 transition-opacity">
                <span className="text-[11px] font-mono text-lime uppercase font-bold block">
                  Nordic Oak 16×20&quot;
                </span>
                <span className="text-[10px] font-mono text-[#858585]">
                  Beeswax Finish · Warm Ivory Mat
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Banner inside Showcase */}
          <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-6 bg-[#0c0c0c]/90 backdrop-blur-md border border-[#292929]">
            <div className="mb-4 sm:mb-0">
              <span className="text-xs font-mono text-lime uppercase font-bold block mb-1">
                Atelier Room Scale Guarantee
              </span>
              <p className="text-xs font-mono text-[#858585]">
                Includes complimentary laser alignment hanging templates and precision brass brackets with every order.
              </p>
            </div>
            <Link
              href="/custom-frames"
              className="border border-[#444] hover:border-lime text-[#F5F5F0] hover:text-lime px-5 py-2.5 text-xs font-mono uppercase tracking-wider transition-colors whitespace-nowrap"
            >
              Start Custom Design →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

