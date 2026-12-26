'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Palette,
  Frame,
  Square,
  Ruler,
  Plus,
  Trash2,
  Save,
  RotateCcw,
  Loader2,
  Check,
  Ban,
  ExternalLink,
  Upload,
  X,
} from 'lucide-react';
import Link from 'next/link';
import {
  CustomSizeOption,
  FrameColorOption,
  FrameDesignOption,
  MatColorOption,
} from '@/data/frameCustomizer';
import { uploadImageToCloudinary } from '@/lib/uploadClient';

type SubTab = 'designs' | 'colors' | 'mats' | 'sizes';

interface AdminCustomizerManagerProps {
  onToast: (type: 'ok' | 'err', text: string) => void;
}

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((num >> 16) & 255) * factor);
  const g = clamp(((num >> 8) & 255) * factor);
  const b = clamp((num & 255) * factor);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function makeSlug(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const AdminCustomizerManager: React.FC<AdminCustomizerManagerProps> = ({ onToast }) => {
  const [subTab, setSubTab] = useState<SubTab>('designs');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const [designs, setDesigns] = useState<FrameDesignOption[]>([]);
  const [colors, setColors] = useState<FrameColorOption[]>([]);
  const [mats, setMats] = useState<MatColorOption[]>([]);
  const [sizes, setSizes] = useState<CustomSizeOption[]>([]);

  // New Frame Design draft
  const [newDesignName, setNewDesignName] = useState('');
  const [newDesignMaterial, setNewDesignMaterial] = useState('Solid Teak Wood');
  const [newDesignStyle, setNewDesignStyle] = useState<FrameDesignOption['style']>('classic');
  const [newDesignWidth, setNewDesignWidth] = useState('22');
  const [newDesignAddon, setNewDesignAddon] = useState('0');
  const [newDesignColorId, setNewDesignColorId] = useState('brown');
  const [newDesignImage, setNewDesignImage] = useState('');
  const [uploadingDesignId, setUploadingDesignId] = useState<string | null>(null);
  const newDesignFileRef = useRef<HTMLInputElement>(null);

  // New Color draft
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#7A4B2A');
  const [newColorWood, setNewColorWood] = useState(true);

  // New Mat draft
  const [newMatName, setNewMatName] = useState('');
  const [newMatHex, setNewMatHex] = useState('#EFE6D5');
  const [newMatPadding, setNewMatPadding] = useState('24');
  const [newMatAddon, setNewMatAddon] = useState('0');

  // New Size draft
  const [newSizeLabel, setNewSizeLabel] = useState('');
  const [newSizeW, setNewSizeW] = useState('10');
  const [newSizeH, setNewSizeH] = useState('12');
  const [newSizePrice, setNewSizePrice] = useState('399');
  const [newSizeOriginal, setNewSizeOriginal] = useState('599');

  const loadConfig = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/customizer', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load customizer config');
      const data = await res.json();
      setDesigns(Array.isArray(data.designs) ? data.designs : []);
      setColors(Array.isArray(data.colors) ? data.colors : []);
      setMats(Array.isArray(data.mats) ? data.mats : []);
      setSizes(Array.isArray(data.sizes) ? data.sizes : []);
      if (Array.isArray(data.colors) && data.colors[0]) {
        setNewDesignColorId(data.colors[0].id);
      }
      setDirty(false);
    } catch {
      onToast('err', 'Failed to load customizer options.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadConfig();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = async (nextPayload?: {
    designs: FrameDesignOption[];
    colors: FrameColorOption[];
    mats: MatColorOption[];
    sizes: CustomSizeOption[];
  }) => {
    setIsSaving(true);
    try {
      const body = nextPayload || { designs, colors, mats, sizes };
      const res = await fetch('/api/admin/customizer', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        onToast('err', data.error || 'Could not save customizer options.');
        return;
      }
      if (data.options) {
        setDesigns(data.options.designs);
        setColors(data.options.colors);
        setMats(data.options.mats);
        setSizes(data.options.sizes);
      }
      setDirty(false);
      onToast('ok', data.message || 'Customizer saved!');
    } catch {
      onToast('err', 'Network error while saving customizer.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset all frame styles, colors, mats, and sizes to factory defaults?')) {
      return;
    }
    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/customizer', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reset: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (data.options) {
        setDesigns(data.options.designs);
        setColors(data.options.colors);
        setMats(data.options.mats);
        setSizes(data.options.sizes);
      }
      setDirty(false);
      onToast('ok', 'Customizer reset to defaults.');
    } catch {
      onToast('err', 'Could not reset customizer options.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUploadNewDesignImage = async (file?: File) => {
    if (!file) return;
    setUploadingDesignId('__new__');
    try {
      const res = await uploadImageToCloudinary(file, 'products');
      setNewDesignImage(res.secureUrl);
      onToast('ok', 'Frame image uploaded to Cloudinary!');
    } catch (err) {
      onToast('err', err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingDesignId(null);
      if (newDesignFileRef.current) newDesignFileRef.current.value = '';
    }
  };

  const handleUploadExistingDesignImage = async (designId: string, file?: File) => {
    if (!file) return;
    setUploadingDesignId(designId);
    try {
      const res = await uploadImageToCloudinary(file, 'products');
      setDesigns((prev) =>
        prev.map((d) => (d.id === designId ? { ...d, image: res.secureUrl } : d))
      );
      setDirty(true);
      onToast('ok', 'Frame image updated — click Save Live Changes!');
    } catch (err) {
      onToast('err', err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingDesignId(null);
    }
  };

  const handleAddDesign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesignName.trim()) return;
    const item: FrameDesignOption = {
      id: `${makeSlug(newDesignName) || 'frame'}-${Date.now().toString(36).slice(-3)}`,
      name: newDesignName.trim(),
      shortName: newDesignName.trim().split(' ').slice(0, 2).join('\n'),
      defaultColorId: newDesignColorId || colors[0]?.id || 'brown',
      borderWidthPx: Math.max(8, Math.min(48, Number(newDesignWidth) || 22)),
      style: newDesignStyle,
      priceAddon: Math.max(0, Number(newDesignAddon) || 0),
      materialLabel: newDesignMaterial.trim() || 'Solid Wood',
      image: newDesignImage || undefined,
    };
    setDesigns((prev) => [...prev, item]);
    setNewDesignName('');
    setNewDesignAddon('0');
    setNewDesignImage('');
    setDirty(true);
  };

  const handleAddColor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColorName.trim()) return;
    const item: FrameColorOption = {
      id: `${makeSlug(newColorName) || 'color'}-${Date.now().toString(36).slice(-3)}`,
      name: newColorName.trim(),
      hex: newColorHex,
      darkHex: shadeHex(newColorHex, 0.65),
      lightHex: shadeHex(newColorHex, 1.25),
      woodGrain: newColorWood,
    };
    setColors((prev) => [...prev, item]);
    setNewColorName('');
    setDirty(true);
  };

  const handleAddMat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMatName.trim()) return;
    const item: MatColorOption = {
      id: `${makeSlug(newMatName) || 'mat'}-${Date.now().toString(36).slice(-3)}`,
      name: newMatName.trim(),
      hex: newMatHex,
      bevelHex: shadeHex(newMatHex, 0.88),
      paddingPx: Math.max(0, Math.min(48, Number(newMatPadding) || 24)),
      priceAddon: Math.max(0, Number(newMatAddon) || 0),
    };
    setMats((prev) => [...prev, item]);
    setNewMatName('');
    setNewMatAddon('0');
    setDirty(true);
  };

  const handleAddSize = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newSizeLabel.trim() || `${newSizeW} × ${newSizeH} in`;
    const w = Math.max(1, Number(newSizeW) || 10);
    const h = Math.max(1, Number(newSizeH) || 12);
    const item: CustomSizeOption = {
      id: `${w}x${h}-${Date.now().toString(36).slice(-3)}`,
      label,
      dimensions: `${w} × ${h} inches`,
      aspectRatio: Number((w / h).toFixed(3)),
      price: Math.max(1, Number(newSizePrice) || 399),
      originalPrice: Math.max(1, Number(newSizeOriginal) || Number(newSizePrice) || 599),
    };
    setSizes((prev) => [...prev, item]);
    setNewSizeLabel('');
    setDirty(true);
  };

  const subTabs: { id: SubTab; label: string; count: number; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'designs', label: 'Frame Styles', count: designs.length, icon: Frame },
    { id: 'colors', label: 'Frame Colors', count: colors.length, icon: Palette },
    { id: 'mats', label: 'Mat Backgrounds', count: mats.length, icon: Square },
    { id: 'sizes', label: 'Sizes & Prices', count: sizes.length, icon: Ruler },
  ];

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-[#EAE5DC] py-20 flex flex-col items-center justify-center gap-2 text-[#164B36]">
        <Loader2 className="w-7 h-7 animate-spin" />
        <span className="text-xs font-semibold">Loading customizer options...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-[#1E241E]">
            Customize Studio Options
          </h1>
          <p className="text-xs text-[#6E6A63]">
            Add or remove frame styles, moulding colors, mat backgrounds, and sizes shown live on{' '}
            <Link
              href="/custom-frames"
              target="_blank"
              className="text-[#164B36] font-bold hover:underline inline-flex items-center gap-0.5"
            >
              /custom-frames <ExternalLink className="w-3 h-3" />
            </Link>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            disabled={isSaving}
            className="h-9 px-3.5 rounded-xl bg-white hover:bg-[#FAF8F4] border border-[#EAE5DC] text-[#5A5752] text-xs font-bold inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            onClick={() => void persist()}
            disabled={isSaving}
            className={`h-9 px-4 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors disabled:opacity-60 ${
              dirty ? 'bg-[#E9A52D] hover:bg-[#d89421] text-[#183B2B]' : 'bg-[#164B36] hover:bg-[#113A2A]'
            }`}
          >
            {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{dirty ? 'Save Live Changes*' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {subTabs.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap border transition-all ${
                active
                  ? 'bg-[#164B36] text-white border-[#164B36] shadow-sm'
                  : 'bg-white text-[#3F433E] border-[#EAE5DC] hover:border-[#164B36]/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  active ? 'bg-white/20 text-white' : 'bg-[#EEF6F0] text-[#164B36]'
                }`}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ─── SUB-TAB 1: FRAME DESIGNS ─── */}
      {subTab === 'designs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <form
            onSubmit={handleAddDesign}
            className="lg:col-span-4 bg-white rounded-2xl border border-[#EAE5DC] p-4 space-y-3 h-fit shadow-[0_2px_8px_rgba(22,75,54,0.03)]"
          >
            <h3 className="text-sm font-bold text-[#164B36] flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> Add Frame Style
            </h3>
            <div>
              <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                Frame Name *
              </label>
              <input
                type="text"
                required
                value={newDesignName}
                onChange={(e) => setNewDesignName(e.target.value)}
                placeholder="e.g. Royal Walnut Carved"
                className="w-full h-9 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] focus:border-[#164B36] text-xs outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                Material Label
              </label>
              <input
                type="text"
                value={newDesignMaterial}
                onChange={(e) => setNewDesignMaterial(e.target.value)}
                className="w-full h-9 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] focus:border-[#164B36] text-xs outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                  Visual Style
                </label>
                <select
                  value={newDesignStyle}
                  onChange={(e) => setNewDesignStyle(e.target.value as FrameDesignOption['style'])}
                  className="w-full h-9 px-2 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] text-xs outline-none"
                >
                  <option value="classic">Classic Wood</option>
                  <option value="modern">Modern Slim</option>
                  <option value="black">Matte Black</option>
                  <option value="white">Satin White</option>
                  <option value="gold">Golden Leaf</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                  Default Color
                </label>
                <select
                  value={newDesignColorId}
                  onChange={(e) => setNewDesignColorId(e.target.value)}
                  className="w-full h-9 px-2 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] text-xs outline-none"
                >
                  {colors.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                  Border Width (px)
                </label>
                <input
                  type="number"
                  min={8}
                  max={48}
                  value={newDesignWidth}
                  onChange={(e) => setNewDesignWidth(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] text-xs outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                  Extra Price (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={newDesignAddon}
                  onChange={(e) => setNewDesignAddon(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] text-xs outline-none"
                />
              </div>
            </div>
            {/* Direct Frame Image Upload (Cloudinary, auto-resized) */}
            <div>
              <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                Frame Image (Optional)
              </label>
              <input
                ref={newDesignFileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => void handleUploadNewDesignImage(e.target.files?.[0])}
              />
              {newDesignImage ? (
                <div className="flex items-center gap-2.5 p-2 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC]">
                  <img
                    src={newDesignImage}
                    alt="Frame preview"
                    className="w-12 h-12 rounded-lg object-cover border border-[#EAE5DC] bg-white shrink-0"
                  />
                  <span className="text-[11px] font-semibold text-[#164B36] flex-1 truncate">
                    Uploaded ready
                  </span>
                  <button
                    type="button"
                    onClick={() => setNewDesignImage('')}
                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                    title="Remove image"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={uploadingDesignId === '__new__'}
                  onClick={() => newDesignFileRef.current?.click()}
                  className="w-full h-10 rounded-xl border border-dashed border-[#C7D3B5] bg-[#FAF8F4] hover:bg-[#EEF6F0] text-[#164B36] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
                >
                  {uploadingDesignId === '__new__' ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Frame Photo</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={uploadingDesignId === '__new__'}
              className="w-full h-9 rounded-xl bg-[#164B36] hover:bg-[#113A2A] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add Frame Style
            </button>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3 h-fit">
            {designs.map((d) => {
              const colObj = colors.find((c) => c.id === d.defaultColorId);
              const swatch =
                colObj?.hex ||
                (d.style === 'classic'
                  ? '#7B4725'
                  : d.style === 'modern'
                  ? '#C89B6B'
                  : d.style === 'black'
                  ? '#1F1F1D'
                  : d.style === 'white'
                  ? '#E8E6E0'
                  : '#C89B3C');
              return (
                <div
                  key={d.id}
                  className="bg-white rounded-2xl border border-[#EAE5DC] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <label
                      title="Click to upload/replace frame photo"
                      className="relative w-12 h-12 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] hover:border-[#164B36] p-1 shrink-0 cursor-pointer overflow-hidden flex items-center justify-center group"
                    >
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          void handleUploadExistingDesignImage(d.id, e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                      {uploadingDesignId === d.id ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#164B36]" />
                      ) : d.image ? (
                        <img
                          src={d.image}
                          alt={d.name}
                          className="w-full h-full object-contain rounded-md"
                        />
                      ) : (
                        <div
                          className="w-full h-full rounded-[2px]"
                          style={{
                            border: `${Math.max(3, Math.round(d.borderWidthPx / 4))}px solid ${swatch}`,
                            backgroundColor: '#F3F2EE',
                          }}
                        />
                      )}
                      <span className="absolute inset-0 bg-black/0 group-hover:bg-black/40 flex items-center justify-center transition-colors">
                        <Upload className="w-3.5 h-3.5 text-white opacity-0 group-hover:opacity-100" />
                      </span>
                    </label>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1E241E] truncate">{d.name}</p>
                      <p className="text-[10.5px] text-[#6E6A63] truncate">{d.materialLabel}</p>
                      <p className="text-[10px] font-semibold text-[#164B36] mt-0.5">
                        {d.borderWidthPx}px · {d.priceAddon > 0 ? `+₹${d.priceAddon}` : 'Included'}
                        {d.image ? ' · Photo ✓' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {d.image && (
                      <button
                        type="button"
                        onClick={() => {
                          setDesigns((prev) =>
                            prev.map((x) => (x.id === d.id ? { ...x, image: undefined } : x))
                          );
                          setDirty(true);
                        }}
                        className="p-2 rounded-lg border border-[#EAE5DC] text-[#6E6A63] hover:text-red-500 hover:border-red-200"
                        title="Remove photo"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={designs.length <= 1}
                      onClick={() => {
                        setDesigns((prev) => prev.filter((x) => x.id !== d.id));
                        setDirty(true);
                      }}
                      className="p-2 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 disabled:opacity-30"
                      title="Delete frame style"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── SUB-TAB 2: FRAME COLORS ─── */}
      {subTab === 'colors' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <form
            onSubmit={handleAddColor}
            className="lg:col-span-4 bg-white rounded-2xl border border-[#EAE5DC] p-4 space-y-3 h-fit shadow-[0_2px_8px_rgba(22,75,54,0.03)]"
          >
            <h3 className="text-sm font-bold text-[#164B36] flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> Add Frame Color
            </h3>
            <div>
              <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                Color Name *
              </label>
              <input
                type="text"
                required
                value={newColorName}
                onChange={(e) => setNewColorName(e.target.value)}
                placeholder="e.g. Emerald Green"
                className="w-full h-9 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] focus:border-[#164B36] text-xs outline-none"
              />
            </div>
            <div className="flex items-center gap-3">
              <div>
                <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                  Pick Color
                </label>
                <input
                  type="color"
                  value={newColorHex}
                  onChange={(e) => setNewColorHex(e.target.value)}
                  className="w-12 h-9 rounded-lg border border-[#EAE5DC] cursor-pointer bg-white p-0.5"
                />
              </div>
              <div className="flex-1">
                <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                  Hex Code
                </label>
                <input
                  type="text"
                  value={newColorHex}
                  onChange={(e) => setNewColorHex(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] font-mono text-xs outline-none"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-[#3F433E] cursor-pointer">
              <input
                type="checkbox"
                checked={newColorWood}
                onChange={(e) => setNewColorWood(e.target.checked)}
                className="rounded accent-[#164B36]"
              />
              Apply wood grain texture
            </label>
            <button
              type="submit"
              className="w-full h-9 rounded-xl bg-[#164B36] hover:bg-[#113A2A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add Color
            </button>
          </form>

          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-3 h-fit">
            {colors.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-[#EAE5DC] p-3.5 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-9 h-9 rounded-full border border-black/15 shadow-inner shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${c.lightHex}, ${c.hex}, ${c.darkHex})`,
                    }}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1E241E] truncate">{c.name}</p>
                    <p className="text-[10px] font-mono text-[#77736D]">{c.hex}</p>
                    {c.woodGrain && (
                      <span className="text-[9px] font-semibold text-[#164B36]">Wood grain</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={colors.length <= 1}
                  onClick={() => {
                    setColors((prev) => prev.filter((x) => x.id !== c.id));
                    setDirty(true);
                  }}
                  className="p-1.5 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 disabled:opacity-30 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── SUB-TAB 3: MAT / BACKGROUNDS ─── */}
      {subTab === 'mats' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <form
            onSubmit={handleAddMat}
            className="lg:col-span-4 bg-white rounded-2xl border border-[#EAE5DC] p-4 space-y-3 h-fit shadow-[0_2px_8px_rgba(22,75,54,0.03)]"
          >
            <h3 className="text-sm font-bold text-[#164B36] flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> Add Mat Background
            </h3>
            <div>
              <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                Mat Name *
              </label>
              <input
                type="text"
                required
                value={newMatName}
                onChange={(e) => setNewMatName(e.target.value)}
                placeholder="e.g. Ivory Linen"
                className="w-full h-9 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] focus:border-[#164B36] text-xs outline-none"
              />
            </div>
            <div className="flex items-center gap-3">
              <div>
                <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                  Color
                </label>
                <input
                  type="color"
                  value={newMatHex}
                  onChange={(e) => setNewMatHex(e.target.value)}
                  className="w-12 h-9 rounded-lg border border-[#EAE5DC] cursor-pointer bg-white p-0.5"
                />
              </div>
              <div className="flex-1">
                <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                  Hex Code
                </label>
                <input
                  type="text"
                  value={newMatHex}
                  onChange={(e) => setNewMatHex(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] font-mono text-xs outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                  Mat Width (px)
                </label>
                <input
                  type="number"
                  min={0}
                  max={48}
                  value={newMatPadding}
                  onChange={(e) => setNewMatPadding(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] text-xs outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                  Extra Price (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={newMatAddon}
                  onChange={(e) => setNewMatAddon(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] text-xs outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full h-9 rounded-xl bg-[#164B36] hover:bg-[#113A2A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add Mat Background
            </button>
          </form>

          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-3 h-fit">
            {mats.map((m) => (
              <div
                key={m.id}
                className="bg-white rounded-2xl border border-[#EAE5DC] p-3.5 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-9 h-9 rounded-lg border border-black/15 flex items-center justify-center shrink-0"
                    style={{ backgroundColor: m.isNone ? '#FAF7F2' : m.hex }}
                  >
                    {m.isNone ? (
                      <Ban className="w-4 h-4 text-[#77736D]" />
                    ) : (
                      <Check className="w-3 h-3 opacity-0" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1E241E] truncate">{m.name}</p>
                    <p className="text-[10px] text-[#6E6A63]">
                      {m.isNone ? 'Full photo' : `${m.paddingPx}px`} ·{' '}
                      {m.priceAddon > 0 ? `+₹${m.priceAddon}` : 'Free'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={mats.length <= 1}
                  onClick={() => {
                    setMats((prev) => prev.filter((x) => x.id !== m.id));
                    setDirty(true);
                  }}
                  className="p-1.5 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 disabled:opacity-30 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── SUB-TAB 4: SIZES & PRICES ─── */}
      {subTab === 'sizes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <form
            onSubmit={handleAddSize}
            className="lg:col-span-4 bg-white rounded-2xl border border-[#EAE5DC] p-4 space-y-3 h-fit shadow-[0_2px_8px_rgba(22,75,54,0.03)]"
          >
            <h3 className="text-sm font-bold text-[#164B36] flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> Add Frame Size
            </h3>
            <div>
              <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                Label (optional)
              </label>
              <input
                type="text"
                value={newSizeLabel}
                onChange={(e) => setNewSizeLabel(e.target.value)}
                placeholder="e.g. 10 × 12 in"
                className="w-full h-9 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] focus:border-[#164B36] text-xs outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                  Width (in)
                </label>
                <input
                  type="number"
                  min={1}
                  value={newSizeW}
                  onChange={(e) => setNewSizeW(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] text-xs outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                  Height (in)
                </label>
                <input
                  type="number"
                  min={1}
                  value={newSizeH}
                  onChange={(e) => setNewSizeH(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] text-xs outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                  Price (₹) *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={newSizePrice}
                  onChange={(e) => setNewSizePrice(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] text-xs outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#5A5752] block mb-1">
                  MRP (₹)
                </label>
                <input
                  type="number"
                  min={1}
                  value={newSizeOriginal}
                  onChange={(e) => setNewSizeOriginal(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] text-xs outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full h-9 rounded-xl bg-[#164B36] hover:bg-[#113A2A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add Size
            </button>
          </form>

          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#EAE5DC] overflow-hidden h-fit">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F4] border-b border-[#EAE5DC] text-[10.5px] font-bold uppercase text-[#6E6A63]">
                <tr>
                  <th className="py-2.5 px-4">Size</th>
                  <th className="py-2.5 px-4">Dimensions</th>
                  <th className="py-2.5 px-4">Price</th>
                  <th className="py-2.5 px-4">MRP</th>
                  <th className="py-2.5 px-4 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EEE6]">
                {sizes.map((s) => (
                  <tr key={s.id} className="hover:bg-[#FAF8F4]/70">
                    <td className="py-2.5 px-4 font-bold text-[#164B36]">{s.label}</td>
                    <td className="py-2.5 px-4 text-[#5A5752]">{s.dimensions}</td>
                    <td className="py-2.5 px-4 font-extrabold text-[#1E241E]">
                      ₹{s.price.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-4 text-[#8E8A82] line-through">
                      ₹{s.originalPrice.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        disabled={sizes.length <= 1}
                        onClick={() => {
                          setSizes((prev) => prev.filter((x) => x.id !== s.id));
                          setDirty(true);
                        }}
                        className="p-1.5 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 disabled:opacity-30"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
