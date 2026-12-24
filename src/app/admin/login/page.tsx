'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import { FrameNestLogo } from '@/components/framenest/FrameNestLogo';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/auth/me', { cache: 'no-store' })
      .then((res) => {
        if (res.ok) router.replace('/admin');
      })
      .catch(() => {})
      .finally(() => setIsChecking(false));
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Invalid admin email or password.');
        setIsLoading(false);
        return;
      }
      router.replace('/admin');
    } catch {
      setError('Network error. Please try again.');
      setIsLoading(false);
    }
  };

  if (isChecking) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#183B2B]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#E6E1D8] shadow-card overflow-hidden">
        {/* Top Forest Green Header */}
        <div className="bg-[#183B2B] text-white p-7 text-center">
          <div className="flex justify-center mb-4">
            <FrameNestLogo variant="light" />
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10.5px] font-bold uppercase tracking-widest text-[#E9A52D]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin Control Portal
          </span>
          <h1 className="font-heading text-xl font-bold mt-3">Studio Management Sign In</h1>
          <p className="text-xs text-[#C8D8CE] mt-1">
            Manage orders, payments, customers, products &amp; coupons
          </p>
        </div>

        {/* Form Body */}
        <div className="p-7 space-y-5">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#20231F] mb-1">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#77736D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="om.photography.2003@gmail.com"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#FAF7F2] focus:bg-white border border-[#E6E1D8] focus:border-[#183B2B] text-sm outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-[#20231F] mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#77736D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full h-11 pl-10 pr-10 rounded-xl bg-[#FAF7F2] focus:bg-white border border-[#E6E1D8] focus:border-[#183B2B] text-sm outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77736D] hover:text-[#183B2B]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 rounded-xl bg-[#183B2B] hover:bg-[#122D21] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isLoading ? 'Signing in...' : 'Sign In to Dashboard'}</span>
            </button>
          </form>

          <div className="pt-4 border-t border-[#EFEAE2] flex items-center justify-between text-xs text-[#77736D]">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-[#183B2B] font-medium">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Store
            </Link>
            <span className="text-[11px]">Secured HTTP-only session</span>
          </div>
        </div>
      </div>
    </div>
  );
}
