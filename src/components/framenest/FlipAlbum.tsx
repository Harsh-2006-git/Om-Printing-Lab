'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  X,
  Maximize2,
  BookOpen,
  ExternalLink,
  MessageCircle,
} from 'lucide-react';
import { WEDDING_ALBUM_01 } from '@/data/weddingAlbum01';

const WHATSAPP_ALBUM_URL =
  'https://wa.me/916265303386?text=Hi%20Om%20Photography,%20I%27d%20like%20to%20order%20a%20custom%20wedding%20%2F%20photo%20album!';

export const FlipAlbum: React.FC = () => {
  const album = WEDDING_ALBUM_01;
  const spreads = album.spreads;
  const totalSpreadsCount = spreads.length;
  // Step 0 = Front Cover, Steps 1..N = Spreads, Step N+1 = Back Cover
  const TOTAL_STEPS = totalSpreadsCount + 2;

  const [currentStep, setCurrentStep] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev' | null>(null);
  const [isAutoplay, setIsAutoplay] = useState(true);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  const [loadedUrls, setLoadedUrls] = useState<Set<string>>(new Set());

  const loadedUrlsRef = useRef<Set<string>>(new Set());
  const touchStartX = useRef<number | null>(null);
  const isFlippingRef = useRef(false);
  const currentStepRef = useRef(0);
  currentStepRef.current = currentStep;

  const isFrontClosed = currentStep === 0;
  const isBackClosed = currentStep === TOTAL_STEPS - 1;
  const isOpen = !isFrontClosed && !isBackClosed;
  const currentSpreadIdx = isOpen ? currentStep - 1 : 0;

  const markLoaded = useCallback((url: string) => {
    if (!loadedUrlsRef.current.has(url)) {
      loadedUrlsRef.current.add(url);
      setLoadedUrls(new Set(loadedUrlsRef.current));
    }
  }, []);

  // Preload covers + next 6 spreads aggressively
  useEffect(() => {
    const preload = (url: string) => {
      if (!url || loadedUrlsRef.current.has(url)) return;
      const img = new window.Image();
      img.src = url;
      img.onload = () => markLoaded(url);
    };

    preload(album.frontCover);
    preload(album.backCover);

    const startIdx = currentStep > 0 ? currentStep - 1 : 0;
    const endIdx = Math.min(spreads.length, startIdx + 6);
    for (let i = startIdx; i < endIdx; i++) {
      preload(spreads[i].url);
    }
  }, [currentStep, album.frontCover, album.backCover, spreads, markLoaded]);

  const executeFlip = useCallback((direction: 'next' | 'prev', targetStep: number) => {
    isFlippingRef.current = true;
    setIsFlipping(true);
    setFlipDirection(direction);

    setTimeout(() => {
      setCurrentStep(targetStep);
      currentStepRef.current = targetStep;
      setIsFlipping(false);
      setFlipDirection(null);
      isFlippingRef.current = false;
    }, 650);
  }, []);

  const getStepImageUrl = useCallback(
    (step: number): string | null => {
      if (step === 0) return album.frontCover;
      if (step === TOTAL_STEPS - 1) return album.backCover;
      return spreads[step - 1]?.url || null;
    },
    [album.frontCover, album.backCover, TOTAL_STEPS, spreads]
  );

  const turnToStep = useCallback(
    (direction: 'next' | 'prev', targetStep: number) => {
      if (isFlippingRef.current) return;
      const targetUrl = getStepImageUrl(targetStep);

      if (targetUrl && !loadedUrlsRef.current.has(targetUrl)) {
        let executed = false;
        const doFlip = () => {
          if (!executed) {
            executed = true;
            executeFlip(direction, targetStep);
          }
        };
        const img = new window.Image();
        img.src = targetUrl;
        img.onload = () => {
          markLoaded(targetUrl);
          doFlip();
        };
        img.onerror = doFlip;
        setTimeout(doFlip, 600);
        return;
      }

      executeFlip(direction, targetStep);
    },
    [getStepImageUrl, executeFlip, markLoaded]
  );

  const turnNext = useCallback(() => {
    const nextStep = (currentStepRef.current + 1) % TOTAL_STEPS;
    turnToStep('next', nextStep);
  }, [TOTAL_STEPS, turnToStep]);

  const turnPrev = useCallback(() => {
    if (currentStepRef.current <= 0) return;
    const prevStep = Math.max(currentStepRef.current - 1, 0);
    turnToStep('prev', prevStep);
  }, [turnToStep]);

  const turnNextRef = useRef(turnNext);
  turnNextRef.current = turnNext;

  // Auto-flip every 3.8s when enabled and lightbox is closed
  useEffect(() => {
    if (!isAutoplay || fullscreenImage) return;
    const timer = setInterval(() => {
      turnNextRef.current();
    }, 3800);
    return () => clearInterval(timer);
  }, [isAutoplay, fullscreenImage]);

  // Keyboard navigation only when lightbox is closed (or Escape to close lightbox)
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (fullscreenImage) {
        if (e.key === 'Escape') setFullscreenImage(null);
        return;
      }
      if (e.key === 'ArrowRight') turnNext();
      else if (e.key === 'ArrowLeft') turnPrev();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [fullscreenImage, turnNext, turnPrev]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 45) turnNext();
    else if (diff < -45) turnPrev();
    touchStartX.current = null;
  };

  const renderPanoramicPageHalf = (
    photoUrl: string,
    side: 'left' | 'right',
    spreadIdx: number
  ) => {
    const isImageReady = loadedUrls.has(photoUrl);

    return (
      <div className="relative w-full h-full bg-[#151E19] overflow-hidden select-none group">
        {!isImageReady && (
          <div className="absolute inset-0 bg-[#151E19] flex flex-col items-center justify-center gap-2 z-10">
            <div className="w-6 h-6 border-2 border-[#E9A52D]/30 border-t-[#E9A52D] rounded-full animate-spin" />
            <span className="text-[#E8F0DB]/80 text-[9px] tracking-widest uppercase">
              Loading Spread {spreadIdx + 1}...
            </span>
          </div>
        )}

        <div
          className={`absolute top-0 bottom-0 w-[200%] h-full transition-opacity duration-300 ${isImageReady ? 'opacity-100' : 'opacity-0'
            } ${side === 'left' ? 'left-0' : '-left-[100%]'}`}
        >
          <Image
            src={photoUrl}
            alt={`Wedding Album Spread ${spreadIdx + 1} (${side})`}
            fill
            unoptimized
            priority={spreadIdx < 3}
            sizes="(max-width: 768px) 100vw, 1400px"
            className="object-cover object-left"
            onLoad={() => markLoaded(photoUrl)}
          />
        </div>

        {/* Soft center spine shadow */}
        {side === 'left' ? (
          <div className="absolute right-0 top-0 bottom-0 w-4 bg-gradient-to-l from-black/15 to-transparent pointer-events-none z-10" />
        ) : (
          <div className="absolute left-0 top-0 bottom-0 w-4 bg-gradient-to-r from-black/15 to-transparent pointer-events-none z-10" />
        )}

        {/* Page Number */}
        <div
          className={`absolute bottom-2 ${side === 'left' ? 'left-3' : 'right-3'
            } z-20 px-2 py-0.5 rounded-full bg-black/45 backdrop-blur-sm text-[9px] font-semibold text-white/90`}
        >
          {side === 'left' ? spreadIdx * 2 + 1 : spreadIdx * 2 + 2}
        </div>

        {/* Zoom high-res spread button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setFullscreenImage(photoUrl);
          }}
          aria-label="View full high-res spread"
          title="View Full High-Res Spread"
          className="absolute top-2.5 right-2.5 z-20 p-1.5 rounded-full bg-black/60 hover:bg-black/85 text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  };

  return (
    <section
      id="interactive-album"
      className="relative w-full py-10 sm:py-14 bg-[#FAF7F2] overflow-hidden select-none border-y border-[#E6E1D8]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-5 sm:mb-7">
          <div className="inline-flex items-center justify-center gap-2 mb-2">
            <span className="w-6 h-[1px] bg-[#E9A52D]" />
            <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.22em] uppercase text-[#315B3C]">
              3D Photobook Experience
            </span>
            <span className="w-6 h-[1px] bg-[#E9A52D]" />
          </div>

          <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl text-[#183B2B] font-bold tracking-tight mb-2">
            Handcrafted Luxury Wedding Albums
          </h2>

          <p className="text-[#5A5752] text-xs sm:text-sm leading-relaxed max-w-xl mx-auto">
            Flip through a real 62-spread layflat wedding album printed at our lab. Click any page, swipe, or use the arrows to explore every panoramic spread.
          </p>


        </div>

        {/* 3D Photobook Stage */}
        <div
          className={`relative mx-auto w-full my-3 sm:my-5 px-2 sm:px-8 transition-all duration-700 ease-out ${isOpen ? 'max-w-[96vw] xl:max-w-[1340px]' : 'max-w-[360px] sm:max-w-[480px] md:max-w-[540px]'
            }`}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Hardcover Outer Casing */}
          <div className="relative w-full rounded-xl sm:rounded-2xl p-2 sm:p-3 bg-[#14221B] shadow-[0_24px_60px_rgba(24,59,43,0.25),0_10px_28px_rgba(0,0,0,0.16)] border border-[#243B2F]">
            {/* CASE 1: Front Cover Closed */}
            {isFrontClosed && (
              <div
                onClick={turnNext}
                className="relative w-full aspect-[3/2] rounded-md overflow-hidden cursor-pointer group"
              >
                <Image
                  src={album.frontCover}
                  alt="Wedding Album Front Cover"
                  fill
                  unoptimized
                  priority
                  sizes="(max-width: 768px) 92vw, 560px"
                  className="object-cover group-hover:scale-[1.015] transition-transform duration-500"
                  onLoad={() => markLoaded(album.frontCover)}
                />
                <div className="absolute bottom-3 right-3 z-10">
                  <span className="px-3.5 py-1.5 rounded-full bg-black/65 backdrop-blur-sm text-white text-[11px] font-semibold tracking-wide flex items-center gap-1.5 shadow-lg border border-white/20">
                    Click to Open →
                  </span>
                </div>
                <div
                  className="absolute right-0 top-1 bottom-1 w-2 pointer-events-none opacity-65"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(to right, #E9A52D 0px, #E9A52D 1px, #FFF 1px, #FFF 2px)',
                  }}
                />
              </div>
            )}

            {/* CASE 2: Back Cover Closed */}
            {isBackClosed && (
              <div
                onClick={() => {
                  setCurrentStep(0);
                  currentStepRef.current = 0;
                }}
                className="relative w-full aspect-[3/2] rounded-md overflow-hidden cursor-pointer group"
              >
                <Image
                  src={album.backCover}
                  alt="Wedding Album Back Cover"
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 92vw, 560px"
                  className="object-cover group-hover:scale-[1.015] transition-transform duration-500"
                  onLoad={() => markLoaded(album.backCover)}
                />
                <div className="absolute bottom-3 left-3 z-10">
                  <span className="px-3.5 py-1.5 rounded-full bg-black/65 backdrop-blur-sm text-white text-[11px] font-semibold tracking-wide flex items-center gap-1.5 shadow-lg border border-white/20">
                    ↺ Restart Album
                  </span>
                </div>
                <div
                  className="absolute left-0 top-1 bottom-1 w-2 pointer-events-none opacity-65"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(to right, #E9A52D 0px, #E9A52D 1px, #FFF 1px, #FFF 2px)',
                  }}
                />
              </div>
            )}

            {/* CASE 3: Open Panoramic 2-Page Spread */}
            {isOpen && (
              <div
                className="relative w-full aspect-[3/1] rounded-[6px] bg-[#111] grid grid-cols-2 gap-0 shadow-inner overflow-hidden"
                style={{
                  perspective: '2600px',
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Static Left Page */}
                <div
                  onClick={turnPrev}
                  className="relative h-full w-full cursor-pointer z-10 overflow-hidden"
                >
                  {renderPanoramicPageHalf(
                    spreads[
                      isFlipping && flipDirection === 'prev'
                        ? Math.max(0, currentSpreadIdx - 1)
                        : currentSpreadIdx
                    ].url,
                    'left',
                    isFlipping && flipDirection === 'prev'
                      ? Math.max(0, currentSpreadIdx - 1)
                      : currentSpreadIdx
                  )}
                </div>

                {/* Natural Center Spine Seam */}
                <div className="absolute left-1/2 top-0 bottom-0 w-[1px] -translate-x-1/2 z-30 pointer-events-none bg-black/20" />

                {/* Static Right Page */}
                <div
                  onClick={turnNext}
                  className="relative h-full w-full cursor-pointer z-10 overflow-hidden"
                >
                  {renderPanoramicPageHalf(
                    spreads[
                      isFlipping && flipDirection === 'next'
                        ? Math.min(totalSpreadsCount - 1, currentSpreadIdx + 1)
                        : currentSpreadIdx
                    ].url,
                    'right',
                    isFlipping && flipDirection === 'next'
                      ? Math.min(totalSpreadsCount - 1, currentSpreadIdx + 1)
                      : currentSpreadIdx
                  )}
                </div>

                {/* 3D Flipping Leaf */}
                {isFlipping && (
                  <div
                    className={`absolute top-0 bottom-0 w-1/2 z-50 pointer-events-none shadow-2xl ${flipDirection === 'next'
                      ? 'left-1/2 origin-left animate-[flipForward_0.65s_cubic-bezier(0.4,0,0.2,1)_forwards]'
                      : 'left-0 origin-right animate-[flipBackward_0.65s_cubic-bezier(0.4,0,0.2,1)_forwards]'
                      }`}
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    {/* Front Face */}
                    <div
                      className="absolute inset-0 w-full h-full overflow-hidden"
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                    >
                      {renderPanoramicPageHalf(
                        spreads[currentSpreadIdx].url,
                        flipDirection === 'next' ? 'right' : 'left',
                        currentSpreadIdx
                      )}
                    </div>

                    {/* Back Face */}
                    <div
                      className="absolute inset-0 w-full h-full overflow-hidden"
                      style={{
                        transform: 'rotateY(180deg)',
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                    >
                      {(() => {
                        const targetIdx =
                          flipDirection === 'next'
                            ? Math.min(totalSpreadsCount - 1, currentSpreadIdx + 1)
                            : Math.max(0, currentSpreadIdx - 1);
                        return renderPanoramicPageHalf(
                          spreads[targetIdx].url,
                          flipDirection === 'next' ? 'left' : 'right',
                          targetIdx
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Page Stack Depth */}
            <div className="w-[99.4%] h-1 bg-[#EBECE7] rounded-b-sm mx-auto border-t border-[#D5D8D2]" />
            <div className="w-[98.8%] h-0.5 bg-[#DCDED8] rounded-b-sm mx-auto" />
          </div>

          {/* Left / Right Nav Arrows */}
          <button
            type="button"
            onClick={turnPrev}
            disabled={currentStep <= 0}
            aria-label="Previous Spread"
            className={`absolute -left-1 sm:left-0 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 border border-[#E6E1D8] shadow-soft flex items-center justify-center text-[#183B2B] transition-all ${currentStep <= 0
              ? 'opacity-30 cursor-not-allowed'
              : 'hover:bg-[#183B2B] hover:text-white hover:border-[#183B2B]'
              }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={turnNext}
            aria-label="Next Spread"
            className="absolute -right-1 sm:right-0 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 border border-[#E6E1D8] shadow-soft flex items-center justify-center text-[#183B2B] hover:bg-[#183B2B] hover:text-white hover:border-[#183B2B] transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>


      </div>

      {/* Fullscreen High-Res Lightbox */}
      {fullscreenImage && (
        <div
          onClick={() => setFullscreenImage(null)}
          className="fixed inset-0 z-[160] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-[fadeIn_0.25s_ease-out]"
        >
          <button
            type="button"
            onClick={() => setFullscreenImage(null)}
            aria-label="Close fullscreen view"
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-[95vw] max-h-[90vh] aspect-[3/1] w-full rounded-lg overflow-hidden border border-white/20 shadow-2xl"
          >
            <Image
              src={fullscreenImage}
              alt="High Resolution Album Spread"
              fill
              unoptimized
              className="object-contain"
              sizes="95vw"
            />
          </div>
        </div>
      )}
    </section>
  );
};
