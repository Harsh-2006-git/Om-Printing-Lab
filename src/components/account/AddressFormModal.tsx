'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  MapPin,
  Loader2,
  AlertCircle,
  Home,
  Briefcase,
  MapPinned,
  User,
  Phone,
  Building2,
  Navigation,
  Star,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { AddressLabel, UserAddress } from '@/types';
import { INDIAN_STATES } from '@/lib/pricing';

interface AddressFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<UserAddress, 'id'>) => Promise<{ success: boolean; error?: string }>;
  initialAddress?: UserAddress | null;
  defaultName?: string;
  defaultPhone?: string;
}

export const AddressFormModal: React.FC<AddressFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialAddress,
  defaultName = '',
  defaultPhone = '',
}) => {
  const [mounted, setMounted] = useState(false);
  const [label, setLabel] = useState<AddressLabel>('Home');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Maharashtra');
  const [postalCode, setPostalCode] = useState('');
  const [country] = useState('India');
  const [isDefault, setIsDefault] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    if (initialAddress) {
      setLabel(initialAddress.label);
      setFullName(initialAddress.fullName);
      setPhone(initialAddress.phone);
      setStreet(initialAddress.street);
      setLandmark(initialAddress.landmark || '');
      setCity(initialAddress.city);
      setState(initialAddress.state);
      setPostalCode(initialAddress.postalCode);
      setIsDefault(initialAddress.isDefault);
    } else {
      setLabel('Home');
      setFullName(defaultName);
      setPhone(defaultPhone);
      setStreet('');
      setLandmark('');
      setCity('');
      setState('Maharashtra');
      setPostalCode('');
      setIsDefault(false);
    }
    setError(null);
  }, [isOpen, initialAddress, defaultName, defaultPhone]);

  // Lock background page scroll cleanly while the popup is open
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter recipient full name.');
      return;
    }
    if (!/^[+]?[\d\s-]{10,16}$/.test(phone.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (street.trim().length < 5) {
      setError('Please enter complete flat/house number and street address.');
      return;
    }
    if (city.trim().length < 2) {
      setError('Please enter your city.');
      return;
    }
    if (!/^\d{6}$/.test(postalCode.trim())) {
      setError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }

    setIsSaving(true);
    const res = await onSubmit({
      label,
      fullName: fullName.trim(),
      phone: phone.trim(),
      street: street.trim(),
      landmark: landmark.trim(),
      city: city.trim(),
      state,
      postalCode: postalCode.trim(),
      country,
      isDefault,
    });
    setIsSaving(false);

    if (!res.success) {
      setError(res.error || 'Could not save address.');
      return;
    }
    onClose();
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[160] flex items-end sm:items-center justify-center p-0 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="address-modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0F241A]/55 backdrop-blur-[2px] touch-none"
        onClick={onClose}
      />

      {/* Fixed-Height Flex Dialog: Fixed Header + Scrollable Body + Fixed Footer */}
      <div className="relative z-10 w-full max-w-lg max-h-[90dvh] sm:max-h-[86vh] bg-white rounded-t-3xl sm:rounded-3xl border border-[#E2DDD3] shadow-2xl flex flex-col overflow-hidden">
        {/* Mobile grab indicator */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-[#F7FAF5] shrink-0">
          <span className="w-10 h-1 rounded-full bg-[#CBD6C5]" />
        </div>

        {/* ── FIXED HEADER ── */}
        <header className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#E5ECE0] bg-gradient-to-r from-[#F4F8F2] via-[#FAFBF9] to-[#EDF3E8] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#183B2B] text-white flex items-center justify-center shrink-0 shadow-sm">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3
                id="address-modal-title"
                className="text-[15px] sm:text-base font-extrabold text-[#183B2B] leading-tight truncate"
              >
                {initialAddress ? 'Edit Saved Address' : 'Add New Delivery Address'}
              </h3>
              <p className="text-[11px] text-[#5A5752] mt-0.5 truncate">
                Save details for fast one-tap selection at checkout
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white hover:bg-[#EDF2E9] border border-[#DCE4D5] text-[#4F4C46] hover:text-[#183B2B] flex items-center justify-center transition-colors shrink-0 shadow-sm"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* ── SCROLLABLE FORM BODY ── */}
        <form
          id="om-address-form"
          onSubmit={handleSave}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5 space-y-4 bg-white"
        >
          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Save Address As Selector */}
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E6A63] block mb-2">
              Save Address As
            </span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'Home' as const, icon: Home, sub: 'Personal' },
                { id: 'Work' as const, icon: Briefcase, sub: 'Office' },
                { id: 'Other' as const, icon: MapPinned, sub: 'Gift / Alt' },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = label === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLabel(opt.id)}
                    className={`py-2.5 px-2.5 rounded-2xl border flex items-center justify-center gap-1.5 text-xs font-bold transition-all ${
                      active
                        ? 'border-[#183B2B] bg-[#183B2B] text-white shadow-sm'
                        : 'border-[#E6E1D8] bg-[#FAF7F2] text-[#4F4C46] hover:border-[#C5D4BC] hover:bg-[#F3F8F0]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{opt.id}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 1: Contact Details */}
          <div className="rounded-2xl border border-[#EFEAE2] bg-[#FAF8F4]/70 p-3.5 sm:p-4 space-y-3">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#315B3C] flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              <span>Recipient Details</span>
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11.5px] font-semibold text-[#343833] block mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-[#8E8A82] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Harsh Manmode"
                    className="w-full h-10 bg-white border border-[#E2DDD3] focus:border-[#183B2B] focus:ring-2 focus:ring-[#183B2B]/10 rounded-xl pl-9 pr-3 text-[13px] sm:text-xs text-[#20231F] outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11.5px] font-semibold text-[#343833] block mb-1">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-[#8E8A82] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full h-10 bg-white border border-[#E2DDD3] focus:border-[#183B2B] focus:ring-2 focus:ring-[#183B2B]/10 rounded-xl pl-9 pr-3 text-[13px] sm:text-xs text-[#20231F] outline-none transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Delivery Location */}
          <div className="rounded-2xl border border-[#EFEAE2] bg-[#FAF8F4]/70 p-3.5 sm:p-4 space-y-3">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#315B3C] flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5" />
              <span>Delivery Location</span>
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-[11.5px] font-semibold text-[#343833] block mb-1">
                  Flat / House No., Building, Street <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Building2 className="w-3.5 h-3.5 text-[#8E8A82] absolute left-3 top-3 pointer-events-none" />
                  <textarea
                    required
                    rows={2}
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="House / Flat no., Society, Colony, Street"
                    className="w-full bg-white border border-[#E2DDD3] focus:border-[#183B2B] focus:ring-2 focus:ring-[#183B2B]/10 rounded-xl pl-9 pr-3 py-2.5 text-[13px] sm:text-xs text-[#20231F] outline-none transition-all resize-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11.5px] font-semibold text-[#343833] block mb-1">
                  Landmark <span className="text-[#8E8A82] font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Near Metro Station, School, or Temple"
                  className="w-full h-10 bg-white border border-[#E2DDD3] focus:border-[#183B2B] focus:ring-2 focus:ring-[#183B2B]/10 rounded-xl px-3.5 text-[13px] sm:text-xs text-[#20231F] outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11.5px] font-semibold text-[#343833] block mb-1">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Chhindwara"
                    className="w-full h-10 bg-white border border-[#E2DDD3] focus:border-[#183B2B] focus:ring-2 focus:ring-[#183B2B]/10 rounded-xl px-3.5 text-[13px] sm:text-xs text-[#20231F] outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="text-[11.5px] font-semibold text-[#343833] block mb-1">
                    PIN Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    inputMode="numeric"
                    maxLength={6}
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="6-digit PIN"
                    className="w-full h-10 bg-white border border-[#E2DDD3] focus:border-[#183B2B] focus:ring-2 focus:ring-[#183B2B]/10 rounded-xl px-3.5 font-mono text-[13px] sm:text-xs text-[#20231F] outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="text-[11.5px] font-semibold text-[#343833] block mb-1">
                    State <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full h-10 bg-white border border-[#E2DDD3] focus:border-[#183B2B] focus:ring-2 focus:ring-[#183B2B]/10 rounded-xl px-3 text-[13px] sm:text-xs text-[#20231F] outline-none transition-all"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11.5px] font-semibold text-[#343833] block mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    disabled
                    value={country}
                    className="w-full h-10 bg-[#EFEAE2]/70 border border-[#E2DDD3] rounded-xl px-3.5 text-[13px] sm:text-xs text-[#6E6A63] cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Styled Default Address Toggle Card */}
          <button
            type="button"
            onClick={() => setIsDefault((prev) => !prev)}
            className={`w-full p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-left transition-all ${
              isDefault
                ? 'bg-[#F3F8F0] border-[#183B2B]/45 ring-1 ring-[#183B2B]/10'
                : 'bg-[#FAF8F4] border-[#E6E1D8] hover:border-[#C5D4BC]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  isDefault ? 'bg-[#183B2B] text-white' : 'bg-white border border-[#E2DDD3] text-[#8E8A82]'
                }`}
              >
                <Star className={`w-4 h-4 ${isDefault ? 'fill-[#E9C46A] text-[#E9C46A]' : ''}`} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#183B2B] leading-tight">
                  Set as default delivery address
                </p>
                <p className="text-[10.5px] text-[#6E6A63]">
                  Auto-selected whenever you proceed to checkout
                </p>
              </div>
            </div>

            <span
              className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                isDefault
                  ? 'bg-[#183B2B] border-[#183B2B] text-white'
                  : 'bg-white border-[#C8C2B7]'
              }`}
            >
              {isDefault && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </span>
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[10.5px] text-[#77736D] pb-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Your delivery details are stored securely for Om Frames orders only.</span>
          </p>
        </form>

        {/* ── FIXED FOOTER ── */}
        <footer className="px-4 py-3 sm:px-6 sm:py-3.5 border-t border-[#E6E1D8] bg-[#FAF8F4] shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-xl text-xs font-bold text-[#4F4C46] bg-white hover:bg-[#EFEAE2] border border-[#DDD7CB] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="om-address-form"
              disabled={isSaving}
              className="h-10 px-5 rounded-xl text-xs font-bold bg-[#183B2B] hover:bg-[#122D21] text-white shadow-md shadow-[#183B2B]/15 inline-flex items-center justify-center gap-2 disabled:opacity-60 transition-colors"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{initialAddress ? 'Update Address' : 'Save Address'}</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
