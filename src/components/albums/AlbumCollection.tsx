'use client';

import React from 'react';
import { Sparkles, BookOpen, Baby, Users } from 'lucide-react';
import { AlbumCategoryCard, AlbumCategoryItem } from './AlbumCategoryCard';

const ALBUM_CATEGORIES: AlbumCategoryItem[] = [
  {
    id: 'luxury-wedding',
    title: 'Luxury Wedding Albums',
    description: 'Timeless memories, beautifully bound.',
    image: '/images/albums/album-wedding-hd.jpg?v=4',
    icon: Sparkles,
    href: '#interactive-album',
  },
  {
    id: 'layflat-photobooks',
    title: 'Layflat & Hardcover Books',
    description: 'Stunning layouts, flawless finish.',
    image: '/images/albums/album-layflat-hd.jpg?v=4',
    icon: BookOpen,
    href: "https://wa.me/916265303386?text=Hi%20Om%20Photography,%20I'd%20like%20a%20quote%20for%20Layflat%20%26%20Hardcover%20Photobooks!",
  },
  {
    id: 'birthday-baby-travel',
    title: 'Birthday, Baby & Travel',
    description: 'Capture every milestone.',
    image: '/images/albums/album-baby-hd.jpg?v=4',
    icon: Baby,
    href: "https://wa.me/916265303386?text=Hi%20Om%20Photography,%20I'd%20like%20a%20quote%20for%20Birthday%2C%20Baby%20or%20Travel%20Albums!",
  },
  {
    id: 'family-memory',
    title: 'Family Memory Albums',
    description: 'Cherish together forever.',
    image: '/images/albums/album-family-hd.jpg?v=4',
    icon: Users,
    href: "https://wa.me/916265303386?text=Hi%20Om%20Photography,%20I'd%20like%20a%20quote%20for%20Family%20Memory%20Albums!",
  },
];

export const AlbumCollection: React.FC = () => {
  return (
    <div className="bg-[#FAF8F4] border-x-0 sm:border-x border-[#E6E1D8] px-4 sm:px-7 lg:px-10 py-6 sm:py-7">
      {/* Centered Heading with horizontal divider lines spanning full width */}
      <div className="flex items-center justify-center gap-3 sm:gap-4 mb-4 sm:mb-5">
        <span className="flex-1 h-[1px] bg-[#E2DDD3]" />
        <h3 className="font-heading text-[15px] sm:text-lg font-bold text-[#20231F] tracking-tight whitespace-nowrap">
          Our Photo Album Collection
        </h3>
        <span className="flex-1 h-[1px] bg-[#E2DDD3]" />
      </div>

      {/* Full-width balanced 4-col row */}
      <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
        {ALBUM_CATEGORIES.map((item) => (
          <AlbumCategoryCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
};
