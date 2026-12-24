'use client';

import React from 'react';
import { Truck, ShieldCheck, RefreshCw, Award, Lock } from 'lucide-react';

const TRUST_ITEMS = [
  {
    icon: Truck,
    title: 'Free Delivery All Over India',
    description: 'Fast, trackable express shipping to 28,000+ PIN codes via BlueDart & Delhivery.',
  },
  {
    icon: ShieldCheck,
    title: 'Zero Breakage Guarantee',
    description: 'Packaged in multi-layer shockproof honeycomb boxes. Broken in transit? Replaced instantly.',
  },
  {
    icon: Award,
    title: '100% Archival Quality',
    description: 'FSC-certified seasoned timber and 12-color giclée printing that will never fade.',
  },
  {
    icon: RefreshCw,
    title: '7-Day Easy Returns',
    description: 'Not 100% delighted with your frame? Get hassle-free doorstep returns and full refund.',
  },
];

export const TrustFeatures: React.FC = () => {
  return (
    <section className="w-full bg-white py-12 border-t border-gray-100 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TRUST_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50/70 border border-gray-100 hover:border-[#7138C8]/20 hover:bg-[#F3EEFF]/40 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EFE8FC] text-[#7138C8] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#15172D] mb-1 leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
