import React from 'react';

interface FrameNestLogoProps {
  variant?: 'dark' | 'light';
  compact?: boolean;
}

export const FrameNestLogo: React.FC<FrameNestLogoProps> = ({
  variant = 'dark',
  compact = false,
}) => {
  const isLight = variant === 'light';
  const strokeColor = isLight ? '#FFFFFF' : '#183B2B';
  const textColor = isLight ? 'text-white' : 'text-[#183B2B]';
  const subColor = isLight ? 'text-[#C8D8CE]' : 'text-[#5A5752]';

  return (
    <div className="flex items-center gap-2.5 select-none">
      {/* Frame with landscape mountains SVG mark */}
      <svg
        width={compact ? 32 : 38}
        height={compact ? 32 : 38}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect
          x="3"
          y="3"
          width="34"
          height="34"
          rx="6"
          stroke={strokeColor}
          strokeWidth="2.6"
        />
        <rect
          x="8"
          y="8"
          width="24"
          height="24"
          rx="2.5"
          stroke={strokeColor}
          strokeWidth="1.9"
        />
        <circle cx="15.5" cy="15.5" r="2.1" fill={strokeColor} />
        <path
          d="M9.5 28L16.5 20.5L21.5 25.5L25.5 21.5L30.5 28"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span className={`font-heading font-bold tracking-tight ${compact ? 'text-lg' : 'text-[22px]'} ${textColor}`}>
          Om Frames
        </span>
        <span className={`text-[10.5px] font-medium mt-0.5 tracking-normal ${subColor}`}>
          Frame Your Moments
        </span>
      </div>
    </div>
  );
};
