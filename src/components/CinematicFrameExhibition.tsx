'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, Sliders, Eye, Sparkles } from 'lucide-react';

interface ExhibitionFrame {
  id: string;
  productId: string;
  title: string;
  category: string;
  dimensions: string;
  frameStyle: string;
  frameBorderColor: string;
  frameBorderWidth: string;
  matColor?: string;
  image: string;
  isCustomImage?: boolean;
}

const EXHIBITION_FRAMES: ExhibitionFrame[] = [
  {
    id: 'frame-1',
    productId: 'monolith-matte-black',
    title: 'Alpine Pier at Morning Solitude',
    category: 'Nature & Wilderness',
    dimensions: '24 × 36 in',
    frameStyle: 'Matte Obsidian Black',
    frameBorderColor: '#161616',
    frameBorderWidth: '14px',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 'frame-2',
    productId: 'nordic-raw-oak',
    title: 'Flatiron Monochrome Metropolis',
    category: 'Urban Architecture',
    dimensions: '16 × 20 in',
    frameStyle: 'Nordic Raw Oak Hardwood',
    frameBorderColor: '#9E7448',
    frameBorderWidth: '13px',
    image: 'https://images.unsplash.com/photo-1518391846015-55a9cc003b25?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'frame-3',
    productId: 'minimalist-pure-white',
    title: 'Feline Gaze in Pure Window Light',
    category: 'Fine Portraiture',
    dimensions: '12 × 16 in',
    frameStyle: 'Minimalist Aluminium Alloy',
    frameBorderColor: '#222222',
    frameBorderWidth: '11px',
    image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'frame-4',
    productId: 'curated-triptych-wall-set',
    title: 'Nocturne Lunar Wanderer',
    category: 'Monochrome Astronomy',
    dimensions: '20 × 24 in',
    frameStyle: 'Classic Gallery Porcelain White',
    frameBorderColor: '#EBEBE6',
    frameBorderWidth: '12px',
    image: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'frame-5',
    productId: 'florentine-gilded-gold',
    title: 'Alpine Sunset Ridge in Gilded Leaf',
    category: 'Landscape Horizon',
    dimensions: '16 × 20 in',
    frameStyle: 'Florentine Gilded Antique Gold',
    frameBorderColor: '#C5A059',
    frameBorderWidth: '14px',
    image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'frame-6',
    productId: 'monolith-matte-black',
    title: 'Laughter in the Cloud Highlands',
    category: 'Editorial Portrait',
    dimensions: '16 × 20 in',
    frameStyle: 'Heritage American Walnut Spline',
    frameBorderColor: '#4A3323',
    frameBorderWidth: '13px',
    image: '/images/hero/central-woman-portrait.jpg',
    isCustomImage: true,
  },
  {
    id: 'frame-7',
    productId: 'florentine-gilded-gold',
    title: 'The Eternal Forehead Embrace',
    category: 'Milestones & Romance',
    dimensions: '12 × 16 in',
    frameStyle: 'Antiqued 24K Leaf Patina',
    frameBorderColor: '#C5A059',
    frameBorderWidth: '13px',
    image: '/images/hero/couple-gold-frame.jpg',
    isCustomImage: true,
  },
  {
    id: 'frame-8',
    productId: 'minimalist-pure-white',
    title: 'Eiffel Tower from the Seine Quay',
    category: 'Travel Memories',
    dimensions: '10 × 12 in',
    frameStyle: 'Museum Polaroid White Card',
    frameBorderColor: '#F4F4F0',
    frameBorderWidth: '10px',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'frame-9',
    productId: 'heritage-walnut-craft',
    title: 'Grand Colonnade Perspective',
    category: 'Architectural Antiquity',
    dimensions: '20 × 24 in',
    frameStyle: 'Deep Mahogany Shadowbox',
    frameBorderColor: '#3D1C19',
    frameBorderWidth: '14px',
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'frame-10',
    productId: 'archival-museum-canvas',
    title: 'Oceanic Horizon in Morning Mist',
    category: 'Atmospheric Seascapes',
    dimensions: '24 × 36 in',
    frameStyle: 'Industrial Brushed Silver Alloy',
    frameBorderColor: '#8E9193',
    frameBorderWidth: '12px',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=85',
  },
];

export const CinematicFrameExhibition: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const isInteracting = useRef(false);
  const touchStartX = useRef(0);

  const totalFrames = EXHIBITION_FRAMES.length;

  const nextFrame = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % totalFrames);
  }, [totalFrames]);

  const prevFrame = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + totalFrames) % totalFrames);
  }, [totalFrames]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextFrame();
      if (e.key === 'ArrowLeft') prevFrame();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextFrame, prevFrame]);

  // Touch Swipe Handlers for mobile responsiveness
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(deltaX) > 40) {
      if (deltaX > 0) prevFrame();
      else nextFrame();
    }
  };

  // Wheel interaction with throttle
  const handleWheel = (e: React.WheelEvent) => {
    if (isInteracting.current) return;
    if (Math.abs(e.deltaX) > 30 || Math.abs(e.deltaY) > 50) {
      isInteracting.current = true;
      if (e.deltaX > 0 || e.deltaY > 0) nextFrame();
      else prevFrame();
      setTimeout(() => {
        isInteracting.current = false;
      }, 400);
    }
  };

  const currentFrame = EXHIBITION_FRAMES[activeIndex];
  const progressRatio = ((activeIndex + 1) / totalFrames) * 100;

  return (
    <section
      ref={containerRef}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full min-h-[85vh] lg:min-h-screen bg-[#FAF7F2] text-[#15172D] flex flex-col justify-between py-16 sm:py-20 lg:py-24 overflow-hidden select-none border-b border-[#EFE8FC]"
    >
      {/* Studio Floor Radial Light Effect */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 50% 68%, rgba(113,56,200,0.06) 0%, rgba(168,85,247,0.03) 45%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      {/* Top Header */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
        {/* Subtle Accent Line Rule */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 mb-3 sm:mb-4">
          <div className="w-10 sm:w-16 h-[1px] bg-purple-200" />
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.26em] text-[#7138C8]">
            THE ART OF FRAMING
          </span>
          <div className="w-10 sm:w-16 h-[1px] bg-purple-200" />
        </div>

        {/* Editorial Heading */}
        <h2 className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.4rem] font-extrabold uppercase tracking-tightest leading-[0.9] text-[#15172D] mb-3">
          EVERY FRAME. <br />
          <span className="text-[#7138C8]">A DIFFERENT</span> STORY.
        </h2>

        {/* Supporting text */}
        <p className="text-xs sm:text-sm text-gray-600 font-sans max-w-lg mx-auto leading-relaxed">
          From unforgettable moments to timeless artwork. Discover the perfect frame for every memory.
        </p>
      </div>

      {/* 3D Curved Perspective Stage Viewport */}
      <div className="relative z-10 w-full my-auto py-10 flex items-center justify-center overflow-visible">
        <div
          className="relative w-full max-w-[1440px] h-[400px] sm:h-[480px] lg:h-[530px] flex items-center justify-center"
          style={{
            perspective: '1400px',
            transformStyle: 'preserve-3d',
          }}
        >
          {EXHIBITION_FRAMES.map((frame, index) => {
            // Calculate distance offset from activeIndex
            let offset = index - activeIndex;

            // Handle wrap-around distance so frames cycle naturally
            if (offset > totalFrames / 2) offset -= totalFrames;
            if (offset < -totalFrames / 2) offset += totalFrames;

            const isCenter = offset === 0;
            const absOffset = Math.abs(offset);

            // Hide frames far outside view
            if (absOffset > 3) return null;

            // 3D Transform calculations matching the reference coverflow
            let translateX = offset * 280; // Distance in X
            if (absOffset === 1) translateX = offset * 270;
            else if (absOffset === 2) translateX = offset * 255;
            else if (absOffset >= 3) translateX = offset * 240;

            let translateZ = -absOffset * 110;
            let rotateY = -offset * 26; // Tilted inwards toward center
            let scale = isCenter ? 1.25 : Math.max(0.68, 0.95 - absOffset * 0.14);
            let opacity = isCenter ? 1 : Math.max(0.35, 0.9 - absOffset * 0.28);
            let blur = isCenter ? 0 : absOffset * 1.5;
            let zIndex = 30 - absOffset * 5;

            return (
              <div
                key={frame.id}
                onClick={() => setActiveIndex(index)}
                style={{
                  transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  filter: `blur(${blur}px)`,
                  zIndex,
                  transformStyle: 'preserve-3d',
                  willChange: 'transform, opacity, filter',
                }}
                className={`absolute w-[220px] sm:w-[260px] lg:w-[285px] aspect-[3/4.2] transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] cursor-pointer select-none`}
              >
                {/* STRAIGHT RECTANGULAR EDGES ONLY (No rounded corners!) */}
                <div
                  style={{
                    borderColor: frame.frameBorderColor,
                    borderWidth: isCenter ? frame.frameBorderWidth : '8px',
                  }}
                  className={`relative w-full h-full bg-[#111] shadow-[0_30px_70px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.08)] transition-all duration-500 border-solid group`}
                >
                  {/* Passe-partout Mat Board inset for selected styles */}
                  <div className={`relative w-full h-full overflow-hidden bg-black ${frame.matColor ? 'p-3' : 'p-0'}`}>
                    <Image
                      src={frame.image}
                      alt={frame.title}
                      fill
                      priority={isCenter}
                      unoptimized
                      className={`object-cover transition-transform duration-700 ${
                        isCenter ? 'contrast-[1.12] brightness-100 group-hover:scale-105' : 'contrast-125 brightness-90 grayscale'
                      }`}
                      sizes="(max-width: 768px) 240px, 320px"
                    />

                    {/* Studio Glass Reflection Highlight */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/8 to-transparent pointer-events-none" />
                  </div>

                  {/* Floor Drop Shadow Reflection Beneath Frame */}
                  <div
                    className="absolute -bottom-8 inset-x-4 h-6 rounded-full bg-black/80 blur-md pointer-events-none -z-10"
                    style={{ transform: 'rotateX(80deg)' }}
                  />

                  {/* Active Center Frame Interactive Badges */}
                  {isCenter && (
                    <div className="absolute -bottom-10 inset-x-0 flex items-center justify-between gap-2 z-40 animate-in fade-in duration-300">
                      <Link
                        href={`/product/${frame.productId}`}
                        className="bg-[#141414] text-white hover:text-lime hover:border-lime border border-[#333] px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-wider transition-colors flex items-center gap-1 shadow-xl"
                      >
                        <span>VIEW FRAME</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>

                      <Link
                        href={`/custom-frames?preset=${frame.productId}`}
                        className="bg-lime text-[#080808] px-3.5 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider hover:bg-white transition-colors flex items-center gap-1 shadow-xl"
                      >
                        <Sliders className="w-3 h-3" />
                        <span>CUSTOMIZE</span>
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Circular Left & Right Control Arrows */}
        <button
          onClick={prevFrame}
          aria-label="Previous Frame"
          className="absolute left-4 sm:left-8 lg:left-14 top-1/2 -translate-y-1/2 z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-white/20 bg-[#080808]/70 hover:bg-lime hover:text-[#080808] hover:border-lime text-white flex items-center justify-center transition-all duration-300 backdrop-blur-md shadow-xl active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <button
          onClick={nextFrame}
          aria-label="Next Frame"
          className="absolute right-4 sm:right-8 lg:right-14 top-1/2 -translate-y-1/2 z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-white/20 bg-[#080808]/70 hover:bg-lime hover:text-[#080808] hover:border-lime text-white flex items-center justify-center transition-all duration-300 backdrop-blur-md shadow-xl active:scale-95"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      {/* Bottom Minimal Progress Indicator Bar & Counter */}
      <div className="relative z-10 max-w-xl mx-auto px-6 w-full flex flex-col items-center gap-2">
        {/* Dynamic Spec Label for active frame */}
        <div className="text-[11px] font-mono text-[#858585] uppercase tracking-widest text-center flex items-center gap-2">
          <span className="text-lime font-bold">{currentFrame.frameStyle}</span>
          <span>·</span>
          <span>{currentFrame.dimensions}</span>
        </div>

        {/* Counter and Progress Track */}
        <div className="flex items-center gap-4 w-full justify-center">
          {/* Active Index Counter (e.g. 01 / 10) */}
          <div className="font-mono text-xs tracking-wider select-none">
            <span className="text-lime font-bold">
              {String(activeIndex + 1).padStart(2, '0')}
            </span>
            <span className="text-[#555] mx-1.5">/</span>
            <span className="text-[#888]">
              {String(totalFrames).padStart(2, '0')}
            </span>
          </div>

          {/* Thin Progress Track */}
          <div className="w-40 sm:w-56 h-[2px] bg-[#222] relative rounded-full overflow-hidden">
            <div
              className="h-full bg-lime rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressRatio}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

