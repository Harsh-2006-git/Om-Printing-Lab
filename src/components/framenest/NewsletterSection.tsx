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

      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4 sm:gap-5 xl:pr-64">
          <div className="flex items-start sm:items-center gap-3 sm:gap-3.5 shrink-0">
            <div className="w-10 h-10 sm:w-auto sm:h-auto rounded-xl sm:rounded-none bg-white/75 sm:bg-transparent border border-[#C6D5AE] sm:border-0 flex items-center justify-center shrink-0">
              <Send className="w-5 h-5 sm:w-8 sm:h-8 text-[#183B2B] stroke-[1.7] sm:stroke-[1.6] shrink-0" />
            </div>
            <div>
              <h3 className="font-heading text-[16px] sm:text-lg font-bold text-[#183B2B] leading-tight">
                Stay Updated with Our Latest Offers
              </h3>
              <p className="text-xs text-[#3C5138] mt-0.5 leading-snug">
                Subscribe to our newsletter and get exclusive deals!
              </p>
            </div>
          </div>

          <div className="flex-1 max-w-md lg:ml-auto w-full">
            <form onSubmit={handleSubmit} className="flex flex-row items-center gap-2 w-full">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder="Enter your email address"
                className="flex-1 min-w-0 h-11 px-3.5 sm:px-4 text-xs bg-white text-[#20231F] placeholder-[#8A857C] rounded-xl sm:rounded-lg border border-[#C6D5AE] focus:border-[#183B2B] outline-none shadow-sm sm:shadow-none"
              />
              <button
                type="submit"
                className="h-11 px-4 sm:px-6 bg-[#183B2B] hover:bg-[#122D21] text-white text-xs font-semibold rounded-xl sm:rounded-lg transition-colors shrink-0 whitespace-nowrap shadow-sm sm:shadow-none"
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
