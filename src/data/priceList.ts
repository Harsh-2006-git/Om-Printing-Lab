export interface PriceRow {
  size: string;
  price: number;
  width: number;
  height: number;
}

export interface AcrylicPriceRow {
  size: string;
  classicPrice: number;
  originalPrice: number;
  width: number;
  height: number;
}

export const STUDIO_INFO = {
  labName: 'OM PHOTOGRAPHY & PRINTING LAB',
  location: 'Purana Bus Stand, Station Road, Umaria, Madhya Pradesh, India',
  shortLocation: 'Purana Bus Stand, Station Road, Umaria',
  phone: '6265303386',
  displayPhone: '+91 62653 03386',
  specialities: [
    'Acrylic Frames',
    'Wooden Frames',
    'Lamination Frames',
    'Mirror Frames',
    'Light Frames',
    'Classic Wooden Frames',
  ],
  deliveryGuarantee: 'Guaranteed Delivery Within 1 Week for All Orders',
};

export const STANDARD_FRAME_PRICES: PriceRow[] = [
  { size: '4 × 4', price: 149, width: 4, height: 4 },
  { size: '4 × 6', price: 149, width: 4, height: 6 },
  { size: '5 × 5', price: 199, width: 5, height: 5 },
  { size: '5 × 7', price: 199, width: 5, height: 7 },
  { size: '5 × 10', price: 199, width: 5, height: 10 },
  { size: '6 × 8', price: 199, width: 6, height: 8 },
  { size: '8 × 10', price: 299, width: 8, height: 10 },
  { size: '8 × 12', price: 349, width: 8, height: 12 },
  { size: '11 × 9', price: 249, width: 11, height: 9 },
  { size: '12 × 16', price: 399, width: 12, height: 16 },
  { size: '12 × 18', price: 499, width: 12, height: 18 },
  { size: '12 × 24', price: 699, width: 12, height: 24 },
];

export const LARGE_FRAME_PRICES: PriceRow[] = [
  { size: '13 × 16', price: 449, width: 13, height: 16 },
  { size: '16 × 20', price: 999, width: 16, height: 20 },
  { size: '16 × 24', price: 1299, width: 16, height: 24 },
  { size: '18 × 18', price: 1399, width: 18, height: 18 },
  { size: '18 × 24', price: 1499, width: 18, height: 24 },
  { size: '20 × 24', price: 1499, width: 20, height: 24 },
  { size: '20 × 30', price: 1599, width: 20, height: 30 },
  { size: '24 × 36', price: 2499, width: 24, height: 36 },
  { size: '30 × 30', price: 3599, width: 30, height: 30 },
  { size: '30 × 40', price: 3999, width: 30, height: 40 },
];

export const LED_LIGHT_FRAME_PRICES: PriceRow[] = [
  { size: '8 × 12', price: 1149, width: 8, height: 12 },
  { size: '12 × 18', price: 1799, width: 12, height: 18 },
  { size: '16 × 24', price: 2899, width: 16, height: 24 },
  { size: '20 × 30', price: 3599, width: 20, height: 30 },
];

export const ACRYLIC_FRAME_PRICES: AcrylicPriceRow[] = [
  { size: '8 × 12', classicPrice: 599, originalPrice: 999, width: 8, height: 12 },
  { size: '12 × 18', classicPrice: 1199, originalPrice: 1999, width: 12, height: 18 },
  { size: '16 × 24', classicPrice: 1999, originalPrice: 2999, width: 16, height: 24 },
  { size: '20 × 30', classicPrice: 2999, originalPrice: 3999, width: 20, height: 30 },
];
