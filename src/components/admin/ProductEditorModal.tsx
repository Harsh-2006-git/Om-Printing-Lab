'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Upload,
  Loader2,
  Star,
  ChevronLeft,
  ChevronRight,
  Trash2,
  ImagePlus,
  SlidersHorizontal,
  Info,
  AlertCircle,
  Check,
  CheckCircle2,
} from 'lucide-react';
import { formatBytes, uploadImageToCloudinary } from '@/lib/uploadClient';
import { AdminProduct } from '@/lib/admin-store';

interface ProductEditorModalProps {
  isOpen: boolean;
  editingProduct: AdminProduct | null;
  onClose: () => void;
  onSaved: (message: string) => void;
  onError: (message: string) => void;
}

const CATEGORY_OPTIONS = [
  'Wooden Frames',
  'Collage Frames',
  'Wall Frames',
  'Acrylic Frames',
  'Couple Frames',
  'Family Frames',
  'Light Frames (LED)',
  'Personalized Frames',
  'Tabletop Frames',
];

const BADGE_PRESETS = ['Best Seller', 'Trending', 'New Arrival', 'Top Rated', 'Gift Pick', 'Sale'];

const SIZE_OPTIONS = [
  '4 × 6 in',
  '5 × 7 in',
  '8 × 10 in',
  '8 × 12 in',
  '12 × 18 in',
  '16 × 20 in',
  '18 × 24 in',
  '24 × 36 in',
];

const COLOR_OPTIONS = [
  { name: 'Natural Wood', hex: '#C89B6B' },
  { name: 'Brown', hex: '#7B4725' },
  { name: 'Dark Brown', hex: '#4B2E1E' },
  { name: 'Black', hex: '#1F1F1D' },
  { name: 'White', hex: '#F3F2EE' },
  { name: 'Golden', hex: '#C89B3C' },
];

const MATERIAL_OPTIONS = ['Solid Wood', 'Acrylic', 'Metal', 'Engineered Wood', 'LED Wood'];
const ORIENTATION_OPTIONS = ['Portrait & Landscape', 'Portrait', 'Landscape', 'Square'];

type EditorTab = 'basic' | 'images' | 'specs';

export const ProductEditorModal: React.FC<ProductEditorModalProps> = ({
  isOpen,
  editingProduct,
  onClose,
  onSaved,
  onError,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<EditorTab>('basic');
  const [isSaving, setIsSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [uploadStats, setUploadStats] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Core Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Wooden Frames');
  const [customCategory, setCustomCategory] = useState('');
  const [size, setSize] = useState('12 × 18 in');
  const [price, setPrice] = useState('499');
  const [originalPrice, setOriginalPrice] = useState('799');
  const [badge, setBadge] = useState('');
  const [sku, setSku] = useState('');
  const [stockQty, setStockQty] = useState('25');
  const [inStock, setInStock] = useState(true);
  const [description, setDescription] = useState('');

  // Multi-Image Gallery State
  const [images, setImages] = useState<string[]>([]);

  // Specs & Variants State
  const [material, setMaterial] = useState('Solid Wood');
  const [orientation, setOrientation] = useState('Portrait & Landscape');
  const [frameThickness, setFrameThickness] = useState('22 mm');
  const [glassType, setGlassType] = useState('Anti-glare Acrylic');
  const [mountingType, setMountingType] = useState('Wall & Tabletop');
  const [sizes, setSizes] = useState<string[]>(['8 × 10 in', '12 × 18 in']);
  const [colors, setColors] = useState<string[]>(['Natural Wood', 'Black']);
  const [featuresText, setFeaturesText] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab('basic');
    setFormError(null);
    setUploadProgress(null);
    setUploadStats(null);

    if (editingProduct) {
      setName(editingProduct.name || '');
      if (CATEGORY_OPTIONS.includes(editingProduct.category)) {
        setCategory(editingProduct.category);
        setCustomCategory('');
      } else {
        setCategory('__custom__');
        setCustomCategory(editingProduct.category || '');
      }
      setSize(editingProduct.size || '12 × 18 in');
      setPrice(String(editingProduct.price ?? ''));
      setOriginalPrice(String(editingProduct.originalPrice ?? ''));
      setBadge(editingProduct.badge || '');
      setSku(editingProduct.sku || '');
      setStockQty(
        editingProduct.stockQty !== undefined ? String(editingProduct.stockQty) : '25'
      );
      setInStock(editingProduct.inStock ?? true);
      setDescription(editingProduct.description || '');

      const existingGallery =
        Array.isArray(editingProduct.images) && editingProduct.images.length > 0
          ? editingProduct.images
          : editingProduct.image
          ? [editingProduct.image]
          : [];
      setImages(existingGallery);

      setMaterial(editingProduct.material || 'Solid Wood');
      setOrientation(editingProduct.orientation || 'Portrait & Landscape');
      setFrameThickness(editingProduct.frameThickness || '22 mm');
      setGlassType(editingProduct.glassType || 'Anti-glare Acrylic');
      setMountingType(editingProduct.mountingType || 'Wall & Tabletop');
      setSizes(
        Array.isArray(editingProduct.sizes) && editingProduct.sizes.length > 0
          ? editingProduct.sizes
          : [editingProduct.size || '12 × 18 in']
      );
      setColors(Array.isArray(editingProduct.colors) ? editingProduct.colors : []);
      setFeaturesText(
        Array.isArray(editingProduct.features) ? editingProduct.features.join('\n') : ''
      );
    } else {
      setName('');
      setCategory('Wooden Frames');
      setCustomCategory('');
      setSize('12 × 18 in');
      setPrice('499');
      setOriginalPrice('799');
      setBadge('');
      setSku('');
      setStockQty('25');
      setInStock(true);
      setDescription('');
      setImages([]);
      setMaterial('Solid Wood');
      setOrientation('Portrait & Landscape');
      setFrameThickness('22 mm');
      setGlassType('Anti-glare Acrylic');
      setMountingType('Wall & Tabletop');
      setSizes(['8 × 10 in', '12 × 18 in']);
      setColors(['Natural Wood', 'Black']);
      setFeaturesText(
        'Handcrafted solid kiln-dried wood\nArchival 300 DPI color print ready\nShatterproof protective glazing'
      );
    }
  }, [isOpen, editingProduct]);

  if (!isOpen) return null;

  const numPrice = Number(price) || 0;
  const numOriginal = Number(originalPrice) || 0;
  const discountPct =
    numOriginal > numPrice && numPrice > 0
      ? Math.round(((numOriginal - numPrice) / numOriginal) * 100)
      : 0;

  const handleUploadFiles = async (fileList: FileList | File[]) => {
    const validFiles = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      setFormError('Please select valid image files (JPG, PNG, WEBP, GIF, or HEIC).');
      return;
    }

    const remaining = 12 - images.length;
    if (remaining <= 0) {
      setFormError('Maximum 12 images allowed per product.');
      return;
    }

    const batch = validFiles.slice(0, remaining);
    setFormError(null);
    setUploadStats(null);

    const uploadedUrls: string[] = [];
    let totalBefore = 0;
    let totalAfter = 0;

    for (let i = 0; i < batch.length; i++) {
      setUploadProgress(`Resizing & uploading ${i + 1} of ${batch.length}...`);
      try {
        const res = await uploadImageToCloudinary(batch[i], 'products', {
          compress: true,
          maxDimension: 1200,
          maxBytes: 450 * 1024,
        });
        uploadedUrls.push(res.secureUrl);
        totalBefore += res.originalBytes;
        totalAfter += res.bytes;
      } catch (err) {
        onError(
          err instanceof Error
            ? `Failed on ${batch[i].name}: ${err.message}`
            : `Failed to upload ${batch[i].name}`
        );
      }
    }

    setUploadProgress(null);
    if (uploadedUrls.length > 0) {
      setImages((prev) => [...prev, ...uploadedUrls]);
      setUploadStats(
        `Uploaded ${uploadedUrls.length} ${uploadedUrls.length === 1 ? 'photo' : 'photos'} · ${formatBytes(totalBefore)} → ${formatBytes(totalAfter)} saved to Cloudinary`
      );
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const setCoverImage = (idx: number) => {
    setImages((prev) => {
      const target = prev[idx];
      return [target, ...prev.filter((_, i) => i !== idx)];
    });
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    setImages((prev) => {
      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
      return copy;
    });
  };

  const removeImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const toggleChip = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const finalCategory = category === '__custom__' ? customCategory.trim() : category.trim();
    if (name.trim().length < 2) {
      setActiveTab('basic');
      setFormError('Product name must be at least 2 characters.');
      return;
    }
    if (!finalCategory) {
      setActiveTab('basic');
      setFormError('Please select or enter a category.');
      return;
    }
    if (numPrice <= 0) {
      setActiveTab('basic');
      setFormError('Price must be greater than ₹0.');
      return;
    }
    if (images.length === 0) {
      setActiveTab('images');
      setFormError('Please upload or add at least 1 product image.');
      return;
    }

    const features = featuresText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const payload = {
      name: name.trim(),
      category: finalCategory,
      size: size.trim() || '12 × 18 in',
      sizes: sizes.length > 0 ? sizes : [size.trim() || '12 × 18 in'],
      colors,
      material: material.trim(),
      orientation: orientation.trim(),
      frameThickness: frameThickness.trim(),
      glassType: glassType.trim(),
      mountingType: mountingType.trim(),
      sku: sku.trim(),
      stockQty: stockQty !== '' ? Math.max(0, Math.floor(Number(stockQty) || 0)) : undefined,
      price: Math.round(numPrice),
      originalPrice: Math.round(numOriginal > 0 ? numOriginal : numPrice * 1.4),
      badge: badge.trim(),
      image: images[0],
      images,
      description: description.trim() || 'Handcrafted frame from Om Photography & Printing Lab.',
      features,
      inStock,
    };

    setIsSaving(true);
    try {
      const res = editingProduct
        ? await fetch(`/api/admin/products/${encodeURIComponent(editingProduct.id)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
        : await fetch('/api/admin/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data?.error || 'Could not save product.');
        return;
      }

      onSaved(editingProduct ? 'Product updated successfully.' : 'Product created with gallery!');
      onClose();
    } catch {
      setFormError('Network error while saving product.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-3 sm:p-4">
      <div className="fixed inset-0 bg-black/55 backdrop-blur-[1px]" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-2xl bg-white rounded-3xl border border-[#EAE5DC] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#164B36] text-white flex items-center justify-between shrink-0">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#E9A52D]">
              Catalog Manager
            </p>
            <h3 className="font-heading text-lg font-extrabold leading-tight">
              {editingProduct ? `Edit: ${editingProduct.name}` : 'Add New Product'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3 Tabs */}
        <div className="px-5 pt-3 bg-[#FAF8F4] border-b border-[#EAE5DC] flex gap-1.5 shrink-0">
          {[
            { id: 'basic' as const, label: 'Basic Info', icon: Info },
            { id: 'images' as const, label: `Images (${images.length})`, icon: ImagePlus },
            { id: 'specs' as const, label: 'Specs & Variants', icon: SlidersHorizontal },
          ].map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-t-xl border border-b-0 transition-all ${
                  active
                    ? 'bg-white text-[#164B36] border-[#EAE5DC] -mb-px'
                    : 'bg-transparent text-[#6E6A63] border-transparent hover:text-[#164B36]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {formError && (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* TAB 1: Basic Info */}
          {activeTab === 'basic' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="font-semibold text-[#252525] block mb-1">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Royal Walnut Wooden Photo Frame"
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] focus:bg-white border border-[#EAE5DC] focus:border-[#164B36] outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-[#252525] block mb-1">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] focus:bg-white border border-[#EAE5DC] focus:border-[#164B36] outline-none"
                >
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  <option value="__custom__">+ Custom Category...</option>
                </select>
                {category === '__custom__' && (
                  <input
                    type="text"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="Enter custom category"
                    className="w-full h-9 px-3 mt-2 rounded-xl bg-white border border-[#164B36]/50 outline-none"
                  />
                )}
              </div>

              <div>
                <label className="font-semibold text-[#252525] block mb-1">Primary Size</label>
                <input
                  type="text"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  placeholder="12 × 18 in"
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] focus:bg-white border border-[#EAE5DC] focus:border-[#164B36] outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-[#252525] block mb-1">
                  Selling Price (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] focus:bg-white border border-[#EAE5DC] focus:border-[#164B36] outline-none font-bold"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-[#252525]">MRP / Original Price (₹)</label>
                  {discountPct > 0 && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full">
                      {discountPct}% OFF
                    </span>
                  )}
                </div>
                <input
                  type="number"
                  min={1}
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] focus:bg-white border border-[#EAE5DC] focus:border-[#164B36] outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-[#252525] block mb-1">SKU / Code</label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value.toUpperCase())}
                  placeholder="OF-WD-1218"
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] focus:bg-white border border-[#EAE5DC] focus:border-[#164B36] outline-none font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-[#252525] block mb-1">Stock Quantity</label>
                <input
                  type="number"
                  min={0}
                  value={stockQty}
                  onChange={(e) => setStockQty(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] focus:bg-white border border-[#EAE5DC] focus:border-[#164B36] outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold text-[#252525] block mb-1.5">
                  Badge (Optional)
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {BADGE_PRESETS.map((b) => {
                    const active = badge === b;
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setBadge(active ? '' : b)}
                        className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold border transition-all ${
                          active
                            ? 'bg-[#164B36] text-white border-[#164B36]'
                            : 'bg-[#FAF8F4] text-[#5A5752] border-[#EAE5DC] hover:border-[#164B36]'
                        }`}
                      >
                        {b}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="Or type custom badge label..."
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF8F4] focus:bg-white border border-[#EAE5DC] focus:border-[#164B36] outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold text-[#252525] block mb-1">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the frame craftsmanship, finish, glass quality, and ideal gifting occasions..."
                  className="w-full p-3 rounded-xl bg-[#FAF8F4] focus:bg-white border border-[#EAE5DC] focus:border-[#164B36] outline-none resize-none"
                />
              </div>

              <label className="sm:col-span-2 flex items-center gap-2 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => setInStock(e.target.checked)}
                  className="w-4 h-4 accent-[#164B36]"
                />
                <span>Available in stock (visible for ordering)</span>
              </label>
            </div>
          )}

          {/* TAB 2: Multi-Image Gallery Upload */}
          {activeTab === 'images' && (
            <div className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => e.target.files && handleUploadFiles(e.target.files)}
              />

              {/* Drag & Drop Multi-File Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!uploadProgress) setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (!uploadProgress && e.dataTransfer.files?.length) {
                    handleUploadFiles(e.dataTransfer.files);
                  }
                }}
                onClick={() => !uploadProgress && fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
                  uploadProgress
                    ? 'border-[#164B36] bg-[#EEF6F0] cursor-wait'
                    : isDragging
                    ? 'border-[#164B36] bg-[#EEF6F0] cursor-pointer'
                    : 'border-[#C9D6B5] bg-[#FAF8F4] hover:border-[#164B36] hover:bg-[#EEF6F0]/50 cursor-pointer'
                }`}
              >
                {uploadProgress ? (
                  <div className="flex flex-col items-center gap-1.5 text-[#164B36]">
                    <Loader2 className="w-7 h-7 animate-spin" />
                    <p className="text-xs font-bold">{uploadProgress}</p>
                    <p className="text-[11px] text-[#5A5752]">Saving directly to Cloudinary...</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="w-11 h-11 rounded-2xl bg-[#E8F0DB] text-[#164B36] flex items-center justify-center">
                      <Upload className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-[#164B36]">
                      Click or Drag &amp; Drop Multiple Product Images
                    </p>
                    <p className="text-[10.5px] text-[#6E6A63]">
                      Up to 12 photos (JPG, PNG, WEBP). Auto-resized &amp; compressed under <strong>450 KB</strong> (max 1200px) before saving to Cloudinary.
                    </p>
                  </div>
                )}
              </div>

              {uploadStats && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{uploadStats}</span>
                </div>
              )}

              {/* Gallery Grid */}
              {images.length === 0 ? (
                <p className="text-center text-[11.5px] text-[#77736D] py-6 bg-[#FAF8F4] rounded-2xl border border-[#EFEAE2]">
                  No images added yet. Upload one or more photos above to build the product gallery.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {images.map((url, idx) => {
                    const isCover = idx === 0;
                    return (
                      <div
                        key={url + idx}
                        className={`rounded-2xl border overflow-hidden bg-white flex flex-col ${
                          isCover ? 'border-2 border-[#164B36] shadow-sm' : 'border-[#EAE5DC]'
                        }`}
                      >
                        <div className="relative aspect-square bg-[#F5F2EC]">
                          <img
                            src={url}
                            alt={`Product ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          {isCover && (
                            <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-[#164B36] text-white text-[9.5px] font-bold inline-flex items-center gap-0.5 shadow">
                              <Star className="w-2.5 h-2.5 fill-[#E9A52D] text-[#E9A52D]" />
                              Cover
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => removeImage(idx)}
                            aria-label="Remove image"
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white/95 hover:bg-red-500 text-red-600 hover:text-white flex items-center justify-center shadow transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="p-1.5 flex items-center justify-between gap-1 bg-[#FAF8F4]">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveImage(idx, -1)}
                            aria-label="Move left"
                            className="p-1 rounded hover:bg-[#E8F0DB] disabled:opacity-30 text-[#164B36]"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>

                          {!isCover ? (
                            <button
                              type="button"
                              onClick={() => setCoverImage(idx)}
                              className="text-[9.5px] font-bold text-[#164B36] hover:underline"
                            >
                              Make Cover
                            </button>
                          ) : (
                            <span className="text-[9.5px] font-bold text-[#77736D]">Main</span>
                          )}

                          <button
                            type="button"
                            disabled={idx === images.length - 1}
                            onClick={() => moveImage(idx, 1)}
                            aria-label="Move right"
                            className="p-1 rounded hover:bg-[#E8F0DB] disabled:opacity-30 text-[#164B36]"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Specs & Variants */}
          {activeTab === 'specs' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Material</label>
                  <select
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] focus:bg-white border border-[#EAE5DC] focus:border-[#164B36] outline-none"
                  >
                    {MATERIAL_OPTIONS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Orientation</label>
                  <select
                    value={orientation}
                    onChange={(e) => setOrientation(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] focus:bg-white border border-[#EAE5DC] focus:border-[#164B36] outline-none"
                  >
                    {ORIENTATION_OPTIONS.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Frame Thickness</label>
                  <input
                    type="text"
                    value={frameThickness}
                    onChange={(e) => setFrameThickness(e.target.value)}
                    placeholder="22 mm"
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] focus:bg-white border border-[#EAE5DC] focus:border-[#164B36] outline-none"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Glass / Glazing Type</label>
                  <input
                    type="text"
                    value={glassType}
                    onChange={(e) => setGlassType(e.target.value)}
                    placeholder="Anti-glare Acrylic"
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] focus:bg-white border border-[#EAE5DC] focus:border-[#164B36] outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-semibold block mb-1">Mounting Type</label>
                  <input
                    type="text"
                    value={mountingType}
                    onChange={(e) => setMountingType(e.target.value)}
                    placeholder="Wall & Tabletop"
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] focus:bg-white border border-[#EAE5DC] focus:border-[#164B36] outline-none"
                  />
                </div>
              </div>

              {/* Multi-Select Available Sizes */}
              <div>
                <label className="font-semibold block mb-1.5">Available Sizes</label>
                <div className="flex flex-wrap gap-1.5">
                  {SIZE_OPTIONS.map((sz) => {
                    const active = sizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => toggleChip(sizes, sz, setSizes)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border inline-flex items-center gap-1 transition-all ${
                          active
                            ? 'bg-[#164B36] text-white border-[#164B36]'
                            : 'bg-[#FAF8F4] text-[#5A5752] border-[#EAE5DC] hover:border-[#164B36]'
                        }`}
                      >
                        {active && <Check className="w-3 h-3" />}
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Multi-Select Frame Colors */}
              <div>
                <label className="font-semibold block mb-1.5">Available Colors</label>
                <div className="flex flex-wrap gap-1.5">
                  {COLOR_OPTIONS.map((c) => {
                    const active = colors.includes(c.name);
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => toggleChip(colors, c.name, setColors)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border inline-flex items-center gap-1.5 transition-all ${
                          active
                            ? 'bg-[#EEF6F0] text-[#164B36] border-[#164B36]'
                            : 'bg-[#FAF8F4] text-[#5A5752] border-[#EAE5DC] hover:border-[#164B36]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.name}
                        {active && <Check className="w-3 h-3 text-[#164B36]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Key Features */}
              <div>
                <label className="font-semibold block mb-1">
                  Key Product Highlights (one per line)
                </label>
                <textarea
                  rows={4}
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  placeholder={'Handcrafted kiln-dried wood\nAnti-glare UV glazing\nReady to hang hooks included'}
                  className="w-full p-3 rounded-xl bg-[#FAF8F4] focus:bg-white border border-[#EAE5DC] focus:border-[#164B36] outline-none resize-none leading-relaxed"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-[#EAE5DC] bg-[#FAF8F4] flex items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-[#6E6A63] hidden sm:block">
            {images.length} {images.length === 1 ? 'image' : 'images'} · {sizes.length} sizes ·{' '}
            {colors.length} colors
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#5A5752] hover:bg-[#EAE5DC]/60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || Boolean(uploadProgress)}
              className="px-5 py-2 rounded-xl bg-[#164B36] hover:bg-[#113A2A] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingProduct ? 'Save Product Changes' : 'Create Product'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
