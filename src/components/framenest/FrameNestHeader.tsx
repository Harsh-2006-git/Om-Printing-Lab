
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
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
  Home,
  ShoppingBag,
  Grid,
  Sparkles,
  Info,
  Phone,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { CATEGORIES } from '@/data/categories';
import { useLiveProducts } from '@/hooks/useLiveProducts';
import { FrameNestLogo } from './FrameNestLogo';
import { UserAvatar } from '@/components/UserAvatar';
import {
  InstagramLogo,
  WhatsAppLogo,
  YouTubeLogo,
  GoogleMapsLogo,
  GmailLogo,
  PlaybookLogo,
} from './SocialBrandIcons';

const MOBILE_SOCIAL_LINKS = [
  {
    name: 'WhatsApp',
    href: 'https://wa.me/916265303386?text=Hi%20Om%20Photography,%20I%27d%20like%20to%20inquire%20about%20your%20services!',
    Icon: WhatsAppLogo,
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/om_photography_03?igsh=eWxqdmxkazBiczV3&utm_source=qr',
    Icon: InstagramLogo,
  },
  {
    name: 'YouTube',
    href: 'https://m.youtube.com/@omphotographystudio.official?fbclid=PAZnRzaAODu_NleHRuA2FlbQIxMQBzcnRjBmFwcF9pZA8xMjQwMjQ1NzQyODc0MTQAAac9p8kszjJx8y0vAuXY93OJy0jVchfefxxybdYoADD-1rke0ziUeEv6WUcqAQ_aem_4oboO1MZffI7ucoZx3GI4A',
    Icon: YouTubeLogo,
  },
  {
    name: 'Google Maps',
    href: 'https://www.google.com/search?client=ms-android-xiaomi-rvo2b&sca_esv=598771579&sxsrf=ACQVn0-D-HT2u5mkksMuOOz7zgfWYIi8iA:1705402659306&q=om+photography+studio+umaria&ludocid=15290579333970816527&ibp=gwp;0,7&lsig=AB86z5WoWqUIwEp0XlGIRlX2IOa7&kgs=9f3f4c0e2129f922&shndl=-1&shem=lcsnce,lsp&source=sh/x/loc/act/m1/2&fbclid=PARlRTSAODu9tleHRuA2FlbQIxMQBzcnRjBmFwcF9pZA8xMjQwMjQ1NzQyODc0MTQAAafMKLMGpgkVXFGnHl9WDfB8Hsbk8gj1Cx7fNUL8ViaIB6PjBW8rcjryHSnYxA_aem_9mav3X1IKAYqLf86BLoKSQ#lpg=cid:CgIgAQ%3D%3D',
    Icon: GoogleMapsLogo,
  },
  {
    name: 'Gmail',
    href: 'mailto:om.photography.2003@gmail.com',
    Icon: GmailLogo,
  },
  {
    name: 'Playbook',
    href: 'https://www.playbook.com/s/om-photography-studio/qaRvyLkianwVsDc7af7s9beB?fbclid=PAZnRzaAODvBZleHRuA2FlbQIxMQBzcnRjBmFwcF9pZA8xMjQwMjQ1NzQyODc0MTQAAadt_floTsP79qOiPtl_cqlNNvQjJ9FB1z4e0hreXr38Ha4nie0xD-bFL2QsrA_aem_536eCA57LsptfeKiZ_AtvQ',
    Icon: PlaybookLogo,
  },
];

interface SearchEntry {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  keywords: string;
}

export const FrameNestHeader: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItemsCount, openCart } = useCart();
  const { user, isAuthenticated, isAuthLoading, logout, openLoginModal, wishlist } = useAuth();
  const { catalogProducts } = useLiveProducts();

  const searchIndex: SearchEntry[] = React.useMemo(
    () =>
      catalogProducts.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        price: p.price,
        image: p.image,
        keywords: `${p.name} ${p.category} ${p.categorySlug} ${p.description}`.toLowerCase(),
      })),
    [catalogProducts]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'shop' | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const scrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;

    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlScrollBehavior = html.style.scrollBehavior;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyLeft = body.style.left;
    const prevBodyRight = body.style.right;
    const prevBodyWidth = body.style.width;
    const prevBodyOverscroll = body.style.overscrollBehavior;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    body.style.overscrollBehavior = 'none';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      html.style.scrollBehavior = 'auto';
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.left = prevBodyLeft;
      body.style.right = prevBodyRight;
      body.style.width = prevBodyWidth;
      body.style.overscrollBehavior = prevBodyOverscroll;
      window.scrollTo(0, scrollY);
      requestAnimationFrame(() => {
        html.style.scrollBehavior = prevHtmlScrollBehavior;
      });
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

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
    ? searchIndex.filter((item) => item.keywords.includes(trimmedQuery)).slice(0, 6)
    : searchIndex.slice(0, 5);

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
    const exactMatch = searchIndex.find((item) => item.keywords.includes(trimmedQuery));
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
        <div className="max-w-[1380px] mx-auto px-3.5 sm:px-6 lg:px-8 h-[64px] sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
          {/* LEFT: Logo (compact on narrow mobile to prevent crowding) */}
          <Link href="/" className="shrink-0 hover:opacity-90 transition-opacity">
            <span className="sm:hidden block">
              <FrameNestLogo variant="dark" compact />
            </span>
            <span className="hidden sm:block">
              <FrameNestLogo variant="dark" />
            </span>
          </Link>

          {/* CENTER: Navigation */}
          <nav ref={navRef} className="hidden lg:flex items-center gap-7">
            <Link
              href="/"
              className={`${navLinkBase} ${pathname === '/'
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
                className={`${navLinkBase} ${pathname.startsWith('/collections')
                  ? 'text-[#183B2B] font-semibold'
                  : 'text-[#20231F] hover:text-[#183B2B]'
                  }`}
              >
                <span>Shop</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${openDropdown === 'shop' ? 'rotate-180' : ''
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
              href="/custom-frames"
              className={`${navLinkBase} ${pathname.startsWith('/custom-frames')
                ? 'text-[#183B2B] font-semibold'
                : 'text-[#20231F] hover:text-[#183B2B]'
                }`}
            >
              Customize
            </Link>

            <Link
              href="/about"
              className={`${navLinkBase} ${pathname.startsWith('/about')
                ? 'text-[#183B2B] font-semibold'
                : 'text-[#20231F] hover:text-[#183B2B]'
                }`}
            >
              About
            </Link>

            <Link
              href="/contact"
              className={`${navLinkBase} ${pathname.startsWith('/contact')
                ? 'text-[#183B2B] font-semibold'
                : 'text-[#20231F] hover:text-[#183B2B]'
                }`}
            >
              Contact
            </Link>
          </nav>

          {/* RIGHT: Search + Actions */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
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
              className="relative w-9 h-9 rounded-full text-[#20231F] hover:bg-[#E8F0DB] hover:text-[#183B2B] flex items-center justify-center shrink-0 transition-colors"
            >
              <Heart className="w-[18px] h-[18px] sm:w-[19px] sm:h-[19px] stroke-[1.8]" />
              {wishlist.length > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#E9A52D] text-white text-[9px] font-extrabold leading-none flex items-center justify-center ring-[1.5px] ring-white shadow-sm">
                  {wishlist.length > 99 ? '99+' : wishlist.length}
                </span>
              )}
            </Link>

            {/* Account */}
            <div ref={userMenuRef} className="relative shrink-0">
              {isAuthLoading ? (
                <div className="w-9 h-9 rounded-full bg-[#F3EFE8] animate-pulse" />
              ) : isAuthenticated && user ? (
                <button
                  type="button"
                  onClick={() => setShowUserMenu((p) => !p)}
                  aria-label="Account menu"
                  className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-[#E8F0DB] transition-colors"
                >
                  <UserAvatar
                    src={user.avatar}
                    name={user.name}
                    email={user.email}
                    className="w-7 h-7 rounded-full bg-[#183B2B] text-white ring-1 ring-[#315B3C]/25"
                    textClassName="font-bold text-xs text-white"
                  />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openLoginModal('login')}
                  aria-label="Sign in"
                  className="w-9 h-9 flex items-center justify-center rounded-full text-[#20231F] hover:bg-[#E8F0DB] hover:text-[#183B2B] transition-colors"
                >
                  <User className="w-[18px] h-[18px] sm:w-[19px] sm:h-[19px] stroke-[1.8]" />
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
              className="relative w-9 h-9 rounded-full text-[#20231F] hover:bg-[#E8F0DB] hover:text-[#183B2B] flex items-center justify-center shrink-0 transition-colors"
            >
              <ShoppingCart className="w-[18px] h-[18px] sm:w-[19px] sm:h-[19px] stroke-[1.8]" />
              <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#183B2B] text-white text-[9px] font-extrabold leading-none flex items-center justify-center ring-[1.5px] ring-white shadow-sm">
                {totalItemsCount > 99 ? '99+' : totalItemsCount}
              </span>
            </button>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((p) => !p)}
              aria-label="Toggle menu"
              className="lg:hidden w-9 h-9 rounded-full text-[#20231F] hover:bg-[#E8F0DB] flex items-center justify-center shrink-0 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Full-Height Slide-In Sidebar (rendered via Portal) */}
        {isMounted &&
          createPortal(
            <div
              className={`lg:hidden fixed inset-0 z-[140] transition-opacity duration-300 ${mobileMenuOpen
                  ? 'opacity-100 pointer-events-auto'
                  : 'opacity-0 pointer-events-none'
                }`}
              aria-hidden={!mobileMenuOpen}
            >
              {/* Darkened Backdrop (blocks touch scrolling on background) */}
              <div
                onClick={() => setMobileMenuOpen(false)}
                onTouchMove={(e) => e.preventDefault()}
                className="absolute inset-0 bg-black/50 backdrop-blur-[2px] touch-none"
              />

              {/* Full-Height Sidebar Drawer (60% width, slides from right) */}
              <aside
                className={`absolute inset-y-0 right-0 w-[60vw] min-w-[220px] max-w-[300px] h-[100dvh] bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-out ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
                  }`}
                role="dialog"
                aria-modal="true"
                aria-label="Mobile navigation menu"
              >
                {/* 1. Top: Logo & Name + Close Button */}
                <div className="px-3 py-3 bg-[#FAF7F2] border-b border-[#E6E1D8] flex items-center justify-between gap-2 shrink-0">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="min-w-0 shrink"
                  >
                    <FrameNestLogo variant="dark" compact />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="w-7 h-7 rounded-full bg-white border border-[#E6E1D8] text-[#183B2B] hover:bg-[#E8F0DB] flex items-center justify-center shrink-0 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 2. Scrollable Middle: Search + Direct Navlinks */}
                <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-3.5 space-y-3">
                  {/* Search Input */}
                  <form onSubmit={handleSearch} className="relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search..."
                      className="w-full h-9 pl-3 pr-8 text-xs bg-[#F5F2EC] focus:bg-white border border-transparent focus:border-[#315B3C]/40 rounded-full outline-none transition-all"
                    />
                    <button
                      type="submit"
                      aria-label="Search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#183B2B]"
                    >
                      <Search className="w-3.5 h-3.5" />
                    </button>
                  </form>

                  {/* Direct Navlinks (no dropdowns) */}
                  <nav className="space-y-1" aria-label="Sidebar links">
                    {[
                      { label: 'Home', href: '/', icon: Home, active: pathname === '/' },
                      {
                        label: 'Shop',
                        href: '/collections',
                        icon: ShoppingBag,
                        active: pathname.startsWith('/collections'),
                      },
                      {
                        label: 'Categories',
                        href: '/collections',
                        icon: Grid,
                        active: false,
                      },
                      {
                        label: 'Customize',
                        href: '/custom-frames',
                        icon: Sparkles,
                        active: pathname.startsWith('/custom-frames'),
                      },
                      {
                        label: 'About',
                        href: '/about',
                        icon: Info,
                        active: pathname.startsWith('/about'),
                      },
                      {
                        label: 'Contact',
                        href: '/contact',
                        icon: Phone,
                        active: pathname.startsWith('/contact'),
                      },
                    ].map((link) => {
                      const LinkIcon = link.icon;
                      return (
                        <Link
                          key={link.label}
                          href={link.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-semibold transition-colors ${link.active
                              ? 'bg-[#183B2B] text-white'
                              : 'text-[#20231F] hover:bg-[#E8F0DB]/70'
                            }`}
                        >
                          <LinkIcon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{link.label}</span>
                        </Link>
                      );
                    })}
                  </nav>
                </div>

                {/* 3. Compact Profile Row + Single Logout Button */}
                <div className="px-3 py-2.5 border-t border-[#EFEAE2] bg-white shrink-0 space-y-2">
                  {isAuthenticated && user ? (
                    <>
                      <Link
                        href="/account"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#E8F0DB]/70 border border-[#EAE4DA] transition-colors"
                      >
                        <UserAvatar
                          src={user.avatar}
                          name={user.name}
                          email={user.email}
                          className="w-8 h-8 rounded-full bg-[#183B2B] text-white shrink-0"
                          textClassName="font-bold text-xs text-white"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[12px] font-bold text-[#183B2B] truncate leading-tight">
                            {user.name}
                          </p>
                          <p className="text-[10px] text-[#6E6A63] truncate leading-tight">
                            View Profile
                          </p>
                        </div>
                      </Link>
                      <button
                        type="button"
                        onClick={async () => {
                          setMobileMenuOpen(false);
                          await logout();
                        }}
                        className="w-full h-8 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-[11.5px] font-bold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Logout</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        openLoginModal('login');
                      }}
                      className="w-full h-9 rounded-xl bg-[#183B2B] hover:bg-[#122D21] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>Sign In</span>
                    </button>
                  )}
                </div>

                {/* 4. Bottom: Compact Real Social Icons fitting 60% width */}
                <div className="px-2.5 py-2.5 bg-[#FAF7F2] border-t border-[#E6E1D8] shrink-0">
                  <div className="flex items-center justify-between gap-1">
                    {MOBILE_SOCIAL_LINKS.map((soc) => {
                      const Logo = soc.Icon;
                      return (
                        <a
                          key={soc.name}
                          href={soc.href}
                          target={soc.href.startsWith('http') ? '_blank' : undefined}
                          rel={soc.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                          aria-label={soc.name}
                          title={soc.name}
                          className="w-7 h-7 rounded-lg bg-white border border-[#E6E1D8] hover:border-[#183B2B]/40 flex items-center justify-center shadow-sm shrink-0 transition-transform active:scale-95"
                        >
                          <Logo className="w-4 h-4" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              </aside>
            </div>,
            document.body
          )}
      </header>
    </div>
  );
};
