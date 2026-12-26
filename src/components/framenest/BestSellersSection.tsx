'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, ShoppingCart, Heart, Minus, Plus } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useLiveProducts } from '@/hooks/useLiveProducts';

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
  const { addItem, updateQuantity, getProductCartItem, getProductQuantity } = useCart();
  const { wishlist, toggleWishlist } = useAuth();
  const { catalogProducts, isLoading } = useLiveProducts();

  const liveBestSellers: BestSellerItem[] = useMemo(() => {
    const filtered = catalogProducts.filter((p) => p.id !== 'payment-test-1inr' && p.inStock);
    const ranked = [...filtered].sort((a, b) => {
      const score = (x: typeof a) =>
        (x.badge === 'Best Seller' ? 30 : x.badge === 'Trending' ? 20 : x.badge === 'Top Rated' ? 15 : 0) +
        x.popularity;
      return score(b) - score(a);
    });
    return ranked.slice(0, 6).map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      originalPrice: p.originalPrice,
      discount:
        p.originalPrice > p.price
          ? `${Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)}% OFF`
          : '',
      badge: p.badge,
      badgeStyle: p.badge === 'Trending' ? 'green' : 'gold',
      image: p.image,
      summary: p.summary,
    }));
  }, [catalogProducts]);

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
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className={`bg-white rounded-2xl border border-[#EFEAE2] overflow-hidden animate-pulse ${
                i === 5 ? 'lg:hidden' : ''
              }`}
            >
              <div className="aspect-square bg-[#F1EDE4]" />
              <div className="p-3.5 space-y-2">
                <div className="h-3.5 bg-[#EDE8DE] rounded w-3/4" />
                <div className="h-3 bg-[#EDE8DE] rounded w-1/2" />
                <div className="h-9 bg-[#E8F0DB] rounded-lg mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4">
        {liveBestSellers.map((item, idx) => {
          const isWished = wishlist.includes(item.id);
          const cartItem = getProductCartItem(item.id);
          const cartQty = getProductQuantity(item.id);
          return (
            <div
              key={item.id}
              className={`group bg-white rounded-2xl border border-[#EFEAE2] shadow-soft hover:shadow-card overflow-hidden flex flex-col transition-all duration-300 ${
                idx === 5 ? 'lg:hidden' : ''
              }`}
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
                    className={`absolute top-2 left-2 sm:top-2.5 sm:left-2.5 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md text-[9.5px] sm:text-[10px] font-bold tracking-wide shadow-sm ${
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
                  className={`absolute top-2 right-2 sm:top-2.5 sm:right-2.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 hover:bg-white flex items-center justify-center shadow-sm transition-all ${
                    isWished ? 'opacity-100' : 'opacity-90 sm:opacity-0 sm:group-hover:opacity-100'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors ${
                      isWished ? 'fill-red-500 text-red-500' : 'text-[#20231F]'
                    }`}
                  />
                </button>
              </div>

              {/* Card Body */}
              <div className="p-2.5 sm:p-3.5 flex flex-col flex-1 justify-between">
                <div>
                  <h3 className="text-[12.5px] sm:text-[13px] font-semibold text-[#20231F] leading-snug line-clamp-2 min-h-[2.45em] group-hover:text-[#183B2B] transition-colors">
                    <Link href={`/product/${item.id}`}>{item.name}</Link>
                  </h3>
                  <div className="flex items-baseline gap-1 sm:gap-1.5 mt-1 flex-wrap">
                    <span className="text-[13.5px] sm:text-[15px] font-bold text-[#20231F]">
                      ₹{item.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-[#8E8A82] line-through">
                      ₹{item.originalPrice.toLocaleString('en-IN')}
                    </span>
                    {item.discount && (
                      <span className="text-[9.5px] sm:text-[10.5px] font-semibold text-[#315B3C] whitespace-nowrap">
                        {item.discount}
                      </span>
                    )}
                  </div>
                </div>

                {cartQty > 0 && cartItem ? (
                  <div className="mt-2.5 sm:mt-3 w-full h-8 sm:h-9 rounded-lg bg-[#E8F0DB] border border-[#183B2B] flex items-center justify-between overflow-hidden">
                    <button
                      type="button"
                      onClick={() => updateQuantity(cartItem.cartItemId, cartItem.quantity - 1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="w-9 sm:w-10 h-full shrink-0 flex items-center justify-center bg-[#183B2B] hover:bg-[#122D21] text-white transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[11.5px] sm:text-xs font-extrabold text-[#183B2B] whitespace-nowrap px-1">
                      <span className="sm:hidden">{cartQty}</span>
                      <span className="hidden sm:inline">{cartQty} in cart</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(cartItem.cartItemId, cartItem.quantity + 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="w-9 sm:w-10 h-full shrink-0 flex items-center justify-center bg-[#183B2B] hover:bg-[#122D21] text-white transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleAdd(item)}
                    className="mt-2.5 sm:mt-3 w-full h-8 sm:h-9 rounded-lg text-[11.5px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 bg-[#183B2B] hover:bg-[#122D21] text-white transition-all active:scale-[0.98] whitespace-nowrap"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                    <span>Add to Cart</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      )}
    </section>
  );
};
