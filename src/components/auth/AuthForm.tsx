'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, User, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { GoogleIcon } from './GoogleIcon';
import { GooglePopupButton } from './GooglePopupButton';

interface AuthFormProps {
  initialMode?: 'login' | 'register';
  onSuccess?: () => void;
  callbackUrl?: string;
  compact?: boolean;
}

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  OAuthAccountNotLinked:
    'This email is already registered with a different sign-in method.',
  AccessDenied: 'Google sign-in was cancelled or denied. Please try again.',
  OAuthCallback: 'Could not complete Google sign-in. Please verify your redirect URI configuration.',
  OAuthSignin: 'Unable to start Google sign-in. Please try again.',
  Configuration: 'Authentication server is misconfigured. Please check environment variables.',
  Default: 'Authentication failed. Please try again.',
};

export function getAuthErrorMessage(code?: string | null): string | null {
  if (!code) return null;
  return OAUTH_ERROR_MESSAGES[code] || code;
}

export const AuthForm: React.FC<AuthFormProps> = ({
  initialMode = 'login',
  onSuccess,
  callbackUrl,
  compact = false,
}) => {
  const { loginWithCredentials, registerWithCredentials, loginWithGoogle } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setError(null);
    setConfirmPassword('');
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setIsGoogleLoading(true);
    try {
      await loginWithGoogle(callbackUrl);
    } catch {
      setError('Unable to connect to Google Sign-In. Please try again.');
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'register') {
      const trimmedName = name.trim();
      if (trimmedName.length < 2) {
        setError('Please enter your full name (at least 2 characters).');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      setIsSubmitting(true);
      const res = await registerWithCredentials(trimmedName, trimmedEmail, password);
      setIsSubmitting(false);

      if (!res.success) {
        setError(res.error || 'Could not create your account. Please try again.');
        return;
      }

      onSuccess?.();
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    const res = await loginWithCredentials(trimmedEmail, password);
    setIsSubmitting(false);

    if (!res.success) {
      setError(res.error || 'Invalid email or password.');
      return;
    }

    onSuccess?.();
  };

  return (
    <div className="w-full">
      {/* Mode Switcher */}
      <div className="flex border border-gray-200 rounded-xl p-1 mb-5 bg-gray-50">
        <button
          type="button"
          onClick={() => switchMode('login')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            mode === 'login'
              ? 'bg-white text-[#183B2B] shadow-sm'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => switchMode('register')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            mode === 'register'
              ? 'bg-white text-[#183B2B] shadow-sm'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          Create Account
        </button>
      </div>

      {/* Google Sign-In (Domain-only popup via Google Identity Services — no redirect URI needed) */}
      {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? (
        <GooglePopupButton
          text={mode === 'register' ? 'signup_with' : 'continue_with'}
          onSuccess={() => onSuccess?.()}
          onError={(msg) => setError(msg)}
        />
      ) : (
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isGoogleLoading || isSubmitting}
          className="w-full h-11 px-4 bg-white border border-gray-300 hover:border-[#183B2B] hover:bg-[#F3F7EC] text-xs font-bold text-gray-700 rounded-xl transition-all flex items-center justify-center gap-3 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isGoogleLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#183B2B]" />
          ) : (
            <GoogleIcon className="w-4 h-4" />
          )}
          <span>{isGoogleLoading ? 'Redirecting to Google...' : 'Continue with Google'}</span>
        </button>
      )}

      {/* Divider */}
      <div className={`flex items-center gap-3 ${compact ? 'my-4' : 'my-5'}`}>
        <div className="flex-grow border-t border-gray-200" />
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
          Or with email
        </span>
        <div className="flex-grow border-t border-gray-200" />
      </div>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Email / Password Form */}
      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        {mode === 'register' && (
          <div>
            <label
              htmlFor={compact ? 'modal-auth-name' : 'page-auth-name'}
              className="block text-xs font-semibold text-gray-700 mb-1"
            >
              Full Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id={compact ? 'modal-auth-name' : 'page-auth-name'}
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full h-11 pl-10 pr-3.5 text-sm bg-[#FAF7F2] focus:bg-white rounded-xl border border-gray-200 focus:border-[#183B2B] focus:ring-2 focus:ring-[#183B2B]/10 outline-none transition-all text-[#20231F]"
              />
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor={compact ? 'modal-auth-email' : 'page-auth-email'}
            className="block text-xs font-semibold text-gray-700 mb-1"
          >
            Email Address <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id={compact ? 'modal-auth-email' : 'page-auth-email'}
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full h-11 pl-10 pr-3.5 text-sm bg-[#FAF7F2] focus:bg-white rounded-xl border border-gray-200 focus:border-[#183B2B] focus:ring-2 focus:ring-[#183B2B]/10 outline-none transition-all text-[#20231F]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={compact ? 'modal-auth-password' : 'page-auth-password'}
            className="block text-xs font-semibold text-gray-700 mb-1"
          >
            Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id={compact ? 'modal-auth-password' : 'page-auth-password'}
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
              minLength={mode === 'register' ? 8 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'}
              className="w-full h-11 pl-10 pr-10 text-sm bg-[#FAF7F2] focus:bg-white rounded-xl border border-gray-200 focus:border-[#183B2B] focus:ring-2 focus:ring-[#183B2B]/10 outline-none transition-all text-[#20231F]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mode === 'register' && (
          <div>
            <label
              htmlFor={compact ? 'modal-auth-confirm-password' : 'page-auth-confirm-password'}
              className="block text-xs font-semibold text-gray-700 mb-1"
            >
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id={compact ? 'modal-auth-confirm-password' : 'page-auth-confirm-password'}
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full h-11 pl-10 pr-10 text-sm bg-[#FAF7F2] focus:bg-white rounded-xl border border-gray-200 focus:border-[#183B2B] focus:ring-2 focus:ring-[#183B2B]/10 outline-none transition-all text-[#20231F]"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting || isGoogleLoading}
          className="w-full h-11 bg-[#183B2B] hover:bg-[#122D21] text-white font-bold text-sm rounded-xl shadow-md shadow-[#183B2B]/15 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed mt-1"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
            </>
          ) : (
            <>
              <span>{mode === 'login' ? 'Sign In' : 'Create Free Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Footer Toggle Link */}
      <p className="text-center text-xs text-gray-500 mt-4">
        {mode === 'login' ? (
          <>
            Don&apos;t have an account?{' '}
            <button
              type="button"
              onClick={() => switchMode('register')}
              className="font-bold text-[#183B2B] hover:underline"
            >
              Sign up
            </button>
          </>
        ) : (
          <>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="font-bold text-[#183B2B] hover:underline"
            >
              Sign in
            </button>
          </>
        )}
      </p>
    </div>
  );
};
