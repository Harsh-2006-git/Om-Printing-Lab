'use client';

import React from 'react';
import { PhotoAlbumsHero } from './PhotoAlbumsHero';
import { AlbumCollection } from './AlbumCollection';
import { PhotographyStudioSection } from './PhotographyStudioSection';

export const PhotoAlbumsSection: React.FC = () => {
  return (
    <section
      id="photo-albums"
      className="scroll-mt-20 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-12"
    >
      <div className="rounded-3xl shadow-soft overflow-hidden">
        <PhotoAlbumsHero />
        <AlbumCollection />
        <PhotographyStudioSection />
      </div>
    </section>
  );
};
