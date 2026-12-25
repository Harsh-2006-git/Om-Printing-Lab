'use client';

import React from 'react';
import { Zap, ArrowRight } from 'lucide-react';

interface ActivityItem {
  id: string;
  text: string;
  time: string;
  dotColor: string;
}

interface ActivityFeedProps {
  activities: ActivityItem[];
  onViewAll: () => void;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ activities, onViewAll }) => {
  return (
    <div className="bg-white rounded-2xl border border-[#EAE5DC] px-4 py-3.5 shadow-[0_1px_6px_rgba(22,75,54,0.03)] flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5">
          <Zap className="w-4 h-4 text-[#164B36]" />
          <h3 className="text-[14px] font-bold text-[#252525]">Activity Feed</h3>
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

      {activities.length === 0 ? (
        <p className="text-xs text-[#77736D] py-4 text-center">No recent activity yet.</p>
      ) : (
        <div className="space-y-2 relative flex-1">
          {activities.map((a, idx) => (
            <div key={a.id} className="flex items-start justify-between gap-2.5 relative">
              <div className="flex items-start gap-2 min-w-0">
                <span className="relative mt-1.5 flex flex-col items-center">
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: a.dotColor }}
                  />
                  {idx < activities.length - 1 && (
                    <span className="w-px h-4 bg-[#E6E1D8] mt-1" />
                  )}
                </span>
                <p className="text-[11px] text-[#252525] leading-snug line-clamp-1">{a.text}</p>
              </div>
              <span className="text-[10px] text-[#8E8A82] shrink-0 whitespace-nowrap">
                {a.time}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
