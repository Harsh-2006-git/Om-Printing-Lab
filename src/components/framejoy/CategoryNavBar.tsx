'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Image as ImageIcon, 
  Printer, 
  LayoutGrid, 
  Mountain, 
  Home, 
  PenTool, 
  Gift 
} from 'lucide-react';

interface CategoryItem {
  id: string;
  name: string;
  icon: React.ElementType;
  href: string;
  badge?: string;
}

const CATEGORIES: CategoryItem[] = [
  {
    id: 'photo-frames',
    name: 'Photo Frames',
    icon: ImageIcon,
    href: '/collections?category=wooden',
  },
  {
    id: 'photo-prints',
    name: 'Photo Prints',
    icon: Printer,
    href: '/printing-lab',
  },
  {
    id: 'collage-frames',
    name: 'Collage Frames',
    icon: LayoutGrid,
    href: '/collections?category=collage',
  },
  {
    id: 'canvas-prints',
    name: 'Canvas Prints',
    icon: Mountain,
    href: '/collections?category=canvas',
  },
  {
    id: 'wall-decor',
    name: 'Wall Decor',
    icon: Home,
    href: '/collections?category=gallery-wall',
  },
  {
    id: 'custom-frames',
    name: 'Custom Frames',
    icon: PenTool,
    href: '/custom-frames',
  },
  {
    id: 'gifts',
    name: 'Gifts',
    icon: Gift,
    href: '/collections?category=minimalist',
  },
];

interface CategoryNavBarProps {
  activeCategory?: string;
  onSelectCategory?: (id: string) => void;
}

export const CategoryNavBar: React.FC<CategoryNavBarProps> = ({
  activeCategory = 'photo-frames',
  onSelectCategory,
}) => {
  const [currentActive, setCurrentActive] = useState(activeCategory);

  const handleSelect = (id: string) => {
    setCurrentActive(id);
    if (onSelectCategory) {
      onSelectCategory(id);
    }
  };

  return (
    <nav className="w-full bg-white border-b border-gray-100 shadow-[0_1px_2px_rgba(0,0,0,0.02)] shrink-0">
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-16 2xl:px-24">
        <div className="flex items-center justify-between overflow-x-auto no-scrollbar py-1.5 lg:py-2">
          {CATEGORIES.map((cat, idx) => {
            const Icon = cat.icon;
            const isActive = currentActive === cat.id;

            return (
              <React.Fragment key={cat.id}>
                <Link
                  href={cat.href}
                  onClick={() => handleSelect(cat.id)}
                  className={`group relative flex items-center gap-2 px-3.5 py-1.5 rounded-lg whitespace-nowrap text-sm font-medium transition-all duration-200 select-none ${
                    isActive
                      ? 'text-[#7138C8] font-semibold'
                      : 'text-gray-700 hover:text-[#7138C8] hover:bg-purple-50/50'
                  }`}
                >
                  {/* Category Icon */}
                  <Icon
                    className={`w-4 h-4 transition-transform duration-200 group-hover:scale-110 ${
                      isActive ? 'text-[#7138C8]' : 'text-gray-500 group-hover:text-[#7138C8]'
                    }`}
                  />

                  {/* Category Name */}
                  <span>{cat.name}</span>

                  {/* Active Indicator Bar */}
                  {isActive && (
                    <span className="absolute bottom-0 left-3.5 right-3.5 h-[2px] bg-[#7138C8] rounded-full animate-in fade-in duration-200" />
                  )}
                </Link>

                {/* Subtle vertical divider between categories (matching mockup) */}
                {idx < CATEGORIES.length - 1 && (
                  <div className="h-4 w-px bg-gray-200/80 mx-1 hidden sm:block" aria-hidden="true" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
