'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Eye, Sliders, ArrowUpRight } from 'lucide-react';
import { PRODUCTS } from '@/data/products';
import { useCart } from '@/context/CartContext';
import { Product } from '@/types';

export const TheGoodStuff: React.FC = () => {
  const { openQuickView } = useCart();
  const featured = PRODUCTS.slice(0, 6);

  return (
    <section className="bg-[#080808] py-24 sm:py-32 border-b border-[#292929] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with Monumental Stacked Editorial Typography */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 sm:mb-20 pb-8 border-b border-[#292929]">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-lime mb-3 block">
              // Selected Masterpieces 01—06
            </span>
            <h2 className="font-editorial-tight text-6xl sm:text-7xl md:text-8xl lg:text-9xl text-[#F5F5F0] leading-[0.85] tracking-tightest">
              THE <br />
              <span className="text-lime">GOOD</span> <br />
              STUFF<span className="text-lime">.</span>
            </h2>
          </div>

          <div className="mt-8 md:mt-0 max-w-sm">
            <p className="text-sm sm:text-base text-[#858585] mb-6 leading-relaxed">
              Every frame is engineered from raw sustainably milled hardwood profiles, backed by optical archival acrylic and 12-ink pigment fine art printing.
            </p>
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-lime hover:text-white transition-colors border-b border-lime pb-1"
            >
              <span>View All 24 Creations</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Asymmetrical Grid Layout (Not ordinary equal-sized cards!) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10">
          {/* Card 1: Large Featured Item (Span 7 cols) */}
          {featured[0] && (
            <div className="md:col-span-7 flex flex-col justify-between">
              <ProductAsymmetricCard product={featured[0]} aspectClass="h-[460px] sm:h-[580px]" onQuickView={openQuickView} isHeroCard />
            </div>
          )}

          {/* Card 2: Tall Vertical Slim Item (Span 5 cols) */}
          {featured[1] && (
            <div className="md:col-span-5 flex flex-col justify-between md:pt-16">
              <ProductAsymmetricCard product={featured[1]} aspectClass="h-[440px] sm:h-[520px]" onQuickView={openQuickView} />
            </div>
          )}

          {/* Card 3: Medium Horizontal (Span 5 cols) */}
          {featured[2] && (
            <div className="md:col-span-5 flex flex-col justify-between">
              <ProductAsymmetricCard product={featured[2]} aspectClass="h-[380px] sm:h-[450px]" onQuickView={openQuickView} />
            </div>
          )}

          {/* Card 4: Wide Feature Canvas (Span 7 cols) */}
          {featured[3] && (
            <div className="md:col-span-7 flex flex-col justify-between md:-mt-8">
              <ProductAsymmetricCard product={featured[3]} aspectClass="h-[400px] sm:h-[480px]" onQuickView={openQuickView} />
            </div>
          )}

          {/* Card 5 & 6: Balanced Asymmetric pair (Span 6 and 6 cols) */}
          {featured[4] && (
            <div className="md:col-span-6">
              <ProductAsymmetricCard product={featured[4]} aspectClass="h-[400px] sm:h-[460px]" onQuickView={openQuickView} />
            </div>
          )}
          {featured[5] && (
            <div className="md:col-span-6 md:pt-12">
              <ProductAsymmetricCard product={featured[5]} aspectClass="h-[400px] sm:h-[460px]" onQuickView={openQuickView} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

interface ProductCardProps {
  product: Product;
  aspectClass: string;
  onQuickView: (product: Product) => void;
  isHeroCard?: boolean;
}

const ProductAsymmetricCard: React.FC<ProductCardProps> = ({
  product,
  aspectClass,
  onQuickView,
  isHeroCard = false,
}) => {
  return (
    <div className="group relative bg-[#111111] border border-[#222222] hover:border-[#444444] transition-all duration-500 flex flex-col h-full overflow-hidden">
      {/* Top Meta Header */}
      <div className="p-4 sm:p-5 flex items-center justify-between border-b border-[#222222] bg-[#0d0d0d] z-10">
        <span className="text-[11px] font-mono uppercase tracking-wider text-[#858585]">
          {product.categoryLabel}
        </span>
        {product.badge && (
          <span className="text-[10px] font-mono font-bold tracking-widest uppercase bg-lime/10 text-lime border border-lime/30 px-2 py-0.5">
            {product.badge}
          </span>
        )}
      </div>

      {/* Product Image Area */}
      <div className={`relative w-full ${aspectClass} overflow-hidden bg-[#0a0a0a]`}>
        <Image
          src={product.image}
          alt={product.name}
          fill
          unoptimized
          className="object-cover img-monochrome group-hover:scale-105 transition-transform duration-700"
          sizes="(max-width: 768px) 100vw, 50vw"
        />

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 bg-[#080808]/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 p-4">
          <button
            onClick={() => onQuickView(product)}
            className="bg-[#181818] text-[#F5F5F0] hover:text-lime hover:bg-[#222] p-3 border border-[#333] transition-colors flex items-center gap-2 text-xs font-mono uppercase tracking-wider"
          >
            <Eye className="w-4 h-4 text-lime" />
            <span className="hidden sm:inline">Quick View</span>
          </button>

          <Link
            href={`/custom-frames?preset=${product.id}`}
            className="bg-lime text-[#080808] p-3 font-bold text-xs font-mono uppercase tracking-wider hover:bg-white transition-colors flex items-center gap-2 shadow-lg"
          >
            <Sliders className="w-4 h-4" />
            <span>Customize</span>
          </Link>
        </div>

        {/* Starting Price Tag */}
        <div className="absolute bottom-4 right-4 bg-[#080808]/90 backdrop-blur-sm border border-[#333] px-3 py-1 text-xs font-mono text-lime font-bold tracking-wider">
          From ${product.startingPrice}
        </div>
      </div>

      {/* Bottom Description & Links */}
      <div className="p-5 sm:p-6 flex flex-col justify-between flex-grow bg-[#111111]">
        <div>
          <h3 className="font-editorial text-2xl sm:text-3xl uppercase tracking-tight text-[#F5F5F0] group-hover:text-lime transition-colors mb-2">
            <Link href={`/product/${product.id}`}>{product.name}</Link>
          </h3>
          <p className="text-xs sm:text-sm text-[#858585] line-clamp-2 leading-relaxed mb-4">
            {product.description}
          </p>
        </div>

        <div className="pt-4 border-t border-[#1c1c1c] flex items-center justify-between">
          <span className="text-[11px] font-mono text-[#858585] uppercase">
            {product.finish}
          </span>
          <Link
            href={`/product/${product.id}`}
            className="text-xs font-mono text-lime group-hover:translate-x-1 transition-transform inline-flex items-center gap-1 uppercase"
          >
            <span>Details</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};

