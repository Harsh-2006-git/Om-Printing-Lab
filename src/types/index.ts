export interface Product {
  id: string;
  name: string;
  category: 'wooden' | 'minimalist' | 'canvas' | 'golden' | 'collage' | 'gallery-wall';
  categoryLabel: string;
  tagline: string;
  description: string;
  startingPrice: number;
  image: string;
  additionalImages?: string[];
  dimensions: string;
  materials: string[];
  colors: string[];
  finish: string;
  badge?: string;
  inStock: boolean;
  rating: number;
  reviewsCount: number;
  featured?: boolean;
  aspectRatio?: 'tall' | 'wide' | 'square';
}

export type FrameSizeId = '4x6' | '5x7' | '8x10' | '10x12' | '12x16' | '16x20' | '20x24' | '24x36' | 'custom';

export interface FrameSize {
  id: FrameSizeId;
  label: string;
  widthInches: number;
  heightInches: number;
  basePrice: number;
  multiplier: number;
}

export type FrameColorId = 'matte-black' | 'classic-white' | 'natural-oak' | 'walnut-brown' | 'golden' | 'silver' | 'mahogany';

export interface FrameColor {
  id: FrameColorId;
  name: string;
  hex: string;
  borderHex: string;
  priceModifier: number;
  texturePattern?: string;
}

export type MatBoardColorId = 'none' | 'polar-white' | 'warm-ivory' | 'ebony-black' | 'charcoal';

export interface MatBoardOption {
  id: MatBoardColorId;
  name: string;
  hex: string;
  priceModifier: number;
}

export type GlassTypeId = 'archival-uv' | 'anti-reflective' | 'standard-acrylic' | 'museum-clarity';

export interface GlassType {
  id: GlassTypeId;
  name: string;
  description: string;
  priceModifier: number;
}

export type PrintPaperId = 'fine-art-matte' | 'gallery-gloss' | 'cotton-rag' | 'metallic-pearl';

export interface PrintPaper {
  id: PrintPaperId;
  name: string;
  description: string;
  priceModifier: number;
}

export interface CustomFrameConfig {
  photoUrl: string | null;
  photoFileName?: string;
  size: FrameSizeId;
  customWidth?: number;
  customHeight?: number;
  frameColor: FrameColorId;
  frameThickness: 'ultra-slim' | 'classic' | 'gallery-deep';
  matBoard: MatBoardColorId;
  matWidthInches: number;
  glass: GlassTypeId;
  paper: PrintPaperId;
  zoom: number;
  cropPosition: { x: number; y: number };
  totalPrice: number;
}

export interface CartItem {
  cartItemId: string;
  productId?: string;
  isCustom: boolean;
  name: string;
  summary: string;
  price: number;
  quantity: number;
  image: string;
  customDetails?: CustomFrameConfig;
}

export type AddressLabel = 'Home' | 'Work' | 'Other';

export interface UserAddress {
  id: string;
  label: AddressLabel;
  fullName: string;
  phone: string;
  street: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export type PaymentMethodId = 'upi' | 'card' | 'netbanking' | 'cod';
export type PaymentStatus = 'Paid' | 'Pending (COD)' | 'Failed' | 'Refunded';

export interface PaymentDetails {
  method: PaymentMethodId;
  methodLabel: string;
  status: PaymentStatus;
  paymentId: string;
  providerOrderId: string;
  amount: number;
  currency: 'INR';
  upiId?: string;
  bankName?: string;
  cardLast4?: string;
  paidAt?: string;
}

export type OrderStatus =
  | 'Received'
  | 'Printing'
  | 'Custom Joinery'
  | 'Glass Mounting'
  | 'Quality Check'
  | 'Shipped'
  | 'Delivered';

export interface Order {
  id: string;
  userId?: string | null;
  date: string;
  createdAt?: string;
  status: OrderStatus;
  customer: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    landmark?: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string;
    addressLabel?: AddressLabel;
  };
  items: CartItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  handlingFee?: number;
  shipping: number;
  total: number;
  paymentMethod: string;
  paymentId?: string;
  payment?: PaymentDetails;
  trackingNumber?: string;
  estimatedDelivery: string;
}
