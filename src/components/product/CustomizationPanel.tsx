'use client';

import React, { useRef, useState } from 'react';
import {
  Palette,
  Upload,
  RotateCw,
  RotateCcw,
  Trash2,
  RefreshCw,
  ZoomIn,
  ZoomOut,
  Check,
  ChevronLeft,
  ChevronRight,
  Ban,
  Loader2,
  AlertCircle,
  CloudUpload,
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
} from '@/data/frameCustomizer';

interface CustomizationPanelProps {
  activeStep: number;
  onStepChange: (step: number) => void;
  designs?: FrameDesignOption[];
  colors?: FrameColorOption[];
  mats?: MatColorOption[];
  sizes?: CustomSizeOption[];
  selectedDesignId: string;
  onSelectDesign: (id: string) => void;
  selectedColorId: string;
  onSelectColor: (id: string) => void;
  selectedMatId: string;
  onSelectMat: (id: string) => void;
  selectedSizeId: string;
  onSelectSize: (id: string) => void;
  uploadedPhoto: string | null;
  uploadedFileName: string;
  onUploadPhoto: (photoUrl: string, fileName: string, file?: File) => void;
  onRemovePhoto: () => void;
  isSavingPhoto?: boolean;
  isSavedToCloud?: boolean;
  zoom: number;
  onZoomChange: (val: number) => void;
  onRotate: () => void;
  onResetTransform: () => void;
}

const STEPS = [
  { num: 1, label: 'Frame' },
  { num: 2, label: 'Color' },
  { num: 3, label: 'Background' },
  { num: 4, label: 'Size' },
  { num: 5, label: 'Photo' },
];

export const CustomizationPanel: React.FC<CustomizationPanelProps> = ({
  activeStep,
  onStepChange,
  designs = FRAME_DESIGNS,
  colors = CUSTOM_FRAME_COLORS,
  mats = MAT_COLORS,
  sizes = CUSTOM_SIZES,
  selectedDesignId,
  onSelectDesign,
  selectedColorId,
  onSelectColor,
  selectedMatId,
  onSelectMat,
  selectedSizeId,
  onSelectSize,
  uploadedPhoto,
  uploadedFileName,
  onUploadPhoto,
  onRemovePhoto,
  isSavingPhoto = false,
  isSavedToCloud = false,
  zoom,
  onZoomChange,
  onRotate,
  onResetTransform,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFile = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a valid image file (JPG, PNG, WEBP, or HEIC).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Image must be smaller than 10 MB.');
      return;
    }

    setUploadError(null);
    const localPreviewUrl = URL.createObjectURL(file);
    onUploadPhoto(localPreviewUrl, file.name, file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div
      id="customize-panel"
      className="bg-[#EAF1DF] rounded-2xl border border-[#DCE6CB] p-3.5 sm:p-5 space-y-3.5 sm:space-y-4"
    >
      {/* Title */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 sm:w-5 sm:h-5 text-[#183B2B]" />
          <h3 className="font-heading text-sm sm:text-base font-bold text-[#183B2B]">
            Customize Your Frame
          </h3>
        </div>
        <span className="text-[10.5px] sm:text-[11px] font-semibold text-[#315B3C] bg-white/70 px-2 py-0.5 rounded-full">
          Step {activeStep} of 5
        </span>
      </div>

      {/* 5-Step Progress Indicator */}
      <div className="relative flex items-start justify-between">
        <div
          className="absolute top-3 left-5 right-5 h-[1.5px] bg-[#C9D6B5]"
          aria-hidden="true"
        />
        {STEPS.map((s) => {
          const isActive = activeStep === s.num;
          const isCompleted = s.num < activeStep;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => onStepChange(s.num)}
              className="relative z-10 flex flex-col items-center gap-1 group min-w-[40px] sm:min-w-[48px]"
            >
              <span
                className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center transition-all ${
                  isActive
                    ? 'bg-[#183B2B] text-white ring-4 ring-[#183B2B]/15'
                    : isCompleted
                    ? 'bg-[#315B3C] text-white'
                    : 'bg-[#8F9D85] text-white group-hover:bg-[#315B3C]'
                }`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" /> : s.num}
              </span>
              <span
                className={`text-[10.5px] font-semibold leading-tight ${
                  isActive ? 'text-[#183B2B]' : 'text-[#55634F]'
                }`}
              >
                {s.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Step Content */}
      <div className="pt-1 min-h-[122px]">
        {/* STEP 1: Frame Design */}
        {activeStep === 1 && (
          <div>
            <p className="text-xs font-bold text-[#20231F] mb-2.5">Select Frame Design</p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {designs.map((design) => {
                const isSelected = selectedDesignId === design.id;
                const swatch =
                  design.style === 'classic'
                    ? '#7B4725'
                    : design.style === 'modern'
                    ? '#C89B6B'
                    : design.style === 'black'
                    ? '#1F1F1D'
                    : design.style === 'white'
                    ? '#E8E6E0'
                    : '#C89B3C';
                return (
                  <button
                    key={design.id}
                    type="button"
                    onClick={() => onSelectDesign(design.id)}
                    className="flex flex-col items-center gap-1.5 text-center group"
                  >
                    <div
                      className={`w-full aspect-square rounded-lg p-1.5 bg-white flex items-center justify-center transition-all overflow-hidden ${
                        isSelected
                          ? 'border-2 border-[#183B2B] shadow-sm'
                          : 'border border-[#CFD9BF] hover:border-[#315B3C]'
                      }`}
                    >
                      {design.image ? (
                        <img
                          src={design.image}
                          alt={design.name}
                          className="w-full h-full object-contain rounded-[3px]"
                        />
                      ) : (
                        <div
                          className="w-full h-full rounded-[2px] flex items-center justify-center"
                          style={{
                            border: `${design.style === 'classic' ? 5 : 4}px solid ${swatch}`,
                            backgroundColor: '#F3F2EE',
                            boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.12)',
                          }}
                        />
                      )}
                    </div>
                    <span
                      className={`text-[10.5px] leading-tight whitespace-pre-line ${
                        isSelected ? 'font-bold text-[#183B2B]' : 'font-medium text-[#3F483B]'
                      }`}
                    >
                      {design.shortName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: Frame Color */}
        {activeStep === 2 && (
          <div>
            <p className="text-xs font-bold text-[#20231F] mb-2.5">Select Frame Color</p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {colors.map((col) => {
                const isSelected = selectedColorId === col.id;
                const isLight = col.id === 'white';
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => onSelectColor(col.id)}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all ${
                      isSelected
                        ? 'border-[#183B2B] bg-white shadow-sm'
                        : 'border-transparent hover:bg-white/60'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center border shadow-inner ${
                        isLight ? 'border-[#D1CEC7]' : 'border-black/15'
                      }`}
                      style={{
                        background: `linear-gradient(135deg, ${col.lightHex}, ${col.hex}, ${col.darkHex})`,
                      }}
                    >
                      {isSelected && (
                        <Check
                          className={`w-4 h-4 ${isLight ? 'text-[#183B2B]' : 'text-white'}`}
                        />
                      )}
                    </span>
                    <span className="text-[10px] font-semibold text-[#20231F] text-center leading-tight">
                      {col.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: Background / Mat Color */}
        {activeStep === 3 && (
          <div>
            <p className="text-xs font-bold text-[#20231F] mb-2.5">
              Select Background / Mat Color
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {mats.map((mat) => {
                const isSelected = selectedMatId === mat.id;
                return (
                  <button
                    key={mat.id}
                    type="button"
                    onClick={() => onSelectMat(mat.id)}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all ${
                      isSelected
                        ? 'border-[#183B2B] bg-white shadow-sm'
                        : 'border-[#CFD9BF] bg-white/50 hover:bg-white'
                    }`}
                  >
                    <span
                      className="w-8 h-8 rounded-md border border-black/15 flex items-center justify-center"
                      style={{ backgroundColor: mat.isNone ? '#FAF7F2' : mat.hex }}
                    >
                      {mat.isNone && <Ban className="w-4 h-4 text-[#77736D]" />}
                      {!mat.isNone && isSelected && (
                        <Check
                          className={`w-3.5 h-3.5 ${
                            mat.id === 'black' || mat.id === 'brown'
                              ? 'text-white'
                              : 'text-[#183B2B]'
                          }`}
                        />
                      )}
                    </span>
                    <span className="text-[10px] font-semibold text-[#20231F] leading-tight">
                      {mat.name}
                    </span>
                    {mat.priceAddon > 0 && (
                      <span className="text-[9px] text-[#315B3C] font-semibold">
                        +₹{mat.priceAddon}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 4: Size */}
        {activeStep === 4 && (
          <div>
            <p className="text-xs font-bold text-[#20231F] mb-2.5">Select Frame Size</p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {sizes.map((sz) => {
                const isSelected = selectedSizeId === sz.id;
                return (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => onSelectSize(sz.id)}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      isSelected
                        ? 'border-2 border-[#183B2B] bg-white shadow-sm'
                        : 'border-[#CFD9BF] bg-white/60 hover:bg-white hover:border-[#315B3C]'
                    }`}
                  >
                    <span className="block text-xs font-bold text-[#183B2B]">{sz.label}</span>
                    <span className="block text-[11px] font-semibold text-[#315B3C] mt-0.5">
                      ₹{sz.price}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 5: Upload Your Photo */}
        {activeStep === 5 && (
          <div className="space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />

            {uploadError && (
              <div
                role="alert"
                className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] font-medium flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {!uploadedPhoto ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!isSavingPhoto) setIsDraggingFile(true);
                }}
                onDragLeave={() => setIsDraggingFile(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingFile(false);
                  if (!isSavingPhoto) handleFile(e.dataTransfer.files?.[0]);
                }}
                onClick={() => !isSavingPhoto && fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-4 text-center transition-all ${
                  isSavingPhoto
                    ? 'border-[#183B2B] bg-white cursor-wait'
                    : isDraggingFile
                    ? 'border-[#183B2B] bg-white cursor-pointer'
                    : 'border-[#9BB086] bg-white/65 hover:bg-white hover:border-[#183B2B] cursor-pointer'
                }`}
              >
                <Upload className="w-6 h-6 text-[#183B2B] mx-auto mb-1.5" />
                <p className="text-xs font-bold text-[#183B2B]">
                  Upload Your Photo or Drag &amp; Drop Here
                </p>
                <p className="text-[10.5px] text-[#55634F] mt-0.5">
                  Instant local preview — uploaded only when you add to cart or buy
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-[#CFD9BF] p-3 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={uploadedPhoto}
                      alt="Uploaded thumbnail"
                      className="w-10 h-10 rounded-lg object-cover border border-[#E6E1D8] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#183B2B] truncate flex items-center gap-1">
                        <span className="truncate">{uploadedFileName || 'Your photo'}</span>
                        {isSavedToCloud && (
                          <CloudUpload className="w-3 h-3 text-emerald-600 shrink-0" />
                        )}
                      </p>
                      <p className="text-[10px] text-[#315B3C]">
                        {isSavingPhoto
                          ? 'Saving photo to cloud...'
                          : isSavedToCloud
                          ? 'Saved securely · Drag preview to reposition'
                          : 'Preview only — saves when added to cart or bought'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={isSavingPhoto}
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2.5 py-1.5 rounded-lg border border-[#CFD9BF] hover:border-[#183B2B] text-[10.5px] font-semibold text-[#183B2B] flex items-center gap-1 disabled:opacity-50"
                    >
                      {isSavingPhoto ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3 h-3" />
                      )}
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={onRemovePhoto}
                      className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600"
                      aria-label="Remove photo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Zoom / Rotate / Reset Controls */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EFEAE2] text-[11px]">
                  <div className="flex items-center gap-1.5 flex-1 min-w-[140px]">
                    <button
                      type="button"
                      onClick={() => onZoomChange(Math.max(1, Number((zoom - 0.15).toFixed(2))))}
                      className="p-1 rounded hover:bg-[#EAF1DF] text-[#183B2B]"
                      aria-label="Zoom out"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="range"
                      min={1}
                      max={2.6}
                      step={0.05}
                      value={zoom}
                      onChange={(e) => onZoomChange(parseFloat(e.target.value))}
                      className="flex-1 accent-[#183B2B]"
                    />
                    <button
                      type="button"
                      onClick={() => onZoomChange(Math.min(2.6, Number((zoom + 0.15).toFixed(2))))}
                      className="p-1 rounded hover:bg-[#EAF1DF] text-[#183B2B]"
                      aria-label="Zoom in"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={onRotate}
                    className="px-2.5 py-1 rounded-lg bg-[#EAF1DF] hover:bg-[#DCE6CB] text-[#183B2B] font-semibold flex items-center gap-1"
                  >
                    <RotateCw className="w-3 h-3" /> Rotate
                  </button>
                  <button
                    type="button"
                    onClick={onResetTransform}
                    className="px-2.5 py-1 rounded-lg border border-[#CFD9BF] hover:border-[#183B2B] text-[#20231F] font-semibold flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Prev / Next Step Controls */}
      <div className="flex items-center justify-between pt-2 border-t border-[#D6E1C4]">
        <button
          type="button"
          onClick={() => onStepChange(Math.max(1, activeStep - 1))}
          disabled={activeStep === 1}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#183B2B] disabled:opacity-40 disabled:cursor-not-allowed hover:underline"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Previous
        </button>
        <button
          type="button"
          onClick={() => onStepChange(Math.min(5, activeStep + 1))}
          disabled={activeStep === 5}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#183B2B] disabled:opacity-40 disabled:cursor-not-allowed hover:underline"
        >
          {activeStep === 5 ? 'Ready to order' : `Next: ${STEPS[activeStep]?.label}`}
          {activeStep < 5 && <ChevronRight className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
};
