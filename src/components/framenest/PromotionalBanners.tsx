import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const PromotionalBanners: React.FC = () => {
  return (
    <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Banner 1: Pastel Green Special Offer */}
        <div className="group relative rounded-2xl overflow-hidden bg-[#DCE8C8] border border-[#D1DFBA] min-h-[215px] sm:min-h-[235px] flex items-center shadow-soft">
          <img
            src="/images/framenest/promo-deal.jpg"
            alt="Special Offer up to 40% off framed landscape photo"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover object-right group-hover:scale-[1.03] transition-transform duration-500"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#DCE8C8] via-[#DCE8C8]/92 to-transparent sm:w-3/4"
            aria-hidden="true"
          />
          <div className="relative z-10 p-7 sm:p-9 max-w-[65%]">
            <p className="text-base sm:text-lg font-medium text-[#2A3D29] leading-tight">
              Special Offer
            </p>
            <h3 className="font-heading text-2xl sm:text-[34px] font-extrabold text-[#183B2B] leading-tight mt-0.5 tracking-tight">
              Up to 40% OFF
            </h3>
            <p className="text-xs sm:text-sm font-medium text-[#315B3C] mt-1">
              on Selected Frames
            </p>
            <Link
              href="/collections"
              className="mt-5 inline-flex items-center gap-2 bg-[#183B2B] hover:bg-[#122D21] text-white text-xs font-semibold px-5 py-2.5 rounded-full transition-all shadow-soft"
            >
              <span>Shop the Deal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Banner 2: Warm Beige Custom Frame */}
        <div className="group relative rounded-2xl overflow-hidden bg-[#F2ECE2] border border-[#E6DFD3] min-h-[215px] sm:min-h-[235px] flex items-center shadow-soft">
          <img
            src="/images/framenest/promo-custom.jpg"
            alt="Create your own custom photo frame"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover object-right group-hover:scale-[1.03] transition-transform duration-500"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#F2ECE2] via-[#F2ECE2]/92 to-transparent sm:w-3/4"
            aria-hidden="true"
          />
          <div className="relative z-10 p-7 sm:p-9 max-w-[65%]">
            <p className="text-base sm:text-lg font-medium text-[#4A463E] leading-tight">
              Create Your Own
            </p>
            <h3 className="font-heading text-2xl sm:text-[34px] font-extrabold text-[#183B2B] leading-tight mt-0.5 tracking-tight">
              Custom Frame
            </h3>
            <p className="text-xs sm:text-sm font-medium text-[#5A554C] mt-1">
              Upload • Customize • Order
            </p>
            <Link
              href="/custom-frames"
              className="mt-5 inline-flex items-center gap-2 bg-[#183B2B] hover:bg-[#122D21] text-white text-xs font-semibold px-5 py-2.5 rounded-full transition-all shadow-soft"
            >
              <span>Start Customizing</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
