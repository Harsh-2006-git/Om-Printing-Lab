import { PRODUCTS } from '@/data/products';

export interface FrameDesignOption {
  id: string;
  name: string;
  shortName: string;
  defaultColorId: string;
  borderWidthPx: number;
  style: 'classic' | 'modern' | 'black' | 'white' | 'gold';
  priceAddon: number;
  materialLabel: string;
  image?: string;
}

export interface FrameColorOption {
  id: string;
  name: string;
  hex: string;
  darkHex: string;
  lightHex: string;
  woodGrain: boolean;
}

export interface MatColorOption {
  id: string;
  name: string;
  hex: string;
  bevelHex: string;
  paddingPx: number;
  priceAddon: number;
  isNone?: boolean;
}

export interface CustomSizeOption {
  id: string;
  label: string;
  dimensions: string;
  aspectRatio: number; // width / height
  price: number;
  originalPrice: number;
}

export interface ShowcaseProduct {
  id: string;
  name: string;
  categoryLabel: string;
  categorySlug: string;
  badge?: string;
  rating: number;
  reviewsCount: number;
  basePrice: number;
  originalPrice: number;
  discountPercent: number;
  description: string;
  longDescription: string;
  gallery: { src: string; alt: string; label: string }[];
  defaultDesignId: string;
  defaultColorId: string;
  defaultSamplePhoto: string;
  orientation: string;
  thickness: string;
  glassType: string;
  mountingType: string;
  material: string;
}

export const FRAME_DESIGNS: FrameDesignOption[] = [
  {
    id: 'classic-wooden',
    name: 'Classic Wooden',
    shortName: 'Classic\nWooden',
    defaultColorId: 'brown',
    borderWidthPx: 26,
    style: 'classic',
    priceAddon: 0,
    materialLabel: 'Solid Kiln-Dried Teak Wood',
  },
  {
    id: 'modern-wooden',
    name: 'Modern Wooden',
    shortName: 'Modern\nWooden',
    defaultColorId: 'natural-wood',
    borderWidthPx: 20,
    style: 'modern',
    priceAddon: 50,
    materialLabel: 'FSC-Certified Scandinavian Oak',
  },
  {
    id: 'black-frame',
    name: 'Black Frame',
    shortName: 'Black\nFrame',
    defaultColorId: 'black',
    borderWidthPx: 20,
    style: 'black',
    priceAddon: 0,
    materialLabel: 'Matte Anodized Engineered Wood',
  },
  {
    id: 'white-frame',
    name: 'White Frame',
    shortName: 'White\nFrame',
    defaultColorId: 'white',
    borderWidthPx: 20,
    style: 'white',
    priceAddon: 0,
    materialLabel: 'Satin Painted Pine Hardwood',
  },
  {
    id: 'golden-frame',
    name: 'Golden Frame',
    shortName: 'Golden\nFrame',
    defaultColorId: 'golden',
    borderWidthPx: 24,
    style: 'gold',
    priceAddon: 120,
    materialLabel: 'Gilded Brass-Leaf Hardwood',
  },
];

export const CUSTOM_FRAME_COLORS: FrameColorOption[] = [
  {
    id: 'brown',
    name: 'Brown',
    hex: '#6E4224',
    darkHex: '#432612',
    lightHex: '#935F3A',
    woodGrain: true,
  },
  {
    id: 'dark-brown',
    name: 'Dark Brown',
    hex: '#3F2719',
    darkHex: '#24150C',
    lightHex: '#5E3D29',
    woodGrain: true,
  },
  {
    id: 'black',
    name: 'Black',
    hex: '#222222',
    darkHex: '#0F0F0F',
    lightHex: '#3B3B3B',
    woodGrain: false,
  },
  {
    id: 'white',
    name: 'White',
    hex: '#F6F5F1',
    darkHex: '#DDDAD2',
    lightHex: '#FFFFFF',
    woodGrain: false,
  },
  {
    id: 'golden',
    name: 'Golden',
    hex: '#C89B3C',
    darkHex: '#8E681E',
    lightHex: '#E8C56E',
    woodGrain: false,
  },
  {
    id: 'natural-wood',
    name: 'Natural Wood',
    hex: '#C79B6B',
    darkHex: '#986F43',
    lightHex: '#DDB88E',
    woodGrain: true,
  },
];

export const MAT_COLORS: MatColorOption[] = [
  {
    id: 'white',
    name: 'White',
    hex: '#FFFFFF',
    bevelHex: '#E5E3DD',
    paddingPx: 24,
    priceAddon: 0,
  },
  {
    id: 'black',
    name: 'Black',
    hex: '#1E1E1D',
    bevelHex: '#3A3A38',
    paddingPx: 24,
    priceAddon: 40,
  },
  {
    id: 'brown',
    name: 'Brown',
    hex: '#7A583D',
    bevelHex: '#9C7A5E',
    paddingPx: 24,
    priceAddon: 40,
  },
  {
    id: 'cream',
    name: 'Cream',
    hex: '#F4EFE4',
    bevelHex: '#DFD7C8',
    paddingPx: 24,
    priceAddon: 0,
  },
  {
    id: 'grey',
    name: 'Grey',
    hex: '#B7B8B6',
    bevelHex: '#979896',
    paddingPx: 24,
    priceAddon: 20,
  },
  {
    id: 'none',
    name: 'No Mat',
    hex: 'transparent',
    bevelHex: 'transparent',
    paddingPx: 0,
    priceAddon: 0,
    isNone: true,
  },
];

export const CUSTOM_SIZES: CustomSizeOption[] = [
  { id: '4x6', label: '4 × 6 in', dimensions: '4 × 6 inches', aspectRatio: 4 / 6, price: 149, originalPrice: 249 },
  { id: '5x7', label: '5 × 7 in', dimensions: '5 × 7 inches', aspectRatio: 5 / 7, price: 199, originalPrice: 349 },
  { id: '8x10', label: '8 × 10 in', dimensions: '8 × 10 inches', aspectRatio: 8 / 10, price: 299, originalPrice: 499 },
  { id: '12x18', label: '12 × 18 in', dimensions: '12 × 18 inches', aspectRatio: 12 / 18, price: 499, originalPrice: 799 },
  { id: '16x20', label: '16 × 20 in', dimensions: '16 × 20 inches', aspectRatio: 16 / 20, price: 999, originalPrice: 1499 },
];

export const SHOWCASE_PRODUCTS: Record<string, ShowcaseProduct> = {
  'payment-test-1inr': {
    id: 'payment-test-1inr',
    name: 'Payment Test Sample (₹1)',
    categoryLabel: 'Test Sample',
    categorySlug: 'personalized',
    badge: '₹1 Test',
    rating: 5.0,
    reviewsCount: 1,
    basePrice: 1,
    originalPrice: 1,
    discountPercent: 0,
    description:
      'Temporary ₹1 item with shipping & handling waived so you can test the real Razorpay checkout end-to-end.',
    longDescription:
      'Use this temporary ₹1 product to verify live Razorpay order creation, payment popup, HMAC signature verification, and order confirmation in MongoDB. Remove it before full launch.',
    gallery: [
      {
        src: '/images/frames/walnut-front.jpg',
        alt: 'Payment test sample frame',
        label: 'Sample View',
      },
    ],
    defaultDesignId: 'classic-wooden',
    defaultColorId: 'brown',
    defaultSamplePhoto: '/images/frames/walnut-front.jpg',
    orientation: 'Portrait',
    thickness: 'Test Sample',
    glassType: 'N/A',
    mountingType: 'Test Item',
    material: 'Wood',
  },
  'premium-wooden-frame': {
    id: 'premium-wooden-frame',
    name: 'Premium Wooden Frame',
    categoryLabel: 'Wooden Frames',
    categorySlug: 'wooden',
    badge: 'Best Seller',
    rating: 4.8,
    reviewsCount: 12450,
    basePrice: 499,
    originalPrice: 799,
    discountPercent: 38,
    description:
      'Elegant and durable wooden frame to cherish your special moments forever.',
    longDescription:
      'A premium wooden photo frame that adds warmth and elegance to your memories. Perfect for home, office, or as a thoughtful gift. Crafted from kiln-dried hardwood with acid-free archival mat board and crystal-clear protective glazing.',
    gallery: [
      {
        src: '/images/frames/walnut-front.jpg',
        alt: 'Classic Dark Walnut Wooden Frame straight-on front view',
        label: 'Front View',
      },
      {
        src: '/images/frames/oak-angled.jpg',
        alt: 'Natural Oak Wooden Frame 3/4 angled side profile',
        label: '3/4 Profile',
      },
      {
        src: '/images/frames/walnut-corner.jpg',
        alt: 'Close-up 45-degree mitered corner wood grain joinery',
        label: 'Corner Detail',
      },
      {
        src: '/images/frames/frame-back-stand.jpg',
        alt: 'Back view with tabletop easel stand and wall hooks',
        label: 'Back & Stand',
      },
      {
        src: '/images/frames/profiles-row.jpg',
        alt: 'Walnut, oak, and matte black frame profile finishes',
        label: 'All Finishes',
      },
      {
        src: '/images/framenest/prod-couple.jpg',
        alt: 'Premium Wooden Frame lifestyle view with photo',
        label: 'Lifestyle',
      },
    ],
    defaultDesignId: 'classic-wooden',
    defaultColorId: 'brown',
    defaultSamplePhoto:
      'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=900&q=85',
    orientation: 'Portrait & Landscape (Dual Hook)',
    thickness: '1.1 in (28 mm) Moulding Profile',
    glassType: 'Shatter-Resistant UV Acrylic / Optical Glass',
    mountingType: 'Wall Mount & Tabletop Easel Stand',
    material: 'Solid Kiln-Dried Teak & Hardwood',
  },
  'collage-photo-frame': {
    id: 'collage-photo-frame',
    name: 'Collage Photo Frame',
    categoryLabel: 'Collage Frames',
    categorySlug: 'collage',
    badge: 'Trending',
    rating: 4.9,
    reviewsCount: 8320,
    basePrice: 699,
    originalPrice: 999,
    discountPercent: 30,
    description:
      'Showcase your favorite family, wedding, and travel memories together in one cohesive wall layout.',
    longDescription:
      'Thoughtfully balanced multi-opening collage frame designed to hold your most treasured snapshots effortlessly. Includes pre-mounted hanging hardware and protective clear glazing.',
    gallery: [
      { src: '/images/frames/collage-front.jpg', alt: '9-Grid matte black collage frame front view', label: 'Front View' },
      { src: '/images/frames/black-angled.jpg', alt: 'Matte black side depth profile', label: '3/4 Profile' },
      { src: '/images/frames/frame-back-stand.jpg', alt: 'Rear backing and wall hooks', label: 'Back & Hooks' },
      { src: '/images/frames/profiles-row.jpg', alt: 'Available frame moulding finishes', label: 'All Finishes' },
      { src: '/images/framenest/prod-collage.jpg', alt: 'Collage Photo Frame with photos', label: 'In Room' },
    ],
    defaultDesignId: 'black-frame',
    defaultColorId: 'black',
    defaultSamplePhoto:
      'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=85',
    orientation: 'Horizontal & Vertical Grid',
    thickness: '0.9 in (22 mm) Matte Profile',
    glassType: 'Anti-Glare Acrylic Glazing',
    mountingType: 'Pre-Installed Wall Hanging Template',
    material: 'Engineered Solid Wood Core',
  },
  'minimal-black-frame': {
    id: 'minimal-black-frame',
    name: 'Minimal Black Frame',
    categoryLabel: 'Wall Frames',
    categorySlug: 'minimalist',
    badge: 'Top Rated',
    rating: 4.9,
    reviewsCount: 9840,
    basePrice: 299,
    originalPrice: 499,
    discountPercent: 40,
    description:
      'Clean matte-black border designed to let botanical prints, portraits, and artwork take center stage.',
    longDescription:
      'Ultra-versatile modern black frame finished in a soft light-absorbing matte coat. Ideal for minimalist living rooms, home offices, and gallery walls.',
    gallery: [
      { src: '/images/frames/black-angled.jpg', alt: 'Minimal Matte Black Frame 3/4 angled view', label: '3/4 View' },
      { src: '/images/frames/white-front.jpg', alt: 'Minimalist White Frame comparison', label: 'White Finish' },
      { src: '/images/frames/profiles-row.jpg', alt: 'Side profile thickness comparison', label: 'Profiles' },
      { src: '/images/frames/frame-back-stand.jpg', alt: 'Back view with easel stand and hooks', label: 'Back & Stand' },
      { src: '/images/framenest/prod-black.jpg', alt: 'Minimal Black Frame lifestyle preview', label: 'Lifestyle' },
    ],
    defaultDesignId: 'black-frame',
    defaultColorId: 'black',
    defaultSamplePhoto:
      'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=900&q=85',
    orientation: 'Portrait & Landscape',
    thickness: '0.8 in (20 mm) Slim Profile',
    glassType: '99% UV Protective Clear Acrylic',
    mountingType: 'Wall Mount & Tabletop Stand',
    material: 'Matte Finish Hardwood',
  },
  'couple-frame': {
    id: 'couple-frame',
    name: 'Couple Frame',
    categoryLabel: 'Couple Frames',
    categorySlug: 'couple',
    badge: 'Best Seller',
    rating: 4.9,
    reviewsCount: 6410,
    basePrice: 599,
    originalPrice: 799,
    discountPercent: 25,
    description:
      'Warm dark-walnut frame crafted to celebrate anniversaries, weddings, and unforgettable moments together.',
    longDescription:
      'A heartfelt keepsake frame finished in rich walnut stain with an acid-free warm white mat board. Gift-ready packaging included.',
    gallery: [
      { src: '/images/frames/walnut-front.jpg', alt: 'Couple Walnut Frame isolated front view', label: 'Front View' },
      { src: '/images/frames/walnut-corner.jpg', alt: 'Walnut mitered corner close-up', label: 'Corner Detail' },
      { src: '/images/frames/gold-angled.jpg', alt: 'Antique gold alternative angled view', label: 'Gold Option' },
      { src: '/images/frames/frame-back-stand.jpg', alt: 'Rear easel stand and hanging hooks', label: 'Back & Stand' },
      { src: '/images/framenest/prod-couple.jpg', alt: 'Couple Frame with portrait', label: 'Lifestyle' },
    ],
    defaultDesignId: 'classic-wooden',
    defaultColorId: 'dark-brown',
    defaultSamplePhoto:
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=85',
    orientation: 'Portrait & Landscape',
    thickness: '1.1 in (28 mm) Classic Profile',
    glassType: 'Crystal-Clear Anti-Reflective Glass',
    mountingType: 'Wall Mount & Easel Stand',
    material: 'Dark Walnut Solid Wood',
  },
  'led-photo-frame': {
    id: 'led-photo-frame',
    name: 'LED Photo Frame',
    categoryLabel: 'Personalized Frames',
    categorySlug: 'wooden',
    badge: 'Popular Gift',
    rating: 4.8,
    reviewsCount: 4120,
    basePrice: 1149,
    originalPrice: 1799,
    discountPercent: 36,
    description:
      'Warm amber backlit wooden photo frame that turns your favorite photograph into a glowing bedside centerpiece.',
    longDescription:
      'Soft diffused LED illumination highlights every detail of your photograph day or night. Includes USB power cable, dimmer switch, and solid oak border.',
    gallery: [
      { src: '/images/frames/led-angled.jpg', alt: 'Warm LED backlit wooden lightbox 3/4 view', label: 'LED Glow View' },
      { src: '/images/frames/oak-angled.jpg', alt: 'Solid oak outer frame angled view', label: 'Oak Profile' },
      { src: '/images/frames/acrylic-angled.jpg', alt: 'Crystal acrylic panel comparison', label: 'Acrylic Option' },
      { src: '/images/frames/frame-back-stand.jpg', alt: 'Rear tabletop stand & mounting hooks', label: 'Back & Stand' },
      { src: '/images/framenest/prod-led.jpg', alt: 'LED Photo Frame in room', label: 'In Room' },
    ],
    defaultDesignId: 'modern-wooden',
    defaultColorId: 'natural-wood',
    defaultSamplePhoto:
      'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=900&q=85',
    orientation: 'Portrait & Landscape',
    thickness: '1.2 in (30 mm) Lightbox Profile',
    glassType: 'Diffused Optical Acrylic Panel',
    mountingType: 'Tabletop Stand & Wall Keyhole',
    material: 'Natural Oak with Warm LED Strip',
  },
};

export interface FrameGalleryItem {
  id: string;
  title: string;
  viewLabel: string;
  category: 'wooden' | 'mono' | 'gold' | 'specialty' | 'details';
  image: string;
  productHref: string;
}

export const FRAME_TYPES_SHOWCASE: FrameGalleryItem[] = [
  {
    id: 'walnut-front',
    title: 'Classic Walnut Frame',
    viewLabel: 'Front View',
    category: 'wooden',
    image: '/images/frames/walnut-front.jpg',
    productHref: '/product/premium-wooden-frame',
  },
  {
    id: 'oak-angled',
    title: 'Natural Oak Frame',
    viewLabel: '3/4 Side View',
    category: 'wooden',
    image: '/images/frames/oak-angled.jpg',
    productHref: '/product/premium-wooden-frame',
  },
  {
    id: 'black-angled',
    title: 'Minimal Matte Black',
    viewLabel: '3/4 Side View',
    category: 'mono',
    image: '/images/frames/black-angled.jpg',
    productHref: '/product/minimal-black-frame',
  },
  {
    id: 'white-front',
    title: 'Minimalist White Frame',
    viewLabel: 'Front View',
    category: 'mono',
    image: '/images/frames/white-front.jpg',
    productHref: '/product/minimal-black-frame',
  },
  {
    id: 'gold-front',
    title: 'Antique Golden Ornate',
    viewLabel: 'Front View',
    category: 'gold',
    image: '/images/frames/gold-front.jpg',
    productHref: '/product/vintage-wooden-frame',
  },
  {
    id: 'gold-angled',
    title: 'Antique Golden Ornate',
    viewLabel: '3/4 Depth View',
    category: 'gold',
    image: '/images/frames/gold-angled.jpg',
    productHref: '/product/vintage-wooden-frame',
  },
  {
    id: 'collage-front',
    title: '9-Grid Collage Frame',
    viewLabel: 'Front View',
    category: 'specialty',
    image: '/images/frames/collage-front.jpg',
    productHref: '/product/collage-photo-frame',
  },
  {
    id: 'acrylic-angled',
    title: 'Clear Acrylic Standoff',
    viewLabel: '3/4 Angle',
    category: 'specialty',
    image: '/images/frames/acrylic-angled.jpg',
    productHref: '/product/classic-acrylic-frame',
  },
  {
    id: 'led-angled',
    title: 'LED Backlit Lightbox',
    viewLabel: '3/4 Glow View',
    category: 'specialty',
    image: '/images/frames/led-angled.jpg',
    productHref: '/product/led-photo-frame',
  },
  {
    id: 'walnut-corner',
    title: 'Mitered Corner Joinery',
    viewLabel: 'Macro Close-Up',
    category: 'details',
    image: '/images/frames/walnut-corner.jpg',
    productHref: '/product/premium-wooden-frame',
  },
  {
    id: 'frame-back-stand',
    title: 'Backing, Stand & Hooks',
    viewLabel: 'Back View',
    category: 'details',
    image: '/images/frames/frame-back-stand.jpg',
    productHref: '/product/premium-wooden-frame',
  },
  {
    id: 'profiles-row',
    title: '3 Finish Profiles Row',
    viewLabel: 'Thickness Compare',
    category: 'details',
    image: '/images/frames/profiles-row.jpg',
    productHref: '/custom-frames',
  },
];

export function getShowcaseProduct(id: string): ShowcaseProduct {
  if (SHOWCASE_PRODUCTS[id]) {
    return SHOWCASE_PRODUCTS[id];
  }
  const legacy = PRODUCTS.find((p) => p.id === id);
  if (legacy) {
    const basePrice = Math.max(399, Math.round(legacy.startingPrice * 4));
    const originalPrice = Math.round(basePrice * 1.5);
    return {
      id: legacy.id,
      name: legacy.name,
      categoryLabel: 'Wooden Frames',
      categorySlug: legacy.category,
      badge: legacy.badge || 'Best Seller',
      rating: Math.min(5, legacy.rating || 4.8),
      reviewsCount: legacy.reviewsCount * 10 || 1200,
      basePrice,
      originalPrice,
      discountPercent: Math.round(((originalPrice - basePrice) / originalPrice) * 100),
      description: legacy.tagline || legacy.description,
      longDescription: legacy.description,
      gallery: [
        { src: '/images/frames/walnut-front.jpg', alt: `${legacy.name} front view`, label: 'Front View' },
        { src: '/images/frames/oak-angled.jpg', alt: '3/4 angled profile', label: '3/4 Profile' },
        { src: '/images/frames/walnut-corner.jpg', alt: 'Corner joinery close-up', label: 'Corner Detail' },
        { src: '/images/frames/frame-back-stand.jpg', alt: 'Back view with stand & hooks', label: 'Back & Stand' },
        { src: legacy.image, alt: legacy.name, label: 'Lifestyle' },
      ],
      defaultDesignId: 'classic-wooden',
      defaultColorId: 'brown',
      defaultSamplePhoto: legacy.image,
      orientation: 'Portrait & Landscape',
      thickness: '1.0 in (25 mm) Moulding',
      glassType: 'UV Protective Archival Glass',
      mountingType: 'Wall Mount & Tabletop Stand',
      material: legacy.materials?.[0] || 'Solid Hardwood',
    };
  }
  return SHOWCASE_PRODUCTS['premium-wooden-frame'];
}

export interface ProductReviewItem {
  id: string;
  name: string;
  city: string;
  date: string;
  rating: number;
  title: string;
  comment: string;
  verified: boolean;
}

export const PRODUCT_REVIEWS: ProductReviewItem[] = [
  {
    id: 'rev-1',
    name: 'Priya Tiwari',
    city: 'Jabalpur, MP',
    date: '14 Dec 2026',
    rating: 5,
    title: 'Solid wood finish & crisp print quality',
    comment:
      'Ordered a classic brown frame with cream mat for our parents’ anniversary. The grain looks genuinely rich and colors on the photo print came out super sharp.',
    verified: true,
  },
  {
    id: 'rev-2',
    name: 'Rahul Dubey',
    city: 'Katni, MP',
    date: '09 Dec 2026',
    rating: 5,
    title: 'Zero damage, carefully packed',
    comment:
      'Bubble-wrapped with sturdy corner guards so it arrived spotless. The mitered corners and rear easel stand feel much stronger than typical marketplace frames.',
    verified: true,
  },
  {
    id: 'rev-3',
    name: 'Anjali Singh',
    city: 'Umaria, MP',
    date: '02 Dec 2026',
    rating: 5,
    title: 'Live customizer made choosing easy',
    comment:
      'Being able to drag, zoom, and test mat colors before placing the order saved so much guesswork. Friendly WhatsApp updates from the studio too!',
    verified: true,
  },
];
