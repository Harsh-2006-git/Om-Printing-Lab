'use client';

import React from 'react';
import {
  X,
  MapPin,
  Plus,
  Check,
  Home,
  Briefcase,
  MapPinned,
  Phone,
} from 'lucide-react';
import { UserAddress } from '@/types';

interface AddressPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  addresses: UserAddress[];
  selectedAddressId: string | null;
  onSelect: (addr: UserAddress) => void;
  onAddNew: () => void;
}

export const AddressPickerModal: React.FC<AddressPickerModalProps> = ({
  isOpen,
  onClose,
  addresses,
  selectedAddressId,
  onSelect,
  onAddNew,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[125] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="fixed inset-0 bg-black/55 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg bg-white rounded-3xl border border-[#E6E1D8] shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
        <div className="px-5 py-4 bg-[#FAF7F2] border-b border-[#EAE5DC] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#E8F0DB] text-[#183B2B] flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#20231F]">Choose Delivery Address</h3>
              <p className="text-[11px] text-[#77736D]">
                Tap any saved address or add a new one
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-full hover:bg-gray-200 text-gray-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-2.5 flex-1">
          {addresses.length === 0 ? (
            <div className="text-center py-8 space-y-2">
              <MapPin className="w-8 h-8 text-[#A39E95] mx-auto" />
              <p className="text-xs font-semibold text-[#5A5752]">
                No delivery address saved yet.
              </p>
              <p className="text-[11px] text-[#8E8A82]">
                Add your home or office address to continue checkout.
              </p>
            </div>
          ) : (
            addresses.map((addr) => {
              const isSelected = selectedAddressId === addr.id;
              const LabelIcon =
                addr.label === 'Work' ? Briefcase : addr.label === 'Other' ? MapPinned : Home;
              return (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => {
                    onSelect(addr);
                    onClose();
                  }}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'border-[#183B2B] bg-[#EEF6F0] ring-2 ring-[#183B2B]/15'
                      : 'border-[#E6E1D8] bg-white hover:border-[#183B2B]/50'
                  }`}
                >
                  <div className="space-y-1 text-xs min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-[#183B2B] bg-white px-2 py-0.5 rounded-full border border-[#DCE5CC]">
                        <LabelIcon className="w-3 h-3" />
                        {addr.label}
                      </span>
                      <span className="font-bold text-[#20231F]">{addr.fullName}</span>
                      {addr.isDefault && (
                        <span className="text-[9.5px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-[#5A5752] leading-snug">
                      {addr.street}
                      {addr.landmark ? `, ${addr.landmark}` : ''}, {addr.city}, {addr.state} –{' '}
                      <strong className="text-[#20231F]">{addr.postalCode}</strong>
                    </p>
                    <p className="text-[#77736D] text-[11px] flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {addr.phone}
                    </p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center mt-0.5 ${
                      isSelected
                        ? 'border-[#183B2B] bg-[#183B2B]'
                        : 'border-gray-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 text-white" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="p-4 border-t border-[#EFEAE2] bg-[#FAF7F2]">
          <button
            type="button"
            onClick={() => {
              onClose();
              onAddNew();
            }}
            className="w-full h-11 rounded-2xl bg-[#183B2B] hover:bg-[#122D21] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Delivery Address</span>
          </button>
        </div>
      </div>
    </div>
  );
};
