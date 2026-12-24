'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, ArrowRight, Star, ShieldCheck, ShoppingBag, Truck, Check } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export const QuickViewModal: React.FC = () => {
  const { quickViewProduct, closeQuickView, addItem, openCart } = useCart();

  if (!quickViewProduct) return null;

  const priceInRupees = quickViewProduct.startingPrice * 10;
  const originalPrice = Math.round(priceInRupees * 1.6);

  const handleDirectAdd = () => {
    addItem({
      productId: quickViewProduct.id,
      name: quickViewProduct.name,
      summary: `${quickViewProduct.dimensions} · ${quickViewProduct.finish}`,
      price: priceInRupees,
      quantity: 1,
      image: quickViewProduct.image,
      isCustom: false,
    });
    closeQuickView();
    openCart();
  };

  return (
    <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-gray-100 animate-in zoom-in-95 duration-150">
        
        {/* Close Button */}
        <button
          onClick={closeQuickView}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/90 hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition-colors shadow-sm"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {/* Product Image */}
          <div className="relative h-[300px] md:h-[480px] bg-gray-50 border-b md:border-b-0 md:border-r border-gray-100 overflow-hidden">
            <Image
              src={quickViewProduct.image}
              alt={quickViewProduct.name}
              fill
              className="object-cover"
            />
            {quickViewProduct.badge && (
              <span className="absolute top-4 left-4 bg-[#7138C8] text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
                {quickViewProduct.badge}
              </span>
            )}
            <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm text-xs font-semibold text-gray-700 px-3 py-1 rounded-full shadow-sm">
              ✨ 100% Archival Timber & Glass
            </div>
          </div>

          {/* Product Details */}
          <div className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#7138C8] block mb-1">
                {quickViewProduct.categoryLabel}
              </span>

              <h3 className="text-xl sm:text-2xl font-extrabold text-[#15172D] mb-2 leading-tight">
                {quickViewProduct.name}
              </h3>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center text-amber-500">
                  <Star className="w-4 h-4 fill-amber-500" />
                </div>
                <span className="text-xs font-bold text-gray-800">{quickViewProduct.rating}</span>
                <span className="text-xs text-gray-400">({quickViewProduct.reviewsCount} verified reviews)</span>
                <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full ml-auto">
                  In Stock
                </span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-2xl sm:text-3xl font-black text-[#15172D]">
                  ₹{priceInRupees.toLocaleString('en-IN')}
                </span>
                <span className="text-sm text-gray-400 line-through">
                  ₹{originalPrice.toLocaleString('en-IN')}
                </span>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  40% OFF
                </span>
              </div>

              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-5">
                {quickViewProduct.description}
              </p>

              {/* Specs */}
              <div className="space-y-2 text-xs border-t border-gray-100 pt-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-500">Dimensions</span>
                  <span className="font-semibold text-gray-800">{quickViewProduct.dimensions}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Materials</span>
                  <span className="font-semibold text-gray-800">{quickViewProduct.materials.join(', ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Finish</span>
                  <span className="font-semibold text-gray-800">{quickViewProduct.finish}</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-semibold pt-1">
                  <span>Shipping</span>
                  <span>FREE All Over India (48h Dispatch)</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={handleDirectAdd}
                className="flex-1 bg-[#7138C8] hover:bg-[#5E2CA5] text-white py-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-purple transition-all active:scale-95"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <Link
                href={`/product/${quickViewProduct.id}`}
                onClick={closeQuickView}
                className="px-5 py-3 rounded-xl border border-gray-200 text-gray-700 hover:text-[#7138C8] hover:border-[#7138C8] text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>View Full Details</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
