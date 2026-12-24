'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Phone, X, ArrowRight } from 'lucide-react';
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

export const FloatingContactButton: React.FC = () => {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    function handleKey(e: KeyboardEvent) {
      onKeyDown(e);
    }
    return () => window.removeEventListener('keydown', handleKey);
  }, [open]);

  // Show only on the landing page
  if (pathname !== '/') return null;

  return (
    <>
      {/* Fixed Floating Contact Button (bottom-left, compact) */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Contact Us"
        className="fixed left-3.5 sm:left-5 bottom-20 lg:bottom-5 z-40 group flex flex-col items-center gap-0.5 focus:outline-none print:hidden"
      >
        <span className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#0F766E] hover:bg-[#115E59] text-white shadow-[0_6px_16px_rgba(15,118,110,0.4)] flex items-center justify-center transition-transform duration-200 group-hover:scale-105 active:scale-95 ring-2 ring-white">
          <Phone className="w-[18px] h-[18px] sm:w-5 sm:h-5 text-white fill-white" />
          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#22C55E] border-[1.5px] border-white" />
        </span>
        <span className="px-1.5 py-[1px] rounded-full bg-white text-[#183B2B] text-[8px] font-extrabold tracking-wider uppercase shadow-sm border border-[#E6E1D8]">
          Contact
        </span>
      </button>

      {/* Contact Modal Card */}
      {open && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="floating-contact-title"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={() => setOpen(false)}
          />

          {/* Compact Modal */}
          <div className="relative z-10 w-full max-w-[360px] bg-white rounded-2xl shadow-2xl border border-[#E6E1D8] overflow-hidden animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
            {/* Header */}
            <div className="px-4 pt-4 pb-3 bg-[#FAFDFB] border-b border-[#E8EEEA]">
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#183B2B] text-white flex flex-col items-center justify-center shrink-0 shadow-sm">
                    <span className="font-serif text-sm font-bold leading-none">Om</span>
                    <span className="text-[4.5px] tracking-[0.12em] uppercase opacity-85">
                      Studio
                    </span>
                  </div>
                  <div>
                    <h2
                      id="floating-contact-title"
                      className="font-serif text-base font-bold tracking-wide text-[#183B2B] leading-tight"
                    >
                      OM PHOTO STUDIO
                    </h2>
                    <p className="text-[9px] font-semibold tracking-[0.14em] uppercase text-[#6E7771]">
                      Premium Photography · Om Frames
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close contact dialog"
                  className="w-7 h-7 rounded-full bg-[#EEF3EF] hover:bg-[#E0E8E2] text-[#183B2B] flex items-center justify-center transition-colors shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="mt-2.5 text-xs italic font-serif text-[#4C5851]">
                Let&apos;s turn your dream moments into timeless visual art.
              </p>
            </div>

            {/* Body */}
            <div className="p-4 space-y-2.5">
              {/* Top 2 Action Cards: WhatsApp & Call Direct */}
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group p-3 rounded-xl bg-[#EAFFEC] hover:bg-[#DCFAE0] border border-[#BBF7C3] flex flex-col items-center text-center transition-all"
                >
                  <span className="w-8 h-8 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
                    <WhatsAppLogo className="w-8 h-8" />
                  </span>
                  <span className="text-xs font-bold text-[#143325] leading-tight">
                    WhatsApp Us
                  </span>
                  <span className="text-[9.5px] text-[#4C6B53] mt-0.5">Instant reply</span>
                </a>

                <a
                  href="tel:+916265303386"
                  className="group p-3 rounded-xl bg-[#EDF2F0] hover:bg-[#E2EAE7] border border-[#CED9D5] flex flex-col items-center text-center transition-all"
                >
                  <span className="w-8 h-8 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
                    <PhoneLogo className="w-8 h-8" />
                  </span>
                  <span className="text-xs font-bold text-[#143325] leading-tight">
                    Call Direct
                  </span>
                  <span className="text-[9.5px] text-[#4C5C56] font-medium mt-0.5">
                    +91 62653 03386
                  </span>
                </a>
              </div>

              {/* Email Row */}
              <a
                href="mailto:om.photography.2003@gmail.com"
                className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#F4F7F5] hover:bg-[#EAF1EC] border border-[#DCE4DF] transition-all"
              >
                <span className="w-8 h-8 rounded-lg bg-white border border-[#DCE4DF] flex items-center justify-center shrink-0 p-1.5">
                  <GmailLogo className="w-full h-full" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-[#183B2B]">
                    Email Address
                  </span>
                  <span className="block text-[11.5px] text-[#4C5851] truncate">
                    om.photography.2003@gmail.com
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#6B7E74] group-hover:text-[#183B2B] group-hover:translate-x-0.5 transition-all shrink-0" />
              </a>

              {/* Reach Our Studio Row */}
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#F4F7F5] hover:bg-[#EAF1EC] border border-[#DCE4DF] transition-all"
              >
                <span className="w-8 h-8 rounded-lg bg-white border border-[#DCE4DF] flex items-center justify-center shrink-0 p-1.5">
                  <GoogleMapsLogo className="w-full h-full" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-[#183B2B]">
                    Reach Our Studio
                  </span>
                  <span className="block text-[11.5px] text-[#4C5851] truncate">
                    Purana Bus Stand, Station Rd, Umaria
                  </span>
                </div>
                <span className="px-1.5 py-0.5 rounded bg-[#E1EFE8] border border-[#C6DDD1] text-[8.5px] font-extrabold text-[#183B2B] tracking-wide shrink-0">
                  MAPS
                </span>
              </a>

              {/* Connect Socially — Real Logos with Platform Name Below */}
              <div className="pt-1">
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#7A847E] mb-2">
                  Connect Socially
                </p>
                <div className="grid grid-cols-4 gap-2">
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
                      <span className="inline-flex items-center justify-center transition-transform duration-150 group-hover:scale-110 group-active:scale-95">
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="text-[9.5px] font-medium text-[#44514A] group-hover:text-[#183B2B]">
                        {label}
                      </span>
                    </a>
                  ))}
                </div>
              </div>

              {/* Studio Hours & Response Time */}
              <div className="px-3 py-2.5 rounded-xl bg-[#F4F7F5] border border-[#DCE4DF] space-y-1 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[9.5px] font-bold uppercase tracking-wide text-[#5C6761]">
                    Studio Hours:
                  </span>
                  <span className="font-semibold text-[#183B2B]">10:00 AM – 8:00 PM (IST)</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[9.5px] font-bold uppercase tracking-wide text-[#5C6761]">
                    Response Time:
                  </span>
                  <span className="font-bold text-[#16A34A]">Under 1 Hour</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="py-2.5 px-4 bg-[#FAFDFB] border-t border-[#E8EEEA] text-center">
              <p className="text-[11px] font-extrabold tracking-[0.14em] text-[#183B2B]">
                OM PHOTOGRAPHY
              </p>
              <p className="text-[9.5px] text-[#7A847E]">© 2026. All Rights Reserved.</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
