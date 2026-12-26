'use client';

import React from 'react';
import { MotionConfig } from 'framer-motion';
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
import { ScrollReveal } from '@/components/framenest/ScrollReveal';
import { ScrollProgressBar } from '@/components/framenest/ScrollProgressBar';

export default function HomePage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="w-full bg-[#FAF7F2] text-[#20231F]">
        {/* Top Scroll Reading Progress Bar */}
        <ScrollProgressBar />

        {/* Above-the-fold stage: fits Hero + Categories inside 1 screen on both mobile and desktop */}
        <div className="w-full h-[calc(100svh-64px)] min-h-[540px] max-h-[860px] lg:h-[calc(100vh-72px)] lg:min-h-[560px] lg:max-h-none flex flex-col overflow-hidden">
          <div className="flex-1 min-h-0 flex flex-col">
            <HeroSection />
          </div>
          <CategorySection />
        </div>

        {/* Below-the-fold smooth scroll-triggered reveals */}
        <ScrollReveal direction="up" distance={26}>
          <PromotionalBanners />
        </ScrollReveal>

        <ScrollReveal direction="up" distance={28} delay={0.05}>
          <BestSellersSection />
        </ScrollReveal>

        <ScrollReveal direction="scale" delay={0.05}>
          <FrameTypesShowcase />
        </ScrollReveal>

        <ScrollReveal direction="up" distance={20}>
          <BenefitsSection />
        </ScrollReveal>

        <ScrollReveal direction="scale" duration={0.7}>
          <PhotoAlbumsSection />
        </ScrollReveal>

        <ScrollReveal direction="up" distance={30}>
          <FlipAlbum />
        </ScrollReveal>

        <ScrollReveal direction="up" distance={26}>
          <ReelsShowcaseSection />
        </ScrollReveal>

        <ScrollReveal direction="up" distance={26} delay={0.04}>
          <TestimonialsSection />
        </ScrollReveal>

        <ScrollReveal direction="up" distance={22}>
          <FaqSection />
        </ScrollReveal>

        <ScrollReveal direction="scale">
          <NewsletterSection />
        </ScrollReveal>
      </div>
    </MotionConfig>
  );
}
