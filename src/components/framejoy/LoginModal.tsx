'use client';

import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { AuthForm } from '@/components/auth/AuthForm';
import { FrameNestLogo } from '@/components/framenest/FrameNestLogo';

interface LoginModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen: propIsOpen, onClose: propOnClose }) => {
  const { isLoginModalOpen, closeLoginModal, loginModalMode, user } = useAuth();
  const [isSuccess, setIsSuccess] = useState(false);

  const open = propIsOpen !== undefined ? propIsOpen : isLoginModalOpen;
  const handleClose = () => {
    setIsSuccess(false);
    if (propOnClose) {
      propOnClose();
    } else {
      closeLoginModal();
    }
  };

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const handleAuthSuccess = () => {
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      handleClose();
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={handleClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden z-10 animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-[#183B2B] to-[#315B3C] p-6 text-white relative">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close login modal"
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="mb-3 pr-8">
            <FrameNestLogo variant="light" compact />
          </div>
          <h2 id="login-modal-title" className="text-lg font-bold">
            {loginModalMode === 'register' ? 'Create your account' : 'Sign in to your account'}
          </h2>
          <p className="text-xs text-[#DCE8C8] mt-0.5">
            Track orders, save custom frame designs &amp; unlock member deals
          </p>
        </div>

        {/* Content */}
        <div className="p-6">
          {isSuccess ? (
            <div className="py-10 flex flex-col items-center justify-center text-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mb-3" />
              <h3 className="text-base font-bold text-[#20231F]">
                Welcome{user?.name ? `, ${user.name}` : ''}!
              </h3>
              <p className="text-xs text-gray-500 mt-1">You are now signed in to Om Frames.</p>
            </div>
          ) : (
            <AuthForm
              key={loginModalMode}
              initialMode={loginModalMode}
              onSuccess={handleAuthSuccess}
              compact
            />
          )}

          <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-center gap-2 text-[11px] text-gray-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Encrypted authentication with Google &amp; email/password.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
