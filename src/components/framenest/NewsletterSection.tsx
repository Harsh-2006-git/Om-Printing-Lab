'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';

export const NewsletterSection: React.FC = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }
    setStatus('success');
    setMessage('Thanks for subscribing! Check your inbox for exclusive offers.');
    setEmail('');
  };

  return (
    <section className="relative w-full bg-[#DCE8C8] border-t border-[#CDDDB6] overflow-hidden">
      {/* Decorative gift image anchored to outer section right edge */}
      <div
        className="hidden xl:block pointer-events-none select-none absolute right-0 top-0 bottom-0 w-[340px]"
        aria-hidden="true"
      >
        <img
          src="/images/framenest/newsletter-gift.jpg"
          alt=""
          loading="lazy"
          className="w-full h-full object-cover object-right opacity-95"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#DCE8C8] via-[#DCE8C8]/25 to-transparent" />
      </div>

      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-center gap-5 xl:pr-64">
          <div className="flex items-center gap-3.5 shrink-0">
            <Send className="w-8 h-8 text-[#183B2B] stroke-[1.6] shrink-0" />
            <div>
              <h3 className="font-heading text-base sm:text-lg font-bold text-[#183B2B] leading-tight">
                Stay Updated with Our Latest Offers
              </h3>
              <p className="text-xs text-[#3C5138] mt-0.5">
                Subscribe to our newsletter and get exclusive deals!
              </p>
            </div>
          </div>

          <div className="flex-1 max-w-md lg:ml-auto w-full">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder="Enter your email address"
                className="flex-1 h-11 px-4 text-xs bg-white text-[#20231F] placeholder-[#8A857C] rounded-lg border border-[#C6D5AE] focus:border-[#183B2B] outline-none"
              />
              <button
                type="submit"
                className="h-11 px-6 bg-[#183B2B] hover:bg-[#122D21] text-white text-xs font-semibold rounded-lg transition-colors shrink-0"
              >
                Subscribe
              </button>
            </form>
            {status === 'error' && (
              <p className="text-[11px] font-medium text-red-700 mt-1.5">{message}</p>
            )}
            {status === 'success' && (
              <p className="text-[11px] font-semibold text-[#183B2B] mt-1.5 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#315B3C]" />
                <span>{message}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
