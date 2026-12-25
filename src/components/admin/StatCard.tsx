'use client';

import React from 'react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { ArrowUpRight } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  growth: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: 'mint' | 'orange' | 'sage' | 'pink';
  sparkData: { v: number }[];
  onClick?: () => void;
}

const TONE_STYLES = {
  mint: {
    bg: 'bg-[#EEF6F0]',
    border: 'border-[#DCECE1]',
    iconBg: 'bg-[#CBE5D3]',
    iconText: 'text-[#164B36]',
    stroke: '#164B36',
    fill: '#164B36',
    growthText: 'text-[#164B36]',
  },
  orange: {
    bg: 'bg-[#FDF4E7]',
    border: 'border-[#F4E3C9]',
    iconBg: 'bg-[#F8DFB7]',
    iconText: 'text-[#9A5B13]',
    stroke: '#D98E2B',
    fill: '#D98E2B',
    growthText: 'text-[#9A5B13]',
  },
  sage: {
    bg: 'bg-[#EFF5EA]',
    border: 'border-[#DCE8D3]',
    iconBg: 'bg-[#D3E5C5]',
    iconText: 'text-[#245A32]',
    stroke: '#2F7D46',
    fill: '#2F7D46',
    growthText: 'text-[#245A32]',
  },
  pink: {
    bg: 'bg-[#FCF0F2]',
    border: 'border-[#F2DCE0]',
    iconBg: 'bg-[#F6D2D9]',
    iconText: 'text-[#A02B48]',
    stroke: '#D95374',
    fill: '#D95374',
    growthText: 'text-[#A02B48]',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  growth,
  icon: Icon,
  tone,
  sparkData,
  onClick,
}) => {
  const s = TONE_STYLES[tone];
  const gradientId = `spark-${tone}`;

  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border px-4 py-3 flex flex-col justify-between gap-1 min-h-[96px] shadow-[0_1px_6px_rgba(22,75,54,0.03)] transition-all ${s.bg} ${s.border} ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-card' : ''
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${s.iconBg} ${s.iconText}`}
        >
          <Icon className="w-[18px] h-[18px] stroke-[2]" />
        </div>
        <div className="min-w-0">
          <p className="text-[20px] sm:text-[22px] font-extrabold text-[#252525] tracking-tight leading-tight">
            {value}
          </p>
          <p className="text-[11px] font-medium text-[#5A5752] truncate">{label}</p>
        </div>
      </div>

      <div className="flex items-end justify-between gap-2">
        <span className={`inline-flex items-center gap-0.5 text-[10.5px] font-bold pb-0.5 ${s.growthText}`}>
          <ArrowUpRight className="w-3 h-3" />
          {growth}
        </span>

        <div className="w-24 sm:w-[116px] h-[42px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={sparkData}
              margin={{ top: 6, right: 6, bottom: 3, left: 2 }}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.fill} stopOpacity={0.34} />
                  <stop offset="65%" stopColor={s.fill} stopOpacity={0.1} />
                  <stop offset="100%" stopColor={s.fill} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="natural"
                dataKey="v"
                stroke={s.stroke}
                strokeWidth={2.2}
                strokeLinecap="round"
                fill={`url(#${gradientId})`}
                dot={(props) => {
                  if (props.index !== sparkData.length - 1) return <g key={props.index} />;
                  return (
                    <g key={props.index}>
                      <circle cx={props.cx} cy={props.cy} r={5} fill={s.stroke} fillOpacity={0.18} />
                      <circle cx={props.cx} cy={props.cy} r={2.8} fill={s.stroke} stroke="#fff" strokeWidth={1.3} />
                    </g>
                  );
                }}
                activeDot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
