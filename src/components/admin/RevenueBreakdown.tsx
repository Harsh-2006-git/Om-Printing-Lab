'use client';

import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';

interface BreakdownItem {
  name: string;
  value: number;
  pct: number;
  color: string;
}

interface RevenueBreakdownProps {
  items: BreakdownItem[];
}

export const RevenueBreakdown: React.FC<RevenueBreakdownProps> = ({ items }) => {
  return (
    <div className="bg-white rounded-2xl border border-[#EAE5DC] px-4 py-3.5 shadow-[0_1px_6px_rgba(22,75,54,0.03)] flex flex-col h-full">
      <div className="flex items-center gap-1.5 mb-2">
        <PieIcon className="w-4 h-4 text-[#164B36]" />
        <h3 className="text-[14px] font-bold text-[#252525]">Revenue Breakdown</h3>
      </div>

      <div className="flex items-center justify-between gap-3 flex-1">
        <div className="w-[108px] h-[108px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={items}
                dataKey="value"
                cx="50%"
                cy="50%"
                outerRadius={48}
                stroke="#fff"
                strokeWidth={2}
              >
                {items.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(val, name) => [
                  `₹${Number(val ?? 0).toLocaleString('en-IN')}`,
                  String(name ?? ''),
                ]}
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid #E6E1D8',
                  fontSize: 12,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 space-y-2.5 text-xs">
          {items.map((item) => (
            <div key={item.name} className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[#5A5752]">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                {item.name}
              </span>
              <span className="font-bold text-[#252525]">{item.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
