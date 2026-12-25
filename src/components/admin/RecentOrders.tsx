'use client';

import React from 'react';
import { ShoppingCart, ArrowRight } from 'lucide-react';
import { Order } from '@/types';

interface RecentOrdersProps {
  orders: Order[];
  onViewAll: () => void;
  onSelectOrder: (order: Order) => void;
}

export const RecentOrders: React.FC<RecentOrdersProps> = ({
  orders,
  onViewAll,
  onSelectOrder,
}) => {
  const recent = orders.slice(0, 5);

  const badgeStyle = (status: Order['status']) => {
    if (status === 'Delivered') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'Shipped') return 'bg-sky-50 text-sky-700 border-sky-200';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  return (
    <div className="bg-white rounded-2xl border border-[#EAE5DC] px-4 py-3.5 shadow-[0_1px_6px_rgba(22,75,54,0.03)] flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5">
          <ShoppingCart className="w-4 h-4 text-[#164B36]" />
          <h3 className="text-[14px] font-bold text-[#252525]">Recent Orders</h3>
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

      {recent.length === 0 ? (
        <p className="text-xs text-[#77736D] py-6 text-center">
          No orders yet — new orders will appear here live.
        </p>
      ) : (
        <div className="divide-y divide-[#F2EEE6] flex-1">
          {recent.map((order) => {
            const img = order.items[0]?.image || '/images/frames/walnut-front.jpg';
            const isCutout = img.startsWith('/images/frames/');
            return (
              <button
                key={order.id}
                type="button"
                onClick={() => onSelectOrder(order)}
                className="w-full py-2 flex items-center justify-between gap-2 hover:bg-[#FAF8F4] -mx-1 px-1 rounded-xl transition-colors text-left"
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <div
                    className={`w-8 h-8 rounded-lg border border-[#EAE5DC] shrink-0 overflow-hidden ${
                      isCutout ? 'bg-white p-0.5' : 'bg-[#F5F2EC]'
                    }`}
                  >
                    <img
                      src={img}
                      alt={order.id}
                      className={`w-full h-full ${isCutout ? 'object-contain' : 'object-cover'}`}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-[#252525] truncate leading-tight">
                      #{order.id.replace(/^ORD-/, 'OF-').replace(/-OF$/, '')}
                    </p>
                    <p className="text-[10px] text-[#77736D] truncate leading-tight mt-0.5">
                      {order.customer.fullName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${badgeStyle(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                  <span className="text-[11.5px] font-extrabold text-[#252525] min-w-[34px] text-right">
                    ₹{order.total.toLocaleString('en-IN')}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
