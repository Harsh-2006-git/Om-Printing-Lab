'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  direction?: 'up' | 'left' | 'right' | 'scale' | 'none';
  distance?: number;
  className?: string;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  delay = 0,
  duration = 0.65,
  direction = 'up',
  distance = 28,
  className = '',
}) => {
  const initial =
    direction === 'up'
      ? { opacity: 0, y: distance }
      : direction === 'left'
      ? { opacity: 0, x: -distance }
      : direction === 'right'
      ? { opacity: 0, x: distance }
      : direction === 'scale'
      ? { opacity: 0, scale: 0.965, y: 14 }
      : { opacity: 0 };

  const visible =
    direction === 'scale'
      ? { opacity: 1, scale: 1, y: 0 }
      : { opacity: 1, x: 0, y: 0 };

  return (
    <motion.div
      initial={initial}
      whileInView={visible}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
