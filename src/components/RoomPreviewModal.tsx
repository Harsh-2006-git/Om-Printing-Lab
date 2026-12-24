'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { X, Upload, ZoomIn, ZoomOut, Move, RotateCcw, Check, Sparkles } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { FRAME_COLORS } from '@/data/materials';

export const RoomPreviewModal: React.FC = () => {
  const { roomPreviewConfig, closeRoomPreview } = useCart();
  const [roomImage, setRoomImage] = useState<string>(
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85'
  );
  const [scale, setScale] = useState(1.0);
  const [position, setPosition] = useState({ x: 0, y: -40 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!roomPreviewConfig) return null;

  const colorObj = FRAME_COLORS.find((c) => c.id === roomPreviewConfig.frameColor) || FRAME_COLORS[0];

  const handleRoomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setRoomImage(URL.createObjectURL(file));
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  return (
    <div className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex items-center justify-between bg-white rounded-2xl p-4 shadow-lg max-w-7xl mx-auto w-full">
        <div>
          <span className="text-[#7138C8] text-[11px] font-bold uppercase tracking-wider block">
            FrameJoy Wall Visualizer
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#15172D] tracking-tight">
            Preview on Your Wall
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleRoomUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-[#F3EEFF] hover:bg-[#EFE8FC] text-[#7138C8] px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-2 transition-all shadow-sm"
          >
            <Upload className="w-4 h-4 text-[#7138C8]" />
            <span className="hidden sm:inline">Upload Your Room Photo</span>
          </button>

          <button
            onClick={closeRoomPreview}
            className="p-2 rounded-xl text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div
        className="relative flex-grow max-w-7xl mx-auto w-full my-4 overflow-hidden rounded-3xl border border-white/20 bg-gray-900 shadow-2xl flex items-center justify-center select-none"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Background Room Photograph */}
        <div className="absolute inset-0 z-0">
          <Image
            src={roomImage}
            alt="Interior Living Wall"
            fill
            className="object-cover brightness-95"
            priority
          />
          <div className="absolute inset-0 bg-black/10 pointer-events-none" />
        </div>

        {/* Floating Movable & Scalable Frame */}
        <div
          onMouseDown={handleMouseDown}
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            cursor: isDragging ? 'grabbing' : 'grab',
          }}
          className="relative z-10 p-5 bg-white shadow-[0_30px_60px_rgba(0,0,0,0.45)] transition-transform duration-75 flex items-center justify-center border-4"
        >
          {/* Simulated Outer Moulding */}
          <div
            className="absolute inset-0 pointer-events-none border-[12px] shadow-inner"
            style={{ borderColor: colorObj.hex }}
          />

          {/* Photo Artwork */}
          <div className="relative w-[240px] h-[300px] overflow-hidden bg-white shadow-inner">
            <Image
              src={roomPreviewConfig.photoUrl || '/images/hero-banner-1-couple.jpg'}
              alt={roomPreviewConfig.photoFileName || 'FrameJoy Artwork'}
              fill
              className="object-cover"
            />
          </div>
        </div>

        {/* Floating Drag Hint */}
        <div className="absolute bottom-4 left-4 z-20 bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-gray-200 text-xs text-[#15172D] font-medium flex items-center gap-2 shadow-sm pointer-events-none">
          <Move className="w-3.5 h-3.5 text-[#7138C8]" />
          <span>Click & drag frame to reposition on wall</span>
        </div>
      </div>

      {/* Bottom Controls Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-lg max-w-7xl mx-auto w-full flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="text-xs font-bold text-gray-700">Zoom Size:</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setScale((s) => Math.max(0.5, s - 0.1))}
              className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-[#7138C8] min-w-[45px] text-center">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={() => setScale((s) => Math.min(2.0, s + 0.1))}
              className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setScale(1.0);
              setPosition({ x: 0, y: -40 });
            }}
            className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Position</span>
          </button>

          <button
            onClick={closeRoomPreview}
            className="px-6 py-2 rounded-xl bg-[#7138C8] hover:bg-[#5E2CA5] text-white text-xs font-bold transition-all shadow-md shadow-purple-500/20"
          >
            Done Previewing
          </button>
        </div>
      </div>
    </div>
  );
};
