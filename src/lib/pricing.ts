import { CartItem } from '@/types';

export const FREE_SHIPPING_THRESHOLD = 0;
export const STANDARD_SHIPPING_FEE = 0;
export const HANDLING_FEE = 100;
export const DEFAULT_FLAT_DISCOUNT_CODE = 'SAVE50';
export const DEFAULT_FLAT_DISCOUNT_AMOUNT = 50;

export const COUPONS: Record<string, number> = {
  FRAME20: 20,
  JOY50: 50,
  FRAMEJOY20: 20,
  WELCOME10: 10,
  LIME20: 20,
  ATELIER15: 15,
  MUSEUM10: 10,
  GALLERY25: 25,
};

export const FLAT_COUPONS: Record<string, number> = {
  SAVE50: 50,
};

export interface AvailableCoupon {
  code: string;
  label: string;
  description: string;
  type: 'flat' | 'percent';
  value: number;
}

export const AVAILABLE_COUPONS: AvailableCoupon[] = [
  {
    code: 'SAVE50',
    label: '₹50 OFF',
    description: 'Flat ₹50 off — available for everyone',
    type: 'flat',
    value: 50,
  },
];

export function normalizeCoupon(code?: string | null): string {
  return (code || '').trim().toUpperCase();
}

export function isValidCoupon(code?: string | null): boolean {
  const clean = normalizeCoupon(code);
  return Boolean(clean && (COUPONS[clean] || FLAT_COUPONS[clean]));
}

export function getCouponDiscountPercent(code?: string | null): number {
  const clean = normalizeCoupon(code);
  return clean ? COUPONS[clean] || 0 : 0;
}

export function getCouponLabel(code?: string | null): string {
  const clean = normalizeCoupon(code);
  if (FLAT_COUPONS[clean]) return `₹${FLAT_COUPONS[clean]} OFF`;
  if (COUPONS[clean]) return `${COUPONS[clean]}% OFF`;
  return '';
}

export interface OrderTotals {
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  handlingFee: number;
  shippingAmount: number;
  total: number;
  couponCode: string;
  couponLabel: string;
  amountToFreeShipping: number;
}

export const TEST_PRODUCT_ID = 'payment-test-1inr';

export function calculateOrderTotals(
  items: (Pick<CartItem, 'price' | 'quantity'> & { productId?: string })[],
  couponCode?: string | null
): OrderTotals {
  const subtotal = items.reduce((sum, item) => {
    const safePrice = Number.isFinite(item.price) && item.price > 0 ? item.price : 0;
    const safeQty = Number.isFinite(item.quantity) && item.quantity > 0 ? Math.floor(item.quantity) : 0;
    return sum + Math.round(safePrice) * safeQty;
  }, 0);

  const isTestOnlyOrder =
    items.length > 0 && items.every((item) => item.productId === TEST_PRODUCT_ID);

  const normalizedCoupon = normalizeCoupon(couponCode);
  const flatDiscount = normalizedCoupon ? FLAT_COUPONS[normalizedCoupon] || 0 : 0;
  const discountPercent = normalizedCoupon ? COUPONS[normalizedCoupon] || 0 : 0;

  let validCoupon = '';
  let discountAmount = 0;

  if (!isTestOnlyOrder && subtotal > 0 && discountPercent > 0) {
    validCoupon = normalizedCoupon;
    discountAmount = Math.round((subtotal * discountPercent) / 100);
  } else if (!isTestOnlyOrder && subtotal > 0 && flatDiscount > 0) {
    validCoupon = normalizedCoupon;
    discountAmount = Math.min(subtotal, flatDiscount);
  } else if (!isTestOnlyOrder && subtotal > 0) {
    // Extra ₹50 discount always applied on all non-test orders
    validCoupon = DEFAULT_FLAT_DISCOUNT_CODE;
    discountAmount = Math.min(subtotal, DEFAULT_FLAT_DISCOUNT_AMOUNT);
  }

  const afterDiscount = Math.max(0, subtotal - discountAmount);
  // Packaging, All-India Express Delivery, GST & Handling are ALL included in the single ₹100 fee
  const shippingAmount = 0;
  const handlingFee = isTestOnlyOrder || subtotal === 0 ? 0 : HANDLING_FEE;
  const total = afterDiscount + shippingAmount + handlingFee;
  const amountToFreeShipping = 0;

  return {
    subtotal,
    discountPercent,
    discountAmount,
    handlingFee,
    shippingAmount,
    total,
    couponCode: validCoupon,
    couponLabel: validCoupon ? getCouponLabel(validCoupon) : '',
    amountToFreeShipping,
  };
}

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];
