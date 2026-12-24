'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { X, ChevronLeft, ChevronRight, Film, ArrowRight, ImagePlus } from 'lucide-react';
import { SHOWCASE_REELS } from '@/data/reels';

export interface ClientReel {
  id: string;
  title: string;
  views: string;
  videoUrl: string;
  publicId?: string;
  poster: string;
}

function ReelCard({ reel, onOpen }: { reel: ClientReel; onOpen: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => {});
  }, []);

  return (
    <div
      onClick={onOpen}
      className="flex-shrink-0 w-[168px] sm:w-[210px] md:w-[235px] lg:w-[255px] aspect-[9/16] rounded-2xl overflow-hidden relative group/card cursor-pointer snap-start bg-[#183B2B] border border-[#E6E1D8] shadow-soft hover:shadow-hover hover:-translate-y-1.5 transition-all duration-300"
    >
      <video
        ref={videoRef}
        src={reel.videoUrl}
        poster={reel.poster}
        preload="metadata"
        loop
        muted
        playsInline
        className="w-full h-full object-cover group-hover/card:scale-[1.04] transition-transform duration-500"
      />

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent pointer-events-none" />

      {/* Center hover play icon */}
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 pointer-events-none">
        <div className="w-12 h-12 rounded-full bg-white/25 backdrop-blur-sm border border-white/50 flex items-center justify-center">
          <svg className="w-5 h-5 text-white fill-white ml-0.5" viewBox="0 0 24 24">
            <path d="M5 3l14 9-14 9V3z" />
          </svg>
        </div>
      </div>

      {/* Top-right REEL badge */}
      <div className="absolute top-2.5 right-2.5 bg-black/45 backdrop-blur-sm rounded-full px-2 py-0.5 text-white border border-white/20 flex items-center gap-1">
        <Film className="w-2.5 h-2.5" />
        <span className="text-[9px] font-semibold tracking-wider">REEL</span>
      </div>

      {/* Bottom text */}
      <div className="absolute bottom-3 left-3 right-3 text-white">
        <h3 className="font-heading text-xs sm:text-sm font-semibold leading-snug mb-1 line-clamp-2">
          {reel.title}
        </h3>
        <div className="flex items-center gap-1 text-white/75 text-[10px] font-medium">
          <svg
            className="w-3 h-3"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <span>{reel.views} Views</span>
        </div>
      </div>
    </div>
  );
}

function ReelModal({
  reels,
  index,
  onClose,
  onPrev,
  onNext,
}: {
  reels: ClientReel[];
  index: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const reel = reels[index];
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [showPauseIcon, setShowPauseIcon] = useState(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = isMuted;
    setIsPlaying(true);
    setShowPauseIcon(false);
    const tryPlay = () => v.play().catch(() => {});
    v.addEventListener('canplay', tryPlay, { once: true });
    return () => v.removeEventListener('canplay', tryPlay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = isMuted;
  }, [isMuted]);

  const handleTogglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setIsPlaying(true);
      setShowPauseIcon(false);
    } else {
      v.pause();
      setIsPlaying(false);
      setShowPauseIcon(true);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === ' ') {
        e.preventDefault();
        handleTogglePlay();
      }
      if (e.key === 'm' || e.key === 'M') setIsMuted((m) => !m);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose, onPrev, onNext]);

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-black/95"
      onClick={onClose}
    >
      <div
        className="relative flex-shrink-0 w-full h-full sm:h-[92vh] sm:w-auto sm:rounded-2xl overflow-hidden bg-black"
        style={{ aspectRatio: '9 / 16' }}
        onClick={(e) => e.stopPropagation()}
      >
        <video
          key={index}
          ref={videoRef}
          src={reel.videoUrl}
          poster={reel.poster}
          loop
          playsInline
          autoPlay
          muted={isMuted}
          onClick={handleTogglePlay}
          className="absolute inset-0 w-full h-full object-cover cursor-pointer"
        />

        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, transparent 22%, transparent 58%, rgba(0,0,0,0.82) 100%)',
          }}
        />

        {/* Top Bar */}
        <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 pt-5">
          <div className="bg-black/35 backdrop-blur-md border border-white/15 rounded-full px-3 py-1">
            <span className="text-white/90 text-[11px] font-semibold tracking-widest">
              {index + 1} / {reels.length}
            </span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close reel"
            className="w-9 h-9 rounded-full bg-black/35 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pause Flash */}
        {showPauseIcon && (
          <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
            <div className="w-16 h-16 rounded-full bg-black/50 backdrop-blur-sm border border-white/25 flex items-center justify-center">
              <svg className="w-7 h-7 text-white fill-white" viewBox="0 0 24 24">
                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
              </svg>
            </div>
          </div>
        )}

        {/* Side Nav */}
        {reels.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPrev();
              }}
              aria-label="Previous reel"
              className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/35 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNext();
              }}
              aria-label="Next reel"
              className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/35 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Bottom Info & Controls */}
        <div className="absolute bottom-0 left-0 right-0 z-20 px-5 pb-6 pt-12">
          <h3 className="text-white font-heading text-lg font-semibold leading-snug mb-1">
            {reel.title}
          </h3>
          <p className="text-white/65 text-[11px] mb-4">{reel.views} Views</p>

          <div className="flex items-center justify-between">
            <span className="text-white/55 text-[10px] font-semibold uppercase tracking-[0.16em]">
              Om Frames · Om Photography
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleTogglePlay();
                }}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all"
              >
                {isPlaying ? (
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 fill-current ml-0.5" viewBox="0 0 24 24">
                    <path d="M5 3l14 9-14 9V3z" />
                  </svg>
                )}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMuted((m) => !m);
                }}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all"
              >
                {isMuted ? (
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
                  </svg>
                ) : (
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {reels.length > 1 && (
            <div className="flex justify-center gap-1.5 mt-4">
              {reels.map((_, i) => (
                <div
                  key={i}
                  className={`rounded-full transition-all duration-300 ${
                    i === index ? 'w-5 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/30'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export const ReelsShowcaseSection: React.FC = () => {
  const [reels, setReels] = useState<ClientReel[]>(SHOWCASE_REELS);
  const [modalIndex, setModalIndex] = useState<number | null>(null);
  const [activeDot, setActiveDot] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/reels', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setReels(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    document.body.style.overflow = modalIndex !== null ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [modalIndex]);

  if (reels.length === 0) return null;

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    const progress = scrollLeft / (scrollWidth - clientWidth || 1);
    const idx = Math.round(progress * (reels.length - 1));
    if (!isNaN(idx) && idx >= 0 && idx < reels.length) setActiveDot(idx);
  };

  const scrollByDir = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const { scrollLeft, clientWidth } = scrollRef.current;
    scrollRef.current.scrollTo({
      left: dir === 'left' ? scrollLeft - clientWidth * 0.75 : scrollLeft + clientWidth * 0.75,
      behavior: 'smooth',
    });
  };

  const jumpToReel = (idx: number) => {
    if (!scrollRef.current) return;
    const { scrollWidth, clientWidth } = scrollRef.current;
    const maxScroll = Math.max(0, scrollWidth - clientWidth);
    const target = reels.length > 1 ? (idx / (reels.length - 1)) * maxScroll : 0;
    scrollRef.current.scrollTo({ left: target, behavior: 'smooth' });
    setActiveDot(idx);
  };

  return (
    <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#315B3C] mb-1">
            <Film className="w-3.5 h-3.5" />
            Studio Stories &amp; Reels
          </span>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#20231F] tracking-tight">
            Experience Our <span className="text-[#315B3C]">Reels</span>
          </h2>
        </div>
        <p className="text-xs text-[#77736D] max-w-sm">
          Short stories. Big emotions. Watch our latest wedding &amp; studio reels behind the lens.
        </p>
      </div>

      {/* Horizontal Carousel */}
      <div className="relative">
        <button
          type="button"
          onClick={() => scrollByDir('left')}
          aria-label="Previous reels"
          className="hidden sm:flex absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 bg-white border border-[#E6E1D8] hover:border-[#183B2B] hover:bg-[#183B2B] hover:text-white rounded-full items-center justify-center text-[#183B2B] shadow-soft transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="w-full flex gap-3.5 sm:gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory py-2 scroll-smooth"
        >
          {reels.map((reel, idx) => (
            <ReelCard key={reel.id} reel={reel} onOpen={() => setModalIndex(idx)} />
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollByDir('right')}
          aria-label="Next reels"
          className="hidden sm:flex absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 bg-white border border-[#E6E1D8] hover:border-[#183B2B] hover:bg-[#183B2B] hover:text-white rounded-full items-center justify-center text-[#183B2B] shadow-soft transition-all"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Clickable Pagination Dots */}
      <div className="flex justify-center gap-1.5 mt-4">
        {reels.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => jumpToReel(idx)}
            aria-label={`Jump to reel ${idx + 1}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              activeDot === idx ? 'w-6 bg-[#183B2B]' : 'w-2 bg-[#D3DFC1] hover:bg-[#315B3C]/60'
            }`}
          />
        ))}
      </div>

      {/* Bottom CTA Banner */}
      <div className="mt-7 bg-[#E8F0DB] border border-[#D4E2BE] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="hidden sm:flex w-10 h-10 rounded-xl bg-white border border-[#D4E2BE] items-center justify-center text-[#183B2B] shrink-0">
            <Film className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-heading text-sm sm:text-base font-bold text-[#183B2B]">
              Love what you see?
            </h4>
            <p className="text-xs text-[#4C5E48]">
              Turn your favorite moments into handcrafted frames delivered right to your home.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/product/premium-wooden-frame"
            className="inline-flex items-center gap-1.5 bg-[#183B2B] hover:bg-[#122D21] text-white text-xs font-semibold px-4 py-2.5 rounded-full transition-colors whitespace-nowrap"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            <span>Customize Frame</span>
          </Link>
          <Link
            href="/collections"
            className="inline-flex items-center gap-1.5 bg-white hover:bg-[#FAF7F2] border border-[#183B2B]/40 text-[#183B2B] text-xs font-semibold px-4 py-2.5 rounded-full transition-colors whitespace-nowrap"
          >
            <span>Shop Frames</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Full-Screen Modal */}
      {modalIndex !== null && (
        <ReelModal
          reels={reels}
          index={modalIndex}
          onClose={() => setModalIndex(null)}
          onPrev={() => setModalIndex((i) => (i === null || i === 0 ? reels.length - 1 : i - 1))}
          onNext={() => setModalIndex((i) => (i === null ? 0 : (i + 1) % reels.length))}
        />
      )}
    </section>
  );
};
