import React from 'react';
import Link from 'next/link';
import { Gift, ArrowRight } from 'lucide-react';

export const AnnouncementBar: React.FC = () => {
  return (
    <div className="w-full bg-[#183B2B] text-white text-[11px] sm:text-xs font-medium">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-3">
        <span className="hidden sm:block w-20" aria-hidden="true" />
        <div className="flex items-center gap-2 truncate mx-auto">
          <Gift className="w-3.5 h-3.5 text-[#E9A52D] shrink-0" />
          <span className="truncate">
            Flat <strong className="text-white font-semibold">20% OFF</strong> on Custom Frames{' '}
            <span className="opacity-60 mx-1">|</span> Use Code:{' '}
            <strong className="text-[#E9A52D] tracking-wide font-bold">FRAME20</strong>
          </span>
        </div>
        <Link
          href="/collections"
          className="hidden sm:inline-flex items-center gap-1 text-white/90 hover:text-white transition-colors whitespace-nowrap font-medium shrink-0"
        >
          <span>Shop Now</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
};
