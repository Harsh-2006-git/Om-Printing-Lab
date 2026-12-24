'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ShoppingCart, Heart, Check } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

export interface BestSellerItem {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  discount: string;
  badge?: string;
  badgeStyle?: 'gold' | 'green';
  image: string;
  summary: string;
}

export const BEST_SELLERS: BestSellerItem[] = [
  {
    id: 'premium-wooden-frame',
    name: 'Premium Wooden Frame',
    price: 499,
    originalPrice: 799,
    discount: '38% OFF',
    badge: 'Best Seller',
    badgeStyle: 'gold',
    image: '/images/framenest/prod-wooden.jpg',
    summary: '12 × 18 in / Natural Oak / Print Included',
  },
  {
    id: 'collage-photo-frame',
    name: 'Collage Photo Frame',
    price: 699,
    originalPrice: 999,
    discount: '30% OFF',
    badge: 'Trending',
    badgeStyle: 'green',
    image: '/images/framenest/prod-collage.jpg',
    summary: '12 × 24 in / Matte Black / Ready to Hang',
  },
  {
    id: 'minimal-black-frame',
    name: 'Minimal Black Frame',
    price: 299,
    originalPrice: 499,
    discount: '40% OFF',
    badge: 'Top Rated',
    badgeStyle: 'gold',
    image: '/images/framenest/prod-black.jpg',
    summary: '8 × 10 in / Matte Black / Print Included',
  },
  {
    id: 'couple-frame',
    name: 'Classic Acrylic Frame',
    price: 599,
    originalPrice: 999,
    discount: '40% OFF',
    image: '/images/framenest/prod-couple.jpg',
    summary: '8 × 12 in / Classic Acrylic / Gloss Finish',
  },
  {
    id: 'led-photo-frame',
    name: 'LED Light Frame',
    price: 1149,
    originalPrice: 1799,
    discount: '36% OFF',
    image: '/images/framenest/prod-led.jpg',
    summary: '8 × 12 in / Light Oak / Warm Backlit LED',
  },
];

export const BestSellersSection: React.FC = () => {
  const { addItem } = useCart();
  const { wishlist, toggleWishlist } = useAuth();
  const [addedId, setAddedId] = useState<string | null>(null);

  const handleAdd = (item: BestSellerItem) => {
    addItem({
      productId: item.id,
      isCustom: false,
      name: item.name,
      summary: item.summary,
      price: item.price,
      quantity: 1,
      image: item.image,
    });
    setAddedId(item.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-10">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-5">
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#20231F] tracking-tight">
          Our <span className="text-[#315B3C]">Best Sellers</span>
        </h2>
        <Link
          href="/collections"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#20231F] hover:text-[#183B2B] transition-colors whitespace-nowrap"
        >
          <span>View All Products</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* 5-col desktop, 2-col mobile */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {BEST_SELLERS.map((item) => {
          const isWished = wishlist.includes(item.id);
          const isJustAdded = addedId === item.id;
          return (
            <div
              key={item.id}
              className="group bg-white rounded-2xl border border-[#EFEAE2] shadow-soft hover:shadow-card overflow-hidden flex flex-col transition-all duration-300"
            >
              {/* Product Image */}
              <div className="relative aspect-square bg-[#F5F2EC] overflow-hidden">
                <Link href={`/product/${item.id}`} className="block w-full h-full">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>

                {/* Badge */}
                {item.badge && (
                  <span
                    className={`absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wide shadow-sm ${
                      item.badgeStyle === 'green'
                        ? 'bg-[#183B2B] text-white'
                        : 'bg-[#E9A52D] text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}

                {/* Wishlist button */}
                <button
                  type="button"
                  onClick={() => toggleWishlist(item.id)}
                  aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
                  className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 hover:bg-white flex items-center justify-center shadow-sm transition-all ${
                    isWished ? 'opacity-100' : 'opacity-90 sm:opacity-0 sm:group-hover:opacity-100'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 transition-colors ${
                      isWished ? 'fill-red-500 text-red-500' : 'text-[#20231F]'
                    }`}
                  />
                </button>
              </div>

              {/* Card Body */}
              <div className="p-3.5 flex flex-col flex-1 justify-between">
                <div>
                  <h3 className="text-[13px] font-semibold text-[#20231F] leading-snug line-clamp-1 group-hover:text-[#183B2B] transition-colors">
                    <Link href={`/product/${item.id}`}>{item.name}</Link>
                  </h3>
                  <div className="flex items-baseline gap-1.5 mt-1 flex-wrap">
                    <span className="text-sm sm:text-[15px] font-bold text-[#20231F]">
                      ₹{item.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] text-[#8E8A82] line-through">
                      ₹{item.originalPrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10.5px] font-semibold text-[#315B3C]">
                      {item.discount}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleAdd(item)}
                  className={`mt-3 w-full h-9 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
                    isJustAdded
                      ? 'bg-[#315B3C] text-white'
                      : 'bg-[#183B2B] hover:bg-[#122D21] text-white'
                  }`}
                >
                  {isJustAdded ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Added!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
