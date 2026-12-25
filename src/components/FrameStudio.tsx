'use client';

import React, { useState, useRef, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { Upload, Sliders, Check, ShoppingBag, Bookmark, RefreshCw, Maximize2, Sparkles, Layers, ChevronRight, Loader2 } from 'lucide-react';
import { uploadImageToCloudinary } from '@/lib/uploadClient';
import { CustomFrameConfig, FrameSizeId, FrameColorId, MatBoardColorId, GlassTypeId, PrintPaperId } from '@/types';
import { FRAME_SIZES, FRAME_COLORS, MAT_OPTIONS, GLASS_OPTIONS, PRINT_PAPERS, DEFAULT_PRESET_PHOTOS } from '@/data/materials';
import { ThreeFramePreview } from './ThreeFramePreview';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import confetti from 'canvas-confetti';

interface FrameStudioProps {
  initialConfig?: Partial<CustomFrameConfig>;
  embeddedInPage?: boolean;
}

export const FrameStudio: React.FC<FrameStudioProps> = ({ initialConfig, embeddedInPage = true }) => {
  const { addItem, openRoomPreview } = useCart();
  const { saveDesign, user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Studio Customizer State
  const [photoUrl, setPhotoUrl] = useState<string>(
    initialConfig?.photoUrl || DEFAULT_PRESET_PHOTOS[0].url
  );
  const [photoFileName, setPhotoFileName] = useState<string>('monochrome_monolith.jpg');
  const [size, setSize] = useState<FrameSizeId>(initialConfig?.size || '16x20');
  const [customWidth, setCustomWidth] = useState<number>(18);
  const [customHeight, setCustomHeight] = useState<number>(24);
  const [frameColor, setFrameColor] = useState<FrameColorId>(initialConfig?.frameColor || 'natural-oak');
  const [frameThickness, setFrameThickness] = useState<'ultra-slim' | 'classic' | 'gallery-deep'>(
    initialConfig?.frameThickness || 'classic'
  );
  const [matBoard, setMatBoard] = useState<MatBoardColorId>(initialConfig?.matBoard || 'polar-white');
  const [matWidthInches, setMatWidthInches] = useState<number>(2.0);
  const [glass, setGlass] = useState<GlassTypeId>(initialConfig?.glass || 'archival-uv');
  const [paper, setPaper] = useState<PrintPaperId>(initialConfig?.paper || 'fine-art-matte');
  const [zoom, setZoom] = useState<number>(1);
  const [cropPosition, setCropPosition] = useState({ x: 0, y: 0 });

  // UI Tabs for studio
  const [activeTab, setActiveTab] = useState<'photo' | 'size' | 'frame' | 'mat' | 'glass' | 'paper'>('frame');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [uploadErrorMsg, setUploadErrorMsg] = useState('');
  const [pendingPhotoFile, setPendingPhotoFile] = useState<File | null>(null);
  const [cloudPhotoUrl, setCloudPhotoUrl] = useState<string | null>(null);
  const localBlobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (localBlobUrlRef.current) {
        URL.revokeObjectURL(localBlobUrlRef.current);
      }
    };
  }, []);

  // Live Price Calculator in ₹ INR
  const calculatedInr = useMemo(() => {
    const selectedSizeObj = FRAME_SIZES.find((s) => s.id === size) || FRAME_SIZES[4];
    let base = selectedSizeObj.basePrice * 10;

    if (size === 'custom') {
      base = Math.round((customWidth * customHeight * 4.5) + 600);
    }

    const colorObj = FRAME_COLORS.find((c) => c.id === frameColor);
    const colorExtra = colorObj ? colorObj.priceModifier * 10 : 0;

    let thicknessExtra = 0;
    if (frameThickness === 'gallery-deep') thicknessExtra = 350;
    else if (frameThickness === 'ultra-slim') thicknessExtra = 150;

    const matObj = MAT_OPTIONS.find((m) => m.id === matBoard);
    const matExtra = matObj ? matObj.priceModifier * 10 : 0;

    const glassObj = GLASS_OPTIONS.find((g) => g.id === glass);
    const glassExtra = glassObj ? glassObj.priceModifier * 10 : 0;

    const paperObj = PRINT_PAPERS.find((p) => p.id === paper);
    const paperExtra = paperObj ? paperObj.priceModifier * 10 : 0;

    return Math.round(base + colorExtra + thicknessExtra + matExtra + glassExtra + paperExtra);
  }, [size, customWidth, customHeight, frameColor, frameThickness, matBoard, glass, paper]);

  const currentConfig: CustomFrameConfig = useMemo(
    () => ({
      photoUrl,
      photoFileName,
      size,
      customWidth: size === 'custom' ? customWidth : undefined,
      customHeight: size === 'custom' ? customHeight : undefined,
      frameColor,
      frameThickness,
      matBoard,
      matWidthInches,
      glass,
      paper,
      zoom,
      cropPosition,
      totalPrice: calculatedInr,
    }),
    [
      photoUrl,
      photoFileName,
      size,
      customWidth,
      customHeight,
      frameColor,
      frameThickness,
      matBoard,
      matWidthInches,
      glass,
      paper,
      zoom,
      cropPosition,
      calculatedInr,
    ]
  );

  // Preview locally only — zero Cloudinary upload until user clicks Save / Add to Cart
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadErrorMsg('Please select a valid image file (JPG, PNG, WEBP, or HEIC).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadErrorMsg('Image must be smaller than 10 MB.');
      return;
    }
    setUploadErrorMsg('');
    if (localBlobUrlRef.current) {
      URL.revokeObjectURL(localBlobUrlRef.current);
    }
    const previewUrl = URL.createObjectURL(file);
    localBlobUrlRef.current = previewUrl;
    setPhotoUrl(previewUrl);
    setPhotoFileName(file.name);
    setPendingPhotoFile(file);
    setCloudPhotoUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const ensureCloudPhotoUrl = async (): Promise<string> => {
    if (!pendingPhotoFile) {
      return cloudPhotoUrl || photoUrl;
    }
    const uploaded = await uploadImageToCloudinary(pendingPhotoFile, 'custom-photos');
    setCloudPhotoUrl(uploaded.secureUrl);
    setPendingPhotoFile(null);
    return uploaded.secureUrl;
  };

  const handleAddToCart = async () => {
    setUploadErrorMsg('');
    setIsUploadingPhoto(true);
    try {
      const finalPhotoUrl = await ensureCloudPhotoUrl();
      const colorName = FRAME_COLORS.find((c) => c.id === frameColor)?.name;
      const glassName = GLASS_OPTIONS.find((g) => g.id === glass)?.name;
      const sizeName = size === 'custom' ? `${customWidth}x${customHeight}" (Custom)` : `${size}"`;

      addItem({
        productId: 'custom-artisan-frame',
        isCustom: true,
        name: `Custom Handcrafted Frame (${sizeName})`,
        summary: `${colorName} · ${matBoard !== 'none' ? `${matWidthInches}" Mat` : 'No Mat'} · ${glassName}`,
        price: calculatedInr,
        quantity: 1,
        image: finalPhotoUrl,
        customDetails: { ...currentConfig, photoUrl: finalPhotoUrl },
      });

      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.8 },
          colors: ['#7138C8', '#A855F7', '#EC4899', '#FAF7F2'],
        });
      } catch {
        // ignore
      }
    } catch (err) {
      setUploadErrorMsg(err instanceof Error ? err.message : 'Failed to save photo.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSaveDesign = async () => {
    setUploadErrorMsg('');
    setIsUploadingPhoto(true);
    try {
      const finalPhotoUrl = await ensureCloudPhotoUrl();
      const designTitle = `${FRAME_COLORS.find((c) => c.id === frameColor)?.name} ${size.toUpperCase()}`;
      saveDesign(designTitle, { ...currentConfig, photoUrl: finalPhotoUrl });
      setSaveSuccessMsg('Design saved to your account profile!');
      setTimeout(() => setSaveSuccessMsg(''), 4000);
    } catch (err) {
      setUploadErrorMsg(err instanceof Error ? err.message : 'Failed to save design photo.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  return (
    <section className="bg-[#FAF7F2] py-8 sm:py-12 border-b border-[#EFE8FC] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Studio Section Title */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 pb-5 border-b border-gray-200">
          <div>
            <div className="inline-flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-[#7138C8] animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#7138C8]">
                Interactive 3D Frame Customizer
              </span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#15172D] tracking-tight">
              Create Your Custom Frame
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-gray-600 max-w-sm mt-3 md:mt-0 leading-relaxed">
            Customize every detail in 3D. Choose solid timber mouldings, acid-free mats, and museum glass with instant preview.
          </p>
        </div>

        {/* 2-Column Studio Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Customization Controls (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#EFE8FC] p-5 sm:p-6 shadow-sm flex flex-col justify-between max-h-[760px] overflow-y-auto scrollbar-thin">
            {/* Step Navigation Tabs */}
            <div className="grid grid-cols-6 gap-1 bg-[#F3EEFF] p-1 rounded-2xl mb-6">
              {[
                { id: 'photo', label: '1. Photo' },
                { id: 'size', label: '2. Size' },
                { id: 'frame', label: '3. Frame' },
                { id: 'mat', label: '4. Mat' },
                { id: 'glass', label: '5. Glass' },
                { id: 'paper', label: '6. Paper' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-2 text-[10px] font-bold rounded-xl text-center transition-all ${
                    activeTab === tab.id
                      ? 'bg-[#7138C8] text-white shadow-sm'
                      : 'text-gray-600 hover:text-[#7138C8]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB 1: Photo Upload & Selection */}
            {activeTab === 'photo' && (
              <div className="space-y-5">
                <div>
                  <h4 className="text-base font-bold text-[#15172D] mb-1">
                    Upload Your Photo
                  </h4>
                  <p className="text-xs text-gray-500 mb-3">
                    Supports high-resolution JPG, PNG up to 50MB. Archival 300DPI reproduction.
                  </p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isUploadingPhoto}
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-7 border-2 border-dashed border-[#7138C8]/40 hover:border-[#7138C8] bg-[#F3EEFF]/40 hover:bg-[#F3EEFF] rounded-2xl flex flex-col items-center justify-center gap-1.5 group transition-all disabled:opacity-60"
                  >
                    {isUploadingPhoto ? (
                      <Loader2 className="w-7 h-7 text-[#7138C8] animate-spin" />
                    ) : (
                      <Upload className="w-7 h-7 text-[#7138C8] group-hover:scale-110 transition-transform" />
                    )}
                    <span className="text-xs font-bold text-[#7138C8]">
                      Choose photo from your device
                    </span>
                    <span className="text-[11px] text-gray-500 truncate max-w-[240px]">
                      {uploadErrorMsg || `${photoFileName} (preview only until saved)`}
                    </span>
                  </button>
                </div>

                {/* Preset Curated Photographs */}
                <div>
                  <span className="text-xs font-bold text-gray-700 block mb-2.5">
                    Or select sample artwork:
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {DEFAULT_PRESET_PHOTOS.map((preset) => (
                      <button
                        key={preset.id}
                        onClick={() => {
                          if (localBlobUrlRef.current) {
                            URL.revokeObjectURL(localBlobUrlRef.current);
                            localBlobUrlRef.current = null;
                          }
                          setPhotoUrl(preset.url);
                          setPhotoFileName(preset.title);
                          setPendingPhotoFile(null);
                          setCloudPhotoUrl(null);
                        }}
                        className={`relative aspect-[3/4] rounded-xl border-2 overflow-hidden transition-all shadow-sm ${
                          photoUrl === preset.url
                            ? 'border-[#7138C8] scale-105 ring-2 ring-[#7138C8]/20'
                            : 'border-gray-200 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <Image src={preset.url} alt={preset.title} fill className="object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Zoom / Crop Slider */}
                <div>
                  <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1.5">
                    <span>Frame Zoom Scale</span>
                    <span className="text-[#7138C8] font-bold">{zoom.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="2.5"
                    step="0.1"
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="w-full accent-[#7138C8] bg-gray-200 h-1.5 rounded-lg"
                  />
                </div>
              </div>
            )}

            {/* TAB 2: Frame Sizes */}
            {activeTab === 'size' && (
              <div className="space-y-4">
                <h4 className="text-base font-bold text-[#15172D]">
                  Select Dimensions (Inches)
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {FRAME_SIZES.map((sz) => (
                    <button
                      key={sz.id}
                      onClick={() => setSize(sz.id)}
                      className={`p-3 text-left rounded-xl border transition-all ${
                        size === sz.id
                          ? 'border-[#7138C8] bg-[#F3EEFF] text-[#15172D] ring-1 ring-[#7138C8]'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-xs font-bold">{sz.id}&quot; ({sz.label})</div>
                      <div className="text-xs font-extrabold text-[#7138C8] mt-1">
                        ₹{(sz.basePrice * 10).toLocaleString('en-IN')}
                      </div>
                    </button>
                  ))}
                </div>

                {size === 'custom' && (
                  <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-purple-200 mt-4 space-y-3">
                    <span className="text-xs font-bold text-[#7138C8] block">
                      Custom Bespoke Dimensions (Inches)
                    </span>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-semibold text-gray-600 block mb-1">Width (in)</label>
                        <input
                          type="number"
                          min="4"
                          max="48"
                          value={customWidth}
                          onChange={(e) => setCustomWidth(Math.max(4, parseInt(e.target.value) || 4))}
                          className="w-full bg-white border border-gray-300 rounded-xl px-3 py-1.5 text-xs text-gray-800 focus:outline-none focus:border-[#7138C8]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-gray-600 block mb-1">Height (in)</label>
                        <input
                          type="number"
                          min="4"
                          max="60"
                          value={customHeight}
                          onChange={(e) => setCustomHeight(Math.max(4, parseInt(e.target.value) || 4))}
                          className="w-full bg-white border border-gray-300 rounded-xl px-3 py-1.5 text-xs text-gray-800 focus:outline-none focus:border-[#7138C8]"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Frame Color & Thickness */}
            {activeTab === 'frame' && (
              <div className="space-y-5">
                <div>
                  <h4 className="text-base font-bold text-[#15172D] mb-3">
                    Solid Hardwood Moulding Finish
                  </h4>
                  <div className="space-y-2">
                    {FRAME_COLORS.map((col) => (
                      <button
                        key={col.id}
                        onClick={() => setFrameColor(col.id)}
                        className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                          frameColor === col.id
                            ? 'border-[#7138C8] bg-[#F3EEFF] text-[#15172D] ring-1 ring-[#7138C8]'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="w-5 h-5 rounded-full border border-gray-300 shadow-inner"
                            style={{ backgroundColor: col.hex }}
                          />
                          <span className="text-xs font-semibold text-[#15172D]">
                            {col.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#7138C8]">
                            {col.priceModifier > 0 ? `+₹${col.priceModifier * 10}` : 'Included'}
                          </span>
                          {frameColor === col.id && <Check className="w-4 h-4 text-[#7138C8]" />}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Profile Thickness */}
                <div>
                  <span className="text-xs font-bold text-gray-700 block mb-2">
                    Profile Depth & Moulding Style:
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'ultra-slim', label: 'Ultra Slim (12mm)' },
                      { id: 'classic', label: 'Classic (22mm)' },
                      { id: 'gallery-deep', label: 'Deep Box (35mm)' },
                    ].map((th) => (
                      <button
                        key={th.id}
                        onClick={() => setFrameThickness(th.id as any)}
                        className={`p-2.5 text-center rounded-xl border text-[11px] font-bold transition-all ${
                          frameThickness === th.id
                            ? 'border-[#7138C8] bg-[#7138C8] text-white shadow-sm'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        {th.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: Mat Board */}
            {activeTab === 'mat' && (
              <div className="space-y-4">
                <h4 className="text-base font-bold text-[#15172D]">
                  Museum Mat Board (Border Mount)
                </h4>
                <div className="space-y-2">
                  {MAT_OPTIONS.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setMatBoard(m.id)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                        matBoard === m.id
                          ? 'border-[#7138C8] bg-[#F3EEFF] text-[#15172D] ring-1 ring-[#7138C8]'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-5 h-5 rounded-full border border-gray-300"
                          style={{ backgroundColor: m.hex === 'transparent' ? '#eee' : m.hex }}
                        />
                        <span className="text-xs font-semibold text-[#15172D]">{m.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#7138C8]">
                          {m.priceModifier > 0 ? `+₹${m.priceModifier * 10}` : 'Included'}
                        </span>
                        {matBoard === m.id && <Check className="w-4 h-4 text-[#7138C8]" />}
                      </div>
                    </button>
                  ))}
                </div>

                {matBoard !== 'none' && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1.5">
                      <span>Mat Border Width</span>
                      <span className="text-[#7138C8] font-bold">{matWidthInches.toFixed(1)} inches</span>
                    </div>
                    <input
                      type="range"
                      min="1.0"
                      max="4.0"
                      step="0.5"
                      value={matWidthInches}
                      onChange={(e) => setMatWidthInches(parseFloat(e.target.value))}
                      className="w-full accent-[#7138C8] bg-gray-200 h-1.5 rounded-lg"
                    />
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: Glass Type */}
            {activeTab === 'glass' && (
              <div className="space-y-3">
                <h4 className="text-base font-bold text-[#15172D]">
                  Glazing & Protection Type
                </h4>
                <div className="space-y-2">
                  {GLASS_OPTIONS.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => setGlass(g.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-all ${
                        glass === g.id
                          ? 'border-[#7138C8] bg-[#F3EEFF] text-[#15172D] ring-1 ring-[#7138C8]'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs font-bold text-[#15172D]">
                          {g.name}
                        </span>
                        <span className="text-xs font-bold text-[#7138C8]">
                          {g.priceModifier > 0 ? `+₹${g.priceModifier * 10}` : 'Standard'}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 leading-relaxed">
                        {g.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 6: Print Substrate */}
            {activeTab === 'paper' && (
              <div className="space-y-3">
                <h4 className="text-base font-bold text-[#15172D]">
                  Fine Art Paper Substrate
                </h4>
                <div className="space-y-2">
                  {PRINT_PAPERS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setPaper(p.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-all ${
                        paper === p.id
                          ? 'border-[#7138C8] bg-[#F3EEFF] text-[#15172D] ring-1 ring-[#7138C8]'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs font-bold text-[#15172D]">
                          {p.name}
                        </span>
                        <span className="text-xs font-bold text-[#7138C8]">
                          {p.priceModifier > 0 ? `+₹${p.priceModifier * 10}` : 'Included'}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 leading-relaxed">
                        {p.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons & Live Price Bar */}
            <div className="mt-6 pt-5 border-t border-gray-100 space-y-3.5">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase block">
                    Total Handcrafted Price:
                  </span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#7138C8] tracking-tight">
                    ₹{calculatedInr.toLocaleString('en-IN')}
                  </span>
                </div>
                <span className="text-[11px] font-bold text-emerald-600">
                  ✓ Free Doorstep Delivery
                </span>
              </div>

              {saveSuccessMsg && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold text-center rounded-xl">
                  {saveSuccessMsg}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isUploadingPhoto}
                  onClick={handleAddToCart}
                  className="bg-[#7138C8] hover:bg-[#5E2CA5] disabled:opacity-60 text-white py-3.5 px-4 rounded-2xl font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-md shadow-purple-500/20"
                >
                  {isUploadingPhoto ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ShoppingBag className="w-4 h-4" />
                  )}
                  <span>{isUploadingPhoto ? 'Saving...' : 'Add to Cart'}</span>
                </button>

                <button
                  type="button"
                  disabled={isUploadingPhoto}
                  onClick={handleSaveDesign}
                  className="border border-gray-200 hover:border-[#7138C8] disabled:opacity-60 text-gray-700 hover:text-[#7138C8] py-3.5 px-4 rounded-2xl font-bold text-xs transition-colors flex items-center justify-center gap-2 bg-gray-50 hover:bg-[#F3EEFF]"
                >
                  <Bookmark className="w-4 h-4" />
                  <span>{isUploadingPhoto ? 'Saving...' : 'Save Design'}</span>
                </button>
              </div>

              {/* Room Preview Trigger */}
              <button
                onClick={() => openRoomPreview(currentConfig)}
                className="w-full border border-dashed border-[#7138C8]/40 hover:border-[#7138C8] text-[#7138C8] bg-[#F3EEFF]/50 hover:bg-[#F3EEFF] py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2"
              >
                <Layers className="w-3.5 h-3.5 text-[#7138C8]" />
                <span>Preview on Your Living Room Wall →</span>
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: 3D Interactive Live Frame Preview (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#EFE8FC] shadow-sm relative overflow-hidden flex flex-col h-[560px] sm:h-[660px]">
            {/* Top Bar with Real-Time Specs Summary */}
            <div className="p-4 border-b border-gray-100 bg-[#FAF7F2] flex items-center justify-between z-10 text-xs font-medium">
              <div className="flex items-center gap-3">
                <span className="text-[#7138C8] font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#7138C8] animate-pulse" />
                  Live 3D Render
                </span>
                <span className="text-gray-300">|</span>
                <span className="text-gray-600 hidden sm:inline">
                  {FRAME_COLORS.find((c) => c.id === frameColor)?.name} Moulding
                </span>
              </div>
              <span className="text-gray-700 font-bold bg-white px-2.5 py-1 rounded-lg border border-gray-200">
                {size === 'custom' ? `${customWidth}×${customHeight}"` : `${size}" Frame`}
              </span>
            </div>

            {/* Three.js 3D Viewport with light gradient background */}
            <div className="flex-grow w-full h-full relative bg-gradient-to-b from-gray-50/70 via-white to-purple-50/20">
              <ThreeFramePreview config={currentConfig} className="w-full h-full" />
            </div>

            {/* Bottom Studio Info Strip */}
            <div className="p-3 border-t border-gray-100 bg-white flex items-center justify-between text-[11px] text-gray-500">
              <span>💡 Click & drag with mouse to rotate 360°</span>
              <span className="font-semibold text-gray-700">100% Solid Natural Wood</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
