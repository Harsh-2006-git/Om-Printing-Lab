'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  Tag,
  ShieldCheck,
  Truck,
  ChevronDown,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { CouponInputBar } from '@/components/CouponInputBar';

export const CartDrawer: React.FC = () => {
  const {
    items,
    isOpen,
    closeCart,
    removeItem,
    updateQuantity,
    clearCart,
    subtotal,
    discountAmount,
    handlingFee,
    shippingAmount,
    total,
    totalItemsCount,
    couponCode,
    couponLabel,
    applyCoupon,
    removeCoupon,
    amountToFreeShipping,
    freeShippingThreshold,
  } = useCart();

  const [inputCoupon, setInputCoupon] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ success: boolean; message: string } | null>(
    null
  );
  const [showPriceDetails, setShowPriceDetails] = useState(false);

  if (!isOpen) return null;

  const allInclusiveActive = handlingFee > 0;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCoupon.trim()) return;
    const res = applyCoupon(inputCoupon);
    setCouponFeedback(res);
    if (res.success) setInputCoupon('');
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={closeCart}
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-md bg-white border-l border-gray-100 h-full flex flex-col justify-between z-10 shadow-2xl">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#E8F0DB] text-[#183B2B] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#20231F]">
                My Cart <span className="text-[#183B2B]">({totalItemsCount})</span>
              </h3>
              <p className="text-[11px] text-gray-500 font-medium">
                {items.length} {items.length === 1 ? 'product' : 'products'} in your bag
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  setCouponFeedback(null);
                }}
                className="text-[11px] font-semibold text-gray-400 hover:text-red-500 px-2 py-1 rounded-lg hover:bg-red-50 transition-colors"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={closeCart}
              className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* All-Inclusive Fee & Discount Banner */}
        {items.length > 0 && allInclusiveActive && (
          <div className="bg-[#FAF7F2] px-5 py-2.5 border-b border-gray-100">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 text-gray-700 font-medium">
                <Truck className="w-3.5 h-3.5 text-[#183B2B] shrink-0" />
                <span>
                  Express Delivery, Packaging &amp; GST all in{' '}
                  <strong className="text-[#183B2B]">₹{handlingFee}</strong>
                </span>
              </span>
              <span className="text-emerald-700 font-bold bg-emerald-100/80 px-2 py-0.5 rounded-full text-[10px] shrink-0">
                ₹50 OFF
              </span>
            </div>
          </div>
        )}

        {/* Items List */}
        <div className="flex-grow overflow-y-auto p-5 space-y-4 divide-y divide-gray-100">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-2 space-y-5">
              <div className="relative w-20 h-20 flex items-center justify-center">
                <div className="w-20 h-20 rounded-full bg-[#E8F0DB]/70 flex items-center justify-center">
                  <div className="w-14 h-14 rounded-2xl bg-[#183B2B] text-white flex items-center justify-center shadow-md shadow-[#183B2B]/20">
                    <ShoppingBag className="w-7 h-7 stroke-[1.8]" />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xl font-extrabold text-[#183B2B] tracking-tight">
                  Your Cart Is Empty
                </p>
                <p className="text-xs text-[#6E6A63] max-w-[240px] mx-auto leading-relaxed">
                  Discover handcrafted wooden, collage &amp; acrylic frames or create a custom frame.
                </p>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF6F0] border border-[#CFE0CE] text-[10.5px] font-bold text-[#183B2B]">
                <Tag className="w-3 h-3 text-emerald-700" />
                <span>₹50 OFF auto-applied on every order</span>
              </div>

              <div className="flex flex-col gap-2 w-full max-w-[240px]">
                <Link
                  href="/custom-frames"
                  onClick={closeCart}
                  className="bg-[#183B2B] hover:bg-[#122D21] text-white px-6 py-3 rounded-2xl text-xs font-bold transition-all shadow-md shadow-[#183B2B]/15 text-center"
                >
                  Create Custom Frame →
                </Link>
                <Link
                  href="/collections"
                  onClick={closeCart}
                  className="bg-[#FAF7F2] border border-[#D8E1C8] hover:border-[#183B2B] text-[#183B2B] px-6 py-2.5 rounded-2xl text-xs font-bold transition-all text-center"
                >
                  Browse Collections
                </Link>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-center gap-1.5">
                {[
                  { label: 'Wooden', href: '/collections?category=wooden-frames' },
                  { label: 'Collage', href: '/collections?category=collage-frames' },
                  { label: 'Acrylic', href: '/collections?category=acrylic-frames' },
                ].map((chip) => (
                  <Link
                    key={chip.label}
                    href={chip.href}
                    onClick={closeCart}
                    className="px-3 py-1 rounded-full bg-white border border-[#E6E1D8] hover:border-[#183B2B] text-[10.5px] font-semibold text-[#5A5752] hover:text-[#183B2B] transition-colors"
                  >
                    {chip.label} Frames
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.cartItemId} className="pt-4 first:pt-0 flex gap-4">
                {/* Thumbnail */}
                <div className="relative w-18 h-22 min-w-[72px] h-[88px] rounded-xl border border-gray-100 bg-gray-50 shrink-0 overflow-hidden">
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                  {item.isCustom && (
                    <span className="absolute bottom-0 inset-x-0 bg-[#183B2B] text-white text-[9px] font-bold text-center uppercase py-0.5">
                      Custom
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="flex-grow flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-bold text-[#20231F] leading-tight line-clamp-2">
                        {item.name}
                      </h4>
                      <button
                        type="button"
                        onClick={() => removeItem(item.cartItemId)}
                        className="text-gray-400 hover:text-red-500 transition-colors p-1 shrink-0"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-2">
                      {item.summary ||
                        (item.isCustom
                          ? 'Bespoke Custom Handcrafted Frame'
                          : 'Archival Fine Art Frame')}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    {/* Quantity Selector */}
                    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                        className="p-1.5 hover:bg-gray-200 transition-colors"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3 text-gray-600" />
                      </button>
                      <span className="px-2.5 text-xs font-bold text-[#20231F]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                        className="p-1.5 hover:bg-gray-200 transition-colors"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3 text-gray-600" />
                      </button>
                    </div>

                    {/* Price */}
                    <div className="text-right">
                      <span className="text-sm font-bold text-[#20231F] block">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                      {item.quantity > 1 && (
                        <span className="text-[10px] text-gray-400 block">
                          ₹{item.price.toLocaleString('en-IN')} each
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer & Checkout */}
        {items.length > 0 && (
          <div className="p-5 border-t border-gray-100 bg-[#FAF7F2] space-y-4">
            {/* Single Unified Coupon Bar */}
            <CouponInputBar
              couponCode={couponCode}
              couponLabel={couponLabel}
              discountAmount={discountAmount}
              onApply={applyCoupon}
              onRemove={removeCoupon}
            />

            {/* Collapsible Price Summary */}
            <div className="border-t border-gray-200/80 pt-3 space-y-2">
              {showPriceDetails && (
                <div className="space-y-1.5 text-xs text-gray-600 pb-2 border-b border-gray-200">
                  <div className="flex justify-between">
                    <span>Subtotal ({totalItemsCount} items)</span>
                    <span className="font-semibold text-gray-800">
                      ₹{subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  {handlingFee > 0 && (
                    <>
                      <div className="flex justify-between">
                        <span>Packaging, Delivery &amp; Handling</span>
                        <span className="font-semibold text-gray-800">
                          ₹{handlingFee.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex justify-between text-[11px] text-gray-500 pl-2">
                        <span>All-India Express Delivery</span>
                        <span className="text-emerald-600 font-semibold">Included</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-gray-500 pl-2">
                        <span>GST &amp; Handling</span>
                        <span className="text-emerald-600 font-semibold">Included</span>
                      </div>
                    </>
                  )}
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Extra Discount ({couponCode})</span>
                      <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowPriceDetails((prev) => !prev)}
                aria-expanded={showPriceDetails}
                className="w-full flex items-center justify-between gap-2 text-left group"
              >
                <div>
                  <span className="text-base font-extrabold text-[#20231F] block leading-tight">
                    Total Amount
                  </span>
                  <span className="text-[10.5px] font-semibold text-[#315B3C] inline-flex items-center gap-0.5 mt-0.5 group-hover:underline">
                    <span>{showPriceDetails ? 'Hide price details' : 'View price details'}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        showPriceDetails ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </div>
                <span className="text-lg font-extrabold text-[#183B2B]">
                  ₹{total.toLocaleString('en-IN')}
                </span>
              </button>
            </div>

            {/* Checkout Action */}
            <Link
              href="/checkout"
              onClick={closeCart}
              className="w-full bg-[#183B2B] hover:bg-[#122D21] text-white py-3.5 rounded-full text-sm font-bold flex items-center justify-center gap-2 shadow-soft transition-all duration-200 active:scale-98"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>100% Safe Payments via UPI, Cards, NetBanking &amp; Wallets</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
