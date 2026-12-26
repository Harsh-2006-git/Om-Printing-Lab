'use client';

import React from 'react';
import { PhotoAlbumsHero } from './PhotoAlbumsHero';
import { AlbumCollection } from './AlbumCollection';
import { PhotographyStudioSection } from './PhotographyStudioSection';

export const PhotoAlbumsSection: React.FC = () => {
  return (
    <section
      id="photo-albums"
      className="scroll-mt-20 max-w-[1380px] mx-auto px-0 sm:px-6 lg:px-8 pb-10 sm:pb-12"
    >
      <div className="rounded-none sm:rounded-3xl shadow-none sm:shadow-soft overflow-hidden">
        <PhotoAlbumsHero />
        <AlbumCollection />
        <PhotographyStudioSection />
      </div>
    </section>
  );
};
