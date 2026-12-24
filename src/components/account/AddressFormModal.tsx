'use client';

import React, { useState, useEffect } from 'react';
import { X, MapPin, Loader2, AlertCircle, Home, Briefcase, MapPinned } from 'lucide-react';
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

  if (!isOpen) return null;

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

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-3xl border border-[#E6E1D8] shadow-2xl overflow-hidden z-10 max-h-[92vh] overflow-y-auto">
        <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-[#FAF7F2]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#E8F0DB] text-[#183B2B] flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#20231F]">
                {initialAddress ? 'Edit Saved Address' : 'Add New Delivery Address'}
              </h3>
              <p className="text-[11px] text-gray-500">
                Save your address for faster one-click checkout
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-200 text-gray-500"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Address Label Selector */}
          <div>
            <span className="text-xs font-semibold text-gray-700 block mb-2">Address Type</span>
            <div className="flex gap-2">
              {[
                { id: 'Home' as const, icon: Home },
                { id: 'Work' as const, icon: Briefcase },
                { id: 'Other' as const, icon: MapPinned },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = label === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLabel(opt.id)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all ${
                      active
                        ? 'border-[#183B2B] bg-[#E8F0DB] text-[#183B2B]'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {opt.id}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                Recipient Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Harsh Manmode"
                className="w-full h-10 bg-[#FAF7F2] focus:bg-white border border-gray-200 focus:border-[#183B2B] rounded-xl px-3.5 text-xs outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full h-10 bg-[#FAF7F2] focus:bg-white border border-gray-200 focus:border-[#183B2B] rounded-xl px-3.5 text-xs outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                Flat / House No., Building, Street <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="Flat 402, Sunshine Heights, MG Road"
                className="w-full h-10 bg-[#FAF7F2] focus:bg-white border border-gray-200 focus:border-[#183B2B] rounded-xl px-3.5 text-xs outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                Landmark (Optional)
              </label>
              <input
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Near Metro Station / Temple"
                className="w-full h-10 bg-[#FAF7F2] focus:bg-white border border-gray-200 focus:border-[#183B2B] rounded-xl px-3.5 text-xs outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                City <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Mumbai"
                className="w-full h-10 bg-[#FAF7F2] focus:bg-white border border-gray-200 focus:border-[#183B2B] rounded-xl px-3.5 text-xs outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                State <span className="text-red-500">*</span>
              </label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full h-10 bg-[#FAF7F2] focus:bg-white border border-gray-200 focus:border-[#183B2B] rounded-xl px-3 text-xs outline-none"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                PIN Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, ''))}
                placeholder="400013"
                className="w-full h-10 bg-[#FAF7F2] focus:bg-white border border-gray-200 focus:border-[#183B2B] rounded-xl px-3.5 text-xs outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Country</label>
              <input
                type="text"
                disabled
                value={country}
                className="w-full h-10 bg-gray-100 border border-gray-200 rounded-xl px-3.5 text-xs text-gray-500 cursor-not-allowed"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-gray-700 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="w-4 h-4 rounded accent-[#183B2B]"
            />
            <span className="font-medium">Set as my default delivery address</span>
          </label>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#183B2B] hover:bg-[#122D21] text-white shadow-md shadow-[#183B2B]/15 flex items-center gap-2 disabled:opacity-60"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{initialAddress ? 'Update Address' : 'Save Address'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
