'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Star, ShoppingBag, Eye, Heart, Sparkles, ArrowRight, Check } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { PRODUCTS } from '@/data/products';

export const FeaturedCollection: React.FC = () => {
  const { addItem, openCart, openQuickView } = useCart();
  const { wishlist, toggleWishlist } = useAuth();
  const [activeTab, setActiveTab] = useState<'all' | 'frames' | 'canvas' | 'collage' | 'decor'>('all');
  const [addedId, setAddedId] = useState<string | null>(null);

  const tabs = [
    { id: 'all', label: '🔥 All Bestsellers' },
    { id: 'frames', label: '🖼️ Photo Frames' },
    { id: 'canvas', label: '🎨 Canvas Prints' },
    { id: 'collage', label: '📸 Collage Grids' },
    { id: 'decor', label: '🌿 Wall Decor' },
  ];

  const filteredProducts = PRODUCTS.filter((p) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'frames') return p.category === 'wooden' || p.category === 'minimalist' || p.category === 'golden';
    if (activeTab === 'canvas') return p.category === 'canvas';
    if (activeTab === 'collage') return p.category === 'collage';
    if (activeTab === 'decor') return p.category === 'gallery-wall';
    return true;
  });

  const handleAddToCart = (product: typeof PRODUCTS[0]) => {
    addItem({
      productId: product.id,
      isCustom: false,
      name: product.name,
      summary: `${product.dimensions} • ${product.finish}`,
      price: product.startingPrice * 10,
      image: product.image,
      quantity: 1,
    });
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
    openCart();
  };

  return (
    <section className="w-full bg-[#FAF7F2]/60 py-14 lg:py-16 border-t border-gray-100">
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-16 2xl:px-24">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#7138C8] uppercase tracking-wider mb-1.5">
              <Sparkles className="w-4 h-4 text-[#7138C8]" />
              <span>Trending Across India</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#15172D] tracking-tight">
              Best Selling Frames & Fine Art Prints
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-1.5 max-w-2xl">
              Loved by 50,000+ Indian homes for birthdays, weddings, anniversaries, and modern living room gallery walls.
            </p>
          </div>

          <Link
            href="/collections"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#7138C8] hover:text-[#5E2CA5] group shrink-0"
          >
            <span>View All Collections ({PRODUCTS.length})</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#7138C8] text-white shadow-purple'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Product Grid: 4 columns on lg, 3 on md, 2 on sm */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
          {filteredProducts.map((product) => {
            const isWishlisted = wishlist.includes(product.id);
            const priceInRupees = product.startingPrice * 10;
            const originalPrice = Math.round(priceInRupees * 1.6);
            const isJustAdded = addedId === product.id;

            return (
              <div
                key={product.id}
                className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-hover transition-all duration-300 flex flex-col justify-between overflow-hidden relative"
              >
                {/* Image Container */}
                <div className="relative w-full aspect-[4/3] bg-gray-50 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
                    <span className="bg-[#7138C8] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm">
                      40% OFF
                    </span>
                    {product.badge && (
                      <span className="bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                        {product.badge}
                      </span>
                    )}
                  </div>

                  {/* Wishlist Button */}
                  <button
                    onClick={() => toggleWishlist(product.id)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center text-gray-600 hover:text-red-500 shadow-sm transition-all z-10"
                    aria-label="Save to Wishlist"
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                  </button>

                  {/* Quick View Button */}
                  <button
                    onClick={() => openQuickView(product)}
                    className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-white/95 hover:bg-white text-xs font-semibold text-gray-800 shadow-md flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Quick View
                  </button>
                </div>

                {/* Content */}
                <div className="p-4 sm:p-4.5 flex flex-col flex-1 justify-between">
                  <div>
                    {/* Rating & In Stock */}
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <div className="flex items-center text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-amber-500" />
                      </div>
                      <span className="text-xs font-bold text-gray-800">{product.rating}</span>
                      <span className="text-[11px] text-gray-400">({product.reviewsCount})</span>
                      <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded ml-auto">
                        In Stock
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-sm sm:text-base font-bold text-[#15172D] group-hover:text-[#7138C8] transition-colors line-clamp-1">
                      {product.name}
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                      {product.tagline}
                    </p>
                  </div>

                  {/* Price & Add to Cart */}
                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-base sm:text-lg font-extrabold text-[#15172D]">
                          ₹{priceInRupees.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-gray-400 line-through">
                          ₹{originalPrice.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <span className="text-[10px] text-emerald-600 font-semibold block">
                        Free Express Delivery
                      </span>
                    </div>

                    <button
                      onClick={() => handleAddToCart(product)}
                      className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl transition-all active:scale-95 shadow-sm ${
                        isJustAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#F3EEFF] hover:bg-[#7138C8] text-[#7138C8] hover:text-white'
                      }`}
                    >
                      {isJustAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
