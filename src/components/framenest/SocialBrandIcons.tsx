import React from 'react';
import { Phone } from 'lucide-react';

export const InstagramLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <img
    src="/images/logos/instagram.svg"
    alt="Instagram"
    className={`${className} object-contain`}
    draggable={false}
  />
);

export const GoogleLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <img
    src="/images/logos/google.svg"
    alt="Google"
    className={`${className} object-contain`}
    draggable={false}
  />
);

export const YouTubeLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <img
    src="/images/logos/youtube.svg"
    alt="YouTube"
    className={`${className} object-contain`}
    draggable={false}
  />
);

export const PlaybookLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <img
    src="/images/logos/playbook.ico"
    alt="Playbook"
    className={`${className} object-contain rounded-[4px]`}
    draggable={false}
  />
);

export const WhatsAppLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <img
    src="/images/logos/whatsapp.svg"
    alt="WhatsApp"
    className={`${className} object-contain`}
    draggable={false}
  />
);

export const GmailLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <img
    src="/images/logos/gmail.svg"
    alt="Gmail"
    className={`${className} object-contain`}
    draggable={false}
  />
);

export const GoogleMapsLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <img
    src="/images/logos/google-maps.svg"
    alt="Google Maps"
    className={`${className} object-contain`}
    draggable={false}
  />
);

export const PhoneLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <span
    className={`${className} rounded-[24%] bg-[#0F766E] inline-flex items-center justify-center shrink-0`}
    aria-hidden="true"
  >
    <Phone className="w-[58%] h-[58%] text-white fill-white" />
  </span>
);
