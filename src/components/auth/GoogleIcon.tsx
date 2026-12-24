import React from 'react';

export const GoogleIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <img
    src="/images/logos/google.svg"
    alt=""
    aria-hidden="true"
    className={`${className} object-contain shrink-0`}
    draggable={false}
  />
);
