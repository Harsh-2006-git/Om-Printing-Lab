'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ShieldCheck, Mail, Check } from 'lucide-react';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer className="bg-[#080808] border-t border-[#292929] pt-20 pb-12 text-[#858585] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Newsletter & Atelier Invitation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-16 border-b border-[#222222]">
          <div className="lg:col-span-7">
            <span className="font-mono text-xs uppercase tracking-widest text-lime mb-2 block">
              // Join The Collectors Circle
            </span>
            <h3 className="font-editorial text-4xl sm:text-5xl md:text-6xl uppercase tracking-tight text-[#F5F5F0] mb-4">
              RECEIVE PRIVATE <br />
              <span className="text-lime">ATELIER</span> EDITIONS<span className="text-[#F04423]">.</span>
            </h3>
            <p className="text-sm font-sans text-[#858585] max-w-lg">
              Subscribers receive seasonal invitations to rare timber drops, limited edition giclée portfolios, and exclusive curation insights.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-end">
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="collector@domain.com"
                required
                className="w-full bg-[#111111] border border-[#333] px-4 py-3.5 text-xs font-mono text-[#F5F5F0] placeholder-[#555] focus:border-lime outline-none"
              />
              <button
                type="submit"
                className="bg-lime text-[#080808] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider hover:bg-white transition-colors shrink-0"
              >
                {subscribed ? 'Subscribed' : 'Join'}
              </button>
            </form>
            {subscribed && (
              <p className="text-[11px] font-mono text-lime mt-2 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Welcome to the Om Atelier collector dispatch.
              </p>
            )}
          </div>
        </div>

        {/* Links Navigation Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-16 border-b border-[#222222] text-xs font-mono">
          <div>
            <h5 className="font-bold uppercase text-[#F5F5F0] mb-4 tracking-wider">
              Collections
            </h5>
            <ul className="space-y-2.5">
              <li>
                <Link href="/collections?category=wooden" className="hover:text-lime transition-colors">
                  01. Nordic Oak & Hardwood
                </Link>
              </li>
              <li>
                <Link href="/collections?category=minimalist" className="hover:text-lime transition-colors">
                  02. Monolith Matte Black
                </Link>
              </li>
              <li>
                <Link href="/collections?category=golden" className="hover:text-lime transition-colors">
                  03. Florentine Gilded Leaf
                </Link>
              </li>
              <li>
                <Link href="/collections?category=canvas" className="hover:text-lime transition-colors">
                  04. Floating Canvas Linen
                </Link>
              </li>
              <li>
                <Link href="/collections?category=gallery-wall" className="hover:text-lime transition-colors">
                  05. Curated Gallery Sets
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold uppercase text-[#F5F5F0] mb-4 tracking-wider">
              Interactive Tools
            </h5>
            <ul className="space-y-2.5">
              <li>
                <Link href="/custom-frames" className="text-lime hover:text-white transition-colors font-bold">
                  ★ 3D Frame Customizer Studio
                </Link>
              </li>
              <li>
                <Link href="/custom-frames" className="hover:text-lime transition-colors">
                  AR Room Wall Preview
                </Link>
              </li>
              <li>
                <Link href="/printing-lab" className="hover:text-lime transition-colors">
                  Print Paper Substrate Guide
                </Link>
              </li>
              <li>
                <Link href="/custom-frames" className="hover:text-lime transition-colors">
                  Bespoke Dimensions Calculator
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold uppercase text-[#F5F5F0] mb-4 tracking-wider">
              Atelier & Lab
            </h5>
            <ul className="space-y-2.5">
              <li>
                <Link href="/about" className="hover:text-lime transition-colors">
                  Brand Heritage & Founders
                </Link>
              </li>
              <li>
                <Link href="/printing-lab" className="hover:text-lime transition-colors">
                  12-Color Giclée Process
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-lime transition-colors">
                  Sustainable FSC Wood Policy
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-lime transition-colors">
                  Museum Glazing Technology
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold uppercase text-[#F5F5F0] mb-4 tracking-wider">
              Portals & Services
            </h5>
            <ul className="space-y-2.5">
              <li>
                <Link href="/account" className="hover:text-lime transition-colors">
                  Customer Portal & Orders
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-lime transition-colors">
                  Saved Custom Designs
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-[#F04423] hover:text-white transition-colors">
                  Atelier Admin Dashboard
                </Link>
              </li>
              <li>
                <span className="text-[#555] block pt-2">
                  Emergency Support: studio@omatelier.art
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Monumental Editorial Watermark */}
        <div className="py-12 border-b border-[#222222] select-none">
          <div className="font-editorial-tight text-6xl sm:text-8xl md:text-9xl lg:text-[11rem] text-[#141414] leading-none tracking-tightest uppercase text-center hover:text-[#1a1a1a] transition-colors">
            OM ATELIER<span className="text-lime">.</span>
          </div>
        </div>

        {/* Bottom Bar & Status */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono text-[#666]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-lime animate-pulse" />
            <span>Studio Operational · All 12 Pigment Units Calibrated</span>
          </div>

          <p>© 2026 OM ATELIER FRAMES & FINE ART PRINTING. ALL RIGHTS RESERVED.</p>

          <div className="flex gap-4">
            <span className="text-[#858585]">Razorpay Secure</span>
            <span className="text-[#858585]">Wilhelm Certified</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

