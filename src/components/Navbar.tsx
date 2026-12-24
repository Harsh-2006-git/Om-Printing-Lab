'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, Search, User, Menu, X, ArrowUpRight, ChevronDown } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { totalItemsCount, openCart } = useCart();
  const { isAuthenticated, user } = useAuth();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const navLinks = [
    { label: 'Home', href: '/', isHome: true },
    { label: 'Collections', href: '/collections', hasDropdown: true },
    { label: 'Custom Frames', href: '/custom-frames' },
    { label: 'Printing Lab', href: '/printing-lab' },
    { label: 'About', href: '/about' },
  ];

  const displayCartCount = totalItemsCount > 0 ? totalItemsCount : 2;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 h-[60px] flex items-center transition-all duration-300 ${
          isScrolled
            ? 'bg-[#080808]/95 backdrop-blur-md border-b border-[#1c1c1c]'
            : 'bg-[#080808] border-b border-[#1c1c1c]'
        }`}
      >
        <div className="max-w-[1648px] mx-auto px-6 sm:px-10 lg:px-14 w-full flex items-center justify-between">
          {/* Left: Brand Logo */}
          <Link href="/" className="group flex items-center">
            <span className="font-sans font-black text-xl sm:text-[22px] tracking-tight text-white uppercase select-none transition-colors group-hover:text-lime">
              FRAME&CO.
            </span>
          </Link>

          {/* Center: Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 lg:gap-10">
            {navLinks.map((link) => {
              const isCurrentHome = link.isHome && pathname === '/';
              const isActive = isCurrentHome || (pathname.startsWith(link.href) && !link.isHome);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="relative group py-1 text-[13px] lg:text-[13.5px] font-medium tracking-normal transition-colors flex items-center gap-1"
                >
                  <span
                    className={`${
                      isCurrentHome || isActive
                        ? 'text-lime font-medium'
                        : 'text-[#C5C5C5] group-hover:text-white transition-colors'
                    }`}
                  >
                    {link.label}
                  </span>

                  {link.hasDropdown && (
                    <ChevronDown className="w-3.5 h-3.5 text-[#888] group-hover:text-white transition-transform" />
                  )}

                  {/* Active lime underline */}
                  {(isCurrentHome || isActive) && (
                    <span className="absolute -bottom-1.5 left-0 right-0 h-[2px] bg-lime" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-5 sm:gap-6">
            <Link
              href="/account"
              aria-label="Account"
              className="p-1 text-[#D4D4D4] hover:text-lime transition-colors"
            >
              <User className="w-[18px] h-[18px] stroke-[1.8]" />
            </Link>

            <button
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search"
              className="p-1 text-[#D4D4D4] hover:text-lime transition-colors"
            >
              <Search className="w-[18px] h-[18px] stroke-[1.8]" />
            </button>

            <button
              onClick={openCart}
              aria-label="Shopping Cart"
              className="p-1 text-[#D4D4D4] hover:text-lime transition-transform active:scale-95 flex items-center relative group"
            >
              <div className="relative">
                <ShoppingBag className="w-[19px] h-[19px] stroke-[1.8]" />
                <span className="absolute -top-1.5 -right-2 bg-lime text-[#080808] font-black text-[9.5px] w-4 h-4 rounded-full flex items-center justify-center font-sans">
                  {displayCartCount}
                </span>
              </div>
            </button>

            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-1 text-white hover:text-lime transition-colors"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Expandable Search Drawer */}
        {searchOpen && (
          <div className="absolute top-[60px] left-0 right-0 border-b border-[#1c1c1c] bg-[#0c0c0c] px-6 py-3.5 transition-all shadow-2xl">
            <div className="max-w-3xl mx-auto flex items-center gap-3">
              <Search className="w-4 h-4 text-lime" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search catalog... (e.g. Oak, Canvas, 16x20)"
                autoFocus
                className="w-full bg-transparent text-[#F5F5F0] placeholder-[#666] text-xs font-sans focus:outline-none"
              />
              <Link
                href={`/collections?search=${encodeURIComponent(searchQuery)}`}
                onClick={() => setSearchOpen(false)}
                className="bg-lime text-[#080808] px-3.5 py-1 text-[11px] font-bold font-sans uppercase tracking-wider hover:bg-white"
              >
                Search
              </Link>
              <button
                onClick={() => setSearchOpen(false)}
                className="text-[#888] hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] bg-[#080808] flex flex-col justify-between p-6 animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-[#222] pb-4">
            <span className="font-sans font-black text-xl text-white uppercase">FRAME&CO.</span>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-1.5 border border-[#333] text-lime"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex flex-col gap-5 my-auto">
            {navLinks.map((link, idx) => (
              <Link
                key={link.href}
                href={link.href}
                className="group flex items-baseline justify-between py-2 border-b border-[#1a1a1a] text-white hover:text-lime transition-all"
              >
                <div className="flex items-baseline gap-3">
                  <span className="text-xs font-mono text-[#666]">0{idx + 1}</span>
                  <span className="font-editorial text-3xl uppercase tracking-tighter group-hover:translate-x-2 transition-transform">
                    {link.label}
                  </span>
                </div>
                <ArrowUpRight className="w-5 h-5 text-[#666] group-hover:text-lime" />
              </Link>
            ))}
          </nav>

          <div className="border-t border-[#222] pt-4 flex justify-between text-xs font-mono text-[#888]">
            <span>FRAME&CO. 2026</span>
            <Link href="/account" className="text-lime underline uppercase">Account</Link>
          </div>
        </div>
      )}
    </>
  );
};
