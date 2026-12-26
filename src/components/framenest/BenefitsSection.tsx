import React from 'react';
import { Truck, ShieldCheck, Headphones, PackageCheck } from 'lucide-react';

const BENEFITS = [
  {
    icon: Truck,
    title: 'Free Shipping',
    subtitle: 'On Orders Above ₹999',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Payments',
    subtitle: '100% Secure & Reliable',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    subtitle: "We're Here to Help",
  },
  {
    icon: PackageCheck,
    title: 'Easy Returns',
    subtitle: 'Hassle-Free Returns',
  },
];

export const BenefitsSection: React.FC = () => {
  return (
    <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-10">
      <div className="bg-[#E8F0DB] rounded-2xl border border-[#DCE6CB] p-3 sm:p-4 lg:py-5 lg:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 lg:gap-0 lg:gap-y-5 lg:divide-x lg:divide-[#CBD9B5]">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="flex flex-col lg:flex-row items-center justify-center text-center lg:text-left gap-2 lg:gap-3 bg-white/80 lg:bg-transparent rounded-xl lg:rounded-none border border-[#D4E2BE] lg:border-0 p-3 lg:py-0 lg:px-5"
              >
                <div className="w-9 h-9 lg:w-auto lg:h-auto rounded-full lg:rounded-none bg-[#E8F0DB] lg:bg-transparent flex items-center justify-center shrink-0">
                  <Icon className="w-[18px] h-[18px] lg:w-7 lg:h-7 text-[#183B2B] stroke-[1.8] lg:stroke-[1.6]" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-[12px] lg:text-[13px] font-bold text-[#183B2B] leading-tight whitespace-nowrap">
                    {b.title}
                  </h4>
                  <p className="text-[10.5px] lg:text-[11px] text-[#4C5E48] mt-0.5 leading-snug">
                    {b.subtitle}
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
