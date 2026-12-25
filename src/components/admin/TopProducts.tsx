'use client';

import React from 'react';
import { Trophy, ArrowRight } from 'lucide-react';

interface TopProductItem {
  id: string;
  name: string;
  sold: number;
  image: string;
  share: number;
}

interface TopProductsProps {
  products: TopProductItem[];
  onViewAll: () => void;
}

export const TopProducts: React.FC<TopProductsProps> = ({ products, onViewAll }) => {
  return (
    <div className="bg-white rounded-2xl border border-[#EAE5DC] px-4 py-3.5 shadow-[0_1px_6px_rgba(22,75,54,0.03)] flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5">
          <Trophy className="w-4 h-4 text-[#D98E2B]" />
          <h3 className="text-[14px] font-bold text-[#252525]">Top Products</h3>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#164B36] hover:underline"
        >
          <span>View All</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {products.length === 0 ? (
        <p className="text-xs text-[#77736D] py-6 text-center">No product data yet.</p>
      ) : (
        <div className="space-y-2.5 flex-1 flex flex-col justify-center">
          {products.map((p) => {
            const isCutout = p.image.startsWith('/images/frames/');
            return (
              <div key={p.id} className="flex items-center gap-2.5">
                <div
                  className={`w-8 h-8 rounded-lg border border-[#EAE5DC] shrink-0 overflow-hidden ${
                    isCutout ? 'bg-white p-0.5' : 'bg-[#F5F2EC]'
                  }`}
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    className={`w-full h-full ${isCutout ? 'object-contain' : 'object-cover'}`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 text-[11.5px] mb-1">
                    <span className="font-semibold text-[#252525] truncate">{p.name}</span>
                    <span className="text-[10.5px] text-[#77736D] font-medium shrink-0">
                      {p.sold} sold
                    </span>
                  </div>
                  <div className="h-[5px] w-full bg-[#EFEAE2] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#164B36] rounded-full transition-all duration-500"
                      style={{ width: `${p.share}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
