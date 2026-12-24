'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Camera, Heart, ArrowDown } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <section className="relative w-full flex-grow flex items-center justify-center overflow-hidden bg-[#080808] px-6 sm:px-10 lg:px-14 xl:px-16">
      {/* Max width container matching 1648px primary reference */}
      <div className="max-w-[1648px] mx-auto w-full flex items-center justify-between">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center w-full">
          {/* ======================================================== */}
          {/* LEFT CONTENT COLUMN                                      */}
          {/* ======================================================== */}
          <div className="lg:col-span-6 flex flex-col justify-center max-w-[620px]">
            {/* Top Small Label + Extended Rule Line */}
            <div className="flex items-center gap-3.5 mb-3 sm:mb-4 lg:mb-4">
              <span className="tracking-[0.24em] text-[10.5px] sm:text-[11px] font-sans font-semibold text-[#909090] uppercase select-none whitespace-nowrap">
                THE ART OF PRESERVING MEMORIES.
              </span>
              <div className="w-20 sm:w-28 lg:w-36 h-[1px] bg-[#383838]" />
            </div>

            {/* Monumental Headline in Exactly 3 Lines */}
            <h1 className="font-sans font-black tracking-[-0.04em] text-[3.2rem] sm:text-[3.8rem] md:text-[4.2rem] lg:text-[3.8rem] xl:text-[4.4rem] 2xl:text-[4.8rem] leading-[0.88] uppercase select-none mb-4 sm:mb-5 lg:mb-4">
              <span className="block text-white">YOUR</span>
              <span className="block text-lime">MOMENTS.</span>
              <span className="block text-white whitespace-nowrap">
                OUR{' '}
                <span className="relative inline-block text-white">
                  {/* Orange Brush / Oval Pill Graphic Behind "M" & "ASTER" */}
                  <span
                    className="absolute -left-2 sm:-left-3 -bottom-0.5 sm:-bottom-1 w-[60%] sm:w-[56%] h-[62%] sm:h-[66%] bg-[#FA4D1E] rounded-full -z-10 transform -rotate-1 pointer-events-none"
                    aria-hidden="true"
                  />
                  MASTERPIECE.
                </span>
              </span>
            </h1>

            {/* Description Subtitle (Exact 2 lines) */}
            <p className="text-[13.5px] sm:text-[14.5px] lg:text-[14.5px] text-[#A0A0A0] max-w-[420px] mb-6 sm:mb-7 lg:mb-6 leading-[1.6] font-sans">
              Some moments deserve more than a place in your gallery. <br className="hidden sm:inline" />
              Give them a place on your walls.
            </p>

            {/* Pill Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 mb-6 sm:mb-7 lg:mb-6">
              <Link
                href="/custom-frames"
                className="group inline-flex items-center gap-2 rounded-full bg-lime text-[#080808] px-7 sm:px-8 py-3 sm:py-3.5 lg:py-3.5 text-xs sm:text-[12.5px] font-bold font-sans tracking-wide uppercase hover:bg-white hover:text-[#080808] transition-all duration-300 shadow-[0_0_22px_rgba(212,255,0,0.35)]"
              >
                <span>CREATE YOUR FRAME</span>
                <span className="text-sm font-bold group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
                  ↗
                </span>
              </Link>

              <Link
                href="/collections"
                className="group inline-flex items-center gap-2 rounded-full bg-transparent border border-[#555] hover:border-white text-white px-7 sm:px-8 py-3 sm:py-3.5 lg:py-3.5 text-xs sm:text-[12.5px] font-bold font-sans tracking-wide uppercase hover:bg-white/10 transition-all duration-300"
              >
                <span>EXPLORE COLLECTION</span>
                <span className="text-sm font-bold group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
                  ↗
                </span>
              </Link>
            </div>

            {/* Feature Indicators Row */}
            <div className="flex items-center gap-4 sm:gap-6 text-[10px] sm:text-[10.5px] lg:text-[11px] font-sans font-semibold tracking-wider uppercase text-[#909090] select-none">
              <div className="flex items-center gap-2">
                <svg className="w-3.5 h-3.5 text-lime fill-current" viewBox="0 0 24 24">
                  <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" />
                </svg>
                <span>PREMIUM PRINTING</span>
              </div>

              <span className="text-[#333] font-light">|</span>

              <div className="flex items-center gap-2">
                <Camera className="w-3.5 h-3.5 text-lime stroke-[2]" />
                <span>CUSTOM FRAMING</span>
              </div>

              <span className="text-[#333] font-light">|</span>

              <div className="flex items-center gap-2">
                <Heart className="w-3.5 h-3.5 text-lime stroke-[2]" />
                <span>MADE WITH LOVE</span>
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* RIGHT VISUAL COLLAGE (Exact placement from reference)     */}
          {/* ======================================================== */}
          <div className="lg:col-span-6 relative flex justify-center items-center h-[420px] sm:h-[480px] lg:h-[480px] xl:h-[530px]">
            {/* Parallax Container */}
            <div
              className="relative w-full max-w-[520px] lg:max-w-[560px] xl:max-w-[620px] h-full flex items-center justify-center transition-transform duration-300 ease-out"
              style={{
                transform: `translate3d(${mousePos.x * 6}px, ${mousePos.y * 6}px, 0)`,
              }}
            >
              {/* 1. Large Warm Orange Backdrop Circle */}
              <div
                className="absolute w-[300px] h-[300px] sm:w-[350px] sm:h-[350px] lg:w-[370px] lg:h-[370px] xl:w-[420px] xl:h-[420px] rounded-full bg-[#FA4D1E] -z-10 shadow-[0_20px_80px_rgba(250,77,30,0.4)]"
                style={{
                  top: '10%',
                  left: '16%',
                  transform: `translate3d(${mousePos.x * -5}px, ${mousePos.y * -5}px, 0)`,
                }}
              />

              {/* Delicate Celestial Orbit Wire SVG */}
              <svg
                className="absolute w-[460px] h-[460px] sm:w-[520px] sm:h-[520px] pointer-events-none -z-10 opacity-30"
                viewBox="0 0 600 600"
                fill="none"
              >
                <ellipse
                  cx="300"
                  cy="300"
                  rx="260"
                  ry="190"
                  transform="rotate(-25 300 300)"
                  stroke="#FFFFFF"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
              </svg>

              {/* Sparkle 1: Left of Polaroid */}
              <div className="absolute top-[26%] left-[6%] z-20 pointer-events-none">
                <svg className="w-4 h-4 text-[#FF9B82] fill-current animate-pulse" viewBox="0 0 24 24">
                  <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" />
                </svg>
              </div>

              {/* Sparkle 2: Lower Center near wooden frame */}
              <div className="absolute bottom-[8%] left-[34%] z-20 pointer-events-none">
                <svg className="w-4 h-4 text-[#FF9B82] fill-current animate-pulse" viewBox="0 0 24 24">
                  <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" />
                </svg>
              </div>

              {/* Neon Lime Handwritten Scribble Doodle (Top Right above Golden Frame) */}
              <div className="absolute -top-1 sm:top-1 right-12 sm:right-16 z-30 pointer-events-none">
                <svg
                  className="w-18 sm:w-22 lg:w-24 h-10 sm:h-12 text-lime drop-shadow-[0_0_8px_#D4FF00]"
                  viewBox="0 0 100 50"
                  fill="none"
                >
                  <path
                    d="M 10 38 L 35 12 L 60 40 L 82 15 L 94 28"
                    stroke="#D4FF00"
                    strokeWidth="3.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* ======================================================== */}
              {/* FRAME 1: Central Large Black Portrait Frame (CENTER)      */}
              {/* Uses exact user-provided smiling woman portrait           */}
              {/* ======================================================== */}
              <div
                className="relative z-20 w-[200px] sm:w-[245px] lg:w-[255px] xl:w-[285px] aspect-[3/4.2] bg-[#101010] p-2.5 sm:p-3 border-[8px] sm:border-[10px] lg:border-[11px] border-[#181818] shadow-[0_30px_70px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.06)] transform -rotate-[2.5deg] group transition-transform duration-500 hover:rotate-0 hover:scale-[1.02]"
                style={{
                  transform: `rotate(-2.5deg) translate3d(${mousePos.x * 4}px, ${mousePos.y * 4}px, 0)`,
                }}
              >
                {/* Photo: Joyful laughing woman looking up */}
                <div className="relative w-full h-full overflow-hidden bg-black">
                  <Image
                    src="/images/hero/central-woman-portrait.jpg"
                    alt="Joyful portrait in central frame"
                    fill
                    priority
                    unoptimized
                    className="object-cover grayscale contrast-[1.15] brightness-95"
                    sizes="350px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/8 to-transparent pointer-events-none" />
                </div>

                {/* Overlapping Lime Badge: CUSTOMIZE THIS FRAME → */}
                <Link
                  href="/custom-frames"
                  className="absolute -bottom-3 sm:-bottom-3.5 -right-3.5 sm:-right-5 z-40 bg-lime text-[#080808] px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-[3px] font-sans font-black text-[10px] sm:text-[11px] tracking-wider uppercase shadow-[0_10px_25px_rgba(0,0,0,0.6)] flex items-center gap-1.5 hover:bg-white transition-all transform hover:scale-105 whitespace-nowrap"
                >
                  <span>CUSTOMIZE THIS FRAME</span>
                  <span className="text-xs font-bold">→</span>
                </Link>
              </div>

              {/* ======================================================== */}
              {/* FRAME 2: White Polaroid Frame (Upper Left)                */}
              {/* ======================================================== */}
              <div
                className="absolute -top-2 sm:top-1 left-2 sm:left-5 z-20 w-[100px] sm:w-[125px] lg:w-[125px] xl:w-[140px] bg-white p-1.5 pb-5 sm:pb-7 shadow-[0_20px_45px_rgba(0,0,0,0.85)] transform -rotate-[10deg] transition-transform duration-500 hover:rotate-[-4deg] hover:scale-105 cursor-pointer"
                style={{
                  transform: `rotate(-10deg) translate3d(${mousePos.x * -5}px, ${mousePos.y * -5}px, 0)`,
                }}
              >
                <div className="relative aspect-square w-full bg-black overflow-hidden">
                  <Image
                    src="https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=85"
                    alt="Eiffel tower black and white polaroid"
                    fill
                    unoptimized
                    className="object-cover grayscale contrast-125"
                    sizes="180px"
                  />
                </div>
              </div>

              {/* ======================================================== */}
              {/* FRAME 3: Golden Antique Frame (Upper Right)               */}
              {/* Uses exact user-provided romantic couple portrait         */}
              {/* ======================================================== */}
              <div
                className="absolute top-7 sm:top-9 -right-2 sm:right-1 z-15 w-[105px] sm:w-[125px] lg:w-[125px] xl:w-[145px] aspect-[3/4] bg-[#141414] p-1.5 sm:p-2 border-[7px] sm:border-[8px] lg:border-[9px] border-[#C5A059] shadow-[0_25px_50px_rgba(0,0,0,0.9),inset_0_0_8px_rgba(0,0,0,0.6)] transform rotate-[7deg] ring-1 ring-[#e5c07b]/40 transition-transform duration-500 hover:rotate-[2deg] hover:scale-105"
                style={{
                  transform: `rotate(7deg) translate3d(${mousePos.x * 5}px, ${mousePos.y * 5}px, 0)`,
                  borderColor: '#C5A059',
                }}
              >
                <div className="relative w-full h-full bg-black overflow-hidden">
                  <Image
                    src="/images/hero/couple-gold-frame.jpg"
                    alt="Couple portrait in gold frame"
                    fill
                    unoptimized
                    className="object-cover grayscale contrast-125"
                    sizes="180px"
                  />
                </div>
              </div>

              {/* ======================================================== */}
              {/* FRAME 4: Wooden Landscape Frame (Lower Left)              */}
              {/* ======================================================== */}
              <div
                className="absolute -bottom-3 sm:-bottom-1 left-1 sm:left-4 z-30 w-[150px] sm:w-[185px] lg:w-[190px] xl:w-[215px] aspect-[4/3] bg-[#161616] p-1.5 sm:p-2 border-[7px] sm:border-[8px] border-[#9E7348] shadow-[0_30px_60px_rgba(0,0,0,0.95)] transform -rotate-[7deg] transition-transform duration-500 hover:rotate-[-2deg] hover:scale-105"
                style={{
                  transform: `rotate(-7deg) translate3d(${mousePos.x * -6}px, ${mousePos.y * -6}px, 0)`,
                }}
              >
                <div className="relative w-full h-full bg-black overflow-hidden">
                  <Image
                    src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=85"
                    alt="Mountain landscape in wooden frame"
                    fill
                    unoptimized
                    className="object-cover grayscale contrast-125"
                    sizes="250px"
                  />
                </div>
              </div>

              {/* ======================================================== */}
              {/* FRAME 5: Black Architectural Frame (Lower Right)          */}
              {/* Colonnade arcade architecture                            */}
              {/* ======================================================== */}
              <div
                className="absolute bottom-5 sm:bottom-7 -right-3 sm:-right-1 z-15 w-[100px] sm:w-[120px] lg:w-[120px] xl:w-[135px] aspect-[3/4.2] bg-[#111111] p-1.5 sm:p-2 border-[6px] sm:border-[7px] border-[#1E1E1E] shadow-[0_25px_50px_rgba(0,0,0,0.9)] transform rotate-[3deg] transition-transform duration-500 hover:rotate-0 hover:scale-105"
                style={{
                  transform: `rotate(3deg) translate3d(${mousePos.x * 3}px, ${mousePos.y * 3}px, 0)`,
                }}
              >
                <div className="relative w-full h-full bg-black overflow-hidden">
                  <Image
                    src="https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=85"
                    alt="Colonnade architecture in black frame"
                    fill
                    unoptimized
                    className="object-cover grayscale contrast-[1.25]"
                    sizes="180px"
                  />
                </div>
              </div>
            </div>

            {/* Viewport Vertical Slider Indicator (Far Right) */}
            <div className="hidden xl:flex absolute -right-6 top-1/2 -translate-y-1/2 flex-col items-center gap-2.5 text-xs font-mono text-[#808080] select-none">
              <span className="text-[11px]">01</span>
              <div className="w-[2px] h-12 bg-[#262626] relative rounded-full overflow-hidden">
                <div className="w-full h-5 bg-white rounded-full absolute top-0" />
              </div>
              <span className="text-[11px]">04</span>
              <div className="w-6 h-6 rounded-full border border-[#333] flex items-center justify-center text-[#888] hover:text-white hover:border-white transition-colors cursor-pointer mt-1">
                <ArrowDown className="w-3 h-3" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
