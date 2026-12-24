'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { CartItem, CustomFrameConfig, Product } from '@/types';
import {
  calculateOrderTotals,
  FREE_SHIPPING_THRESHOLD,
  getCouponLabel,
  isValidCoupon,
  normalizeCoupon,
} from '@/lib/pricing';

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: Omit<CartItem, 'cartItemId'>) => void;
  removeItem: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, newQty: number) => void;
  clearCart: () => void;
  couponCode: string;
  couponLabel: string;
  discountPercent: number;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  subtotal: number;
  discountAmount: number;
  handlingFee: number;
  shippingAmount: number;
  total: number;
  totalItemsCount: number;
  amountToFreeShipping: number;
  freeShippingThreshold: number;
  // Quick View Modal
  quickViewProduct: Product | null;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  // Room Preview Modal
  roomPreviewConfig: CustomFrameConfig | null;
  openRoomPreview: (config: CustomFrameConfig) => void;
  closeRoomPreview: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function mergeCartItems(serverItems: CartItem[], localItems: CartItem[]): CartItem[] {
  const merged: CartItem[] = [...serverItems];
  for (const local of localItems) {
    if (!local.isCustom && local.productId) {
      const idx = merged.findIndex(
        (m) =>
          !m.isCustom &&
          m.productId === local.productId &&
          m.summary === local.summary &&
          m.price === local.price
      );
      if (idx >= 0) {
        merged[idx] = { ...merged[idx], quantity: Math.min(99, merged[idx].quantity + local.quantity) };
        continue;
      }
    }
    if (!merged.some((m) => m.cartItemId === local.cartItemId)) {
      merged.push(local);
    }
  }
  return merged;
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { data: session, status } = useSession();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [roomPreviewConfig, setRoomPreviewConfig] = useState<CustomFrameConfig | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const syncedUserIdRef = useRef<string | null>(null);

  // Load initial local cart on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('om_atelier_cart');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) setItems(parsed);
      }
      const storedCoupon = localStorage.getItem('om_atelier_coupon');
      if (storedCoupon) {
        const clean = normalizeCoupon(storedCoupon);
        if (isValidCoupon(clean)) setCouponCode(clean);
      }
    } catch {
      // ignore
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Merge guest cart into server cart on sign-in
  useEffect(() => {
    if (!isLoaded) return;
    if (status === 'unauthenticated') {
      syncedUserIdRef.current = null;
      return;
    }
    const userId = session?.user?.id;
    if (status !== 'authenticated' || !userId || syncedUserIdRef.current === userId) {
      return;
    }
    syncedUserIdRef.current = userId;

    (async () => {
      try {
        const res = await fetch('/api/cart', { cache: 'no-store' });
        if (!res.ok) return;
        const serverData = await res.json();
        const serverItems: CartItem[] = Array.isArray(serverData.items) ? serverData.items : [];
        const serverCoupon: string = normalizeCoupon(serverData.couponCode);

        let localItems: CartItem[] = [];
        let localCoupon = '';
        try {
          localItems = JSON.parse(localStorage.getItem('om_atelier_cart') || '[]');
          localCoupon = normalizeCoupon(localStorage.getItem('om_atelier_coupon'));
        } catch {
          // ignore
        }

        const mergedItems = mergeCartItems(serverItems, Array.isArray(localItems) ? localItems : []);
        const nextCoupon = isValidCoupon(localCoupon)
          ? localCoupon
          : isValidCoupon(serverCoupon)
          ? serverCoupon
          : '';

        setItems(mergedItems);
        setCouponCode(nextCoupon);

        if (mergedItems.length !== serverItems.length || nextCoupon !== serverCoupon) {
          await fetch('/api/cart', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items: mergedItems, couponCode: nextCoupon }),
          });
        }
      } catch {
        // ignore transient error
      }
    })();
  }, [isLoaded, status, session?.user?.id]);

  // Persist changes to localStorage and (if signed in) server
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('om_atelier_cart', JSON.stringify(items));
      if (couponCode) {
        localStorage.setItem('om_atelier_coupon', couponCode);
      } else {
        localStorage.removeItem('om_atelier_coupon');
      }
    } catch {
      // ignore
    }

    if (status === 'authenticated' && syncedUserIdRef.current === session?.user?.id) {
      const timer = setTimeout(() => {
        fetch('/api/cart', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items, couponCode }),
        }).catch(() => {});
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [items, couponCode, isLoaded, status, session?.user?.id]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((prev) => !prev), []);

  const addItem = useCallback((newItem: Omit<CartItem, 'cartItemId'>) => {
    setItems((prev) => {
      if (!newItem.isCustom && newItem.productId) {
        const existingIdx = prev.findIndex(
          (item) =>
            !item.isCustom &&
            item.productId === newItem.productId &&
            item.summary === newItem.summary &&
            item.price === newItem.price
        );
        if (existingIdx >= 0) {
          return prev.map((item, i) =>
            i === existingIdx
              ? { ...item, quantity: Math.min(99, item.quantity + newItem.quantity) }
              : item
          );
        }
      }
      const cartItemId = `${newItem.productId || 'custom'}-${Date.now()}-${Math.random()
        .toString(36)
        .substring(2, 7)}`;
      return [...prev, { ...newItem, cartItemId }];
    });
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((cartItemId: string) => {
    setItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  }, []);

  const updateQuantity = useCallback((cartItemId: string, newQty: number) => {
    if (newQty <= 0) {
      setItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
      return;
    }
    const clamped = Math.min(99, newQty);
    setItems((prev) =>
      prev.map((item) => (item.cartItemId === cartItemId ? { ...item, quantity: clamped } : item))
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCouponCode('');
    try {
      localStorage.removeItem('om_atelier_cart');
      localStorage.removeItem('om_atelier_coupon');
    } catch {
      // ignore
    }
    if (status === 'authenticated') {
      fetch('/api/cart', { method: 'DELETE' }).catch(() => {});
    }
  }, [status]);

  const applyCoupon = useCallback((code: string) => {
    const clean = normalizeCoupon(code);
    if (isValidCoupon(clean)) {
      setCouponCode(clean);
      return { success: true, message: `Code ${clean} applied: ${getCouponLabel(clean)}!` };
    }
    return { success: false, message: 'Invalid coupon. Try "SAVE50" for ₹50 OFF!' };
  }, []);

  const removeCoupon = useCallback(() => {
    setCouponCode('');
  }, []);

  const totals = calculateOrderTotals(items, couponCode);
  const totalItemsCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const openQuickView = useCallback((product: Product) => setQuickViewProduct(product), []);
  const closeQuickView = useCallback(() => setQuickViewProduct(null), []);

  const openRoomPreview = useCallback((config: CustomFrameConfig) => setRoomPreviewConfig(config), []);
  const closeRoomPreview = useCallback(() => setRoomPreviewConfig(null), []);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart,
        closeCart,
        toggleCart,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        couponCode: totals.couponCode,
        couponLabel: totals.couponLabel,
        discountPercent: totals.discountPercent,
        applyCoupon,
        removeCoupon,
        subtotal: totals.subtotal,
        discountAmount: totals.discountAmount,
        handlingFee: totals.handlingFee,
        shippingAmount: totals.shippingAmount,
        total: totals.total,
        totalItemsCount,
        amountToFreeShipping: totals.amountToFreeShipping,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
        quickViewProduct,
        openQuickView,
        closeQuickView,
        roomPreviewConfig,
        openRoomPreview,
        closeRoomPreview,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
