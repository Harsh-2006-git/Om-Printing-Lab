'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  LogOut,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';

interface AdminHeaderProps {
  adminName: string;
  adminEmail: string;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onToggleSidebar: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  onLogout: () => void;
  notifications: { id: string; text: string; time: string }[];
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  adminName,
  adminEmail,
  searchQuery,
  onSearchChange,
  onToggleSidebar,
  onRefresh,
  isRefreshing,
  onLogout,
  notifications,
}) => {
  const searchRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    const onOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onOutside);
    };
  }, []);

  const initials = (adminName || 'HM')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <header className="sticky top-0 z-30 h-[56px] bg-white/95 backdrop-blur border-b border-[#EAE5DC] px-4 sm:px-5 flex items-center justify-between gap-3">
      {/* Left: Hamburger + Search */}
      <div className="flex items-center gap-2.5 flex-1 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          className="p-1.5 rounded-xl hover:bg-[#F4F1EA] text-[#252525] shrink-0"
        >
          <Menu className="w-[18px] h-[18px]" />
        </button>

        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-[#8E8A82] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search orders, products... (Ctrl + K)"
            className="w-full h-9 pl-9 pr-4 rounded-full bg-[#F5F2EB] focus:bg-white border border-transparent focus:border-[#164B36]/40 text-[12px] text-[#252525] placeholder-[#8E8A82] outline-none transition-all"
          />
        </div>
      </div>

      {/* Right: Refresh + Notifications + Profile */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onRefresh}
          title="Refresh data"
          aria-label="Refresh data"
          className="hidden sm:flex p-2 rounded-full hover:bg-[#F4F1EA] text-[#5A5752] hover:text-[#164B36] transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((p) => !p)}
            aria-label="Notifications"
            className="relative p-2 rounded-full hover:bg-[#F4F1EA] text-[#252525] transition-colors"
          >
            <Bell className="w-[19px] h-[19px]" />
            {notifications.length > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                {Math.min(9, notifications.length)}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl border border-[#EAE5DC] shadow-card overflow-hidden z-50">
              <div className="px-4 py-2.5 bg-[#FAF8F4] border-b border-[#EFEAE2] flex items-center justify-between">
                <span className="text-xs font-bold text-[#164B36]">Notifications</span>
                <span className="text-[10px] font-bold bg-[#E8F0DB] text-[#164B36] px-2 py-0.5 rounded-full">
                  {notifications.length} recent
                </span>
              </div>
              {notifications.length === 0 ? (
                <p className="p-4 text-xs text-[#77736D] text-center">You&apos;re all caught up!</p>
              ) : (
                <div className="divide-y divide-[#F2EEE6] max-h-64 overflow-y-auto">
                  {notifications.map((n) => (
                    <div key={n.id} className="px-4 py-2.5 hover:bg-[#FAF8F4]">
                      <p className="text-xs text-[#252525] leading-snug">{n.text}</p>
                      <p className="text-[10px] text-[#8E8A82] mt-0.5">{n.time}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Admin Profile Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((p) => !p)}
            className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full hover:bg-[#F4F1EA] transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-[#164B36] text-white font-bold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="hidden sm:block text-left leading-tight">
              <p className="text-xs font-bold text-[#252525]">{adminName}</p>
              <p className="text-[10px] text-[#77736D]">
                {adminName.toLowerCase() === 'admin' ? 'Om Frames' : 'Admin'}
              </p>
            </div>
            <ChevronDown className="hidden sm:block w-3.5 h-3.5 text-[#77736D]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl border border-[#EAE5DC] shadow-card py-2 z-50">
              <div className="px-4 py-2 border-b border-[#F2EEE6]">
                <p className="text-xs font-bold text-[#252525] truncate">{adminName}</p>
                <p className="text-[10.5px] text-[#77736D] truncate">{adminEmail}</p>
              </div>
              <Link
                href="/"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2 px-4 py-2 text-xs text-[#252525] hover:bg-[#F3F6EF] hover:text-[#164B36]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                View Live Store
              </Link>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-600 hover:bg-red-50 text-left border-t border-[#F2EEE6] mt-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
