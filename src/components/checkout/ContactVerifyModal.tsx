'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Mail,
  Phone,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Send,
} from 'lucide-react';
import { GooglePopupButton } from '@/components/auth/GooglePopupButton';

interface ContactVerifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialEmail: string;
  initialPhone: string;
  isEmailAlreadyVerified: boolean;
  verifiedEmail?: string;
  onSave: (data: { phone: string; email: string; verified: boolean }) => Promise<void> | void;
  onGoogleVerified: () => Promise<void> | void;
}

export const ContactVerifyModal: React.FC<ContactVerifyModalProps> = ({
  isOpen,
  onClose,
  initialEmail,
  initialPhone,
  isEmailAlreadyVerified,
  verifiedEmail,
  onSave,
  onGoogleVerified,
}) => {
  const [phone, setPhone] = useState(initialPhone);
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [localVerifiedEmail, setLocalVerifiedEmail] = useState(
    isEmailAlreadyVerified ? (verifiedEmail || initialEmail).toLowerCase() : ''
  );
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPhone(initialPhone);
    setEmail(initialEmail);
    setOtp('');
    setOtpSent(false);
    setError(null);
    setStatusMsg(null);
    setLocalVerifiedEmail(
      isEmailAlreadyVerified ? (verifiedEmail || initialEmail).toLowerCase() : ''
    );
  }, [isOpen, initialEmail, initialPhone, isEmailAlreadyVerified, verifiedEmail]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  if (!isOpen) return null;

  const cleanEmail = email.trim().toLowerCase();
  const isCurrentEmailVerified = Boolean(cleanEmail && localVerifiedEmail === cleanEmail);

  const handleSendOtp = async () => {
    setError(null);
    setStatusMsg(null);
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address first.');
      return;
    }

    setIsSending(true);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Could not send OTP.');
        return;
      }
      setOtpSent(true);
      setCooldown(30);
      setStatusMsg(`6-digit OTP sent to ${cleanEmail}`);
    } catch {
      setError('Network error while sending OTP.');
    } finally {
      setIsSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError(null);
    setStatusMsg(null);
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Enter the 6-digit OTP code from your email.');
      return;
    }

    setIsVerifying(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, otp: otp.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Invalid OTP code.');
        return;
      }
      setLocalVerifiedEmail(data.verifiedEmail || cleanEmail);
      setOtpSent(false);
      setOtp('');
      setStatusMsg('Email verified successfully!');
    } catch {
      setError('Network error while verifying OTP.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^[+]?[\d\s-]{10,16}$/.test(phone.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!isCurrentEmailVerified) {
      setError('Please verify your email using OTP or Google Sign-In before continuing.');
      return;
    }

    setIsSaving(true);
    try {
      await onSave({ phone: phone.trim(), email: cleanEmail, verified: true });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="fixed inset-0 bg-black/55 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md bg-white rounded-3xl border border-[#E6E1D8] shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto">
        <div className="px-5 py-4 bg-[#183B2B] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-[#E9A52D]" />
            </div>
            <div>
              <h3 className="text-sm font-bold leading-tight">Verify Contact Details</h3>
              <p className="text-[11px] text-[#C8D8CE]">
                Required for order invoice &amp; courier updates
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-5 space-y-4">
          {error && (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          {statusMsg && (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Mobile Number */}
          <div>
            <label className="text-xs font-semibold text-[#20231F] block mb-1">
              Mobile Number <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Phone className="w-3.5 h-3.5 text-[#77736D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter 10-digit mobile number"
                className="w-full h-10 pl-9 pr-3.5 rounded-xl bg-[#FAF7F2] focus:bg-white border border-[#E6E1D8] focus:border-[#183B2B] text-xs outline-none"
              />
            </div>
          </div>

          {/* Email Verification Section */}
          <div className="space-y-2.5 pt-2 border-t border-[#EFEAE2]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#20231F]">
                Email Address <span className="text-red-500">*</span>
              </label>
              {isCurrentEmailVerified && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3 h-3" />
                  Verified
                </span>
              )}
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Mail className="w-3.5 h-3.5 text-[#77736D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setOtpSent(false);
                    setStatusMsg(null);
                  }}
                  placeholder="you@example.com"
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#FAF7F2] focus:bg-white border border-[#E6E1D8] focus:border-[#183B2B] text-xs outline-none"
                />
              </div>

              {!isCurrentEmailVerified && (
                <button
                  type="button"
                  disabled={isSending || cooldown > 0}
                  onClick={handleSendOtp}
                  className="h-10 px-3 rounded-xl bg-[#E8F0DB] hover:bg-[#D9E5C5] text-[#183B2B] text-[11px] font-bold whitespace-nowrap flex items-center gap-1 disabled:opacity-50"
                >
                  {isSending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3 h-3" />
                  )}
                  <span>{cooldown > 0 ? `${cooldown}s` : otpSent ? 'Resend' : 'Send OTP'}</span>
                </button>
              )}
            </div>

            {/* OTP Input Box */}
            {otpSent && !isCurrentEmailVerified && (
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                  className="flex-1 h-10 px-3.5 rounded-xl bg-white border border-[#183B2B] text-xs font-bold tracking-[0.25em] text-center outline-none"
                />
                <button
                  type="button"
                  disabled={isVerifying || otp.length !== 6}
                  onClick={handleVerifyOtp}
                  className="h-10 px-4 rounded-xl bg-[#183B2B] hover:bg-[#122D21] text-white text-xs font-bold disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isVerifying && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Verify
                </button>
              </div>
            )}

            {/* Divider + Google Sign-In option */}
            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-[#EFEAE2]" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-white px-2.5 text-[10px] font-bold uppercase tracking-wider text-[#8E8A82]">
                  Or verify instantly with Google
                </span>
              </div>
            </div>

            <GooglePopupButton
              text="continue_with"
              onSuccess={async () => {
                setStatusMsg('Signed in & verified with Google!');
                setError(null);
                await onGoogleVerified();
              }}
              onError={(msg) => setError(msg)}
            />
          </div>

          <button
            type="submit"
            disabled={isSaving || !isCurrentEmailVerified}
            className="w-full h-11 rounded-2xl bg-[#183B2B] hover:bg-[#122D21] disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Save &amp; Continue Checkout</span>
          </button>
        </form>
      </div>
    </div>
  );
};
