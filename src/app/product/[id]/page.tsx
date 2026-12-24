'use client';

import React, { useState } from 'react';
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
} from 'lucide-react';
import {
  CUSTOM_FRAME_COLORS,
  CUSTOM_SIZES,
  FRAME_DESIGNS,
  getShowcaseProduct,
} from '@/data/frameCustomizer';
import { ProductTabsAndBanner } from '@/components/product/ProductTabsAndBanner';
import { SimilarProductsSection } from '@/components/product/SimilarProductsSection';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

interface ProductPageProps {
  params: { id: string };
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  const router = useRouter();
  const product = getShowcaseProduct(params.id);
  const { addItem } = useCart();
  const { wishlist, toggleWishlist } = useAuth();

  const [selectedColorId, setSelectedColorId] = useState(product.defaultColorId);
  const [selectedSizeId, setSelectedSizeId] = useState(
    params.id === 'minimal-black-frame' ? '8x10' : '12x18'
  );
  const [activeThumbIdx, setActiveThumbIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [addedToast, setAddedToast] = useState(false);

  const selectedDesign =
    FRAME_DESIGNS.find((d) => d.id === product.defaultDesignId) || FRAME_DESIGNS[0];
  const selectedColor =
    CUSTOM_FRAME_COLORS.find((c) => c.id === selectedColorId) || CUSTOM_FRAME_COLORS[0];
  const selectedSize = CUSTOM_SIZES.find((s) => s.id === selectedSizeId) || CUSTOM_SIZES[3];

  const unitPrice = selectedSize.price + selectedDesign.priceAddon;
  const unitOriginalPrice = selectedSize.originalPrice + selectedDesign.priceAddon;
  const discountPct = Math.round(((unitOriginalPrice - unitPrice) / unitOriginalPrice) * 100);

  const isWished = wishlist.includes(product.id);
  const activeGalleryImg = product.gallery[activeThumbIdx] || product.gallery[0];

  const handleBuildCartItem = () => ({
    productId: product.id,
    isCustom: false,
    name: product.name,
    summary: `${selectedSize.label} / ${selectedDesign.name} / ${selectedColor.name}`,
    price: unitPrice,
    quantity,
    image: activeGalleryImg.src,
  });

  const handleAddToCart = () => {
    addItem(handleBuildCartItem());
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2200);
  };

  const handleBuyNow = () => {
    addItem(handleBuildCartItem());
    router.push('/checkout');
  };

  const handleGoCustomize = () => {
    router.push(`/custom-frames?product=${encodeURIComponent(product.id)}`);
  };

  return (
    <div className="bg-[#FAF7F2] min-h-screen pb-24 lg:pb-16 text-[#20231F]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-5">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-[#5A5752] mb-4"
        >
          <Link href="/" className="hover:text-[#183B2B] inline-flex items-center gap-1">
            <Home className="w-3.5 h-3.5" />
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#A39E95]" />
          <Link href="/collections" className="hover:text-[#183B2B]">
            Shop
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#A39E95]" />
          <Link
            href={`/collections?category=${encodeURIComponent(product.categorySlug)}`}
            className="hover:text-[#183B2B]"
          >
            {product.categoryLabel}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#A39E95]" />
          <span className="font-semibold text-[#20231F]">{product.name}</span>
        </nav>

        {/* Main 3-Column White Product Card */}
        <div className="bg-white rounded-2xl border border-[#E6E1D8] shadow-soft p-4 sm:p-6 lg:p-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
            {/* LEFT COLUMN: Studio Product Image Gallery */}
            <div className="lg:col-span-5 flex flex-col-reverse sm:flex-row gap-3">
              {/* Vertical Thumbnails */}
              <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-y-auto sm:max-h-[440px] no-scrollbar shrink-0">
                {product.gallery.map((img, idx) => {
                  const isActive = activeThumbIdx === idx;
                  const isCutout = img.src.startsWith('/images/frames/');
                  return (
                    <button
                      key={img.src + idx}
                      type="button"
                      onClick={() => {
                        setActiveThumbIdx(idx);
                        setIsZoomed(false);
                      }}
                      title={img.label}
                      className={`relative w-16 h-16 sm:w-[68px] sm:h-[68px] rounded-xl overflow-hidden shrink-0 transition-all border-2 ${
                        isCutout ? 'bg-white p-1' : 'bg-[#F5F2EC]'
                      } ${
                        isActive
                          ? 'border-[#183B2B] shadow-sm'
                          : 'border-[#E6E1D8] hover:border-[#315B3C]/60'
                      }`}
                      aria-label={img.label}
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        className={`w-full h-full ${isCutout ? 'object-contain' : 'object-cover'}`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Main Image */}
              {(() => {
                const activeIsCutout = activeGalleryImg.src.startsWith('/images/frames/');
                return (
                  <div
                    className={`relative flex-1 w-full aspect-[4/4.4] sm:aspect-auto sm:h-[440px] rounded-2xl overflow-hidden border border-[#EFEAE2] group ${
                      activeIsCutout ? 'bg-white' : 'bg-[#F5F2EC]'
                    } ${isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
                    onClick={() => setIsZoomed((z) => !z)}
                  >
                    <img
                      src={activeGalleryImg.src}
                      alt={activeGalleryImg.alt}
                      className={`w-full h-full transition-transform duration-500 ${
                        activeIsCutout ? 'object-contain p-4 sm:p-6' : 'object-cover'
                      } ${isZoomed ? 'scale-150' : 'group-hover:scale-[1.03]'}`}
                    />
                    <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-white/95 border border-[#E6E1D8] text-[10.5px] font-semibold text-[#183B2B] shadow-sm">
                      {activeGalleryImg.label}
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
                );
              })()}
            </div>

            {/* CENTER COLUMN: Clean Product Details, Simple Variant Selectors & Actions */}
            <div className="lg:col-span-5 space-y-5">
              <div>
                {product.badge && (
                  <span className="inline-block px-3 py-1 rounded-full bg-[#183B2B] text-white text-[11px] font-semibold mb-2.5">
                    {product.badge}
                  </span>
                )}

                <h1 className="font-heading text-2xl sm:text-[32px] font-bold text-[#20231F] leading-tight tracking-tight">
                  {product.name}
                </h1>

                <div className="flex items-center gap-2 mt-1.5">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#F5A623] text-[#F5A623]" />
                    ))}
                  </div>
                  <span className="text-xs font-medium text-[#3F423C]">
                    {product.rating.toFixed(1)} ({product.reviewsCount.toLocaleString('en-IN')}{' '}
                    Reviews)
                  </span>
                </div>

                {/* Price */}
                <div className="flex items-center gap-2.5 mt-4">
                  <span className="text-3xl font-extrabold text-[#183B2B]">
                    ₹{unitPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-base text-[#8E8A82] line-through">
                    ₹{unitOriginalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EAF1DF] text-[#183B2B] text-xs font-bold">
                    {discountPct}% OFF
                  </span>
                </div>

                <p className="text-sm text-[#55524C] leading-relaxed mt-3">
                  {product.description}
                </p>
              </div>

              {/* Simple Size Selection */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#20231F] mb-2">
                  Select Size:{' '}
                  <span className="text-[#315B3C] font-semibold normal-case">
                    {selectedSize.dimensions}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {CUSTOM_SIZES.map((sz) => {
                    const active = selectedSizeId === sz.id;
                    return (
                      <button
                        key={sz.id}
                        type="button"
                        onClick={() => setSelectedSizeId(sz.id)}
                        className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all ${
                          active
                            ? 'bg-[#183B2B] text-white border-[#183B2B] shadow-sm'
                            : 'bg-[#FAF7F2] text-[#20231F] border-[#E6E1D8] hover:border-[#183B2B]'
                        }`}
                      >
                        {sz.label} · ₹{sz.price}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Simple Color Selection */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#20231F] mb-2">
                  Frame Color:{' '}
                  <span className="text-[#315B3C] font-semibold normal-case">
                    {selectedColor.name}
                  </span>
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {CUSTOM_FRAME_COLORS.map((col) => {
                    const active = selectedColorId === col.id;
                    const isLight = col.id === 'white';
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => setSelectedColorId(col.id)}
                        title={col.name}
                        aria-label={col.name}
                        className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                          active
                            ? 'border-[#183B2B] ring-2 ring-[#183B2B]/20 scale-110'
                            : isLight
                            ? 'border-[#CFCBC2]'
                            : 'border-transparent hover:scale-105'
                        }`}
                        style={{
                          background: `linear-gradient(135deg, ${col.lightHex}, ${col.hex}, ${col.darkHex})`,
                        }}
                      >
                        {active && (
                          <Check className={`w-3.5 h-3.5 ${isLight ? 'text-[#183B2B]' : 'text-white'}`} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity + Add to Cart + Buy Now */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 pt-2">
                <div className="flex items-center border border-[#D8D3C9] rounded-xl bg-white h-11 shrink-0">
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
                  onClick={handleAddToCart}
                  className="flex-1 min-w-[130px] h-11 bg-[#183B2B] hover:bg-[#122D21] text-white text-xs sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                >
                  {addedToast ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="flex-1 min-w-[110px] h-11 bg-white hover:bg-[#FAF7F2] border border-[#183B2B] text-[#183B2B] text-xs sm:text-sm font-semibold rounded-xl transition-all active:scale-[0.98]"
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
            <div className="lg:col-span-2 lg:border-l lg:border-[#EFEAE2] lg:pl-6 flex flex-col justify-between lg:min-h-[440px] gap-6">
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-5">
                {[
                  { icon: Truck, title: 'Free Shipping', sub: 'On Orders Above ₹999' },
                  { icon: ShieldCheck, title: 'Secure Payments', sub: '100% Secure & Reliable' },
                  { icon: Headphones, title: '24/7 Support', sub: "We're Here to Help" },
                  { icon: PackageCheck, title: 'Easy Returns', sub: 'Hassle-Free Returns' },
                ].map((b) => {
                  const Icon = b.icon;
                  return (
                    <div key={b.title} className="flex items-start gap-3">
                      <Icon className="w-6 h-6 text-[#183B2B] stroke-[1.6] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-[#20231F] leading-tight">{b.title}</p>
                        <p className="text-[11px] text-[#77736D] mt-0.5 leading-snug">{b.sub}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className="inline-flex items-center justify-center lg:justify-start gap-2 text-xs font-semibold text-[#20231F] hover:text-[#183B2B] pt-4 border-t border-[#EFEAE2] lg:border-t-0 transition-colors"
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
          selectedColor={selectedColor}
          onStartCustomizing={handleGoCustomize}
        />

        {/* Similar Products */}
        <SimilarProductsSection
          currentProductId={product.id}
          categorySlug={product.categorySlug}
          categoryLabel={product.categoryLabel}
        />
      </div>

      {/* Mobile Sticky Add to Cart Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E6E1D8] px-4 py-3 flex items-center justify-between gap-3 shadow-[0_-4px_16px_rgba(24,59,43,0.08)]">
        <div>
          <span className="block text-[10px] text-[#77736D] font-medium">
            {selectedSize.label} · {selectedColor.name}
          </span>
          <span className="text-base font-extrabold text-[#183B2B]">
            ₹{(unitPrice * quantity).toLocaleString('en-IN')}
          </span>
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          className="flex-1 max-w-[200px] h-10 bg-[#183B2B] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5"
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          <span>{addedToast ? 'Added!' : 'Add to Cart'}</span>
        </button>
      </div>
    </div>
  );
}
