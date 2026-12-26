'use client';

import React, { Suspense, useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  Star,
  Heart,
  ShoppingCart,
  LayoutGrid,
  List,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  Minus,
  Plus,
} from 'lucide-react';
import { SearchCatalogProduct } from '@/data/catalogSearch';
import { useLiveProducts } from '@/hooks/useLiveProducts';
import {
  FilterSidebar,
  FilterState,
  INITIAL_FILTERS,
  PRICE_PRESETS,
} from '@/components/collections/FilterSidebar';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

type SortOption =
  | 'popularity'
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'newest'
  | 'rating';

const CATEGORY_PARAM_MAP: Record<string, string> = {
  wooden: 'Wooden Frames',
  acrylic: 'Acrylic Frames',
  minimalist: 'Wall Frames',
  collage: 'Collage Frames',
  couple: 'Couple Frames',
  family: 'Family Frames',
  wall: 'Wall Frames',
  'gallery-wall': 'Wall Frames',
  personalized: 'Personalized Frames',
  canvas: 'Wall Frames',
};

const ITEMS_PER_PAGE = 20;

function CollectionsContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const initialCatParam = (searchParams.get('category') || '').toLowerCase();

  const { addItem, updateQuantity, getProductCartItem, getProductQuantity } = useCart();
  const { wishlist, toggleWishlist } = useAuth();
  const { catalogProducts, isLoading: isProductsLoading } = useLiveProducts();

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [filters, setFilters] = useState<FilterState>(() => {
    const mapped = CATEGORY_PARAM_MAP[initialCatParam];
    return mapped ? { ...INITIAL_FILTERS, categories: [mapped] } : INITIAL_FILTERS;
  });
  const [sortBy, setSortBy] = useState<SortOption>('popularity');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Sync URL query params if user navigates from navbar dropdown / homepage
  useEffect(() => {
    const s = searchParams.get('search') || '';
    const c = (searchParams.get('category') || '').toLowerCase();
    setSearchQuery(s);
    if (c && CATEGORY_PARAM_MAP[c]) {
      setFilters((prev) => ({ ...prev, categories: [CATEGORY_PARAM_MAP[c]] }));
    } else if (!c) {
      setFilters((prev) => prev);
    }
    setPage(1);
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = catalogProducts.filter((p) => {
      if (q) {
        const hay = `${p.name} ${p.category} ${p.material} ${p.description} ${p.colors.join(' ')} ${p.sizes.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.categories.length > 0 && !filters.categories.includes(p.category)) {
        return false;
      }
      if (p.price > filters.maxPrice) return false;
      if (filters.pricePresets.length > 0) {
        const matchesAnyPreset = filters.pricePresets.some((id) => {
          const preset = PRICE_PRESETS.find((pr) => pr.id === id);
          return preset ? p.price >= preset.min && p.price <= preset.max : false;
        });
        if (!matchesAnyPreset) return false;
      }
      if (filters.colors.length > 0 && !p.colors.some((c) => filters.colors.includes(c))) {
        return false;
      }
      if (filters.sizes.length > 0 && !p.sizes.some((s) => filters.sizes.includes(s))) {
        return false;
      }
      if (filters.materials.length > 0 && !filters.materials.includes(p.material)) {
        return false;
      }
      if (filters.availability.length > 0) {
        const status = p.inStock ? 'In Stock' : 'Out of Stock';
        if (!filters.availability.includes(status)) return false;
      }
      if (filters.minRating !== null && p.rating < filters.minRating) return false;
      return true;
    });

    switch (sortBy) {
      case 'price-asc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list = [...list].sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        list = [...list].sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
        break;
      case 'featured':
        list = [...list].sort((a, b) => Number(Boolean(b.badge)) - Number(Boolean(a.badge)));
        break;
      default:
        list = [...list].sort((a, b) => b.popularity - a.popularity);
    }

    return list;
  }, [catalogProducts, searchQuery, filters, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * ITEMS_PER_PAGE;
  const visibleProducts = filteredProducts.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  const handleClearAll = () => {
    setFilters(INITIAL_FILTERS);
    setSearchQuery('');
    setPage(1);
  };

  const handleAddToCart = (p: SearchCatalogProduct) => {
    if (!p.inStock) return;
    addItem({
      productId: p.id,
      isCustom: false,
      name: p.name,
      summary: p.summary,
      price: p.price,
      quantity: 1,
      image: p.image,
    });
    setToast(`${p.name} added to cart`);
    setTimeout(() => setToast(null), 2000);
  };

  // Removable filter chips
  const activeChips: { key: string; label: string; remove: () => void }[] = [
    ...filters.categories.map((c) => ({
      key: `cat-${c}`,
      label: c,
      remove: () =>
        setFilters((f) => ({ ...f, categories: f.categories.filter((x) => x !== c) })),
    })),
    ...filters.pricePresets.map((id) => ({
      key: `pr-${id}`,
      label: PRICE_PRESETS.find((p) => p.id === id)?.label || id,
      remove: () =>
        setFilters((f) => ({ ...f, pricePresets: f.pricePresets.filter((x) => x !== id) })),
    })),
    ...(filters.maxPrice < 2500
      ? [
          {
            key: 'max-price',
            label: `Up to ₹${filters.maxPrice.toLocaleString('en-IN')}`,
            remove: () => setFilters((f) => ({ ...f, maxPrice: 2500 })),
          },
        ]
      : []),
    ...filters.colors.map((c) => ({
      key: `col-${c}`,
      label: c,
      remove: () => setFilters((f) => ({ ...f, colors: f.colors.filter((x) => x !== c) })),
    })),
    ...filters.sizes.map((s) => ({
      key: `sz-${s}`,
      label: `${s}"`,
      remove: () => setFilters((f) => ({ ...f, sizes: f.sizes.filter((x) => x !== s) })),
    })),
    ...filters.materials.map((m) => ({
      key: `mat-${m}`,
      label: m,
      remove: () =>
        setFilters((f) => ({ ...f, materials: f.materials.filter((x) => x !== m) })),
    })),
    ...filters.availability.map((a) => ({
      key: `av-${a}`,
      label: a,
      remove: () =>
        setFilters((f) => ({ ...f, availability: f.availability.filter((x) => x !== a) })),
    })),
    ...(filters.minRating
      ? [
          {
            key: 'rating',
            label: `${filters.minRating}★ & Above`,
            remove: () => setFilters((f) => ({ ...f, minRating: null })),
          },
        ]
      : []),
  ];

  const badgeClass = (badge?: string) => {
    if (badge === 'Trending') return 'bg-[#183B2B] text-white';
    if (badge === 'New Arrival') return 'bg-[#315B3C] text-white';
    if (badge === 'Sale') return 'bg-[#D97706] text-white';
    return 'bg-[#E9A52D] text-white';
  };

  return (
    <div className="bg-[#FAF7F2] min-h-screen pb-14 text-[#20231F]">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-[140] bg-[#183B2B] text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg flex items-center justify-center sm:justify-start gap-2 border border-[#2C5B45]">
          <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      <div className="max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-8 pt-3.5 sm:pt-5">
        {/* Compact Search Results Banner */}
        <div className="relative rounded-2xl overflow-hidden bg-[#E6ECD7] border border-[#D4DFBE] min-h-0 sm:min-h-[138px] flex items-center mb-4 sm:mb-6 shadow-soft">
          <img
            src="/images/framenest/hero-slide-2.jpg"
            alt="Framed photo collection"
            className="hidden sm:block absolute inset-y-0 right-0 h-full w-[52%] object-cover object-center"
          />
          <div
            className="hidden sm:block absolute inset-y-0 left-0 w-[68%] bg-gradient-to-r from-[#E6ECD7] via-[#E6ECD7]/95 to-transparent"
            aria-hidden="true"
          />
          <div className="relative z-10 w-full px-4 py-4 sm:px-8 sm:py-5 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
            <div>
              <div className="text-[10.5px] sm:text-[11px] font-medium text-[#4C5E48] mb-0.5 sm:mb-1 flex items-center gap-1.5">
                <Link href="/" className="hover:text-[#183B2B]">
                  Home
                </Link>
                <span>/</span>
                <Link href="/collections" className="hover:text-[#183B2B]">
                  Shop
                </Link>
                <span>/</span>
                <span className="font-semibold text-[#183B2B]">Search Results</span>
              </div>
              <h1 className="font-heading text-[22px] sm:text-[32px] font-extrabold text-[#183B2B] leading-tight tracking-tight">
                {searchQuery.trim() ? 'Search Results' : 'Shop All Frames'}
              </h1>
              <p className="text-[11.5px] sm:text-sm text-[#3F4E3C] mt-0.5">
                Find the perfect frame for your memories
              </p>
            </div>

            {/* Inline Quick Search Input */}
            <div className="relative w-full md:w-64 lg:w-72 shrink-0">
              <Search className="w-4 h-4 text-[#5A5752] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search frames, sizes, styles..."
                className="w-full h-10 pl-10 pr-8 rounded-full bg-white/95 border border-[#C9D6B5] focus:border-[#183B2B] text-xs outline-none shadow-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setPage(1);
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77736D] hover:text-[#183B2B]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main Two-Column Listing Layout */}
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Desktop Compact Collapsible Filter Sidebar */}
          <aside className="hidden lg:block w-[245px] shrink-0 bg-white rounded-2xl border border-[#E6E1D8] shadow-soft p-4 sticky top-[92px]">
            <FilterSidebar
              filters={filters}
              products={catalogProducts}
              onChange={(next) => {
                setFilters(next);
                setPage(1);
              }}
              onClearAll={handleClearAll}
            />
          </aside>

          {/* Right: Toolbar + Chips + Grid/List + Pagination */}
          <div className="flex-1 min-w-0 w-full">
            {/* Compact Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 mb-3.5 sm:mb-4">
              <p className="text-[11.5px] sm:text-[13px] text-[#4C4943]">
                {filteredProducts.length === 0 ? (
                  'Showing 0 results'
                ) : (
                  <>
                    Showing{' '}
                    <strong className="text-[#20231F]">
                      {startIdx + 1}–{Math.min(startIdx + ITEMS_PER_PAGE, filteredProducts.length)}
                    </strong>{' '}
                    of <strong className="text-[#20231F]">{filteredProducts.length}</strong> results
                  </>
                )}{' '}
                for{' '}
                <strong className="text-[#183B2B]">
                  &ldquo;{searchQuery.trim() || 'Photo Frames'}&rdquo;
                </strong>
              </p>

              <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
                {/* Mobile Filter Trigger */}
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden h-10 sm:h-9 px-3.5 rounded-xl sm:rounded-lg bg-white border border-[#E6E1D8] hover:border-[#183B2B] text-xs font-bold text-[#183B2B] inline-flex items-center justify-center gap-1.5 shadow-sm sm:shadow-none"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                  <span>Filters</span>
                  {activeChips.length > 0 && (
                    <span className="bg-[#183B2B] text-white text-[10px] px-1.5 py-0.5 rounded-full leading-none">
                      {activeChips.length}
                    </span>
                  )}
                </button>

                {/* Sort Dropdown */}
                <div className="h-10 sm:h-9 px-3 rounded-xl sm:rounded-lg bg-white border border-[#E6E1D8] inline-flex items-center justify-center sm:justify-start gap-1.5 text-xs shadow-sm sm:shadow-none">
                  <span className="text-[#77736D] hidden sm:inline">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="bg-transparent font-semibold text-[#20231F] outline-none cursor-pointer w-full sm:w-auto"
                  >
                    <option value="popularity">Popularity</option>
                    <option value="featured">Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="newest">Newest First</option>
                    <option value="rating">Customer Rating</option>
                  </select>
                </div>

                {/* Grid / List View Switcher */}
                <div className="hidden sm:inline-flex p-0.5 bg-white border border-[#E6E1D8] rounded-lg h-9">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid view"
                    className={`w-8 h-full rounded-md flex items-center justify-center transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-[#183B2B] text-white'
                        : 'text-[#5A5752] hover:text-[#183B2B]'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-label="List view"
                    className={`w-8 h-full rounded-md flex items-center justify-center transition-colors ${
                      viewMode === 'list'
                        ? 'bg-[#183B2B] text-white'
                        : 'text-[#5A5752] hover:text-[#183B2B]'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Removable Filter Chips (single horizontal scroll row on mobile) */}
            {activeChips.length > 0 && (
              <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 mb-3.5 sm:mb-4 overflow-x-auto no-scrollbar pb-0.5">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.remove}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8F0DB] border border-[#D1DFBA] text-[#183B2B] text-[11px] font-semibold hover:bg-[#DCE7C9] transition-colors shrink-0 whitespace-nowrap"
                  >
                    <span>{chip.label}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-[11px] font-semibold text-[#77736D] hover:text-[#183B2B] underline ml-1 shrink-0 whitespace-nowrap"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Loading Skeleton / Empty State */}
            {isProductsLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3.5">
                {Array.from({ length: 10 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl border border-[#EFEAE2] overflow-hidden animate-pulse"
                  >
                    <div className="aspect-square bg-[#F1EDE4]" />
                    <div className="p-3 space-y-2">
                      <div className="h-3 bg-[#EDE8DE] rounded w-3/4" />
                      <div className="h-3 bg-[#EDE8DE] rounded w-1/2" />
                      <div className="h-8 bg-[#E8F0DB] rounded-lg mt-2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : visibleProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E6E1D8] p-12 text-center shadow-soft">
                <Search className="w-10 h-10 text-[#C4BFB5] mx-auto mb-3" />
                <h2 className="font-heading text-lg font-bold text-[#20231F] mb-1">
                  No frames match your filters
                </h2>
                <p className="text-xs text-[#77736D] mb-5">
                  Try widening your price range, removing a filter, or searching another keyword.
                </p>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="px-5 py-2.5 rounded-full bg-[#183B2B] hover:bg-[#122D21] text-white text-xs font-semibold"
                >
                  Clear All Filters
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              /* GRID VIEW: 2 cols mobile, 5 cols on xl desktop */
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3.5">
                {visibleProducts.map((p) => {
                  const discount = Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
                  const isWished = wishlist.includes(p.id);

                  return (
                    <div
                      key={p.id}
                      className="group bg-white rounded-2xl border border-[#EFEAE2] shadow-soft hover:shadow-card overflow-hidden flex flex-col transition-all duration-300"
                    >
                      <div className="relative aspect-square bg-[#F5F2EC] overflow-hidden">
                        <Link href={`/product/${p.id}`} className="block w-full h-full">
                          <img
                            src={p.image}
                            alt={p.name}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </Link>
                        {p.badge && (
                          <span
                            className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[9.5px] font-bold shadow-sm ${badgeClass(
                              p.badge
                            )}`}
                          >
                            {p.badge}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleWishlist(p.id)}
                          aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
                          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-sm transition-all"
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              isWished ? 'fill-red-500 text-red-500' : 'text-[#20231F]'
                            }`}
                          />
                        </button>
                        {!p.inStock && (
                          <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                            <span className="px-2.5 py-1 rounded-full bg-white text-[#20231F] text-[10px] font-bold">
                              Out of Stock
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-2.5 sm:p-3 flex flex-col flex-1 justify-between">
                        <div>
                          <h3 className="text-[12px] sm:text-[12.5px] font-semibold text-[#20231F] leading-snug line-clamp-2 min-h-[2.45em] group-hover:text-[#183B2B]">
                            <Link href={`/product/${p.id}`}>{p.name}</Link>
                          </h3>
                          <div className="flex items-center gap-1 mt-1 text-[10px] sm:text-[10.5px] text-[#5A5752]">
                            <Star className="w-3 h-3 fill-[#E9A52D] text-[#E9A52D] shrink-0" />
                            <span className="font-semibold text-[#20231F]">{p.rating}</span>
                            <span>({p.reviewsLabel})</span>
                          </div>
                          <div className="flex items-center gap-1 sm:gap-1.5 mt-1.5 flex-wrap">
                            <span className="text-[13.5px] sm:text-sm font-extrabold text-[#20231F]">
                              ₹{p.price.toLocaleString('en-IN')}
                            </span>
                            {p.originalPrice > p.price && (
                              <span className="text-[10px] sm:text-[10.5px] text-[#8E8A82] line-through">
                                ₹{p.originalPrice.toLocaleString('en-IN')}
                              </span>
                            )}
                            {discount > 0 && (
                              <span className="text-[9px] sm:text-[9.5px] font-bold text-[#183B2B] bg-[#E8F0DB] px-1.5 py-0.5 rounded whitespace-nowrap">
                                {discount}% OFF
                              </span>
                            )}
                          </div>
                        </div>

                        {(() => {
                          const cartItem = getProductCartItem(p.id);
                          const cartQty = getProductQuantity(p.id);
                          if (cartQty > 0 && cartItem) {
                            return (
                              <div className="mt-2.5 w-full h-8 rounded-lg bg-[#E8F0DB] border border-[#183B2B] flex items-center justify-between overflow-hidden">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(cartItem.cartItemId, cartItem.quantity - 1)}
                                  aria-label={`Decrease quantity of ${p.name}`}
                                  className="w-8 h-full flex items-center justify-center bg-[#183B2B] hover:bg-[#122D21] text-white transition-colors"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="text-[11px] font-extrabold text-[#183B2B] whitespace-nowrap px-1">
                                  <span className="sm:hidden">{cartQty}</span>
                                  <span className="hidden sm:inline">{cartQty} in cart</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(cartItem.cartItemId, cartItem.quantity + 1)}
                                  aria-label={`Increase quantity of ${p.name}`}
                                  className="w-8 h-full flex items-center justify-center bg-[#183B2B] hover:bg-[#122D21] text-white transition-colors"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            );
                          }
                          return (
                            <button
                              type="button"
                              disabled={!p.inStock}
                              onClick={() => handleAddToCart(p)}
                              className="mt-2.5 w-full h-8 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 bg-[#183B2B] hover:bg-[#122D21] text-white transition-all disabled:opacity-45 disabled:cursor-not-allowed"
                            >
                              <ShoppingCart className="w-3.5 h-3.5" />
                              {p.inStock ? 'Add to Cart' : 'Sold Out'}
                            </button>
                          );
                        })()}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* LIST VIEW */
              <div className="space-y-3">
                {visibleProducts.map((p) => {
                  const discount = Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
                  const isWished = wishlist.includes(p.id);
                  return (
                    <div
                      key={p.id}
                      className="bg-white rounded-2xl border border-[#EFEAE2] shadow-soft p-3.5 flex flex-col sm:flex-row gap-4 items-center"
                    >
                      <Link
                        href={`/product/${p.id}`}
                        className="relative w-full sm:w-32 aspect-[4/3] sm:aspect-square rounded-xl overflow-hidden bg-[#F5F2EC] shrink-0"
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                        {p.badge && (
                          <span
                            className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[9.5px] font-bold ${badgeClass(
                              p.badge
                            )}`}
                          >
                            {p.badge}
                          </span>
                        )}
                      </Link>
                      <div className="flex-1 min-w-0 w-full space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#315B3C]">
                          {p.category} · {p.material}
                        </span>
                        <h3 className="font-heading text-base font-bold text-[#20231F]">
                          <Link href={`/product/${p.id}`} className="hover:text-[#183B2B]">
                            {p.name}
                          </Link>
                        </h3>
                        <p className="text-xs text-[#5A5752]">{p.description}</p>
                        <div className="flex items-center gap-2 text-xs text-[#5A5752]">
                          <span className="inline-flex items-center gap-1 font-semibold text-[#20231F]">
                            <Star className="w-3.5 h-3.5 fill-[#E9A52D] text-[#E9A52D]" />
                            {p.rating}
                          </span>
                          <span>({p.reviewsLabel} reviews)</span>
                          <span>· Sizes: {p.sizes.join(', ')}</span>
                        </div>
                      </div>
                      <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2 shrink-0">
                        <div className="sm:text-right">
                          <span className="text-lg font-extrabold text-[#183B2B] block">
                            ₹{p.price.toLocaleString('en-IN')}
                          </span>
                          <div className="flex items-center gap-1.5 sm:justify-end">
                            <span className="text-xs text-[#8E8A82] line-through">
                              ₹{p.originalPrice.toLocaleString('en-IN')}
                            </span>
                            <span className="text-[10px] font-bold text-[#183B2B] bg-[#E8F0DB] px-1.5 py-0.5 rounded">
                              {discount}% OFF
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleWishlist(p.id)}
                            aria-label="Wishlist"
                            className="w-9 h-9 rounded-lg border border-[#E6E1D8] flex items-center justify-center hover:border-[#183B2B]"
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                isWished ? 'fill-red-500 text-red-500' : 'text-[#20231F]'
                              }`}
                            />
                          </button>
                          {(() => {
                            const cartItem = getProductCartItem(p.id);
                            const cartQty = getProductQuantity(p.id);
                            if (cartQty > 0 && cartItem) {
                              return (
                                <div className="h-9 rounded-lg bg-[#E8F0DB] border border-[#183B2B] flex items-center justify-between overflow-hidden min-w-[126px]">
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(cartItem.cartItemId, cartItem.quantity - 1)}
                                    aria-label={`Decrease quantity of ${p.name}`}
                                    className="w-8 h-full flex items-center justify-center bg-[#183B2B] hover:bg-[#122D21] text-white transition-colors"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="px-2 text-[11px] font-extrabold text-[#183B2B] whitespace-nowrap">
                                    {cartQty} in cart
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(cartItem.cartItemId, cartItem.quantity + 1)}
                                    aria-label={`Increase quantity of ${p.name}`}
                                    className="w-8 h-full flex items-center justify-center bg-[#183B2B] hover:bg-[#122D21] text-white transition-colors"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                              );
                            }
                            return (
                              <button
                                type="button"
                                disabled={!p.inStock}
                                onClick={() => handleAddToCart(p)}
                                className="h-9 px-4 rounded-lg bg-[#183B2B] hover:bg-[#122D21] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-45"
                              >
                                <ShoppingCart className="w-3.5 h-3.5" />
                                {p.inStock ? 'Add to Cart' : 'Sold Out'}
                              </button>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-7 flex items-center justify-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-label="Previous page"
                  className="h-8 px-2.5 rounded-lg bg-white border border-[#E6E1D8] text-xs font-semibold text-[#20231F] hover:border-[#183B2B] disabled:opacity-40 inline-flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Prev</span>
                </button>
                {Array.from({ length: totalPages }).map((_, i) => {
                  const pNum = i + 1;
                  const active = safePage === pNum;
                  return (
                    <button
                      key={pNum}
                      type="button"
                      onClick={() => {
                        setPage(pNum);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`w-8 h-8 rounded-lg text-xs font-bold border transition-all ${
                        active
                          ? 'bg-[#183B2B] text-white border-[#183B2B]'
                          : 'bg-white text-[#20231F] border-[#E6E1D8] hover:border-[#183B2B]'
                      }`}
                    >
                      {pNum}
                    </button>
                  );
                })}
                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() => {
                    setPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-label="Next page"
                  className="h-8 px-2.5 rounded-lg bg-white border border-[#E6E1D8] text-xs font-semibold text-[#20231F] hover:border-[#183B2B] disabled:opacity-40 inline-flex items-center gap-1"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Slide-In Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[130] lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px] touch-none"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-[82vw] max-w-[320px] bg-white h-[100dvh] p-4 shadow-2xl overflow-y-auto overscroll-contain">
            <FilterSidebar
              filters={filters}
              products={catalogProducts}
              onChange={(next) => {
                setFilters(next);
                setPage(1);
              }}
              onClearAll={handleClearAll}
              onApplyMobile={() => setMobileFiltersOpen(false)}
              isMobile
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default function CollectionsPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-[#FAF7F2] min-h-screen flex items-center justify-center text-xs text-[#5A5752]">
          Loading frames...
        </div>
      }
    >
      <CollectionsContent />
    </Suspense>
  );
}
