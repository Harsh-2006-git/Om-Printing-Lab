'use client';

import React, { useState, useEffect, useRef } from 'react';

interface StatItem {
  target: number;
  suffix: string;
  label: string;
  sublabel: string;
}

const STATS: StatItem[] = [
  { target: 50, suffix: 'K+', label: 'Happy Indian Homes', sublabel: 'Over 50,000 memories framed with love' },
  { target: 120, suffix: 'K+', label: 'Frames Handcrafted', sublabel: 'Precision joined by our master framers' },
  { target: 100, suffix: '%', label: 'Damage-Free Delivery', sublabel: 'Triple-cushioned armored packaging' },
  { target: 100, suffix: 'YRS', label: 'Archival Guarantee', sublabel: 'Non-fading UltraChrome mineral inks' },
];

export const StatsSection: React.FC = () => {
  const [hasAnimated, setHasAnimated] = useState(false);
  const [counts, setCounts] = useState<number[]>([0, 0, 0, 0]);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);

          // Animate numbers smoothly
          STATS.forEach((stat, idx) => {
            let start = 0;
            const end = stat.target;
            const duration = 1600;
            const increment = Math.max(1, Math.floor(end / 35));
            const timer = setInterval(() => {
              start += increment;
              if (start >= end) {
                start = end;
                clearInterval(timer);
              }
              setCounts((prev) => {
                const next = [...prev];
                next[idx] = start;
                return next;
              });
            }, duration / 35);
          });
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, [hasAnimated]);

  return (
    <section
      ref={sectionRef}
      className="w-full bg-[#F3EEFF] text-[#15172D] py-20 sm:py-24 border-y border-[#EFE8FC] select-none"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Minimal Label */}
        <div className="flex items-center justify-between border-b border-purple-200/60 pb-5 mb-12">
          <span className="text-xs font-bold tracking-wider uppercase text-[#7138C8]">
            FrameJoy Trust & Scale Metrics
          </span>
          <span className="text-xs font-semibold text-gray-500">
            Certified 2026 Customer Audit
          </span>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {STATS.map((stat, idx) => (
            <div
              key={stat.label}
              className="bg-white p-6 rounded-3xl border border-[#EFE8FC] shadow-sm flex flex-col justify-between"
            >
              <div className="text-4xl sm:text-5xl font-extrabold text-[#7138C8] tracking-tight mb-2">
                {counts[idx]}
                <span className="text-2xl sm:text-3xl font-bold ml-0.5">
                  {stat.suffix}
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-[#15172D] mb-1">
                  {stat.label}
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  {stat.sublabel}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
