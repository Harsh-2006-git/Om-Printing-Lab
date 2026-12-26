'use client';

import React, { useRef, useState } from 'react';
import { Move, ZoomIn, ZoomOut, RotateCw } from 'lucide-react';
import {
  CustomSizeOption,
  FrameColorOption,
  FrameDesignOption,
  MatColorOption,
} from '@/data/frameCustomizer';

interface LiveFramePreviewProps {
  photoSrc: string;
  isUploadedPhoto: boolean;
  design: FrameDesignOption;
  color: FrameColorOption;
  mat: MatColorOption;
  size: CustomSizeOption;
  zoom: number;
  rotation: number;
  pan: { x: number; y: number };
  onPanChange: (next: { x: number; y: number }) => void;
  onZoomChange?: (next: number) => void;
  onRotate?: () => void;
}

export const LiveFramePreview: React.FC<LiveFramePreviewProps> = ({
  photoSrc,
  isUploadedPhoto,
  design,
  color,
  mat,
  size,
  zoom,
  rotation,
  pan,
  onPanChange,
  onZoomChange,
  onRotate,
}) => {
  const dragStartRef = useRef<{ x: number; y: number; originX: number; originY: number } | null>(
    null
  );
  const [isDragging, setIsDragging] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    onPanChange({
      x: Math.max(-140, Math.min(140, dragStartRef.current.originX + dx)),
      y: Math.max(-140, Math.min(140, dragStartRef.current.originY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
    setIsDragging(false);
  };

  // Dynamic visual frame scale based on aspect ratio so it always looks balanced in the stage
  const frameWidth = size.id === '4x6' ? 245 : size.id === '5x7' ? 265 : size.id === '8x10' ? 285 : size.id === '12x18' ? 260 : 295;
  const frameHeight = Math.min(370, Math.round(frameWidth / size.aspectRatio));

  const grainBackground = color.woodGrain
    ? `repeating-linear-gradient(92deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 2px, transparent 2px, transparent 6px, rgba(0,0,0,0.08) 6px, rgba(0,0,0,0.08) 9px), linear-gradient(135deg, ${color.lightHex} 0%, ${color.hex} 48%, ${color.darkHex} 100%)`
    : `linear-gradient(135deg, ${color.lightHex} 0%, ${color.hex} 50%, ${color.darkHex} 100%)`;

  const padding = design.borderWidthPx;

  return (
    <div className="relative w-full h-full min-h-[310px] sm:min-h-[450px] rounded-2xl overflow-hidden flex flex-col items-center justify-center bg-gradient-to-b from-[#F4EFE6] via-[#EFE8DC] to-[#E6DEC9] select-none p-3 sm:p-5">
      {/* Subtle wall sunlight glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 22% 18%, rgba(255,250,235,0.75) 0%, transparent 55%), linear-gradient(to bottom, transparent 80%, rgba(118,86,52,0.22) 80%, rgba(102,72,42,0.34) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Wooden Shelf */}
      <div
        className="absolute inset-x-0 bottom-0 h-[19%] pointer-events-none border-t border-[#C49E72]/40"
        style={{
          background:
            'linear-gradient(180deg, #C7A074 0%, #B08759 42%, #976E43 100%)',
          boxShadow: 'inset 0 6px 14px rgba(255,245,220,0.22)',
        }}
        aria-hidden="true"
      />

      {/* Size & Live Badge */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5">
        <span className="px-2.5 py-1 rounded-full bg-white/90 border border-[#E6E1D8] text-[10px] font-bold text-[#183B2B] shadow-sm">
          Live Preview · {size.label}
        </span>
        {isUploadedPhoto && (
          <span className="px-2 py-1 rounded-full bg-[#183B2B] text-white text-[10px] font-semibold">
            Custom Photo
          </span>
        )}
      </div>

      {/* LAYERED FRAME RENDER (scaled neatly on narrow mobile so even large sizes fit comfortably) */}
      <div className="relative z-10 scale-[0.78] sm:scale-100 origin-center transition-transform duration-300">
      <div
        className="relative transition-all duration-300"
        style={{
          width: `${frameWidth}px`,
          height: `${frameHeight}px`,
          padding: `${padding}px`,
          backgroundImage: grainBackground,
          borderRadius: design.style === 'modern' ? '4px' : '2px',
          boxShadow:
            '0 22px 38px rgba(32, 24, 16, 0.34), 0 8px 14px rgba(32, 24, 16, 0.2), inset 0 1px 1px rgba(255,255,255,0.28), inset 0 -2px 4px rgba(0,0,0,0.32)',
        }}
      >
        {/* Subtle Inner Frame Bevel Lip */}
        <div
          className="w-full h-full relative"
          style={{
            boxShadow: 'inset 0 0 0 2px rgba(0,0,0,0.28), inset 0 2px 5px rgba(0,0,0,0.28)',
            backgroundColor: mat.isNone ? '#1F1F1D' : mat.hex,
            padding: `${mat.paddingPx}px`,
            transition: 'padding 250ms ease, background-color 250ms ease',
          }}
        >
          {/* Layer 1: Interactive Photo Slot */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`relative w-full h-full overflow-hidden touch-none ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            style={{
              boxShadow: mat.isNone
                ? 'none'
                : `inset 0 0 0 2px ${mat.bevelHex}, inset 0 2px 6px rgba(0,0,0,0.22)`,
            }}
            title="Drag to reposition photo"
          >
            <img
              src={photoSrc}
              alt="Custom framed preview"
              draggable={false}
              className="w-full h-full object-cover transition-transform duration-150 pointer-events-none"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${rotation}deg)`,
                transformOrigin: 'center center',
              }}
            />
            {/* Realistic subtle glass glare reflection */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(128deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.03) 34%, transparent 48%, rgba(255,255,255,0.08) 100%)',
              }}
            />
          </div>
        </div>
      </div>
      </div>

      {/* Interactive Hint + Quick Toolbar */}
      <div className="absolute bottom-3 z-20 flex items-center gap-1.5 bg-white/92 backdrop-blur-sm border border-[#E6E1D8] rounded-full px-3 py-1.5 shadow-soft text-[11px] text-[#20231F]">
        <Move className="w-3.5 h-3.5 text-[#315B3C]" />
        <span className="font-medium hidden sm:inline mr-1">Drag to pan</span>
        {onZoomChange && (
          <>
            <button
              type="button"
              onClick={() => onZoomChange(Math.max(1, Number((zoom - 0.15).toFixed(2))))}
              aria-label="Zoom out photo"
              className="p-1 rounded-full hover:bg-[#EAF1DF] text-[#183B2B]"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-semibold text-[10px] w-9 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => onZoomChange(Math.min(2.6, Number((zoom + 0.15).toFixed(2))))}
              aria-label="Zoom in photo"
              className="p-1 rounded-full hover:bg-[#EAF1DF] text-[#183B2B]"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </>
        )}
        {onRotate && (
          <button
            type="button"
            onClick={onRotate}
            aria-label="Rotate photo"
            className="p-1 rounded-full hover:bg-[#EAF1DF] text-[#183B2B] ml-0.5"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
