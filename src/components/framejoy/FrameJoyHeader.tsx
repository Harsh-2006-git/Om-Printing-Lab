'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Search, User, ShoppingBag, X, TrendingUp, ChevronDown, LogOut, Package, MapPin, CreditCard } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

interface FrameJoyHeaderProps {
  onOpenLogin?: () => void;
}

export const FrameJoyHeader: React.FC<FrameJoyHeaderProps> = ({ onOpenLogin }) => {
  const { totalItemsCount, openCart } = useCart();
  const { user, isAuthenticated, isAuthLoading, logout, openLoginModal } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const popularSearches = [
    'Custom Wooden Frames',
    '8x10 Black Photo Frame',
    'Collage Wall Gallery 9-Grid',
    'Archival Canvas Prints',
    'Good Vibes Only Typography',
    'Gift Frames for Couples',
    'Passport Size Photo Prints',
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-gray-100 transition-all duration-200 shrink-0">
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-16 2xl:px-24">
        <div className="h-18 sm:h-20 lg:h-[76px] flex items-center justify-between gap-4 md:gap-8">
          
          {/* LEFT: Brand Logo & Tagline */}
          <Link href="/" className="flex items-center gap-3.5 group shrink-0 select-none">
            {/* Real Uploaded FrameJoy Brand Logo */}
            <div className="relative w-12 h-12 sm:w-13 sm:h-13 shrink-0">
              <img
                src="/images/framejoy-logo.png"
                alt="FrameJoy"
                className="w-full h-full object-contain drop-shadow-sm group-hover:scale-105 transition-transform"
              />
            </div>

            {/* Brand Text */}
            <div className="flex flex-col">
              <span className="font-extrabold text-2xl sm:text-[26px] text-[#15172D] tracking-tight leading-none group-hover:text-[#7138C8] transition-colors">
                Frame<span className="text-[#7138C8]">Joy</span>
              </span>
              <span className="text-xs text-[#6B7280] font-medium tracking-normal mt-1">
                Frame Your Moments
              </span>
            </div>
          </Link>

          {/* CENTER: Large Search Bar */}
          <div ref={searchContainerRef} className="relative flex-1 max-w-2xl hidden md:block">
            <div className="relative flex items-center w-full">
              <Search className="absolute left-4.5 w-4.5 h-4.5 text-gray-400 pointer-events-none transition-colors group-focus-within:text-[#7138C8]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                placeholder="Search for frames, photo prints..."
                className="w-full h-12 pl-12 pr-11 text-sm bg-[#F4F5F7] hover:bg-[#EEF0F4] focus:bg-white text-[#15172D] placeholder-gray-400 rounded-full border border-transparent focus:border-[#7138C8]/40 focus:ring-4 focus:ring-[#7138C8]/10 transition-all outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 p-0.5 rounded-full hover:bg-gray-200 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Live Search Suggestions Dropdown */}
            {isSearchFocused && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  <span className="flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-[#7138C8]" />
                    Trending Searches
                  </span>
                  <span className="text-[11px] text-[#7138C8] font-medium">Blinkit / Flipkart Fast Delivery</span>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {popularSearches.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSearchQuery(item);
                        setIsSearchFocused(false);
                      }}
                      className="px-3 py-1.5 rounded-full text-xs font-medium text-gray-700 bg-gray-50 hover:bg-[#F3EEFF] hover:text-[#7138C8] transition-colors border border-gray-100"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Login & Cart */}
          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            
            {/* Delivery Location Pill (Indian E-commerce signature touch) */}
            <div className="hidden xl:flex items-center text-xs text-gray-600 bg-gray-50 hover:bg-[#F3EEFF] px-2.5 py-1.5 rounded-full border border-gray-100 cursor-pointer transition-colors">
              <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse" />
              <span>Deliver to: <strong className="text-[#15172D] font-semibold">India (All Pincodes)</strong></span>
            </div>

            {/* Login Section */}
            <div ref={userMenuRef} className="relative">
              {isAuthLoading ? (
                <div className="w-20 h-8 rounded-lg bg-gray-100 animate-pulse" />
              ) : isAuthenticated && user ? (
                <button
                  type="button"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 text-sm font-semibold text-[#15172D] hover:text-[#7138C8] transition-colors py-1.5 px-2 rounded-lg hover:bg-gray-50"
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover border border-[#EFE8FC]"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-[#F3EEFF] text-[#7138C8] flex items-center justify-center font-bold text-xs">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="hidden sm:inline-block max-w-[110px] truncate">{user.name}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => (onOpenLogin ? onOpenLogin() : openLoginModal('login'))}
                  className="flex items-center gap-2 text-sm font-semibold text-[#15172D] hover:text-[#7138C8] transition-colors py-1.5 px-2 rounded-lg hover:bg-gray-50"
                >
                  <User className="w-4 h-4 text-gray-700" />
                  <span>Login</span>
                </button>
              )}

              {/* User Dropdown */}
              {showUserMenu && isAuthenticated && user && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-gray-100">
                    <p className="text-[11px] text-gray-500">Signed in as</p>
                    <p className="text-sm font-semibold text-[#15172D] truncate">{user.name}</p>
                    <p className="text-[11px] text-gray-500 truncate">{user.email}</p>
                  </div>
                  <Link
                    href="/account?tab=orders"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-gray-700 hover:bg-[#F3EEFF] hover:text-[#7138C8]"
                  >
                    <Package className="w-4 h-4" />
                    My Orders
                  </Link>
                  <Link
                    href="/account?tab=addresses"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-gray-700 hover:bg-[#F3EEFF] hover:text-[#7138C8]"
                  >
                    <MapPin className="w-4 h-4" />
                    Saved Addresses
                  </Link>
                  <Link
                    href="/account?tab=payments"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-gray-700 hover:bg-[#F3EEFF] hover:text-[#7138C8]"
                  >
                    <CreditCard className="w-4 h-4" />
                    Payments
                  </Link>
                  <Link
                    href="/account?tab=profile"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-gray-700 hover:bg-[#F3EEFF] hover:text-[#7138C8]"
                  >
                    <User className="w-4 h-4" />
                    Contact &amp; Profile
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      setShowUserMenu(false);
                      await logout();
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-600 hover:bg-red-50 text-left border-t border-gray-100 mt-1"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>

            {/* Vertical Divider matching mockup */}
            <div className="h-5 w-px bg-gray-200" aria-hidden="true" />

            {/* Cart Icon & Counter */}
            <button
              onClick={openCart}
              className="relative flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[#F3EEFF] transition-all group"
              aria-label="Shopping Cart"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5 text-gray-800 group-hover:text-[#7138C8] transition-colors" />
                {/* Cart Badge Count */}
                <span className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] bg-[#EF4444] text-white text-[11px] font-bold rounded-full flex items-center justify-center px-1 shadow-sm">
                  {totalItemsCount}
                </span>
              </div>
              <span className="hidden sm:inline-block text-sm font-semibold text-[#15172D] group-hover:text-[#7138C8] transition-colors">
                Cart
              </span>
            </button>
          </div>

        </div>

        {/* Mobile Search Input Bar */}
        <div className="pb-3 md:hidden">
          <div className="relative flex items-center w-full">
            <Search className="absolute left-3.5 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search frames, photo prints..."
              className="w-full h-10 pl-10 pr-4 text-xs bg-[#F4F5F7] text-[#15172D] placeholder-gray-400 rounded-full border border-transparent focus:border-[#7138C8] focus:bg-white outline-none"
            />
          </div>
        </div>

      </div>
    </header>
  );
};
