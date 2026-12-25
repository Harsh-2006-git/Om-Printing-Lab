'use client';

import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { Users } from 'lucide-react';

interface UserInsightsProps {
  returningPct: number;
  newPct: number;
  returningCount: number;
  newCount: number;
}

export const UserInsights: React.FC<UserInsightsProps> = ({
  returningPct,
  newPct,
  returningCount,
  newCount,
}) => {
  const hasData = returningCount + newCount > 0;
  const chartData = hasData
    ? [
        { name: 'Returning Customers', value: returningCount || 0, color: '#164B36' },
        { name: 'New Customers', value: newCount || 0, color: '#9CC6A4' },
      ]
    : [{ name: 'No Customers', value: 1, color: '#EAE5DC' }];

  return (
    <div className="bg-white rounded-2xl border border-[#EAE5DC] px-4 py-3.5 shadow-[0_1px_6px_rgba(22,75,54,0.03)] flex flex-col h-full">
      <div className="flex items-center gap-1.5 mb-2">
        <Users className="w-4 h-4 text-[#164B36]" />
        <h3 className="text-[14px] font-bold text-[#252525]">User Insights</h3>
      </div>

      <div className="flex items-center justify-between gap-3 flex-1">
        <div className="relative w-[108px] h-[108px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                cx="50%"
                cy="50%"
                innerRadius={33}
                outerRadius={49}
                startAngle={90}
                endAngle={-270}
                stroke="none"
              >
                {chartData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(val, name) => [`${Number(val ?? 0)} users`, String(name ?? '')]}
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid #E6E1D8',
                  fontSize: 12,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
            <span className="text-[15px] font-extrabold text-[#164B36] leading-none">
              {hasData ? `${returningPct}%` : '—'}
            </span>
            <span className="text-[8px] font-semibold text-[#77736D] mt-0.5 leading-tight">
              Returning
              <br />
              Customers
            </span>
          </div>
        </div>

        <div className="flex-1 space-y-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-[#5A5752]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#9CC6A4] shrink-0" />
              New Customers
            </span>
            <span className="font-bold text-[#252525]">{newPct}%</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-[#5A5752]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#164B36] shrink-0" />
              Returning Customers
            </span>
            <span className="font-bold text-[#252525]">{returningPct}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
