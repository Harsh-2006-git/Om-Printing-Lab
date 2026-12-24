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
    <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-10">
      <div className="bg-[#E8F0DB] rounded-2xl border border-[#DCE6CB] py-5 px-4 sm:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-5 lg:divide-x lg:divide-[#CBD9B5]">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="flex items-center justify-center gap-3 px-3 sm:px-5"
              >
                <Icon className="w-7 h-7 text-[#183B2B] stroke-[1.6] shrink-0" />
                <div>
                  <h4 className="text-xs sm:text-[13px] font-bold text-[#183B2B] leading-tight">
                    {b.title}
                  </h4>
                  <p className="text-[11px] text-[#4C5E48] mt-0.5 leading-tight">{b.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
