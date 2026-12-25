'use client';

import React, { useState } from 'react';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import {
  SearchCatalogProduct,
  SEARCH_CATEGORIES,
  SEARCH_COLORS,
  SEARCH_MATERIALS,
  SEARCH_SIZES,
} from '@/data/catalogSearch';

export interface FilterState {
  categories: string[];
  pricePresets: string[];
  maxPrice: number;
  colors: string[];
  sizes: string[];
  materials: string[];
  availability: string[];
  minRating: number | null;
}

export const INITIAL_FILTERS: FilterState = {
  categories: [],
  pricePresets: [],
  maxPrice: 2500,
  colors: [],
  sizes: [],
  materials: [],
  availability: [],
  minRating: null,
};

export const PRICE_PRESETS = [
  { id: 'under-500', label: 'Under ₹500', min: 0, max: 499 },
  { id: '500-999', label: '₹500 – ₹999', min: 500, max: 999 },
  { id: '1000-1499', label: '₹1,000 – ₹1,499', min: 1000, max: 1499 },
  { id: 'above-1500', label: 'Above ₹1,500', min: 1500, max: 99999 },
];

interface FilterSidebarProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onClearAll: () => void;
  onApplyMobile?: () => void;
  isMobile?: boolean;
  products?: SearchCatalogProduct[];
}

function toggleInArray(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  filters,
  onChange,
  onClearAll,
  onApplyMobile,
  isMobile = false,
  products = [],
}) => {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    category: true,
    price: true,
    color: false,
    size: false,
    material: false,
    availability: false,
    rating: false,
  });
  const [showAllCats, setShowAllCats] = useState(false);

  const allCategories = Array.from(
    new Set([...SEARCH_CATEGORIES, ...products.map((p) => p.category).filter(Boolean)])
  );

  const toggleSection = (key: string) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const visibleCategories = showAllCats ? allCategories : allCategories.slice(0, 4);

  const sectionHeader = (key: string, label: string, count = 0) => (
    <button
      type="button"
      onClick={() => toggleSection(key)}
      aria-expanded={openSections[key]}
      className="w-full py-2.5 flex items-center justify-between text-left text-xs font-bold text-[#20231F] hover:text-[#183B2B] transition-colors"
    >
      <span className="flex items-center gap-1.5">
        {label}
        {count > 0 && (
          <span className="text-[10px] font-bold bg-[#E8F0DB] text-[#183B2B] px-1.5 py-0.5 rounded-full">
            {count}
          </span>
        )}
      </span>
      <ChevronDown
        className={`w-3.5 h-3.5 text-[#5A5752] transition-transform duration-200 ${
          openSections[key] ? 'rotate-180' : ''
        }`}
      />
    </button>
  );

  return (
    <div className={isMobile ? 'flex flex-col h-full' : ''}>
      {/* Sidebar Header */}
      <div className="flex items-center justify-between pb-3 mb-1 border-b border-[#EFEAE2]">
        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#183B2B]">
          <SlidersHorizontal className="w-4 h-4" />
          Filters
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClearAll}
            className="text-[11px] font-semibold text-[#5A5752] hover:text-[#183B2B] hover:underline"
          >
            Clear All
          </button>
          {isMobile && onApplyMobile && (
            <button
              type="button"
              onClick={onApplyMobile}
              aria-label="Close filters"
              className="p-1 rounded-full hover:bg-[#FAF7F2] text-[#20231F]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Accordion Sections */}
      <div className={`divide-y divide-[#EFEAE2] ${isMobile ? 'flex-1 overflow-y-auto pr-1' : ''}`}>
        {/* Category */}
        <div className="py-1">
          {sectionHeader('category', 'Category', filters.categories.length)}
          {openSections.category && (
            <div className="pb-2.5 space-y-1.5">
              {visibleCategories.map((cat) => {
                const count = products.filter((p) => p.category === cat).length;
                const checked = filters.categories.includes(cat);
                return (
                  <label
                    key={cat}
                    className="flex items-center justify-between gap-2 text-xs text-[#3F423C] cursor-pointer hover:text-[#183B2B]"
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          onChange({
                            ...filters,
                            categories: toggleInArray(filters.categories, cat),
                          })
                        }
                        className="w-3.5 h-3.5 rounded accent-[#183B2B]"
                      />
                      <span>{cat}</span>
                    </span>
                    <span className="text-[10.5px] text-[#8E8A82]">({count})</span>
                  </label>
                );
              })}
              {allCategories.length > 4 && (
                <button
                  type="button"
                  onClick={() => setShowAllCats((p) => !p)}
                  className="text-[11px] font-semibold text-[#315B3C] hover:underline pt-0.5"
                >
                  {showAllCats ? '− Show Less' : `+ Show More (${allCategories.length - 4})`}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Price Range */}
        <div className="py-1">
          {sectionHeader(
            'price',
            'Price Range',
            filters.pricePresets.length + (filters.maxPrice < 2500 ? 1 : 0)
          )}
          {openSections.price && (
            <div className="pb-2.5 space-y-2">
              {PRICE_PRESETS.map((preset) => {
                const checked = filters.pricePresets.includes(preset.id);
                return (
                  <label
                    key={preset.id}
                    className="flex items-center gap-2 text-xs text-[#3F423C] cursor-pointer hover:text-[#183B2B]"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        onChange({
                          ...filters,
                          pricePresets: toggleInArray(filters.pricePresets, preset.id),
                        })
                      }
                      className="w-3.5 h-3.5 rounded accent-[#183B2B]"
                    />
                    <span>{preset.label}</span>
                  </label>
                );
              })}
              <div className="pt-1.5 space-y-1">
                <div className="flex justify-between text-[10.5px] font-semibold text-[#5A5752]">
                  <span>₹100</span>
                  <span className="text-[#183B2B]">Up to ₹{filters.maxPrice.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={200}
                  max={2500}
                  step={100}
                  value={filters.maxPrice}
                  onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
                  className="w-full accent-[#183B2B] cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>

        {/* Frame Color */}
        <div className="py-1">
          {sectionHeader('color', 'Frame Color', filters.colors.length)}
          {openSections.color && (
            <div className="pb-2.5 space-y-1.5">
              {SEARCH_COLORS.map((c) => {
                const checked = filters.colors.includes(c.name);
                return (
                  <label
                    key={c.name}
                    className="flex items-center gap-2 text-xs text-[#3F423C] cursor-pointer hover:text-[#183B2B]"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        onChange({
                          ...filters,
                          colors: toggleInArray(filters.colors, c.name),
                        })
                      }
                      className="w-3.5 h-3.5 rounded accent-[#183B2B]"
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span>{c.name}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Size */}
        <div className="py-1">
          {sectionHeader('size', 'Size', filters.sizes.length)}
          {openSections.size && (
            <div className="pb-2.5 flex flex-wrap gap-1.5">
              {SEARCH_SIZES.map((sz) => {
                const active = filters.sizes.includes(sz);
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() =>
                      onChange({ ...filters, sizes: toggleInArray(filters.sizes, sz) })
                    }
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                      active
                        ? 'bg-[#183B2B] text-white border-[#183B2B]'
                        : 'bg-[#FAF7F2] text-[#20231F] border-[#E6E1D8] hover:border-[#183B2B]'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Material */}
        <div className="py-1">
          {sectionHeader('material', 'Material', filters.materials.length)}
          {openSections.material && (
            <div className="pb-2.5 space-y-1.5">
              {SEARCH_MATERIALS.map((mat) => (
                <label
                  key={mat}
                  className="flex items-center gap-2 text-xs text-[#3F423C] cursor-pointer hover:text-[#183B2B]"
                >
                  <input
                    type="checkbox"
                    checked={filters.materials.includes(mat)}
                    onChange={() =>
                      onChange({
                        ...filters,
                        materials: toggleInArray(filters.materials, mat),
                      })
                    }
                    className="w-3.5 h-3.5 rounded accent-[#183B2B]"
                  />
                  <span>{mat}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Availability */}
        <div className="py-1">
          {sectionHeader('availability', 'Availability', filters.availability.length)}
          {openSections.availability && (
            <div className="pb-2.5 space-y-1.5">
              {['In Stock', 'Out of Stock'].map((av) => (
                <label
                  key={av}
                  className="flex items-center gap-2 text-xs text-[#3F423C] cursor-pointer hover:text-[#183B2B]"
                >
                  <input
                    type="checkbox"
                    checked={filters.availability.includes(av)}
                    onChange={() =>
                      onChange({
                        ...filters,
                        availability: toggleInArray(filters.availability, av),
                      })
                    }
                    className="w-3.5 h-3.5 rounded accent-[#183B2B]"
                  />
                  <span>{av}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Rating */}
        <div className="py-1">
          {sectionHeader('rating', 'Rating', filters.minRating ? 1 : 0)}
          {openSections.rating && (
            <div className="pb-2.5 space-y-1.5">
              {[4, 3, 2].map((r) => (
                <label
                  key={r}
                  className="flex items-center gap-2 text-xs text-[#3F423C] cursor-pointer hover:text-[#183B2B]"
                >
                  <input
                    type="radio"
                    name={isMobile ? 'rating-mobile' : 'rating-desktop'}
                    checked={filters.minRating === r}
                    onChange={() => onChange({ ...filters, minRating: r })}
                    className="accent-[#183B2B]"
                  />
                  <span>{r}★ &amp; Above</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Apply Footer */}
      {isMobile && onApplyMobile && (
        <div className="pt-3 mt-2 border-t border-[#EFEAE2] flex gap-2">
          <button
            type="button"
            onClick={onClearAll}
            className="flex-1 h-10 rounded-xl border border-[#E6E1D8] text-xs font-bold text-[#20231F]"
          >
            Clear All
          </button>
          <button
            type="button"
            onClick={onApplyMobile}
            className="flex-1 h-10 rounded-xl bg-[#183B2B] text-white text-xs font-bold"
          >
            Apply Filters
          </button>
        </div>
      )}
    </div>
  );
};
