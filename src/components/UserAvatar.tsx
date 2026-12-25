'use client';

import React, { useState, useEffect } from 'react';

interface UserAvatarProps {
  src?: string | null;
  name?: string | null;
  email?: string | null;
  className?: string;
  textClassName?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  src,
  name,
  email,
  className = 'w-10 h-10 rounded-full bg-[#E8F0DB] text-[#183B2B]',
  textClassName = 'text-sm font-extrabold',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const rawLabel = (name || email || 'U').trim();
  const firstLetter = rawLabel.charAt(0).toUpperCase() || 'U';
  const validSrc = typeof src === 'string' && src.trim().length > 0 && !imgFailed;

  return (
    <div
      className={`overflow-hidden flex items-center justify-center shrink-0 select-none ${className}`}
    >
      {validSrc ? (
        <img
          src={src}
          alt={firstLetter}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className={textClassName}>{firstLetter}</span>
      )}
    </div>
  );
};
