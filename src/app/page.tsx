'use client';

import React from 'react';
import { HeroSection } from '@/components/framenest/HeroSection';
import { CategorySection } from '@/components/framenest/CategorySection';
import { PromotionalBanners } from '@/components/framenest/PromotionalBanners';
import { BestSellersSection } from '@/components/framenest/BestSellersSection';
import { FrameTypesShowcase } from '@/components/framenest/FrameTypesShowcase';
import { BenefitsSection } from '@/components/framenest/BenefitsSection';
import { PhotoAlbumsSection } from '@/components/albums/PhotoAlbumsSection';
import { FlipAlbum } from '@/components/framenest/FlipAlbum';
import { ReelsShowcaseSection } from '@/components/framenest/ReelsShowcaseSection';
import { TestimonialsSection } from '@/components/framenest/TestimonialsSection';
import { FaqSection } from '@/components/framenest/FaqSection';
import { NewsletterSection } from '@/components/framenest/NewsletterSection';

export default function HomePage() {
  return (
    <div className="w-full bg-[#FAF7F2] text-[#20231F]">
      {/* Above-the-fold desktop stage: Hero + all 8 Categories fit cleanly in 100vh below the 72px sticky header */}
      <div className="w-full lg:h-[calc(100vh-72px)] lg:min-h-[560px] flex flex-col justify-between">
        <div className="flex-1 min-h-0 flex flex-col">
          <HeroSection />
        </div>
        <CategorySection />
      </div>

      <PromotionalBanners />
      <BestSellersSection />
      <FrameTypesShowcase />
      <BenefitsSection />
      <PhotoAlbumsSection />
      <FlipAlbum />
      <ReelsShowcaseSection />
      <TestimonialsSection />
      <FaqSection />
      <NewsletterSection />
    </div>
  );
}
