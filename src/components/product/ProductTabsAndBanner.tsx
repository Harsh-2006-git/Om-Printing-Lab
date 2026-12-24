'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  ShieldCheck,
  Clock,
  Gift,
  Star,
  ArrowRight,
  BadgeCheck,
} from 'lucide-react';
import {
  CUSTOM_SIZES,
  FrameColorOption,
  FrameDesignOption,
  PRODUCT_REVIEWS,
  ShowcaseProduct,
} from '@/data/frameCustomizer';

interface ProductTabsAndBannerProps {
  product: ShowcaseProduct;
  selectedDesign: FrameDesignOption;
  selectedColor: FrameColorOption;
  onStartCustomizing: () => void;
}

export const ProductTabsAndBanner: React.FC<ProductTabsAndBannerProps> = ({
  product,
  selectedDesign,
  selectedColor,
  onStartCustomizing,
}) => {
  const [tab, setTab] = useState<'description' | 'specifications' | 'reviews'>('description');

  const specs = [
    { label: 'Frame Material', value: selectedDesign.materialLabel || product.material },
    { label: 'Frame Color', value: selectedColor.name },
    {
      label: 'Available Sizes',
      value: CUSTOM_SIZES.map((s) => s.label).join(', '),
    },
    { label: 'Orientation', value: product.orientation },
    { label: 'Frame Thickness', value: product.thickness },
    { label: 'Glass Type', value: product.glassType },
    { label: 'Mounting Type', value: product.mountingType },
  ];

  const ratingBars = [
    { stars: 5, pct: 86 },
    { stars: 4, pct: 10 },
    { stars: 3, pct: 2 },
    { stars: 2, pct: 1 },
    { stars: 1, pct: 1 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5 items-stretch">
      {/* LEFT: Description / Specifications / Customer Reviews */}
      <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E6E1D8] shadow-soft overflow-hidden flex flex-col">
        {/* Tabs Header */}
        <div className="flex border-b border-[#EFEAE2] px-5 sm:px-7 gap-6 overflow-x-auto no-scrollbar">
          {[
            { id: 'description' as const, label: 'Description' },
            { id: 'specifications' as const, label: 'Specifications' },
            { id: 'reviews' as const, label: 'Customer Reviews' },
          ].map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`py-4 text-xs sm:text-sm font-semibold whitespace-nowrap relative transition-colors ${
                  active
                    ? 'text-[#183B2B] font-bold after:content-[""] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2.5px] after:bg-[#183B2B] after:rounded-full'
                    : 'text-[#6A665F] hover:text-[#183B2B]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="p-5 sm:p-7 flex-1">
          {tab === 'description' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-8 space-y-4">
                <p className="text-xs sm:text-sm text-[#3B3E38] leading-relaxed">
                  {product.longDescription}
                </p>
                <ul className="space-y-2.5 text-xs sm:text-sm text-[#20231F]">
                  {[
                    'High-quality wooden frame with mitered corners',
                    'Available in multiple rich natural & modern colors',
                    'Multiple size options from tabletop to gallery wall',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2.5 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-[#183B2B] shrink-0 fill-[#EAF1DF]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Nested Key Features Card */}
              <div className="md:col-span-4 bg-[#FAF7F2] rounded-xl border border-[#EFEAE2] p-4 space-y-3">
                <h4 className="text-xs font-bold text-[#183B2B]">Key Features</h4>
                {[
                  { icon: ShieldCheck, label: 'Premium Quality' },
                  { icon: Clock, label: 'Long Lasting' },
                  { icon: Gift, label: 'Perfect Gift' },
                ].map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div key={feat.label} className="flex items-center gap-2.5 text-xs font-medium text-[#20231F]">
                      <Icon className="w-4 h-4 text-[#315B3C] shrink-0" />
                      <span>{feat.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'specifications' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {specs.map((row) => (
                <div
                  key={row.label}
                  className="bg-[#FAF7F2] border border-[#EFEAE2] rounded-xl p-3.5"
                >
                  <span className="block text-[10.5px] font-bold uppercase tracking-wide text-[#77736D] mb-0.5">
                    {row.label}
                  </span>
                  <span className="font-semibold text-[#20231F]">{row.value}</span>
                </div>
              ))}
            </div>
          )}

          {tab === 'reviews' && (
            <div className="space-y-6">
              {/* Rating Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center bg-[#FAF7F2] rounded-xl border border-[#EFEAE2] p-4">
                <div className="sm:col-span-4 text-center sm:border-r sm:border-[#E6E1D8] sm:pr-4">
                  <div className="text-4xl font-extrabold text-[#183B2B]">
                    {product.rating.toFixed(1)}
                  </div>
                  <div className="flex items-center justify-center gap-0.5 my-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 fill-[#F5A623] text-[#F5A623]"
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-[#77736D] font-medium">
                    {product.reviewsCount.toLocaleString('en-IN')} verified reviews
                  </p>
                </div>

                <div className="sm:col-span-8 space-y-1.5">
                  {ratingBars.map((bar) => (
                    <div key={bar.stars} className="flex items-center gap-2 text-[11px]">
                      <span className="w-8 font-semibold text-[#20231F]">{bar.stars} ★</span>
                      <div className="flex-1 h-2 bg-[#E6E1D8] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#F5A623] rounded-full"
                          style={{ width: `${bar.pct}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-[#77736D] font-medium">{bar.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Review Cards (text-only with clean initials badges) */}
              <div className="space-y-3">
                {PRODUCT_REVIEWS.map((rev) => {
                  const initials = rev.name
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((p) => p[0].toUpperCase())
                    .join('');
                  return (
                    <div
                      key={rev.id}
                      className="p-4 rounded-xl border border-[#EFEAE2] bg-white space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-full bg-[#EAF1DF] border border-[#D4E2BE] text-[#183B2B] text-[11px] font-bold flex items-center justify-center shrink-0">
                            {initials}
                          </span>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-[#20231F]">{rev.name}</span>
                              {rev.verified && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#315B3C] bg-[#EAF1DF] px-2 py-0.5 rounded-full">
                                  <BadgeCheck className="w-3 h-3" /> Verified
                                </span>
                              )}
                            </div>
                            <span className="text-[10.5px] text-[#77736D]">
                              {rev.city} · {rev.date}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star
                              key={i}
                              className="w-3 h-3 fill-[#F5A623] text-[#F5A623]"
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs font-bold text-[#20231F]">{rev.title}</p>
                      <p className="text-xs text-[#55524C] leading-relaxed">{rev.comment}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: Make it Personal Promo Card */}
      <div className="lg:col-span-4 relative rounded-2xl overflow-hidden bg-[#EFE8DC] border border-[#E6E1D8] shadow-soft min-h-[210px] flex items-center group">
        <img
          src="/images/framenest/promo-custom.jpg"
          alt="Make it Personal custom couple photo frame"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover object-right group-hover:scale-[1.03] transition-transform duration-500"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#EFE8DC] via-[#EFE8DC]/90 to-transparent w-[72%]"
          aria-hidden="true"
        />
        <div className="relative z-10 p-6 max-w-[65%] space-y-2.5">
          <h3 className="font-heading text-2xl font-bold text-[#183B2B] leading-tight">
            Make it Personal
          </h3>
          <p className="text-xs text-[#4C4943] leading-relaxed">
            Turn your memories into a beautiful frame.
          </p>
          <button
            type="button"
            onClick={onStartCustomizing}
            className="mt-2 inline-flex items-center gap-1.5 bg-[#183B2B] hover:bg-[#122D21] text-white text-xs font-semibold px-5 py-2.5 rounded-full transition-colors shadow-soft"
          >
            <span>Customize Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
