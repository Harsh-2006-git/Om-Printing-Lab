'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Tag, ChevronDown, Check, X } from 'lucide-react';
import { AVAILABLE_COUPONS } from '@/lib/pricing';

interface CouponInputBarProps {
  couponCode: string;
  couponLabel?: string;
  discountAmount: number;
  onApply: (code: string) => { success: boolean; message: string };
  onRemove: () => void;
}

export const CouponInputBar: React.FC<CouponInputBarProps> = ({
  couponCode,
  couponLabel,
  discountAmount,
  onApply,
  onRemove,
}) => {
  const [input, setInput] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ success: boolean; message: string } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const submitCode = (raw: string) => {
    const clean = raw.trim().toUpperCase();
    if (!clean) return;
    const res = onApply(clean);
    setFeedback(res);
    if (res.success) {
      setInput('');
      setDropdownOpen(false);
    }
  };

  // Custom non-default coupon applied
  if (couponCode && couponCode !== 'SAVE50') {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between h-10 bg-emerald-50 border border-emerald-200 rounded-xl px-3 text-xs">
          <span className="font-bold text-emerald-800 flex items-center gap-1.5 truncate">
            <Tag className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">
              {couponCode} ({couponLabel || `₹${discountAmount} OFF`} applied)
            </span>
          </span>
          <button
            type="button"
            onClick={() => {
              onRemove();
              setFeedback(null);
            }}
            className="text-emerald-700 hover:text-red-600 font-bold text-[11px] flex items-center gap-0.5 shrink-0 ml-2"
          >
            <X className="w-3.5 h-3.5" />
            Remove
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="relative space-y-1">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitCode(input);
        }}
        className="flex items-center h-10 bg-[#FAF7F2] focus-within:bg-white border border-[#C9D6B5] focus-within:border-[#183B2B] rounded-xl overflow-hidden transition-colors"
      >
        <Tag className="w-3.5 h-3.5 text-[#183B2B] ml-3 shrink-0" />
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value.toUpperCase())}
          onFocus={() => setDropdownOpen(true)}
          placeholder={
            couponCode === 'SAVE50'
              ? 'SAVE50 applied · enter or pick code'
              : 'Enter or select coupon code'
          }
          className="flex-1 min-w-0 h-full px-2.5 bg-transparent text-[11.5px] font-semibold uppercase text-[#20231F] placeholder:normal-case placeholder:font-medium placeholder:text-[#5A6A55] outline-none"
        />
        <button
          type="button"
          onClick={() => setDropdownOpen((p) => !p)}
          aria-label="Toggle available coupons"
          className="h-full px-2 text-[#315B3C] hover:text-[#183B2B] flex items-center justify-center shrink-0"
        >
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
          />
        </button>
        <button
          type="submit"
          className="h-full px-3.5 bg-[#183B2B] hover:bg-[#122D21] text-white text-[11.5px] font-bold transition-colors shrink-0"
        >
          Apply
        </button>
      </form>

      {dropdownOpen && (
        <div className="absolute left-0 right-0 top-[44px] z-30 bg-white rounded-xl border border-[#E6E1D8] shadow-card overflow-hidden">
          {AVAILABLE_COUPONS.map((c) => {
            const isApplied = couponCode === c.code;
            return (
              <button
                key={c.code}
                type="button"
                onClick={() => submitCode(c.code)}
                className="w-full px-3 py-2.5 text-left hover:bg-[#EEF6F0] flex items-center justify-between gap-2 text-xs transition-colors"
              >
                <div className="min-w-0">
                  <span className="font-extrabold text-[#183B2B]">{c.code}</span>
                  <span className="ml-1.5 font-bold text-emerald-700">{c.label}</span>
                  <p className="text-[10.5px] text-[#6E6A63] truncate">{c.description}</p>
                </div>
                {isApplied && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                    <Check className="w-3 h-3" />
                    Applied
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {feedback && (
        <p
          className={`text-[10.5px] font-medium px-1 ${
            feedback.success ? 'text-emerald-600' : 'text-red-500'
          }`}
        >
          {feedback.message}
        </p>
      )}
    </div>
  );
};
