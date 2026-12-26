'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, Star, Heart, ShoppingCart, Minus, Plus } from 'lucide-react';
import { SearchCatalogProduct } from '@/data/catalogSearch';
import { useLiveProducts } from '@/hooks/useLiveProducts';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

interface SimilarProductsSectionProps {
  currentProductId: string;
  categorySlug: string;
  categoryLabel: string;
}

export const SimilarProductsSection: React.FC<SimilarProductsSectionProps> = ({
  currentProductId,
  categorySlug,
  categoryLabel,
}) => {
  const { addItem, updateQuantity, getProductCartItem, getProductQuantity } = useCart();
  const { wishlist, toggleWishlist } = useAuth();
  const { catalogProducts } = useLiveProducts();

  const similar = useMemo(() => {
    const others = catalogProducts.filter((p) => p.id !== currentProductId);
    const sameCat = others.filter(
      (p) =>
        p.categorySlug === categorySlug ||
        p.category.toLowerCase() === categoryLabel.toLowerCase()
    );
    const rest = others
      .filter((p) => !sameCat.some((s) => s.id === p.id))
      .sort((a, b) => b.popularity - a.popularity);
    return [...sameCat, ...rest].slice(0, 5);
  }, [catalogProducts, currentProductId, categorySlug, categoryLabel]);

  const handleAdd = (p: SearchCatalogProduct) => {
    addItem({
      productId: p.id,
      isCustom: false,
      name: p.name,
      summary: p.summary,
      price: p.price,
      quantity: 1,
      image: p.image,
    });
  };

  if (similar.length === 0) return null;

  return (
    <section className="mt-10">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#20231F] tracking-tight">
          Similar <span className="text-[#315B3C]">Products</span>
        </h2>
        <Link
          href={`/collections?category=${encodeURIComponent(categorySlug)}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#20231F] hover:text-[#183B2B] transition-colors whitespace-nowrap"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {similar.map((p) => {
          const discount = Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
          const isWished = wishlist.includes(p.id);
          const cartItem = getProductCartItem(p.id);
          const cartQty = getProductQuantity(p.id);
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
                    className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[9.5px] font-bold shadow-sm ${
                      p.badge === 'Trending'
                        ? 'bg-[#183B2B] text-white'
                        : p.badge === 'New Arrival'
                        ? 'bg-[#315B3C] text-white'
                        : 'bg-[#E9A52D] text-white'
                    }`}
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
              </div>

              <div className="p-3 flex flex-col flex-1 justify-between">
                <div>
                  <h3 className="text-[12.5px] font-semibold text-[#20231F] leading-snug line-clamp-1 group-hover:text-[#183B2B]">
                    <Link href={`/product/${p.id}`}>{p.name}</Link>
                  </h3>
                  <div className="flex items-center gap-1 mt-1 text-[10.5px] text-[#5A5752]">
                    <Star className="w-3 h-3 fill-[#E9A52D] text-[#E9A52D]" />
                    <span className="font-semibold text-[#20231F]">{p.rating}</span>
                    <span>({p.reviewsLabel})</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    <span className="text-sm font-extrabold text-[#20231F]">
                      ₹{p.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10.5px] text-[#8E8A82] line-through">
                      ₹{p.originalPrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[9.5px] font-bold text-[#183B2B] bg-[#E8F0DB] px-1.5 py-0.5 rounded">
                      {discount}% OFF
                    </span>
                  </div>
                </div>

                {cartQty > 0 && cartItem ? (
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
                ) : (
                  <button
                    type="button"
                    disabled={!p.inStock}
                    onClick={() => handleAdd(p)}
                    className="mt-2.5 w-full h-8 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 bg-[#183B2B] hover:bg-[#122D21] text-white transition-all disabled:opacity-45"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    {p.inStock ? 'Add to Cart' : 'Sold Out'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
