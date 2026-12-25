'use client';

import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { DateRangeKey, SalesPoint } from '@/lib/admin-analytics';

interface SalesChartProps {
  range: DateRangeKey;
  onRangeChange: (range: DateRangeKey) => void;
  series: Record<DateRangeKey, SalesPoint[]>;
}

const RANGES: DateRangeKey[] = ['7D', '30D', '3M', '1Y'];

function formatCurrencyAxis(val: number): string {
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
  if (val >= 1000) return `₹${(val / 1000).toFixed(0)}k`;
  return `₹${val}`;
}

export const SalesChart: React.FC<SalesChartProps> = ({
  range,
  onRangeChange,
  series,
}) => {
  const data = series[range] || [];
  // Keep orders curve scaled below revenue so both lines stay proportional and readable
  const maxRev = Math.max(1, ...data.map((d) => d.revenue));
  const maxOrd = Math.max(1, ...data.map((d) => d.orders));
  const chartData = data.map((d) => ({
    ...d,
    ordersScaled: Number(((d.orders / maxOrd) * maxRev * 0.72).toFixed(2)),
  }));

  return (
    <div className="bg-white rounded-2xl border border-[#EAE5DC] px-4 py-3.5 shadow-[0_1px_6px_rgba(22,75,54,0.03)] flex flex-col h-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#164B36]" />
          <h3 className="text-[14px] font-bold text-[#252525]">Sales Overview</h3>
        </div>

        <div className="flex items-center gap-0.5 bg-[#F5F2EB] p-0.5 rounded-full">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onRangeChange(r)}
              className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold transition-all ${
                range === r
                  ? 'bg-[#164B36] text-white shadow-sm'
                  : 'text-[#5A5752] hover:text-[#164B36]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 text-[10.5px] font-medium text-[#5A5752] mb-1">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#164B36]" />
          Revenue
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#8BB896]" />
          Orders
        </span>
      </div>

      <div className="w-full h-[190px] flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#164B36" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#164B36" stopOpacity={0.01} />
              </linearGradient>
              <linearGradient id="ordGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8BB896" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#8BB896" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: '#77736D' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tickFormatter={formatCurrencyAxis}
              tick={{ fontSize: 10, fill: '#77736D' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0].payload as SalesPoint;
                return (
                  <div className="bg-white border border-[#E6E1D8] rounded-xl px-3.5 py-2.5 shadow-card text-xs">
                    <p className="font-bold text-[#164B36] text-sm">
                      ₹{row.revenue.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[11px] text-[#5A5752]">
                      {row.orders} {row.orders === 1 ? 'order' : 'orders'} · {label}
                    </p>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#164B36"
              strokeWidth={2.5}
              fill="url(#revGrad)"
              activeDot={{ r: 5, fill: '#164B36', stroke: '#fff', strokeWidth: 2 }}
            />
            <Area
              type="monotone"
              dataKey="ordersScaled"
              stroke="#8BB896"
              strokeWidth={2}
              fill="url(#ordGrad)"
              activeDot={{ r: 4, fill: '#8BB896', stroke: '#fff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
