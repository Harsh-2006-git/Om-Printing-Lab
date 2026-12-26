'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ChevronUp,
  MapPin,
  Clock,
  Zap,
  ArrowUpRight,
} from 'lucide-react';
import { FrameNestLogo } from './FrameNestLogo';
import {
  InstagramLogo,
  GoogleLogo,
  YouTubeLogo,
  PlaybookLogo,
  WhatsAppLogo,
  GmailLogo,
  GoogleMapsLogo,
  PhoneLogo,
} from './SocialBrandIcons';

const MAPS_URL =
  'https://www.google.com/search?client=ms-android-xiaomi-rvo2b&sca_esv=598771579&sxsrf=ACQVn0-D-HT2u5mkksMuOOz7zgfWYIi8iA:1705402659306&q=om+photography+studio+umaria&ludocid=15290579333970816527&ibp=gwp;0,7&lsig=AB86z5WoWqUIwEp0XlGIRlX2IOa7&kgs=9f3f4c0e2129f922&shndl=-1&shem=lcsnce,lsp&source=sh/x/loc/act/m1/2&fbclid=PARlRTSAODu9tleHRuA2FlbQIxMQBzcnRjBmFwcF9pZA8xMjQwMjQ1NzQyODc0MTQAAafMKLMGpgkVXFGnHl9WDfB8Hsbk8gj1Cx7fNUL8ViaIB6PjBW8rcjryHSnYxA_aem_9mav3X1IKAYqLf86BLoKSQ#lpg=cid:CgIgAQ%3D%3D';

const WHATSAPP_URL =
  'https://wa.me/916265303386?text=Hi%20Om%20Photography,%20I%27d%20like%20to%20inquire%20about%20your%20services!';

const INSTA_URL =
  'https://www.instagram.com/om_photography_03?igsh=eWxqdmxkazBiczV3&utm_source=qr';

const YOUTUBE_URL =
  'https://m.youtube.com/@omphotographystudio.official?fbclid=PAZnRzaAODu_NleHRuA2FlbQIxMQBzcnRjBmFwcF9pZA8xMjQwMjQ1NzQyODc0MTQAAac9p8kszjJx8y0vAuXY93OJy0jVchfefxxybdYoADD-1rke0ziUeEv6WUcqAQ_aem_4oboO1MZffI7ucoZx3GI4A';

const PLAYBOOK_URL =
  'https://www.playbook.com/s/om-photography-studio/qaRvyLkianwVsDc7af7s9beB?fbclid=PAZnRzaAODvBZleHRuA2FlbQIxMQBzcnRjBmFwcF9pZA8xMjQwMjQ1NzQyODc0MTQAAadt_floTsP79qOiPtl_cqlNNvQjJ9FB1z4e0hreXr38Ha4nie0xD-bFL2QsrA_aem_536eCA57LsptfeKiZ_AtvQ';

export const FrameNestFooter: React.FC = () => {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <footer className="relative bg-[#143325] text-white mt-auto border-t border-[#244E3B]">
      {/* Subtle Top Accent Line */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#E9A52D]/60 to-transparent" />

      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-10 pt-7 sm:pt-8 pb-6 sm:pb-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-6">
          {/* Column 1: Brand + Socials */}
          <div className="lg:col-span-3 space-y-3.5 flex flex-col items-center text-center md:items-start md:text-left">
            <Link href="/" className="inline-block">
              <FrameNestLogo variant="light" compact />
            </Link>

            <div className="space-y-1">
              <p className="text-xs text-[#DCE6DF] leading-relaxed max-w-[260px]">
                Let&apos;s frame your dream moments — handcrafted frames &amp; heirloom albums.
              </p>
            </div>

            {/* Social Logos with Platform Name Below */}
            <div className="pt-0.5 w-full md:w-auto">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#9BB4A5] mb-2.5">
                Connect Socially
              </p>
              <div className="flex items-start justify-center md:justify-start gap-3">
                {[
                  { label: 'Instagram', href: INSTA_URL, Icon: InstagramLogo },
                  { label: 'Google', href: MAPS_URL, Icon: GoogleLogo },
                  { label: 'YouTube', href: YOUTUBE_URL, Icon: YouTubeLogo },
                  { label: 'Playbook', href: PLAYBOOK_URL, Icon: PlaybookLogo },
                ].map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="group flex flex-col items-center gap-1"
                  >
                    <span className="w-9 h-9 md:w-auto md:h-auto rounded-xl md:rounded-none bg-[#1C4231] md:bg-transparent border border-[#2C5B45] md:border-0 inline-flex items-center justify-center transition-transform duration-200 group-hover:scale-110 group-active:scale-95">
                      <Icon className="w-5 h-5 drop-shadow-sm" />
                    </span>
                    <span className="text-[9.5px] font-medium text-[#C4D6CB] group-hover:text-white transition-colors">
                      {label}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links (desktop/tablet only, hidden on mobile) */}
          <div className="hidden md:block lg:col-span-2">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-white mb-1.5">
              Quick Links
            </h4>
            <div className="w-6 h-[2px] bg-[#E9A52D] rounded-full mb-3.5" />
            <ul className="space-y-2 text-xs text-[#C4D6CB]">
              {[
                { label: 'Home', href: '/' },
                { label: 'Shop Frames', href: '/collections' },
                { label: 'Frame Catalog', href: '/catalog' },
                { label: 'Customize Studio', href: '/custom-frames' },
                { label: 'About Us', href: '/about' },
                { label: 'Contact Us', href: '/contact' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-white hover:translate-x-0.5 inline-block transition-all"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Customer Support (desktop/tablet only, hidden on mobile) */}
          <div className="hidden md:block lg:col-span-2">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-white mb-1.5">
              Support
            </h4>
            <div className="w-6 h-[2px] bg-[#E9A52D] rounded-full mb-3.5" />
            <ul className="space-y-2 text-xs text-[#C4D6CB]">
              {[
                { label: 'Help Center', href: '/contact' },
                { label: 'Track Order', href: '/account?tab=orders' },
                { label: 'Saved Addresses', href: '/account?tab=addresses' },
                { label: 'Payments', href: '/account?tab=payments' },
                { label: 'Return & Shipping', href: '/about' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-white hover:translate-x-0.5 inline-block transition-all"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Reach Our Studio (Compact Elevated Card Panel) */}
          <div className="md:col-span-2 lg:col-span-5 text-center md:text-left">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-white mb-1.5">
              Reach Our Studio
            </h4>
            <div className="w-6 h-[2px] bg-[#E9A52D] rounded-full mb-3.5 mx-auto md:mx-0" />

            <div className="grid grid-cols-2 gap-2 text-left">
              {/* WhatsApp */}
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2 sm:gap-3 p-2 sm:p-2.5 rounded-xl bg-[#1C4231] hover:bg-[#23523D] border border-[#2C5B45] transition-all"
              >
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 flex items-center justify-center shrink-0 p-1.5 shadow-sm">
                  <WhatsAppLogo className="w-full h-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11.5px] sm:text-xs font-bold text-white leading-tight truncate">
                    WhatsApp Us
                  </p>
                  <p className="text-[9.5px] sm:text-[10.5px] text-[#BDD0C5] mt-0.5 truncate">
                    Instant chat
                  </p>
                </div>
                <ArrowUpRight className="hidden sm:block w-3.5 h-3.5 text-[#89A596] group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
              </a>

              {/* Call Direct */}
              <a
                href="tel:+916265303386"
                className="group flex items-center gap-2 sm:gap-3 p-2 sm:p-2.5 rounded-xl bg-[#1C4231] hover:bg-[#23523D] border border-[#2C5B45] transition-all"
              >
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 flex items-center justify-center shrink-0 p-1.5 shadow-sm">
                  <PhoneLogo className="w-full h-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11.5px] sm:text-xs font-bold text-white leading-tight truncate">
                    Call Direct
                  </p>
                  <p className="text-[9.5px] sm:text-[10.5px] text-[#BDD0C5] mt-0.5 font-medium truncate">
                    +91 62653 03386
                  </p>
                </div>
                <ArrowUpRight className="hidden sm:block w-3.5 h-3.5 text-[#89A596] group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
              </a>

              {/* Email */}
              <a
                href="mailto:om.photography.2003@gmail.com"
                className="group flex items-center gap-2 sm:gap-3 p-2 sm:p-2.5 rounded-xl bg-[#1C4231] hover:bg-[#23523D] border border-[#2C5B45] transition-all"
              >
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 flex items-center justify-center shrink-0 p-1.5 shadow-sm">
                  <GmailLogo className="w-full h-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11.5px] sm:text-xs font-bold text-white leading-tight truncate">
                    Email Us
                  </p>
                  <p className="text-[9.5px] sm:text-[10.5px] text-[#BDD0C5] mt-0.5 truncate">
                    om.photography.2003@gmail.com
                  </p>
                </div>
                <ArrowUpRight className="hidden sm:block w-3.5 h-3.5 text-[#89A596] group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
              </a>

              {/* Studio Location */}
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2 sm:gap-3 p-2 sm:p-2.5 rounded-xl bg-[#1C4231] hover:bg-[#23523D] border border-[#2C5B45] transition-all"
              >
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 flex items-center justify-center shrink-0 p-1.5 shadow-sm">
                  <GoogleMapsLogo className="w-full h-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11.5px] sm:text-xs font-bold text-white flex items-center gap-1 leading-tight truncate">
                    <span className="truncate">Location</span>
                    <span className="hidden sm:inline text-[8.5px] font-extrabold bg-[#E9A52D] text-[#143325] px-1.5 py-[1px] rounded">
                      MAPS
                    </span>
                  </p>
                  <p className="text-[9.5px] sm:text-[10.5px] text-[#BDD0C5] mt-0.5 truncate">
                    Purana Bus Stand, Umaria
                  </p>
                </div>
                <ArrowUpRight className="hidden sm:block w-3.5 h-3.5 text-[#89A596] group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
              </a>
            </div>

            {/* Studio Hours & Response Time Pill Strip */}
            <div className="mt-2.5 flex flex-wrap items-center justify-center md:justify-start gap-2 text-[10.5px]">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0F281C] border border-[#244E3B] text-[#C8D8CE]">
                <Clock className="w-3 h-3 text-[#E9A52D]" />
                <span>
                  <strong className="text-white">Hours:</strong> 10:00 AM – 8:00 PM
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0F281C] border border-[#244E3B] text-[#C8D8CE]">
                <Zap className="w-3 h-3 text-[#4ADE80]" />
                <span>
                  <strong className="text-white">Reply:</strong> Under 1 Hour
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-6 pt-4 border-t border-[#244E3B] flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-[11px] text-[#9BB4A5]">
          <p className="leading-relaxed">
            © 2026 <strong className="text-white font-semibold">Om Frames</strong> · OM PHOTOGRAPHY. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-1.5 text-[10.5px] sm:text-[11px] text-[#BDD0C5]">
            <MapPin className="w-3.5 h-3.5 text-[#E9A52D] shrink-0" />
            <span>Handcrafted in Umaria, Madhya Pradesh, India</span>
          </p>
        </div>
      </div>

      {/* Clean Floating Scroll-to-Top Button */}
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="fixed bottom-5 right-5 z-40 w-10 h-10 rounded-full bg-[#183B2B] hover:bg-[#24523D] text-white border border-[#3B6D55] shadow-lg flex items-center justify-center transition-all"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
      )}
    </footer>
  );
};
