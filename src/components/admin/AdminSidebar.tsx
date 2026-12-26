'use client';

import React from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  ClipboardList,
  Package,
  FolderKanban,
  Users,
  BarChart3,
  Megaphone,
  Settings,
  LogOut,
  X,
  ArrowRight,
  FileSpreadsheet,
  Palette,
} from 'lucide-react';
import { FrameNestLogo } from '@/components/framenest/FrameNestLogo';

export type AdminSectionId =
  | 'dashboard'
  | 'orders'
  | 'products'
  | 'categories'
  | 'customizer'
  | 'customers'
  | 'analytics'
  | 'marketing'
  | 'rates'
  | 'settings';

interface AdminSidebarProps {
  active: AdminSectionId;
  onSelect: (id: AdminSectionId) => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  ordersCount?: number;
}

const NAV_ITEMS: { id: AdminSectionId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'orders', label: 'Orders', icon: ClipboardList },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
  { id: 'customizer', label: 'Customizer', icon: Palette },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'marketing', label: 'Marketing', icon: Megaphone },
  { id: 'rates', label: 'Rate Card', icon: FileSpreadsheet },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  active,
  onSelect,
  onLogout,
  mobileOpen,
  onCloseMobile,
  ordersCount,
}) => {
  const sidebarBody = (
    <div className="h-full flex flex-col bg-white border-r border-[#EAE5DC] w-[224px] shrink-0">
      {/* Brand Header */}
      <div className="px-4 h-[56px] flex items-center justify-between border-b border-[#F2EEE7]">
        <Link href="/" className="hover:opacity-90 transition-opacity">
          <FrameNestLogo variant="dark" compact />
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 rounded-lg hover:bg-[#F4F1EA] text-[#555]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 pt-6 pb-2 space-y-1 no-scrollbar">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                onSelect(id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[12.5px] font-medium transition-all ${isActive
                  ? 'bg-[#164B36] text-white font-semibold shadow-sm'
                  : 'text-[#3F433E] hover:bg-[#F3F6EF] hover:text-[#164B36]'
                }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-[16px] h-[16px] shrink-0 stroke-[1.8]" />
                <span>{label}</span>
              </span>
              {id === 'orders' && typeof ordersCount === 'number' && ordersCount > 0 && (
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none ${isActive ? 'bg-white/20 text-white' : 'bg-[#E8F0DB] text-[#164B36]'
                    }`}
                >
                  {ordersCount}
                </span>
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] font-medium text-[#5A5752] hover:bg-red-50 hover:text-red-600 transition-all"
        >
          <LogOut className="w-[16px] h-[16px] shrink-0 stroke-[1.8]" />
          <span>Logout</span>
        </button>
      </nav>

      {/* Bottom Promo Card */}
      <div className="px-3 pb-2.5 pt-1">

        <p className="text-[9.5px] text-[#8E8A82] text-center mt-2">
          © 2026 Om Frames. All rights reserved.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-40">{sidebarBody}</aside>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
          />
          <div className="relative z-10 h-full shadow-2xl">{sidebarBody}</div>
        </div>
      )}
    </>
  );
};
