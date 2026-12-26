'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Home,
  ChevronRight,
  ShoppingCart,
  Check,
  Minus,
  Plus,
  Sparkles,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  CUSTOM_FRAME_COLORS,
  CUSTOM_SIZES,
  CustomSizeOption,
  FRAME_DESIGNS,
  FrameColorOption,
  FrameDesignOption,
  MAT_COLORS,
  MatColorOption,
  getShowcaseProduct,
} from '@/data/frameCustomizer';
import { LiveFramePreview } from '@/components/product/LiveFramePreview';
import { CustomizationPanel } from '@/components/product/CustomizationPanel';
import { useCart } from '@/context/CartContext';
import { uploadImageToCloudinary } from '@/lib/uploadClient';

function CustomFramesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productId = searchParams.get('product') || 'premium-wooden-frame';
  const product = getShowcaseProduct(productId);
  const { addItem } = useCart();

  const [activeStep, setActiveStep] = useState(1);
  const [liveDesigns, setLiveDesigns] = useState<FrameDesignOption[]>(FRAME_DESIGNS);
  const [liveColors, setLiveColors] = useState<FrameColorOption[]>(CUSTOM_FRAME_COLORS);
  const [liveMats, setLiveMats] = useState<MatColorOption[]>(MAT_COLORS);
  const [liveSizes, setLiveSizes] = useState<CustomSizeOption[]>(CUSTOM_SIZES);
  const [selectedDesignId, setSelectedDesignId] = useState(product.defaultDesignId);
  const [selectedColorId, setSelectedColorId] = useState(product.defaultColorId);
  const [selectedMatId, setSelectedMatId] = useState('white');
  const [selectedSizeId, setSelectedSizeId] = useState('12x18');
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [pendingPhotoFile, setPendingPhotoFile] = useState<File | null>(null);
  const [cloudPhotoUrl, setCloudPhotoUrl] = useState<string | null>(null);
  const [isSavingPhoto, setIsSavingPhoto] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [photoZoom, setPhotoZoom] = useState(1);
  const [photoRotation, setPhotoRotation] = useState(0);
  const [photoPan, setPhotoPan] = useState({ x: 0, y: 0 });
  const [quantity, setQuantity] = useState(1);
  const [addedToast, setAddedToast] = useState(false);
  const localBlobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/customizer-options', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (Array.isArray(data.designs) && data.designs.length > 0) setLiveDesigns(data.designs);
        if (Array.isArray(data.colors) && data.colors.length > 0) setLiveColors(data.colors);
        if (Array.isArray(data.mats) && data.mats.length > 0) setLiveMats(data.mats);
        if (Array.isArray(data.sizes) && data.sizes.length > 0) setLiveSizes(data.sizes);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (localBlobUrlRef.current) {
        URL.revokeObjectURL(localBlobUrlRef.current);
      }
    };
  }, []);

  const selectedDesign =
    liveDesigns.find((d) => d.id === selectedDesignId) || liveDesigns[0] || FRAME_DESIGNS[0];
  const selectedColor =
    liveColors.find((c) => c.id === selectedColorId) || liveColors[0] || CUSTOM_FRAME_COLORS[0];
  const selectedMat =
    liveMats.find((m) => m.id === selectedMatId) || liveMats[0] || MAT_COLORS[0];
  const selectedSize =
    liveSizes.find((s) => s.id === selectedSizeId) ||
    liveSizes[Math.min(3, liveSizes.length - 1)] ||
    CUSTOM_SIZES[0];

  const unitPrice = selectedSize.price + selectedDesign.priceAddon + selectedMat.priceAddon;
  const unitOriginalPrice =
    selectedSize.originalPrice + selectedDesign.priceAddon + selectedMat.priceAddon;
  const discountPct = Math.round(((unitOriginalPrice - unitPrice) / unitOriginalPrice) * 100);

  // Uploads to Cloudinary ONLY when the user commits (Add to Cart / Buy Now)
  const ensureCloudPhotoUrl = async (): Promise<string> => {
    if (!pendingPhotoFile) {
      return cloudPhotoUrl || uploadedPhoto || product.defaultSamplePhoto;
    }
    const uploaded = await uploadImageToCloudinary(pendingPhotoFile, 'custom-photos');
    setCloudPhotoUrl(uploaded.secureUrl);
    setPendingPhotoFile(null);
    return uploaded.secureUrl;
  };

  const handleBuildCartItem = (imageUrl: string) => ({
    productId: product.id,
    isCustom: true,
    name: `Custom ${selectedDesign.name}`,
    summary: `${selectedSize.label} / ${selectedColor.name} / ${
      selectedMat.isNone ? 'No Mat' : `${selectedMat.name} Mat`
    }${uploadedPhoto ? ' / Custom Photo' : ''}`,
    price: unitPrice,
    quantity,
    image: imageUrl,
  });

  const handleAddToCart = async () => {
    setActionError(null);
    setIsSavingPhoto(true);
    try {
      const finalImageUrl = await ensureCloudPhotoUrl();
      addItem(handleBuildCartItem(finalImageUrl));
      setAddedToast(true);
      setTimeout(() => setAddedToast(false), 2000);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to save your photo. Please try again.'
      );
    } finally {
      setIsSavingPhoto(false);
    }
  };

  const handleBuyNow = async () => {
    setActionError(null);
    setIsSavingPhoto(true);
    try {
      const finalImageUrl = await ensureCloudPhotoUrl();
      addItem(handleBuildCartItem(finalImageUrl));
      router.push('/checkout');
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to save your photo. Please try again.'
      );
    } finally {
      setIsSavingPhoto(false);
    }
  };

  return (
    <div className="bg-[#FAF7F2] min-h-screen pb-24 lg:pb-16 text-[#20231F]">
      <div className="max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-8 pt-3.5 sm:pt-5">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs text-[#5A5752] mb-3 sm:mb-4">
          <Link href="/" className="hover:text-[#183B2B] inline-flex items-center">
            <Home className="w-3.5 h-3.5" />
          </Link>
          <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#A39E95]" />
          <Link href="/collections" className="hover:text-[#183B2B]">
            Shop
          </Link>
          <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#A39E95]" />
          <span className="font-semibold text-[#20231F]">Customize Studio</span>
        </nav>

        {/* Title */}
        <div className="mb-3.5 sm:mb-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 sm:py-1 rounded-full bg-[#EAF1DF] text-[#183B2B] text-[10px] sm:text-[10.5px] font-bold uppercase tracking-wider mb-1.5 sm:mb-2">
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            Interactive Frame Studio
          </span>
          <h1 className="font-heading text-[22px] sm:text-3xl font-bold text-[#183B2B] leading-tight">
            Customize Your Own Frame
          </h1>
          <p className="text-[11.5px] sm:text-sm text-[#5A5752] mt-0.5 sm:mt-1 leading-snug">
            Pick your frame moulding, color, mat board, size, and upload your photo with live preview.
          </p>
        </div>

        {/* Main 2-Column Studio Card */}
        <div className="bg-white rounded-2xl border border-[#E6E1D8] shadow-soft p-3 sm:p-6 lg:p-7 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-start">
          {/* LEFT: Live Interactive Preview */}
          <div className="lg:col-span-6">
            <LiveFramePreview
              photoSrc={uploadedPhoto || product.defaultSamplePhoto}
              isUploadedPhoto={Boolean(uploadedPhoto)}
              design={selectedDesign}
              color={selectedColor}
              mat={selectedMat}
              size={selectedSize}
              zoom={photoZoom}
              rotation={photoRotation}
              pan={photoPan}
              onPanChange={setPhotoPan}
              onZoomChange={setPhotoZoom}
              onRotate={() => setPhotoRotation((r) => (r + 90) % 360)}
            />
          </div>

          {/* RIGHT: 5-Step Customizer + Price & Purchase */}
          <div className="lg:col-span-6 space-y-4 sm:space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
              <div>
                <p className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-[#315B3C]">
                  Live Total
                </p>
                <div className="flex items-baseline gap-2 sm:gap-2.5 mt-0.5 flex-wrap">
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#183B2B]">
                    ₹{unitPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs sm:text-sm text-[#8E8A82] line-through">
                    ₹{unitOriginalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#EAF1DF] text-[#183B2B] text-[10.5px] sm:text-[11px] font-bold">
                    {discountPct}% OFF
                  </span>
                </div>
              </div>
              <span className="text-[10.5px] sm:text-[11px] text-[#5A5752] bg-[#FAF7F2] border border-[#E6E1D8] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full font-medium w-fit">
                {selectedSize.label} · {selectedDesign.name} · {selectedColor.name}
              </span>
            </div>

            <CustomizationPanel
              activeStep={activeStep}
              onStepChange={setActiveStep}
              designs={liveDesigns}
              colors={liveColors}
              mats={liveMats}
              sizes={liveSizes}
              selectedDesignId={selectedDesignId}
              onSelectDesign={(id) => {
                setSelectedDesignId(id);
                const d = liveDesigns.find((x) => x.id === id);
                if (d) setSelectedColorId(d.defaultColorId);
              }}
              selectedColorId={selectedColorId}
              onSelectColor={setSelectedColorId}
              selectedMatId={selectedMatId}
              onSelectMat={setSelectedMatId}
              selectedSizeId={selectedSizeId}
              onSelectSize={setSelectedSizeId}
              uploadedPhoto={uploadedPhoto}
              uploadedFileName={uploadedFileName}
              isSavingPhoto={isSavingPhoto}
              isSavedToCloud={Boolean(cloudPhotoUrl && !pendingPhotoFile)}
              onUploadPhoto={(previewUrl, fileName, file) => {
                if (localBlobUrlRef.current) {
                  URL.revokeObjectURL(localBlobUrlRef.current);
                  localBlobUrlRef.current = null;
                }
                if (previewUrl.startsWith('blob:')) {
                  localBlobUrlRef.current = previewUrl;
                }
                setUploadedPhoto(previewUrl);
                setUploadedFileName(fileName);
                setPendingPhotoFile(file || null);
                setCloudPhotoUrl(null);
                setActionError(null);
                setPhotoZoom(1);
                setPhotoRotation(0);
                setPhotoPan({ x: 0, y: 0 });
              }}
              onRemovePhoto={() => {
                if (localBlobUrlRef.current) {
                  URL.revokeObjectURL(localBlobUrlRef.current);
                  localBlobUrlRef.current = null;
                }
                setUploadedPhoto(null);
                setUploadedFileName('');
                setPendingPhotoFile(null);
                setCloudPhotoUrl(null);
                setActionError(null);
                setPhotoZoom(1);
                setPhotoRotation(0);
                setPhotoPan({ x: 0, y: 0 });
              }}
              zoom={photoZoom}
              onZoomChange={setPhotoZoom}
              onRotate={() => setPhotoRotation((r) => (r + 90) % 360)}
              onResetTransform={() => {
                setPhotoZoom(1);
                setPhotoRotation(0);
                setPhotoPan({ x: 0, y: 0 });
              }}
            />

            {actionError && (
              <div
                role="alert"
                className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            {/* Quantity + Actions (clean 2-row grid on mobile, single row on sm+) */}
            <div className="grid grid-cols-12 sm:flex sm:flex-nowrap items-center gap-2 sm:gap-2.5">
              <div className="col-span-4 sm:col-span-auto flex items-center justify-between border border-[#D8D3C9] rounded-xl bg-white h-11 shrink-0">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-9 h-full flex items-center justify-center hover:bg-[#FAF7F2] rounded-l-xl"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                  aria-label="Increase quantity"
                  className="w-9 h-full flex items-center justify-center hover:bg-[#FAF7F2] rounded-r-xl"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={isSavingPhoto}
                onClick={handleAddToCart}
                className="col-span-8 sm:flex-1 sm:min-w-[140px] h-11 bg-[#183B2B] hover:bg-[#122D21] disabled:opacity-60 text-white text-[12px] sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-1.5 sm:gap-2 transition-all active:scale-[0.98] whitespace-nowrap"
              >
                {isSavingPhoto ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>Saving photo...</span>
                  </>
                ) : addedToast ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" />
                    <span>Added to Cart!</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4 shrink-0" />
                    <span>Add Custom Frame</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={isSavingPhoto}
                onClick={handleBuyNow}
                className="col-span-12 sm:flex-1 sm:min-w-[110px] h-11 bg-white hover:bg-[#FAF7F2] disabled:opacity-60 border border-[#183B2B] text-[#183B2B] text-[12.5px] sm:text-sm font-semibold rounded-xl transition-all active:scale-[0.98]"
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Purchase Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-sm border-t border-[#E6E1D8] px-3.5 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] flex items-center justify-between gap-2.5 shadow-[0_-4px_18px_rgba(24,59,43,0.1)]">
        <div className="min-w-0 shrink-0">
          <span className="block text-[9.5px] text-[#77736D] font-medium truncate max-w-[115px]">
            {selectedSize.label} · {selectedColor.name}
          </span>
          <span className="text-base font-extrabold text-[#183B2B] leading-tight">
            ₹{(unitPrice * quantity).toLocaleString('en-IN')}
          </span>
        </div>
        <button
          type="button"
          disabled={isSavingPhoto}
          onClick={handleAddToCart}
          className="h-10 px-4 bg-[#183B2B] disabled:opacity-60 text-white text-[11.5px] font-bold rounded-xl flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          {isSavingPhoto ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : addedToast ? (
            <Check className="w-3.5 h-3.5" />
          ) : (
            <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>{isSavingPhoto ? 'Saving...' : addedToast ? 'Added!' : 'Add to Cart'}</span>
        </button>
      </div>
    </div>
  );
}

export default function CustomFramesPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-[#FAF7F2] min-h-screen flex items-center justify-center text-xs text-[#5A5752]">
          Loading Customize Studio...
        </div>
      }
    >
      <CustomFramesContent />
    </Suspense>
  );
}
