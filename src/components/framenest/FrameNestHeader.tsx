'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Search,
  Heart,
  User,
  ShoppingCart,
  ChevronDown,
  Menu,
  X,
  Package,
  MapPin,
  CreditCard,
  LogOut,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { CATEGORIES } from '@/data/categories';
import { SHOWCASE_PRODUCTS } from '@/data/frameCustomizer';
import { PRODUCTS } from '@/data/products';
import { FrameNestLogo } from './FrameNestLogo';

interface SearchEntry {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  keywords: string;
}

const SEARCH_INDEX: SearchEntry[] = [
  ...Object.values(SHOWCASE_PRODUCTS).map((p) => ({
    id: p.id,
    name: p.name,
    category: p.categoryLabel,
    price: p.basePrice,
    image: p.gallery[0]?.src || '/images/framenest/prod-wooden.jpg',
    keywords: `${p.name} ${p.categoryLabel} ${p.categorySlug} ${p.description}`.toLowerCase(),
  })),
  ...PRODUCTS.filter((p) => !SHOWCASE_PRODUCTS[p.id]).map((p) => ({
    id: p.id,
    name: p.name,
    category: p.categoryLabel,
    price: Math.max(299, Math.round(p.startingPrice * 4)),
    image: p.image,
    keywords: `${p.name} ${p.category} ${p.categoryLabel} ${p.tagline} ${p.description}`.toLowerCase(),
  })),
];

export const FrameNestHeader: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItemsCount, openCart } = useCart();
  const { user, isAuthenticated, isAuthLoading, logout, openLoginModal, wishlist } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'shop' | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
    setIsSearchOpen(false);
  }, [pathname]);

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const searchResults = trimmedQuery
    ? SEARCH_INDEX.filter((item) => item.keywords.includes(trimmedQuery)).slice(0, 6)
    : SEARCH_INDEX.slice(0, 5);

  const goToProduct = (id: string) => {
    setIsSearchOpen(false);
    setMobileMenuOpen(false);
    setSearchQuery('');
    router.push(`/product/${id}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmedQuery) {
      router.push('/product/premium-wooden-frame');
      setIsSearchOpen(false);
      setMobileMenuOpen(false);
      return;
    }
    const exactMatch = SEARCH_INDEX.find((item) => item.keywords.includes(trimmedQuery));
    if (exactMatch) {
      goToProduct(exactMatch.id);
    } else {
      setIsSearchOpen(false);
      setMobileMenuOpen(false);
      router.push(`/collections?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const navLinkBase =
    'text-[13.5px] font-medium transition-colors py-1 relative flex items-center gap-1 whitespace-nowrap';

  return (
    <div className="sticky top-0 z-50 w-full">
      <header className="w-full bg-white border-b border-[#E6E1D8] shadow-[0_1px_6px_rgba(24,59,43,0.04)]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
          {/* LEFT: Logo */}
          <Link href="/" className="shrink-0 hover:opacity-90 transition-opacity">
            <FrameNestLogo variant="dark" />
          </Link>

          {/* CENTER: Navigation */}
          <nav ref={navRef} className="hidden lg:flex items-center gap-7">
            <Link
              href="/"
              className={`${navLinkBase} ${
                pathname === '/'
                  ? 'text-[#183B2B] font-semibold after:content-[""] after:absolute after:-bottom-0.5 after:left-0 after:right-0 after:h-[2px] after:bg-[#183B2B] after:rounded-full'
                  : 'text-[#20231F] hover:text-[#183B2B]'
              }`}
            >
              Home
            </Link>

            {/* Combined Shop & Categories Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown((p) => (p === 'shop' ? null : 'shop'))}
                className={`${navLinkBase} ${
                  pathname.startsWith('/collections')
                    ? 'text-[#183B2B] font-semibold'
                    : 'text-[#20231F] hover:text-[#183B2B]'
                }`}
              >
                <span>Shop</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    openDropdown === 'shop' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openDropdown === 'shop' && (
                <div className="absolute left-0 top-full mt-3 w-[440px] bg-white rounded-2xl border border-[#E6E1D8] shadow-card p-3 z-50 grid grid-cols-2 gap-2">
                  {/* Left: Shop Links */}
                  <div className="pr-2 border-r border-[#EFEAE2]">
                    <p className="px-3 pt-1 pb-2 text-[10px] font-bold uppercase tracking-widest text-[#315B3C]">
                      Shop
                    </p>
                    {[
                      { label: 'All Frames & Prints', href: '/collections' },
                      { label: 'Best Sellers', href: '/collections?category=all' },
                      { label: 'Wooden Frames', href: '/collections?category=wooden' },
                      { label: 'Minimalist Black', href: '/collections?category=minimalist' },
                      { label: 'Collage Frames', href: '/collections?category=collage' },
                      { label: 'Canvas Prints', href: '/collections?category=canvas' },
                    ].map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setOpenDropdown(null)}
                        className="block px-3 py-1.5 rounded-lg text-xs font-medium text-[#20231F] hover:bg-[#E8F0DB] hover:text-[#183B2B] transition-colors"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>

                  {/* Right: Categories */}
                  <div className="pl-1">
                    <p className="px-3 pt-1 pb-2 text-[10px] font-bold uppercase tracking-widest text-[#315B3C]">
                      Categories
                    </p>
                    {CATEGORIES.map((cat) => (
                      <Link
                        key={cat.id}
                        href={cat.href}
                        onClick={() => setOpenDropdown(null)}
                        className="block px-3 py-1.5 rounded-lg text-xs font-medium text-[#20231F] hover:bg-[#E8F0DB] hover:text-[#183B2B] transition-colors"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/#photo-albums"
              className={`${navLinkBase} text-[#20231F] hover:text-[#183B2B]`}
            >
              Photo Albums
            </Link>

            <Link
              href="/#our-studio"
              className={`${navLinkBase} text-[#20231F] hover:text-[#183B2B]`}
            >
              Our Studio
            </Link>

            <Link
              href="/custom-frames"
              className={`${navLinkBase} ${
                pathname.startsWith('/custom-frames')
                  ? 'text-[#183B2B] font-semibold'
                  : 'text-[#20231F] hover:text-[#183B2B]'
              }`}
            >
              Customize
            </Link>

            <Link
              href="/about"
              className={`${navLinkBase} ${
                pathname.startsWith('/about')
                  ? 'text-[#183B2B] font-semibold'
                  : 'text-[#20231F] hover:text-[#183B2B]'
              }`}
            >
              About
            </Link>

            <Link
              href="/contact"
              className={`${navLinkBase} ${
                pathname.startsWith('/contact')
                  ? 'text-[#183B2B] font-semibold'
                  : 'text-[#20231F] hover:text-[#183B2B]'
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* RIGHT: Search + Actions */}
          <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
            <div ref={searchRef} className="hidden md:block relative">
              <form onSubmit={handleSearch} className="flex items-center relative">
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setIsSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsSearchOpen(true);
                  }}
                  placeholder="Search frames..."
                  className="w-48 xl:w-60 h-9 pl-4 pr-14 text-xs bg-[#F5F2EC] focus:bg-white text-[#20231F] placeholder-[#77736D] rounded-full border border-transparent focus:border-[#315B3C]/40 outline-none transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-8 text-[#77736D] hover:text-[#183B2B] p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="submit"
                  aria-label="Search frames"
                  className="absolute right-3 text-[#20231F] hover:text-[#183B2B]"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>

              {/* Live Product Search Dropdown -> navigates straight to /product/[id] */}
              {isSearchOpen && (
                <div className="absolute right-0 top-full mt-2.5 w-80 bg-white rounded-2xl border border-[#E6E1D8] shadow-card overflow-hidden z-50">
                  <div className="px-3.5 py-2 bg-[#FAF7F2] border-b border-[#EFEAE2] flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#315B3C]">
                    <span>{trimmedQuery ? `Results (${searchResults.length})` : 'Popular Frames'}</span>
                    <span className="text-[#77736D] font-medium normal-case">Click to view showcase</span>
                  </div>

                  {searchResults.length === 0 ? (
                    <div className="p-4 text-center text-xs text-[#77736D]">
                      No frame found for &ldquo;{searchQuery}&rdquo;.{' '}
                      <Link
                        href={`/collections?search=${encodeURIComponent(searchQuery.trim())}`}
                        onClick={() => setIsSearchOpen(false)}
                        className="text-[#183B2B] font-bold hover:underline"
                      >
                        Browse all →
                      </Link>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#F2EEE6] max-h-80 overflow-y-auto">
                      {searchResults.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => goToProduct(item.id)}
                          className="w-full px-3.5 py-2.5 flex items-center gap-3 hover:bg-[#E8F0DB]/55 transition-colors text-left"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-11 h-11 rounded-lg object-cover border border-[#E6E1D8] shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-[#20231F] truncate">
                              {item.name}
                            </p>
                            <p className="text-[10.5px] text-[#77736D] truncate">
                              {item.category}
                            </p>
                          </div>
                          <span className="text-xs font-extrabold text-[#183B2B] shrink-0">
                            ₹{item.price.toLocaleString('en-IN')}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Wishlist */}
            <Link
              href="/account?tab=wishlist"
              aria-label={`Wishlist (${wishlist.length})`}
              className="relative p-2 rounded-full text-[#20231F] hover:bg-[#E8F0DB] hover:text-[#183B2B] transition-colors"
            >
              <Heart className="w-[19px] h-[19px] stroke-[1.8]" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E9A52D] text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Account */}
            <div ref={userMenuRef} className="relative">
              {isAuthLoading ? (
                <div className="w-8 h-8 rounded-full bg-[#F3EFE8] animate-pulse" />
              ) : isAuthenticated && user ? (
                <button
                  type="button"
                  onClick={() => setShowUserMenu((p) => !p)}
                  aria-label="Account menu"
                  className="flex items-center gap-1.5 p-1 rounded-full hover:bg-[#E8F0DB] transition-colors"
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover border border-[#315B3C]/30"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-[#183B2B] text-white flex items-center justify-center font-bold text-xs">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openLoginModal('login')}
                  aria-label="Sign in"
                  className="p-2 rounded-full text-[#20231F] hover:bg-[#E8F0DB] hover:text-[#183B2B] transition-colors"
                >
                  <User className="w-[19px] h-[19px] stroke-[1.8]" />
                </button>
              )}

              {showUserMenu && isAuthenticated && user && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-card border border-[#E6E1D8] py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-[#EFEAE2]">
                    <p className="text-[11px] text-[#77736D]">Signed in as</p>
                    <p className="text-sm font-semibold text-[#20231F] truncate">{user.name}</p>
                    <p className="text-[11px] text-[#77736D] truncate">{user.email}</p>
                  </div>
                  <Link
                    href="/account?tab=orders"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-[#20231F] hover:bg-[#E8F0DB] hover:text-[#183B2B]"
                  >
                    <Package className="w-4 h-4" /> My Orders
                  </Link>
                  <Link
                    href="/account?tab=addresses"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-[#20231F] hover:bg-[#E8F0DB] hover:text-[#183B2B]"
                  >
                    <MapPin className="w-4 h-4" /> Saved Addresses
                  </Link>
                  <Link
                    href="/account?tab=payments"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-[#20231F] hover:bg-[#E8F0DB] hover:text-[#183B2B]"
                  >
                    <CreditCard className="w-4 h-4" /> Payments
                  </Link>
                  <Link
                    href="/account?tab=wishlist"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center justify-between px-4 py-2 text-xs text-[#20231F] hover:bg-[#E8F0DB] hover:text-[#183B2B]"
                  >
                    <span className="flex items-center gap-2">
                      <Heart className="w-4 h-4" /> My Wishlist
                    </span>
                    {wishlist.length > 0 && (
                      <span className="text-[10px] font-bold bg-[#E8F0DB] text-[#183B2B] px-1.5 py-0.5 rounded-full">
                        {wishlist.length}
                      </span>
                    )}
                  </Link>
                  <Link
                    href="/account?tab=profile"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-[#20231F] hover:bg-[#E8F0DB] hover:text-[#183B2B]"
                  >
                    <User className="w-4 h-4" /> Contact &amp; Profile
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      setShowUserMenu(false);
                      await logout();
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-600 hover:bg-red-50 text-left border-t border-[#EFEAE2] mt-1"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>

            {/* Cart */}
            <button
              type="button"
              onClick={openCart}
              aria-label="Shopping Cart"
              className="relative p-2 rounded-full text-[#20231F] hover:bg-[#E8F0DB] hover:text-[#183B2B] transition-colors"
            >
              <ShoppingCart className="w-[19px] h-[19px] stroke-[1.8]" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#183B2B] text-white text-[10px] font-bold flex items-center justify-center">
                {totalItemsCount}
              </span>
            </button>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((p) => !p)}
              aria-label="Toggle menu"
              className="lg:hidden p-2 rounded-full text-[#20231F] hover:bg-[#E8F0DB]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-[#E6E1D8] px-4 py-4 space-y-4">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search frames..."
                className="w-full h-10 pl-4 pr-10 text-xs bg-[#F5F2EC] rounded-full outline-none"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#183B2B]"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
            <div className="grid grid-cols-2 gap-2 text-sm font-medium">
              {[
                { label: 'Home', href: '/' },
                { label: 'Shop', href: '/collections' },
                { label: 'Photo Albums', href: '/#photo-albums' },
                { label: 'Our Studio', href: '/#our-studio' },
                { label: 'Customize', href: '/custom-frames' },
                { label: 'About', href: '/about' },
                { label: 'Contact', href: '/contact' },
                { label: 'Account', href: '/account' },
                { label: `Wishlist (${wishlist.length})`, href: '/account?tab=wishlist' },
              ].map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-xl bg-[#FAF7F2] text-[#20231F] hover:bg-[#E8F0DB] hover:text-[#183B2B]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
