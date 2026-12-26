'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Home,
  ChevronRight,
  Star,
  Search,
  Minus,
  Plus,
  ShoppingCart,
  Heart,
  Truck,
  ShieldCheck,
  Headphones,
  PackageCheck,
  Check,
  Sparkles,
  ArrowRight,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  CUSTOM_FRAME_COLORS,
  CUSTOM_SIZES,
  FRAME_DESIGNS,
  ShowcaseProduct,
  getShowcaseProduct,
} from '@/data/frameCustomizer';
import { ProductTabsAndBanner } from '@/components/product/ProductTabsAndBanner';
import { SimilarProductsSection } from '@/components/product/SimilarProductsSection';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { LiveProduct, toCategorySlug } from '@/lib/productsClient';

interface ProductPageProps {
  params: { id: string };
}

function buildShowcaseFromLive(dbProduct: LiveProduct): ShowcaseProduct {
  const images =
    Array.isArray(dbProduct.images) && dbProduct.images.length > 0
      ? dbProduct.images
      : dbProduct.image
      ? [dbProduct.image]
      : [];

  const gallery =
    images.length > 0
      ? images.map((src, i) => ({
          src,
          alt: `${dbProduct.name} view ${i + 1}`,
          label: i === 0 ? 'Main View' : `View ${i + 1}`,
        }))
      : [
          {
            src: '/images/framenest/prod-wooden.jpg',
            alt: dbProduct.name,
            label: 'Main View',
          },
        ];

  const basePrice = Number(dbProduct.price) || 499;
  const originalPrice = Number(dbProduct.originalPrice) || Math.round(basePrice * 1.4);
  const discountPercent =
    originalPrice > basePrice
      ? Math.round(((originalPrice - basePrice) / originalPrice) * 100)
      : 0;

  const featuresList =
    Array.isArray(dbProduct.features) && dbProduct.features.length > 0
      ? dbProduct.features
      : [];

  return {
    id: dbProduct.id,
    name: dbProduct.name,
    categoryLabel: dbProduct.category,
    categorySlug: dbProduct.categorySlug || toCategorySlug(dbProduct.category),
    badge: dbProduct.badge || undefined,
    rating: Number(dbProduct.rating) || 4.8,
    reviewsCount: Number(dbProduct.reviewsCount) || 120,
    basePrice,
    originalPrice,
    discountPercent,
    description: dbProduct.description || 'Handcrafted frame from Om Photography & Printing Lab.',
    longDescription:
      featuresList.length > 0
        ? `${dbProduct.description || ''}\n\n${featuresList.map((f) => `• ${f}`).join('\n')}`.trim()
        : dbProduct.description || 'Handcrafted frame from Om Photography & Printing Lab.',
    gallery,
    defaultDesignId: 'classic-wooden',
    defaultColorId: 'natural-wood',
    defaultSamplePhoto: gallery[0].src,
    orientation: dbProduct.orientation || 'Portrait & Landscape',
    thickness: dbProduct.frameThickness || '22 mm',
    glassType: dbProduct.glassType || 'Anti-glare UV Acrylic',
    mountingType: dbProduct.mountingType || 'Wall & Tabletop',
    material: dbProduct.material || 'Solid Wood',
  };
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  const router = useRouter();
  const { addItem, getProductQuantity } = useCart();
  const { wishlist, toggleWishlist } = useAuth();

  const [liveProduct, setLiveProduct] = useState<LiveProduct | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [selectedColorName, setSelectedColorName] = useState<string>('');
  const [selectedSizeLabel, setSelectedSizeLabel] = useState<string>('');
  const [activeThumbIdx, setActiveThumbIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [addedToast, setAddedToast] = useState(false);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setNotFound(false);
    setActiveThumbIdx(0);
    setIsZoomed(false);

    fetch(`/api/products/${encodeURIComponent(params.id)}`, { cache: 'no-store' })
      .then(async (res) => {
        if (!active) return;
        if (res.ok) {
          const data = await res.json();
          if (data.product) {
            setLiveProduct(data.product);
            const firstColor =
              Array.isArray(data.product.colors) && data.product.colors[0]
                ? data.product.colors[0]
                : 'Natural Wood';
            const firstSize =
              Array.isArray(data.product.sizes) && data.product.sizes[0]
                ? data.product.sizes[0]
                : data.product.size || '12 × 18 in';
            setSelectedColorName(firstColor);
            setSelectedSizeLabel(firstSize);
            return;
          }
        }
        setLiveProduct(null);
        setNotFound(true);
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [params.id]);

  const product = useMemo(() => {
    if (liveProduct) return buildShowcaseFromLive(liveProduct);
    return getShowcaseProduct(params.id);
  }, [liveProduct, params.id]);

  const inCartQty = getProductQuantity(product.id);
  const isWished = wishlist.includes(product.id);
  const activeGalleryImg = product.gallery[activeThumbIdx] || product.gallery[0];

  const availableSizes = useMemo(() => {
    if (liveProduct && Array.isArray(liveProduct.sizes) && liveProduct.sizes.length > 0) {
      return liveProduct.sizes;
    }
    return [liveProduct?.size || '12 × 18 in'];
  }, [liveProduct]);

  const availableColors = useMemo(() => {
    if (liveProduct && Array.isArray(liveProduct.colors) && liveProduct.colors.length > 0) {
      return liveProduct.colors;
    }
    return ['Natural Wood', 'Black'];
  }, [liveProduct]);

  const colorObj = useMemo(() => {
    const match = CUSTOM_FRAME_COLORS.find(
      (c) => c.name.toLowerCase() === (selectedColorName || '').toLowerCase()
    );
    return match || CUSTOM_FRAME_COLORS[0];
  }, [selectedColorName]);

  const selectedDesign =
    FRAME_DESIGNS.find((d) => d.id === product.defaultDesignId) || FRAME_DESIGNS[0];

  const isTestProduct = product.id === 'payment-test-1inr';
  const unitPrice = isTestProduct ? 1 : product.basePrice;
  const unitOriginalPrice = isTestProduct ? 1 : product.originalPrice;
  const discountPct =
    unitOriginalPrice > unitPrice
      ? Math.round(((unitOriginalPrice - unitPrice) / unitOriginalPrice) * 100)
      : 0;

  if (isLoading) {
    return (
      <div className="bg-[#FAF7F2] min-h-[70vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 text-[#183B2B]">
          <Loader2 className="w-7 h-7 animate-spin" />
          <span className="text-xs font-semibold">Loading product details...</span>
        </div>
      </div>
    );
  }

  if (notFound || !liveProduct) {
    return (
      <div className="bg-[#FAF7F2] min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-[#E6E1D8] p-8 text-center shadow-soft space-y-3">
          <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
          <h1 className="font-heading text-xl font-bold text-[#20231F]">Product Not Found</h1>
          <p className="text-xs text-[#6E6A63]">
            This product may have been removed or moved from the catalog.
          </p>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 bg-[#183B2B] text-white px-5 py-2.5 rounded-xl text-xs font-bold"
          >
            Browse All Frames <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  const handleBuildCartItem = () => ({
    productId: product.id,
    isCustom: false,
    name: product.name,
    summary: isTestProduct
      ? 'Test Sample / No Shipping & Handling'
      : `${selectedSizeLabel || liveProduct.size} / ${selectedColorName || availableColors[0]}${
          liveProduct.material ? ` / ${liveProduct.material}` : ''
        }`,
    price: unitPrice,
    quantity,
    image: activeGalleryImg.src,
  });

  const handleAddToCart = () => {
    if (!liveProduct.inStock) return;
    addItem(handleBuildCartItem());
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2000);
  };

  const handleBuyNow = () => {
    if (!liveProduct.inStock) return;
    addItem(handleBuildCartItem());
    router.push('/checkout');
  };

  const handleGoCustomize = () => {
    router.push(`/custom-frames?product=${encodeURIComponent(product.id)}`);
  };

  return (
    <div className="bg-[#FAF7F2] min-h-screen pb-24 lg:pb-16 text-[#20231F]">
      <div className="max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-8 pt-3.5 sm:pt-5">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs text-[#5A5752] mb-3 sm:mb-4 overflow-x-auto no-scrollbar whitespace-nowrap"
        >
          <Link href="/" className="hover:text-[#183B2B] inline-flex items-center gap-1 shrink-0">
            <Home className="w-3.5 h-3.5" />
          </Link>
          <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#A39E95] shrink-0" />
          <Link href="/collections" className="hover:text-[#183B2B] shrink-0">
            Shop
          </Link>
          <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#A39E95] shrink-0" />
          <Link
            href={`/collections?category=${encodeURIComponent(product.categorySlug)}`}
            className="hover:text-[#183B2B] shrink-0"
          >
            {product.categoryLabel}
          </Link>
          <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#A39E95] shrink-0" />
          <span className="font-semibold text-[#20231F] truncate">{product.name}</span>
        </nav>

        {/* Main 3-Column White Product Card */}
        <div className="bg-white rounded-2xl border border-[#E6E1D8] shadow-soft p-3.5 sm:p-6 lg:p-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
            {/* LEFT COLUMN: Multi-Image Cloudinary Gallery */}
            <div className="lg:col-span-5 flex flex-col-reverse sm:flex-row gap-2.5 sm:gap-3">
              {product.gallery.length > 1 && (
                <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-y-auto sm:max-h-[440px] no-scrollbar shrink-0 pb-0.5 sm:pb-0">
                  {product.gallery.map((img, idx) => {
                    const isActive = activeThumbIdx === idx;
                    return (
                      <button
                        key={img.src + idx}
                        type="button"
                        onClick={() => {
                          setActiveThumbIdx(idx);
                          setIsZoomed(false);
                        }}
                        title={img.label}
                        className={`relative w-14 h-14 sm:w-[68px] sm:h-[68px] rounded-xl overflow-hidden shrink-0 transition-all border-2 bg-[#F5F2EC] ${
                          isActive
                            ? 'border-[#183B2B] shadow-sm'
                            : 'border-[#E6E1D8] hover:border-[#315B3C]/60'
                        }`}
                        aria-label={img.label}
                      >
                        <img
                          src={img.src}
                          alt={img.alt}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Main Image */}
              <div
                className={`relative flex-1 w-full aspect-[4/3.8] sm:aspect-auto sm:h-[440px] rounded-2xl overflow-hidden border border-[#EFEAE2] bg-[#F5F2EC] group ${
                  isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                }`}
                onClick={() => setIsZoomed((z) => !z)}
              >
                <img
                  src={activeGalleryImg.src}
                  alt={activeGalleryImg.alt}
                  className={`w-full h-full object-cover transition-transform duration-500 ${
                    isZoomed ? 'scale-150' : 'group-hover:scale-[1.03]'
                  }`}
                />
                {/* Quick mobile Wishlist button on gallery image */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleWishlist(product.id);
                  }}
                  aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
                  className="lg:hidden absolute top-2.5 left-2.5 w-9 h-9 rounded-full bg-white/95 flex items-center justify-center shadow-sm"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isWished ? 'fill-red-500 text-red-500' : 'text-[#20231F]'
                    }`}
                  />
                </button>
                <span className="absolute bottom-2.5 left-2.5 sm:bottom-3 sm:left-3 px-2.5 py-1 rounded-full bg-white/95 border border-[#E6E1D8] text-[10px] sm:text-[10.5px] font-semibold text-[#183B2B] shadow-sm">
                  {activeThumbIdx + 1} / {product.gallery.length} · {activeGalleryImg.label}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsZoomed((z) => !z);
                  }}
                  aria-label={isZoomed ? 'Reset zoom' : 'Zoom image'}
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/92 hover:bg-white text-[#183B2B] flex items-center justify-center shadow-soft transition-all"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* CENTER COLUMN: Live Product Info, Sizes, Colors & Actions */}
            <div className="lg:col-span-5 space-y-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2.5">
                  {product.badge && (
                    <span className="inline-block px-3 py-1 rounded-full bg-[#183B2B] text-white text-[11px] font-semibold">
                      {product.badge}
                    </span>
                  )}
                  <span
                    className={`inline-block px-2.5 py-1 rounded-full text-[10.5px] font-bold border ${
                      liveProduct.inStock
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-red-50 text-red-700 border-red-200'
                    }`}
                  >
                    {liveProduct.inStock ? 'In Stock' : 'Out of Stock'}
                  </span>
                  {liveProduct.sku && (
                    <span className="text-[10.5px] font-mono text-[#77736D]">
                      SKU: {liveProduct.sku}
                    </span>
                  )}
                </div>

                <h1 className="font-heading text-[22px] sm:text-[30px] font-bold text-[#20231F] leading-tight tracking-tight">
                  {product.name}
                </h1>

                <div className="flex items-center gap-2 mt-1.5">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-[#F5A623] text-[#F5A623]" />
                    ))}
                  </div>
                  <span className="text-[11.5px] sm:text-xs font-medium text-[#3F423C]">
                    {product.rating.toFixed(1)} ({product.reviewsCount.toLocaleString('en-IN')}{' '}
                    Reviews)
                  </span>
                </div>

                {/* Price */}
                <div className="flex items-center gap-2 sm:gap-2.5 mt-3 sm:mt-3.5 flex-wrap">
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#183B2B]">
                    ₹{unitPrice.toLocaleString('en-IN')}
                  </span>
                  {unitOriginalPrice > unitPrice && (
                    <span className="text-sm sm:text-base text-[#8E8A82] line-through">
                      ₹{unitOriginalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                  {discountPct > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EAF1DF] text-[#183B2B] text-[11px] sm:text-xs font-bold">
                      {discountPct}% OFF
                    </span>
                  )}
                </div>

                <p className="text-[13px] sm:text-sm text-[#55524C] leading-relaxed mt-2.5 sm:mt-3">
                  {product.description}
                </p>
              </div>

              {/* Sizes */}
              {availableSizes.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#20231F] mb-2">
                    Select Size:{' '}
                    <span className="text-[#315B3C] font-semibold normal-case">
                      {selectedSizeLabel || availableSizes[0]}
                    </span>
                  </p>
                  <div className="flex flex-nowrap gap-2 overflow-x-auto no-scrollbar pb-1">
                    {availableSizes.map((sz) => {
                      const active = (selectedSizeLabel || availableSizes[0]) === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSizeLabel(sz)}
                          className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold shrink-0 whitespace-nowrap transition-all ${
                            active
                              ? 'bg-[#183B2B] text-white border-[#183B2B] shadow-sm'
                              : 'bg-[#FAF7F2] text-[#20231F] border-[#E6E1D8] hover:border-[#183B2B]'
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Colors */}
              {availableColors.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#20231F] mb-2">
                    Frame Color:{' '}
                    <span className="text-[#315B3C] font-semibold normal-case">
                      {selectedColorName || availableColors[0]}
                    </span>
                  </p>
                  <div className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                    {availableColors.map((colName) => {
                      const matched = CUSTOM_FRAME_COLORS.find(
                        (c) => c.name.toLowerCase() === colName.toLowerCase()
                      );
                      const active = (selectedColorName || availableColors[0]) === colName;
                      const isLight = colName.toLowerCase() === 'white';
                      return (
                        <button
                          key={colName}
                          type="button"
                          onClick={() => setSelectedColorName(colName)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold shrink-0 whitespace-nowrap transition-all ${
                            active
                              ? 'border-[#183B2B] bg-[#EEF6F0] text-[#183B2B]'
                              : 'border-[#E6E1D8] bg-white text-[#5A5752] hover:border-[#183B2B]'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded-full border shrink-0 ${
                              isLight ? 'border-[#CFCBC2]' : 'border-black/15'
                            }`}
                            style={{
                              backgroundColor: matched?.hex || '#C79B6B',
                            }}
                          />
                          {colName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Key Highlights */}
              {Array.isArray(liveProduct.features) && liveProduct.features.length > 0 && (
                <ul className="space-y-1 pt-1 text-xs text-[#3F423C]">
                  {liveProduct.features.slice(0, 4).map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#183B2B] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Quantity + Add to Cart + Buy Now (clean 2-row grid on mobile, single row on sm+) */}
              <div className="grid grid-cols-12 sm:flex sm:flex-nowrap items-center gap-2 sm:gap-2.5 pt-1.5 sm:pt-2">
                <div className="col-span-4 sm:col-span-auto flex items-center justify-between border border-[#D8D3C9] rounded-xl bg-white h-11 shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-9 h-full flex items-center justify-center text-[#20231F] hover:bg-[#FAF7F2] rounded-l-xl"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-bold text-[#20231F]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                    aria-label="Increase quantity"
                    className="w-9 h-full flex items-center justify-center text-[#20231F] hover:bg-[#FAF7F2] rounded-r-xl"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!liveProduct.inStock}
                  onClick={handleAddToCart}
                  className="col-span-8 sm:flex-1 sm:min-w-[140px] h-11 bg-[#183B2B] hover:bg-[#122D21] disabled:opacity-45 text-white text-[12.5px] sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] whitespace-nowrap"
                >
                  {addedToast ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" />
                      <span>Added ({inCartQty} in cart)</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4 shrink-0" />
                      <span>
                        {!liveProduct.inStock
                          ? 'Out of Stock'
                          : inCartQty > 0
                          ? `Add More (${inCartQty})`
                          : 'Add to Cart'}
                      </span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={!liveProduct.inStock}
                  onClick={handleBuyNow}
                  className="col-span-12 sm:flex-1 sm:min-w-[110px] h-11 bg-white hover:bg-[#FAF7F2] disabled:opacity-45 border border-[#183B2B] text-[#183B2B] text-[12.5px] sm:text-sm font-semibold rounded-xl transition-all active:scale-[0.98]"
                >
                  Buy Now
                </button>
              </div>

              {/* Clean CTA redirecting to dedicated /custom-frames Customize Studio */}
              <Link
                href={`/custom-frames?product=${encodeURIComponent(product.id)}`}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#EAF1DF] hover:bg-[#E0EBD1] border border-[#D4E2BE] transition-colors group"
              >
                <div className="flex items-center gap-2.5 text-xs">
                  <Sparkles className="w-4 h-4 text-[#183B2B] shrink-0" />
                  <span className="text-[#183B2B]">
                    <strong>Want to upload your own photo?</strong> Open our Live Customize Studio
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-[#183B2B] group-hover:translate-x-0.5 transition-transform shrink-0" />
              </Link>
            </div>

            {/* RIGHT COLUMN: Service Benefits + Wishlist */}
            <div className="lg:col-span-2 lg:border-l lg:border-[#EFEAE2] lg:pl-6 flex flex-col justify-between lg:min-h-[440px] gap-4 lg:gap-6">
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5 lg:gap-5">
                {[
                  {
                    icon: Truck,
                    title: 'All-in ₹100 Delivery',
                    mobileTitle: '₹100 Delivery',
                    sub: 'Packaging & GST incl.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Secure Payments',
                    mobileTitle: 'Secure Payments',
                    sub: 'Razorpay Verified',
                  },
                  {
                    icon: Headphones,
                    title: '24/7 Support',
                    mobileTitle: '24/7 Support',
                    sub: 'Always here to help',
                  },
                  {
                    icon: PackageCheck,
                    title: 'Easy Returns',
                    mobileTitle: 'Easy Returns',
                    sub: 'Breakage-free promise',
                  },
                ].map((b) => {
                  const Icon = b.icon;
                  return (
                    <div
                      key={b.title}
                      className="flex flex-col lg:flex-row items-center lg:items-start justify-center lg:justify-start text-center lg:text-left gap-1.5 lg:gap-3 p-3 lg:p-0 rounded-xl lg:rounded-none bg-[#FAF7F2] lg:bg-transparent border border-[#EFEAE2] lg:border-0"
                    >
                      <span className="w-9 h-9 lg:w-auto lg:h-auto rounded-full lg:rounded-none bg-[#E8F0DB] lg:bg-transparent flex items-center justify-center shrink-0">
                        <Icon className="w-[18px] h-[18px] lg:w-6 lg:h-6 text-[#183B2B] stroke-[1.8] lg:stroke-[1.6]" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11.5px] lg:text-xs font-bold text-[#20231F] leading-tight whitespace-nowrap">
                          <span className="lg:hidden">{b.mobileTitle}</span>
                          <span className="hidden lg:inline">{b.title}</span>
                        </p>
                        <p className="text-[10px] lg:text-[11px] text-[#77736D] mt-0.5 leading-snug">
                          {b.sub}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className="inline-flex items-center justify-center lg:justify-start gap-2 text-xs font-semibold text-[#20231F] hover:text-[#183B2B] pt-3 lg:pt-4 border-t border-[#EFEAE2] lg:border-t-0 transition-colors"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isWished ? 'fill-red-500 text-red-500' : 'text-[#20231F]'
                  }`}
                />
                <span>{isWished ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Tabs + Make it Personal Promo */}
        <ProductTabsAndBanner
          product={product}
          selectedDesign={selectedDesign}
          selectedColor={colorObj}
          onStartCustomizing={handleGoCustomize}
        />

        {/* Similar Products (live from MongoDB) */}
        <SimilarProductsSection
          currentProductId={product.id}
          categorySlug={product.categorySlug}
          categoryLabel={product.categoryLabel}
        />
      </div>

      {/* Mobile Sticky Add to Cart & Buy Now Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-sm border-t border-[#E6E1D8] px-3.5 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] flex items-center justify-between gap-2.5 shadow-[0_-4px_18px_rgba(24,59,43,0.1)]">
        <div className="min-w-0 shrink-0">
          <span className="block text-[9.5px] text-[#77736D] font-medium truncate max-w-[115px]">
            {selectedSizeLabel || liveProduct.size}
          </span>
          <span className="text-base font-extrabold text-[#183B2B] leading-tight">
            ₹{(unitPrice * quantity).toLocaleString('en-IN')}
          </span>
        </div>
        <div className="flex items-center gap-1.5 flex-1 justify-end">
          <button
            type="button"
            disabled={!liveProduct.inStock}
            onClick={handleBuyNow}
            className="h-10 px-3.5 bg-white border border-[#183B2B] disabled:opacity-45 text-[#183B2B] text-[11.5px] font-bold rounded-xl whitespace-nowrap"
          >
            Buy Now
          </button>
          <button
            type="button"
            disabled={!liveProduct.inStock}
            onClick={handleAddToCart}
            className="h-10 px-4 bg-[#183B2B] disabled:opacity-45 text-white text-[11.5px] font-bold rounded-xl flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
            <span>{addedToast ? 'Added!' : liveProduct.inStock ? 'Add to Cart' : 'Out of Stock'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
