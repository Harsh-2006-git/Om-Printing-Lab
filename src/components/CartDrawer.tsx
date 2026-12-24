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
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { AVAILABLE_COUPONS } from '@/lib/pricing';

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

  if (!isOpen) return null;

  const freeShippingProgress = Math.min(
    100,
    Math.round(((freeShippingThreshold - amountToFreeShipping) / freeShippingThreshold) * 100)
  );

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

        {/* Free Shipping Tracker */}
        {items.length > 0 && (
          <div className="bg-[#FAF7F2] px-5 py-3 border-b border-gray-100 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-gray-700 font-medium">
                <Truck className="w-3.5 h-3.5 text-[#183B2B]" />
                {amountToFreeShipping === 0 ? (
                  <strong className="text-emerald-700">Free Express Delivery unlocked!</strong>
                ) : (
                  <>
                    Add{' '}
                    <strong className="text-[#183B2B]">
                      ₹{amountToFreeShipping.toLocaleString('en-IN')}
                    </strong>{' '}
                    for FREE shipping
                  </>
                )}
              </span>
              {amountToFreeShipping === 0 && (
                <span className="text-emerald-700 font-bold bg-emerald-100/80 px-2 py-0.5 rounded-full text-[10px]">
                  FREE
                </span>
              )}
            </div>
            <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  amountToFreeShipping === 0 ? 'bg-emerald-500' : 'bg-[#183B2B]'
                }`}
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items List */}
        <div className="flex-grow overflow-y-auto p-5 space-y-4 divide-y divide-gray-100">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-20">
              <div className="w-16 h-16 rounded-full bg-[#E8F0DB] text-[#183B2B] flex items-center justify-center mb-3">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="text-lg font-bold text-[#20231F] mb-1">
                Your Om Frames Cart is Empty
              </p>
              <p className="text-xs text-gray-500 max-w-xs mb-6">
                Discover custom handcrafted frames, photo prints, and milestone collage sets.
              </p>
              <div className="flex flex-col gap-2 w-full max-w-[220px]">
                <Link
                  href="/custom-frames"
                  onClick={closeCart}
                  className="bg-[#183B2B] hover:bg-[#122D21] text-white px-6 py-3 rounded-full text-xs font-bold transition-all shadow-soft text-center"
                >
                  Create Custom Frame →
                </Link>
                <Link
                  href="/collections"
                  onClick={closeCart}
                  className="border border-gray-200 hover:border-[#183B2B] text-gray-700 hover:text-[#183B2B] px-6 py-2.5 rounded-full text-xs font-bold transition-all text-center"
                >
                  Browse Collections
                </Link>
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
            {/* Active Coupon Pill or Dropdown + Input */}
            {couponCode ? (
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-xs">
                <span className="font-bold text-emerald-700 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  {couponCode} ({couponLabel || `${discountAmount} OFF`} applied)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    removeCoupon();
                    setCouponFeedback(null);
                  }}
                  className="text-emerald-700 hover:text-red-600 font-bold text-[11px] flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <select
                  aria-label="Select available coupon"
                  defaultValue=""
                  onChange={(e) => {
                    const code = e.target.value;
                    if (!code) return;
                    const res = applyCoupon(code);
                    setCouponFeedback(res);
                  }}
                  className="w-full bg-white border border-[#C9D6B5] rounded-xl px-3 py-2 text-xs font-semibold text-[#183B2B] focus:border-[#183B2B] outline-none cursor-pointer"
                >
                  <option value="">Select an available coupon…</option>
                  {AVAILABLE_COUPONS.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.label} ({c.description})
                    </option>
                  ))}
                </select>
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-grow">
                    <Tag className="w-3.5 h-3.5 absolute left-3 top-3 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Or enter coupon code"
                      value={inputCoupon}
                      onChange={(e) => setInputCoupon(e.target.value.toUpperCase())}
                      className="w-full bg-white border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-xs text-[#20231F] placeholder-gray-400 focus:border-[#183B2B] outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-[#183B2B] hover:bg-[#122D21] text-white px-4 py-2 text-xs font-bold rounded-xl transition-colors shadow-sm"
                  >
                    Apply
                  </button>
                </form>

                {couponFeedback && (
                  <p
                    className={`text-[11px] font-medium ${
                      couponFeedback.success ? 'text-emerald-600' : 'text-red-500'
                    }`}
                  >
                    {couponFeedback.message}
                  </p>
                )}
              </div>
            )}

            {/* Calculations */}
            <div className="space-y-1.5 text-xs text-gray-600 border-t border-gray-200/80 pt-3">
              <div className="flex justify-between">
                <span>Subtotal ({totalItemsCount} items)</span>
                <span className="font-semibold text-gray-800">
                  ₹{subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Discount ({couponCode})</span>
                  <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Packaging &amp; Handling Fee</span>
                <span className="font-semibold text-gray-800">
                  ₹{handlingFee.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span
                  className={
                    shippingAmount === 0
                      ? 'text-emerald-600 font-semibold'
                      : 'text-gray-800 font-semibold'
                  }
                >
                  {shippingAmount === 0 ? 'FREE' : `₹${shippingAmount}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#20231F] pt-2 border-t border-gray-200">
                <span>Total Amount</span>
                <span className="text-[#183B2B]">₹{total.toLocaleString('en-IN')}</span>
              </div>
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
              <span>100% Safe Payments via UPI, Cards, NetBanking &amp; COD</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
