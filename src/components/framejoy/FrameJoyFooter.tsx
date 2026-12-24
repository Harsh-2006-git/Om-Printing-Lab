'use client';

import React from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, 
  Phone, 
  Mail, 
  MapPin, 
  Heart, 
  Instagram, 
  Facebook, 
  Twitter 
} from 'lucide-react';

export const FrameJoyFooter: React.FC = () => {
  return (
    <footer className="w-full bg-[#FAF7F2] border-t border-gray-200/80 pt-14 pb-8 text-gray-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          
          {/* Brand Col */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 shrink-0">
                <img
                  src="/images/framejoy-logo.png"
                  alt="FrameJoy"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-extrabold text-2xl text-[#15172D] tracking-tight">
                Frame<span className="text-[#7138C8]">Joy</span>
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-sm mb-4">
              India's premier online photo framing and archival fine art printing laboratory. 
              Turning life's precious moments into handcrafted museum-quality home decor.
            </p>
            <div className="flex items-center gap-3">
              <a href="#" className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-600 hover:text-[#7138C8] transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-600 hover:text-[#7138C8] transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-600 hover:text-[#7138C8] transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-bold text-[#15172D] uppercase tracking-wider mb-4">
              Categories
            </h4>
            <ul className="space-y-2.5 text-xs font-medium">
              <li><Link href="/collections?category=wooden" className="hover:text-[#7138C8]">Photo Frames</Link></li>
              <li><Link href="/printing-lab" className="hover:text-[#7138C8]">Photo Prints</Link></li>
              <li><Link href="/collections?category=collage" className="hover:text-[#7138C8]">Collage Frames</Link></li>
              <li><Link href="/collections?category=canvas" className="hover:text-[#7138C8]">Canvas Prints</Link></li>
              <li><Link href="/collections?category=gallery-wall" className="hover:text-[#7138C8]">Wall Decor</Link></li>
              <li><Link href="/custom-frames" className="hover:text-[#7138C8]">Custom Frames Studio</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="text-xs font-bold text-[#15172D] uppercase tracking-wider mb-4">
              Help & Support
            </h4>
            <ul className="space-y-2.5 text-xs font-medium">
              <li><Link href="/about" className="hover:text-[#7138C8]">Track Your Order</Link></li>
              <li><Link href="/about" className="hover:text-[#7138C8]">Shipping Policy (All India)</Link></li>
              <li><Link href="/about" className="hover:text-[#7138C8]">7-Day Easy Returns</Link></li>
              <li><Link href="/about" className="hover:text-[#7138C8]">Zero Breakage Guarantee</Link></li>
              <li><Link href="/about" className="hover:text-[#7138C8]">Frame Size Guide</Link></li>
              <li><Link href="/about" className="hover:text-[#7138C8]">Contact WhatsApp Support</Link></li>
            </ul>
          </div>

          {/* Quick Contact & Assurances */}
          <div>
            <h4 className="text-xs font-bold text-[#15172D] uppercase tracking-wider mb-4">
              Direct Contact
            </h4>
            <ul className="space-y-3 text-xs">
              <li className="flex items-center gap-2 text-gray-700">
                <Phone className="w-4 h-4 text-[#7138C8]" />
                <span>+91 (022) 8900-FRAME</span>
              </li>
              <li className="flex items-center gap-2 text-gray-700">
                <Mail className="w-4 h-4 text-[#7138C8]" />
                <span>care@framejoy.in</span>
              </li>
              <li className="flex items-start gap-2 text-gray-700">
                <MapPin className="w-4 h-4 text-[#7138C8] shrink-0 mt-0.5" />
                <span>Framing Labs in Mumbai, Bengaluru & Delhi NCR</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Popular Cities in India */}
        <div className="py-4 border-t border-gray-200/60 text-[11px] text-gray-500 flex flex-wrap items-center gap-x-3 gap-y-1">
          <strong className="text-gray-700">Popular Delivery Cities:</strong>
          <span>Mumbai</span>•<span>Delhi NCR</span>•<span>Bengaluru</span>•<span>Hyderabad</span>•
          <span>Ahmedabad</span>•<span>Chennai</span>•<span>Kolkata</span>•<span>Pune</span>•
          <span>Jaipur</span>•<span>Surat</span>•<span>Lucknow</span>•<span>Chandigarh</span>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-gray-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© 2026 FrameJoy India Technologies Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <span className="font-semibold text-gray-700">100% Secure Payments:</span>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-white rounded border border-gray-200 text-[10px] font-bold text-[#7138C8]">UPI</span>
              <span className="px-2 py-0.5 bg-white rounded border border-gray-200 text-[10px] font-bold text-gray-700">GPay</span>
              <span className="px-2 py-0.5 bg-white rounded border border-gray-200 text-[10px] font-bold text-blue-600">PhonePe</span>
              <span className="px-2 py-0.5 bg-white rounded border border-gray-200 text-[10px] font-bold text-gray-800">RuPay</span>
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
};
