'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Package,
  Bookmark,
  Heart,
  MapPin,
  LogOut,
  ArrowRight,
  Trash2,
  Download,
  Loader2,
  AlertCircle,
  ShieldCheck,
  CreditCard,
  Plus,
  Pencil,
  CheckCircle2,
  Phone,
  Mail,
  User,
  Home,
  Briefcase,
  MapPinned,
  Star,
  ShoppingCart,
  Check,
  ChevronRight,
  Truck,
  RefreshCw,
  Wallet,
  Calendar,
  ShoppingBag,
  Box,
  ChevronUp,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { resolveWishlistProducts, WishlistProductItem } from '@/lib/wishlist';
import { AuthForm, getAuthErrorMessage } from '@/components/auth/AuthForm';
import { AddressFormModal } from '@/components/account/AddressFormModal';
import { FrameNestLogo } from '@/components/framenest/FrameNestLogo';
import { UserAvatar } from '@/components/UserAvatar';
import { OrderStatus, UserAddress } from '@/types';

type AccountTab = 'orders' | 'payments' | 'addresses' | 'profile' | 'designs' | 'wishlist';

const DELIVERY_STEPS: { status: OrderStatus; label: string; description: string }[] = [
  {
    status: 'Received',
    label: 'Received',
    description: 'Order confirmed and queued at our Umaria framing lab.',
  },
  {
    status: 'Printing',
    label: 'Printing',
    description: 'Your photos are being printed with archival pigment inks.',
  },
  {
    status: 'Custom Joinery',
    label: 'Framing',
    description: 'Master craftsmen are cutting and joining your frame moulding.',
  },
  {
    status: 'Glass Mounting',
    label: 'Mounting',
    description: 'Print is being precision-mounted with mat board and protective glass.',
  },
  {
    status: 'Quality Check',
    label: 'QC Check',
    description: 'Final inspection for print clarity, corners, and finish before packing.',
  },
  {
    status: 'Shipped',
    label: 'Shipped',
    description: 'Safely bubble-packed and handed over to our courier partner.',
  },
  {
    status: 'Delivered',
    label: 'Delivered',
    description: 'Order delivered! Hope you love your Om Frames keepsake.',
  },
];

function AccountPageContent() {
  const {
    user,
    isAuthenticated,
    isAuthLoading,
    logout,
    updateProfile,
    addresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    orders,
    isOrdersLoading,
    refreshOrders,
    savedDesigns,
    deleteSavedDesign,
    wishlist,
    isWishlistLoading,
    removeFromWishlist,
    clearWishlist,
  } = useAuth();
  const { addItem } = useCart();

  const searchParams = useSearchParams();
  const urlError = getAuthErrorMessage(searchParams.get('error'));
  const tabParam = searchParams.get('tab') as AccountTab | null;
  const validTabs: AccountTab[] = ['orders', 'payments', 'addresses', 'profile', 'designs', 'wishlist'];
  const [activeTab, setActiveTab] = useState<AccountTab>(
    tabParam && validTabs.includes(tabParam) ? tabParam : 'orders'
  );

  // Sync tab when navigating between /account?tab=... links
  useEffect(() => {
    if (tabParam && validTabs.includes(tabParam)) {
      setActiveTab(tabParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabParam]);

  // Always pull fresh order delivery status from MongoDB when viewing Orders tab
  useEffect(() => {
    if (isAuthenticated && activeTab === 'orders') {
      void refreshOrders();
    }
  }, [isAuthenticated, activeTab, refreshOrders]);

  // Wishlist UI feedback
  const [wishlistAddedId, setWishlistAddedId] = useState<string | null>(null);
  const [wishlistFeedback, setWishlistFeedback] = useState<string | null>(null);
  // Collapsible orders state (collapsed by default)
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Address modal state
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<UserAddress | null>(null);
  const [addressFeedback, setAddressFeedback] = useState<string | null>(null);

  // Profile form state
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileAltPhone, setProfileAltPhone] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfilePhone(user.phone || '');
      setProfileAltPhone(user.alternatePhone || '');
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileFeedback(null);
    setIsSavingProfile(true);
    const res = await updateProfile({
      name: profileName.trim(),
      phone: profilePhone.trim(),
      alternatePhone: profileAltPhone.trim(),
    });
    setIsSavingProfile(false);
    if (res.success) {
      setProfileFeedback({ type: 'success', text: 'Contact details saved successfully.' });
    } else {
      setProfileFeedback({ type: 'error', text: res.error || 'Could not update profile.' });
    }
  };

  if (isAuthLoading) {
    return (
      <div className="bg-[#FAF7F2] min-h-screen pt-20 pb-24 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-gray-500">
          <Loader2 className="w-8 h-8 animate-spin text-[#183B2B]" />
          <p className="text-xs font-semibold">Checking your session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="bg-[#FAF7F2] min-h-screen pt-8 pb-16 sm:pt-16 sm:pb-24 text-[#20231F] flex items-center justify-center px-3.5 sm:px-4">
        <div className="w-full max-w-md px-5 py-6 sm:p-10 bg-white rounded-2xl sm:rounded-3xl border border-[#E6E1D8] shadow-sm">
          <div className="text-center mb-5 sm:mb-6">
            <div className="flex justify-center mb-3 sm:mb-4">
              <FrameNestLogo variant="dark" />
            </div>
            <span className="text-[10.5px] sm:text-xs font-bold uppercase tracking-wider text-[#183B2B] bg-[#E8F0DB] px-3 py-1 rounded-full inline-block mb-2">
              Om Frames Customer Portal
            </span>
            <h1 className="text-xl sm:text-3xl font-extrabold text-[#20231F] tracking-tight">
              Welcome to Om Frames
            </h1>
            <p className="text-[11.5px] sm:text-xs text-gray-500 mt-1">
              Sign in or create an account to manage addresses, orders, payments, and saved frames.
            </p>
          </div>

          {urlError && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{urlError}</span>
            </div>
          )}

          <AuthForm initialMode="login" callbackUrl="/account" />

          <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-center gap-2 text-[11px] text-gray-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Protected with encrypted sessions &amp; bcrypt password hashing.</span>
          </div>
        </div>
      </div>
    );
  }

  const wishlistProducts = resolveWishlistProducts(wishlist);
  const handleAddWishlistToCart = (item: WishlistProductItem) => {
    addItem({
      productId: item.id,
      isCustom: false,
      name: item.name,
      summary: item.summary,
      price: item.price,
      quantity: 1,
      image: item.image,
    });
    setWishlistAddedId(item.id);
    setWishlistFeedback(`"${item.name}" added to your cart.`);
    setTimeout(() => setWishlistAddedId(null), 1300);
  };

  const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
  const successfulOrders = orders.filter(
    (o) => (o.payment?.status || 'Paid') === 'Paid' || o.status === 'Delivered'
  ).length;

  const tabs: {
    id: AccountTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'orders', label: 'My Orders', icon: ShoppingBag },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
    { id: 'profile', label: 'Account Details', icon: User },
    { id: 'designs', label: 'Saved Frames', icon: Bookmark },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
  ];

  const statCards = [
    {
      tab: 'orders' as AccountTab,
      label: 'Total Orders',
      value: orders.length.toString(),
      icon: ShoppingBag,
      circleBg: 'bg-[#EEF5EC] text-[#183B2B]',
    },
    {
      tab: 'orders' as AccountTab,
      label: 'Successful Orders',
      value: successfulOrders.toString(),
      icon: CheckCircle2,
      circleBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      tab: 'wishlist' as AccountTab,
      label: 'Wishlist',
      value: wishlistProducts.length.toString(),
      icon: Heart,
      circleBg: 'bg-rose-50 text-rose-500',
    },
    {
      tab: 'payments' as AccountTab,
      label: 'Total Paid',
      value: `₹${totalSpent.toLocaleString('en-IN')}`,
      icon: Wallet,
      circleBg: 'bg-sky-50 text-sky-600',
    },
  ];

  const toggleOrder = (orderId: string) => {
    setExpandedOrderId((prev) => (prev === orderId ? null : orderId));
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] pt-3.5 sm:pt-5 pb-20 sm:pb-16 text-[#20231F]">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 space-y-3 sm:space-y-4">
        {/* Compact Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-[11px] sm:text-xs text-[#6E6A63]" aria-label="Breadcrumb">
          <Link href="/" className="inline-flex items-center gap-1 hover:text-[#183B2B]">
            <Home className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#A7A195]" />
          <span className="font-semibold text-[#183B2B]">My Account</span>
        </nav>

        {/* Compact Soft Welcome Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-[#DCE4D5] bg-gradient-to-r from-[#F4F8F2] via-[#FFFFFF] to-[#EDF3E8] px-4 py-3.5 sm:px-6 sm:py-5 shadow-sm">
          {/* Subtle decorative curves matching the clean reference look */}
          <div className="absolute -right-12 -top-16 w-44 h-44 sm:w-56 sm:h-56 rounded-full bg-[#DCE8D4]/55 pointer-events-none" />
          <div className="absolute right-14 sm:right-20 -bottom-20 sm:-bottom-24 w-36 h-36 sm:w-48 sm:h-48 rounded-full bg-[#E8F0DB]/65 pointer-events-none" />

          <div className="relative z-10 space-y-2.5 sm:space-y-0">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <UserAvatar
                  src={user.avatar}
                  name={user.name}
                  email={user.email}
                  className="w-12 h-12 sm:w-[72px] sm:h-[72px] rounded-full bg-[#183B2B] ring-[3px] sm:ring-4 ring-white shadow-md text-white shrink-0"
                  textClassName="text-lg sm:text-[26px] font-extrabold text-white"
                />

                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs font-medium text-[#5A5752]">Welcome back,</p>
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <h1 className="font-heading text-lg sm:text-2xl font-extrabold text-[#183B2B] tracking-tight truncate">
                      {user.name}
                    </h1>
                    <span
                      className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-emerald-600 text-white inline-flex items-center justify-center shrink-0"
                      title="Verified Account"
                    >
                      <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[3]" />
                    </span>
                  </div>
                  {/* Desktop inline contact info */}
                  <div className="hidden sm:flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-[#5A5752]">
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <Mail className="w-3.5 h-3.5 text-[#315B3C] shrink-0" />
                      <span className="truncate">{user.email}</span>
                    </span>
                    {user.phone && (
                      <>
                        <span className="text-[#CBC5B9]">|</span>
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#315B3C] shrink-0" />
                          <span>{user.phone}</span>
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-white hover:bg-red-50 border border-[#D4DDD0] hover:border-red-200 text-[#183B2B] hover:text-red-600 text-[11px] sm:text-xs font-bold transition-colors shadow-sm shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
                <span className="sm:hidden">Logout</span>
              </button>
            </div>

            {/* Mobile contact row beneath avatar + name for clean readability */}
            <div className="flex sm:hidden flex-wrap items-center gap-x-3 gap-y-1 pt-2 border-t border-[#DDE5D8]/80 text-[11px] text-[#5A5752]">
              <span className="inline-flex items-center gap-1.5 min-w-0 max-w-full">
                <Mail className="w-3 h-3 text-[#315B3C] shrink-0" />
                <span className="truncate">{user.email}</span>
              </span>
              {user.phone && (
                <span className="inline-flex items-center gap-1.5 shrink-0">
                  <Phone className="w-3 h-3 text-[#315B3C] shrink-0" />
                  <span>{user.phone}</span>
                </span>
              )}
            </div>
          </div>
        </section>

        {/* 4 Compact Equal-Width White Stat Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            const isTabActive = activeTab === stat.tab && (stat.label !== 'Successful Orders');
            return (
              <button
                key={stat.label}
                type="button"
                onClick={() => setActiveTab(stat.tab)}
                className={`group bg-white rounded-2xl border px-3 py-2.5 sm:px-4 sm:py-3.5 flex items-center justify-between gap-2 text-left shadow-sm hover:shadow transition-all ${
                  isTabActive
                    ? 'border-[#183B2B]/35 ring-1 ring-[#183B2B]/10'
                    : 'border-[#EAE4DA] hover:border-[#C7D6BE]'
                }`}
              >
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 ${stat.circleBg}`}
                  >
                    <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10.5px] sm:text-[11px] font-medium text-[#6E6A63] block leading-tight truncate">
                      {stat.label}
                    </span>
                    <span className="text-base sm:text-xl font-extrabold text-[#1E231F] leading-tight block mt-0.5 truncate">
                      {stat.value}
                    </span>
                  </div>
                </div>
                <span className="hidden sm:flex w-6 h-6 rounded-full bg-[#F4F2ED] group-hover:bg-[#E8F0DB] text-[#5A5752] group-hover:text-[#183B2B] items-center justify-center shrink-0 transition-colors">
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </button>
            );
          })}
        </section>

        {/* Single Horizontal Full-Width Pill Tab Bar */}
        <nav
          className="bg-white rounded-2xl sm:rounded-full border border-[#EAE4DA] p-1 sm:p-1.5 shadow-sm flex items-center gap-1 overflow-x-auto no-scrollbar snap-x snap-mandatory"
          aria-label="Account sections"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isCurrent = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 sm:flex-1 sm:min-w-fit snap-start px-3 py-2 sm:px-4 sm:py-2 rounded-xl sm:rounded-full text-[11.5px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-all ${
                  isCurrent
                    ? 'bg-[#183B2B] text-white font-bold shadow-sm'
                    : 'text-[#4F4C46] hover:bg-[#F5F2EC] hover:text-[#183B2B]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* ═══════════════ TAB 1: MY ORDERS ═══════════════ */}
        {activeTab === 'orders' && (
          <section className="bg-white rounded-2xl border border-[#EAE4DA] shadow-sm overflow-hidden">
            {/* Section Card Header */}
            <div className="px-4 py-3.5 sm:px-5 sm:py-4 border-b border-[#F0ECE4] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#EEF5EC] text-[#183B2B] flex items-center justify-center shrink-0">
                  <Box className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-extrabold text-[#20231F] leading-tight">
                    Recent Orders
                  </h2>
                  <p className="text-[10.5px] sm:text-[11px] text-[#6E6A63] truncate">
                    Track and manage your orders · Live studio updates
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void refreshOrders()}
                disabled={isOrdersLoading}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-0 sm:py-0 rounded-full sm:rounded-none bg-[#F4F7F2] sm:bg-transparent border border-[#DDE5D8] sm:border-0 text-[11px] sm:text-xs font-bold text-[#183B2B] hover:text-[#122D21] disabled:opacity-60 shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isOrdersLoading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{isOrdersLoading ? 'Syncing…' : 'Refresh Status'}</span>
                <span className="sm:hidden">{isOrdersLoading ? 'Syncing' : 'Refresh'}</span>
              </button>
            </div>

            {isOrdersLoading && orders.length === 0 ? (
              <div className="py-10 sm:py-12 text-center">
                <Loader2 className="w-6 h-6 animate-spin text-[#183B2B] mx-auto mb-2" />
                <p className="text-xs text-[#6E6A63] font-semibold">Loading your orders...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="py-10 px-4 sm:py-12 sm:px-6 text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#EEF5EC] text-[#183B2B] flex items-center justify-center mx-auto mb-3">
                  <Package className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-[#20231F] mb-1">
                  No Orders Placed Yet
                </h3>
                <p className="text-xs text-[#6E6A63] mb-5 max-w-sm mx-auto">
                  Start framing your favorite memories or choose from our handcrafted collections.
                </p>
                <Link
                  href="/collections"
                  className="inline-flex items-center gap-2 bg-[#183B2B] text-white px-5 py-2.5 rounded-full text-xs font-bold hover:bg-[#122D21] transition-colors"
                >
                  <span>Browse Collections</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#F0ECE4]">
                {orders.map((order) => {
                  const payStatus = order.payment?.status || 'Paid';
                  const isPaid = payStatus === 'Paid';
                  const isExpanded = expandedOrderId === order.id;
                  const firstItem = order.items[0];
                  const firstIsCutout = firstItem?.image?.startsWith('/images/frames/');
                  const activeStepIdx = Math.max(
                    0,
                    DELIVERY_STEPS.findIndex((s) => s.status === order.status)
                  );
                  const activeStepMeta = DELIVERY_STEPS[activeStepIdx] || DELIVERY_STEPS[0];
                  const progressPct = Math.round(
                    ((activeStepIdx + 1) / DELIVERY_STEPS.length) * 100
                  );
                  const barFill =
                    order.status === 'Delivered'
                      ? 'bg-emerald-500'
                      : order.status === 'Shipped'
                      ? 'bg-sky-500'
                      : order.status === 'Received'
                      ? 'bg-[#315B3C]'
                      : 'bg-amber-500';
                  const statusTone =
                    order.status === 'Delivered'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : order.status === 'Shipped'
                      ? 'bg-sky-50 text-sky-700 border-sky-200'
                      : order.status === 'Received'
                      ? 'bg-[#EEF5EC] text-[#183B2B] border-[#CEDCC6]'
                      : 'bg-amber-50 text-amber-800 border-amber-200';

                  return (
                    <div key={order.id} className="transition-colors">
                      {/* Horizontal Clean Reference Order Row */}
                      <div className="px-4 py-3.5 sm:px-5 sm:py-4 space-y-2.5 sm:space-y-3 hover:bg-[#FCFBF8]">
                        <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4">
                          {/* Left: Thumbnail + Product Name + Order ID + Date */}
                          <div className="flex items-start md:items-center gap-3 sm:gap-3.5 flex-1 min-w-0">
                            {firstItem && (
                              <div
                                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl border border-[#EAE4DA] shrink-0 overflow-hidden ${
                                  firstIsCutout ? 'bg-white p-1' : 'bg-[#F5F2EC]'
                                }`}
                              >
                                <img
                                  src={firstItem.image}
                                  alt={firstItem.name}
                                  className={`w-full h-full ${
                                    firstIsCutout ? 'object-contain' : 'object-cover'
                                  }`}
                                />
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <p className="text-[15px] sm:text-[15px] font-extrabold text-[#20231F] leading-snug line-clamp-2 md:truncate">
                                {firstItem?.name || 'Order items'}
                                {order.items.length > 1
                                  ? ` +${order.items.length - 1} more`
                                  : ''}
                              </p>
                              <p className="text-[11px] sm:text-[11.5px] text-[#6E6A63] mt-0.5 truncate">
                                ID:{' '}
                                <span className="font-mono font-semibold text-[#343833]">
                                  {order.id}
                                </span>
                              </p>
                              <p className="text-[11px] sm:text-[11.5px] text-[#6E6A63] inline-flex items-center gap-1 mt-0.5">
                                <Calendar className="w-3 h-3 text-[#8E8A82]" />
                                <span>{order.date}</span>
                              </p>
                            </div>
                          </div>

                          {/* Mobile combined Status + Amount row */}
                          <div className="flex md:hidden items-center justify-between gap-2 pt-0.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                                  isPaid
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-amber-50 text-amber-800 border-amber-200'
                                }`}
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                {isPaid ? 'Paid' : payStatus}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${statusTone}`}
                              >
                                <Truck className="w-3 h-3" />
                                {order.status}
                              </span>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="text-base font-extrabold text-[#183B2B] block leading-tight">
                                ₹{order.total.toLocaleString('en-IN')}
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleOrder(order.id)}
                                className="inline-flex items-center gap-0.5 text-[10.5px] font-bold text-[#183B2B] hover:underline"
                              >
                                <span>{isExpanded ? 'Hide' : 'Details'}</span>
                                {isExpanded ? (
                                  <ChevronUp className="w-3 h-3" />
                                ) : (
                                  <ArrowRight className="w-2.5 h-2.5" />
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Desktop Middle-Left: Stacked Payment & Status Pills */}
                          <div className="hidden md:flex flex-col items-start justify-start gap-1.5 px-4 border-l border-[#EFEAE2] shrink-0">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                isPaid
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-amber-50 text-amber-800 border-amber-200'
                              }`}
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              {isPaid ? 'Paid' : payStatus}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusTone}`}
                            >
                              <Truck className="w-3 h-3" />
                              {order.status}
                            </span>
                          </div>

                          {/* Desktop Middle-Right: Amount + View Details Link */}
                          <div className="hidden md:flex flex-col items-start justify-center gap-0.5 px-4 border-l border-[#EFEAE2] shrink-0 min-w-[125px]">
                            <span className="text-lg font-extrabold text-[#20231F]">
                              ₹{order.total.toLocaleString('en-IN')}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleOrder(order.id)}
                              className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#183B2B] hover:underline"
                            >
                              <span>{isExpanded ? 'Hide Details' : 'View Details'}</span>
                              {isExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ArrowRight className="w-3 h-3" />
                              )}
                            </button>
                          </div>

                          {/* Right: Stacked Download Invoice & Track Order Buttons */}
                          <div className="grid grid-cols-2 md:flex md:flex-col gap-2 md:w-[165px] shrink-0 md:pl-4 md:border-l md:border-[#EFEAE2]">
                            <Link
                              href={`/order-confirmation/${order.id}`}
                              className="h-9 px-2.5 sm:px-3 rounded-lg bg-white hover:bg-[#F5F2EC] border border-[#D7DFD3] text-[#183B2B] text-[11px] sm:text-[11.5px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                            >
                              <Download className="w-3.5 h-3.5 shrink-0" />
                              <span className="sm:hidden">Invoice</span>
                              <span className="hidden sm:inline">Download Invoice</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleOrder(order.id)}
                              className="h-9 px-2.5 sm:px-3 rounded-lg bg-[#183B2B] hover:bg-[#122D21] text-white text-[11px] sm:text-[11.5px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shadow-sm"
                            >
                              <Box className="w-3.5 h-3.5 shrink-0" />
                              <span>{isExpanded ? 'Hide Progress' : 'Track Order'}</span>
                            </button>
                          </div>
                        </div>

                        {/* Compact Live Progress Strip */}
                        <div className="flex items-center gap-2.5">
                          <div className="flex-1 h-1.5 rounded-full bg-[#EFEAE2] overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${barFill}`}
                              style={{ width: `${progressPct}%` }}
                            />
                          </div>
                          <span className="text-[10px] sm:text-[10.5px] font-semibold text-[#6E6A63] whitespace-nowrap shrink-0">
                            Step {activeStepIdx + 1}/{DELIVERY_STEPS.length} ·{' '}
                            <strong className="text-[#183B2B]">{activeStepMeta.label}</strong>
                          </span>
                        </div>
                      </div>

                      {/* Expandable Order Details + Full 7-Stage Delivery Tracker */}
                      {isExpanded && (
                        <div className="px-3.5 pb-4 pt-3.5 sm:px-5 sm:pb-5 sm:pt-4 border-t border-[#F0ECE4] bg-[#FAF7F2]/80 space-y-3 sm:space-y-3.5 text-xs">
                          {/* 7-Stage Progress Tracker */}
                          <div className="bg-white rounded-xl border border-[#E2E8DC] p-3.5 sm:p-4 space-y-3">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#315B3C] flex items-center gap-1.5">
                                  <Truck className="w-3.5 h-3.5" />
                                  Delivery &amp; Production Progress
                                </p>
                                <p className="text-sm font-extrabold text-[#183B2B] mt-0.5">
                                  {order.status}{' '}
                                  <span className="text-[11px] font-semibold text-[#6E6A63]">
                                    ({progressPct}% complete)
                                  </span>
                                </p>
                                <p className="text-[11px] text-[#5A5752]">
                                  {activeStepMeta.description}
                                </p>
                              </div>
                              <div className="text-left sm:text-right text-[11px] text-[#5A5752] w-full sm:w-auto pt-1.5 sm:pt-0 border-t sm:border-t-0 border-[#F0ECE4]">
                                <p>
                                  Est. Delivery:{' '}
                                  <strong className="text-[#183B2B]">
                                    {order.estimatedDelivery}
                                  </strong>
                                </p>
                                {order.trackingNumber && (
                                  <p>
                                    Tracking:{' '}
                                    <strong className="font-mono text-[#183B2B]">
                                      {order.trackingNumber}
                                    </strong>
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="relative pt-1 overflow-x-auto no-scrollbar -mx-1 px-1">
                              <div className="grid grid-cols-7 gap-1 sm:gap-2 relative min-w-[440px] sm:min-w-0">
                                <div className="absolute top-3.5 left-[7%] right-[7%] h-0.5 bg-[#E6E1D8] pointer-events-none" />
                                <div
                                  className={`absolute top-3.5 left-[7%] h-0.5 transition-all duration-500 pointer-events-none ${barFill}`}
                                  style={{
                                    width: `${Math.round(
                                      (activeStepIdx / (DELIVERY_STEPS.length - 1)) * 86
                                    )}%`,
                                  }}
                                />

                                {DELIVERY_STEPS.map((step, idx) => {
                                  const isDone = idx <= activeStepIdx;
                                  const isCurrent = idx === activeStepIdx;
                                  return (
                                    <div
                                      key={step.status}
                                      className="relative z-10 flex flex-col items-center text-center gap-1"
                                    >
                                      <div
                                        className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                                          isCurrent
                                            ? order.status === 'Delivered'
                                              ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                                              : 'bg-[#183B2B] text-white ring-4 ring-[#E8F0DB]'
                                            : isDone
                                            ? 'bg-[#315B3C] text-white'
                                            : 'bg-[#F2EEE6] text-[#8E8A82] border border-[#E6E1D8]'
                                        }`}
                                      >
                                        {isDone ? (
                                          <CheckCircle2 className="w-3.5 h-3.5" />
                                        ) : (
                                          idx + 1
                                        )}
                                      </div>
                                      <span
                                        className={`text-[9.5px] sm:text-[10px] leading-tight font-bold whitespace-nowrap ${
                                          isCurrent
                                            ? 'text-[#183B2B]'
                                            : isDone
                                            ? 'text-[#315B3C]'
                                            : 'text-[#8E8A82]'
                                        }`}
                                      >
                                        {step.label}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          {/* Items List */}
                          <div className="divide-y divide-[#F0ECE4] bg-white rounded-xl border border-[#EAE4DA] overflow-hidden">
                            {order.items.map((item) => {
                              const isCutout = item.image.startsWith('/images/frames/');
                              return (
                                <div
                                  key={item.cartItemId}
                                  className="p-3 flex items-start sm:items-center justify-between gap-3"
                                >
                                  <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0">
                                    <div
                                      className={`w-12 h-12 rounded-lg border border-[#E6E1D8] shrink-0 overflow-hidden ${
                                        isCutout ? 'bg-white p-0.5' : 'bg-[#F5F2EC]'
                                      }`}
                                    >
                                      <img
                                        src={item.image}
                                        alt={item.name}
                                        className={`w-full h-full ${
                                          isCutout ? 'object-contain' : 'object-cover'
                                        }`}
                                      />
                                    </div>
                                    <div className="min-w-0">
                                      <p className="font-extrabold text-[#20231F] text-[13px] sm:text-[13.5px] leading-snug line-clamp-2">
                                        {item.name}
                                      </p>
                                      <p className="text-[11px] text-[#6E6A63]">
                                        {item.summary ||
                                          (item.isCustom ? 'Custom Frame' : 'Photo Frame')}
                                      </p>
                                      <p className="text-[10.5px] font-semibold text-[#315B3C]">
                                        Qty: {item.quantity} × ₹{item.price.toLocaleString('en-IN')}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="font-extrabold text-[#183B2B] text-[13px] sm:text-sm shrink-0">
                                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          {/* Shipping Address & Payment Info */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11.5px]">
                            <div className="bg-white rounded-xl border border-[#EAE4DA] p-3 sm:p-3.5 space-y-1 text-[#4F4C46]">
                              <span className="font-extrabold text-[#315B3C] uppercase tracking-wider text-[10px] flex items-center gap-1.5 mb-1">
                                <MapPin className="w-3.5 h-3.5" />
                                Shipping Address &amp; Contact
                              </span>
                              <p className="font-bold text-[#20231F] text-[13px]">
                                {order.customer.fullName}
                                {order.customer.addressLabel && (
                                  <span className="ml-2 text-[9.5px] font-bold uppercase bg-[#E8F0DB] text-[#183B2B] px-2 py-0.5 rounded-full">
                                    {order.customer.addressLabel}
                                  </span>
                                )}
                              </p>
                              <p className="leading-relaxed break-words">
                                {order.customer.address}
                                {order.customer.landmark ? `, ${order.customer.landmark}` : ''}
                                <br />
                                {order.customer.city}
                                {order.customer.state ? `, ${order.customer.state}` : ''} –{' '}
                                <strong className="text-[#20231F]">
                                  {order.customer.postalCode}
                                </strong>
                                <br />
                                {order.customer.country}
                              </p>
                              <p className="pt-1 flex items-center gap-1.5 font-medium text-[#20231F]">
                                <Phone className="w-3 h-3 text-[#77736D] shrink-0" />
                                {order.customer.phone}
                              </p>
                              <p className="flex items-center gap-1.5 text-[#5A5752] break-all">
                                <Mail className="w-3 h-3 text-[#77736D] shrink-0" />
                                {order.customer.email}
                              </p>
                            </div>

                            <div className="bg-white rounded-xl border border-[#EAE4DA] p-3 sm:p-3.5 space-y-1 text-[#4F4C46]">
                              <span className="font-extrabold text-[#315B3C] uppercase tracking-wider text-[10px] flex items-center gap-1.5 mb-1">
                                <CreditCard className="w-3.5 h-3.5" />
                                Payment Information
                              </span>
                              <p className="font-bold text-[#20231F] text-[13px]">
                                {order.payment?.methodLabel || order.paymentMethod}
                              </p>
                              {order.payment?.upiId && (
                                <p className="break-all">
                                  UPI ID: <strong>{order.payment.upiId}</strong>
                                </p>
                              )}
                              {order.payment?.cardLast4 && (
                                <p>
                                  Card: <strong>•••• {order.payment.cardLast4}</strong>
                                </p>
                              )}
                              {order.payment?.bankName && (
                                <p>
                                  Bank: <strong>{order.payment.bankName}</strong>
                                </p>
                              )}
                              <p className="font-mono text-[10.5px] break-all">
                                Txn ID:{' '}
                                <strong className="text-[#20231F]">
                                  {order.payment?.paymentId || order.paymentId || '—'}
                                </strong>
                              </p>
                              {order.payment?.providerOrderId && (
                                <p className="font-mono text-[10px] text-[#77736D] break-all">
                                  Gateway Order: {order.payment.providerOrderId}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Totals Summary */}
                          <div className="bg-white rounded-xl border border-[#EAE4DA] p-3 sm:p-3.5 space-y-1 text-[11.5px]">
                            <div className="flex justify-between text-[#5A5752]">
                              <span>Subtotal</span>
                              <span className="font-semibold text-[#20231F]">
                                ₹{order.subtotal.toLocaleString('en-IN')}
                              </span>
                            </div>
                            {order.discount > 0 && (
                              <div className="flex justify-between text-emerald-700 font-semibold">
                                <span>
                                  Discount {order.couponCode ? `(${order.couponCode})` : ''}
                                </span>
                                <span>-₹{order.discount.toLocaleString('en-IN')}</span>
                              </div>
                            )}
                            {Boolean(order.handlingFee && order.handlingFee > 0) && (
                              <>
                                <div className="flex justify-between text-[#5A5752]">
                                  <span>Packaging, Delivery &amp; Handling</span>
                                  <span className="font-semibold text-[#20231F]">
                                    ₹{(order.handlingFee || 0).toLocaleString('en-IN')}
                                  </span>
                                </div>
                                <div className="flex justify-between text-[#5A5752]">
                                  <span>All-India Express Delivery</span>
                                  <span className="font-semibold text-emerald-700">
                                    {order.shipping === 0 ? 'Included' : `₹${order.shipping}`}
                                  </span>
                                </div>
                              </>
                            )}
                            <div className="flex justify-between pt-2 border-t border-[#EFEAE2] text-sm font-extrabold">
                              <span className="text-[#20231F]">Total Amount</span>
                              <span className="text-[#183B2B]">
                                ₹{order.total.toLocaleString('en-IN')}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ═══════════════ TAB 2: PAYMENTS ═══════════════ */}
        {activeTab === 'payments' && (
          <section className="bg-white rounded-2xl border border-[#EAE4DA] shadow-sm overflow-hidden">
            <div className="px-4 py-3.5 sm:px-5 sm:py-4 border-b border-[#F0ECE4] flex items-center gap-2.5 sm:gap-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-extrabold text-[#20231F]">
                  Payment History
                </h2>
                <p className="text-[10.5px] sm:text-[11px] text-[#6E6A63] truncate">
                  Verified Razorpay transactions and downloadable invoices
                </p>
              </div>
            </div>

            {orders.length === 0 ? (
              <div className="py-10 sm:py-12 text-center px-4 sm:px-6">
                <CreditCard className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <h3 className="text-base font-bold mb-1">No Payment History Yet</h3>
                <p className="text-xs text-[#6E6A63] mb-4">
                  All your UPI, card, and net banking payment records will appear here.
                </p>
                <Link
                  href="/collections"
                  className="inline-flex items-center gap-2 bg-[#183B2B] text-white px-5 py-2.5 rounded-full text-xs font-bold hover:bg-[#122D21]"
                >
                  <span>Shop Frames</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <>
                {/* Mobile Card List (no horizontal table scrolling) */}
                <div className="sm:hidden divide-y divide-[#F0ECE4]">
                  {orders.map((order) => {
                    const pay = order.payment;
                    const payStatus = pay?.status || 'Paid';
                    return (
                      <div key={order.id} className="p-4 space-y-2.5 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-extrabold text-[#183B2B] text-[13px] truncate">
                              {order.id}
                            </p>
                            <p className="text-[11px] text-[#6E6A63] inline-flex items-center gap-1 mt-0.5">
                              <Calendar className="w-3 h-3 text-[#8E8A82]" />
                              {order.date}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-base font-extrabold text-[#20231F] leading-tight">
                              ₹{order.total.toLocaleString('en-IN')}
                            </p>
                            <span
                              className={`mt-1 inline-flex text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                payStatus === 'Paid'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-amber-50 text-amber-800 border-amber-200'
                              }`}
                            >
                              {payStatus}
                            </span>
                          </div>
                        </div>

                        <div className="bg-[#FAF7F2] rounded-xl border border-[#EFEAE2] px-3 py-2 space-y-0.5 text-[11px]">
                          <p className="font-semibold text-[#20231F]">
                            {pay?.methodLabel || order.paymentMethod}
                          </p>
                          {pay?.upiId && <p className="text-[#6E6A63] break-all">{pay.upiId}</p>}
                          {pay?.cardLast4 && (
                            <p className="text-[#6E6A63]">Card •••• {pay.cardLast4}</p>
                          )}
                          {pay?.bankName && <p className="text-[#6E6A63]">{pay.bankName}</p>}
                          <p className="font-mono text-[10.5px] text-[#5A5752] break-all pt-0.5">
                            Txn: {pay?.paymentId || order.paymentId || '—'}
                          </p>
                        </div>

                        <div className="flex justify-end">
                          <Link
                            href={`/order-confirmation/${order.id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D7DFD3] bg-white hover:bg-[#F5F2EC] text-[#183B2B] text-[11px] font-bold"
                          >
                            <Download className="w-3 h-3" />
                            <span>View Invoice</span>
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[660px]">
                    <thead className="bg-[#FAF7F2] border-b border-[#EFEAE2] text-[#6E6A63] uppercase text-[10.5px] font-bold">
                      <tr>
                        <th className="py-3 px-5">Payment ID</th>
                        <th className="py-3 px-4">Order Ref</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Method</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-5 text-right">Receipt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0ECE4]">
                      {orders.map((order) => {
                        const pay = order.payment;
                        const payStatus = pay?.status || 'Paid';
                        return (
                          <tr key={order.id} className="hover:bg-[#FCFBF8] transition-colors">
                            <td className="py-3.5 px-5 font-mono text-[11px] font-semibold text-[#343833]">
                              {pay?.paymentId || order.paymentId || '—'}
                            </td>
                            <td className="py-3.5 px-4 font-bold text-[#183B2B]">{order.id}</td>
                            <td className="py-3.5 px-4 text-[#6E6A63]">{order.date}</td>
                            <td className="py-3.5 px-4">
                              <span className="font-semibold text-[#20231F] block">
                                {pay?.methodLabel || order.paymentMethod}
                              </span>
                              {pay?.upiId && (
                                <span className="text-[10.5px] text-[#6E6A63]">{pay.upiId}</span>
                              )}
                              {pay?.cardLast4 && (
                                <span className="text-[10.5px] text-[#6E6A63]">
                                  Card •••• {pay.cardLast4}
                                </span>
                              )}
                              {pay?.bankName && (
                                <span className="text-[10.5px] text-[#6E6A63]">{pay.bankName}</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 font-extrabold text-[#20231F]">
                              ₹{order.total.toLocaleString('en-IN')}
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full border ${
                                  payStatus === 'Paid'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-amber-50 text-amber-800 border-amber-200'
                                }`}
                              >
                                {payStatus}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-right">
                              <Link
                                href={`/order-confirmation/${order.id}`}
                                className="text-[#183B2B] font-bold hover:underline"
                              >
                                View →
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        )}

        {/* ═══════════════ TAB 3: SAVED ADDRESSES ═══════════════ */}
        {activeTab === 'addresses' && (
          <section className="bg-white rounded-2xl border border-[#EAE4DA] shadow-sm overflow-hidden">
            <div className="px-4 py-3.5 sm:px-5 sm:py-4 border-b border-[#F0ECE4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#EEF5EC] text-[#183B2B] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-extrabold text-[#20231F]">
                    Saved Delivery Addresses
                  </h2>
                  <p className="text-[10.5px] sm:text-[11px] text-[#6E6A63]">
                    Manage addresses for fast selection at checkout
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingAddress(null);
                  setIsAddressModalOpen(true);
                }}
                className="w-full sm:w-auto bg-[#183B2B] hover:bg-[#122D21] text-white px-4 py-2 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add New Address</span>
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-3.5 sm:space-y-4">
              {addressFeedback && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{addressFeedback}</span>
                </div>
              )}

              {addresses.length === 0 ? (
                <div className="py-10 px-4 text-center rounded-xl border border-dashed border-[#DAD3C6] bg-[#FAF7F2]/50">
                  <MapPin className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <h3 className="text-base font-bold text-[#20231F] mb-1">
                    No Saved Addresses Yet
                  </h3>
                  <p className="text-xs text-[#6E6A63] mb-4 max-w-sm mx-auto">
                    Add your home or office address to speed up future orders.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAddress(null);
                      setIsAddressModalOpen(true);
                    }}
                    className="bg-[#183B2B] text-white px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Your First Address</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                  {addresses.map((addr) => {
                    const LabelIcon =
                      addr.label === 'Work'
                        ? Briefcase
                        : addr.label === 'Other'
                        ? MapPinned
                        : Home;
                    const labelAccent =
                      addr.label === 'Work'
                        ? 'bg-sky-50 text-sky-700 border-sky-200/80'
                        : addr.label === 'Other'
                        ? 'bg-amber-50 text-amber-800 border-amber-200/80'
                        : 'bg-[#E8F0DB] text-[#183B2B] border-[#CFE0B8]';
                    return (
                      <div
                        key={addr.id}
                        className={`group rounded-2xl border overflow-hidden flex flex-col justify-between bg-white shadow-sm hover:shadow-md transition-all ${
                          addr.isDefault
                            ? 'border-[#183B2B]/40 border-t-[3px] border-t-[#183B2B] ring-1 ring-[#183B2B]/10'
                            : 'border-[#E6E0D5] hover:border-[#C5D4BC]'
                        }`}
                      >
                        {/* Top Card Strip: Label + Default Badge */}
                        <div
                          className={`px-4 py-2.5 flex items-center justify-between gap-2 border-b ${
                            addr.isDefault
                              ? 'bg-[#F4F8F2] border-[#DDE6D6]'
                              : 'bg-[#FAF7F2]/80 border-[#EFEAE2]'
                          }`}
                        >
                          <span
                            className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${labelAccent}`}
                          >
                            <LabelIcon className="w-3.5 h-3.5" />
                            <span>{addr.label}</span>
                          </span>
                          {addr.isDefault ? (
                            <span className="inline-flex items-center gap-1 text-[10.5px] font-bold bg-[#183B2B] text-white px-2.5 py-1 rounded-full shadow-sm">
                              <Star className="w-2.5 h-2.5 fill-[#E9C46A] text-[#E9C46A]" />
                              <span>Default</span>
                            </span>
                          ) : (
                            <span className="text-[10.5px] font-semibold text-[#8E8A82]">
                              Saved Address
                            </span>
                          )}
                        </div>

                        {/* Address Details Body */}
                        <div className="p-4 flex-1 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-[15px] font-extrabold text-[#183B2B] leading-snug">
                              {addr.fullName}
                            </p>
                          </div>

                          <div className="flex items-start gap-2.5 text-[12.5px] text-[#4F4C46]">
                            <span className="w-7 h-7 rounded-lg bg-[#EEF5EC] text-[#315B3C] flex items-center justify-center shrink-0 mt-0.5">
                              <MapPin className="w-3.5 h-3.5" />
                            </span>
                            <div className="leading-relaxed break-words min-w-0 space-y-0.5">
                              <p className="font-medium text-[#2F332E]">
                                {addr.street}
                              </p>
                              {addr.landmark && (
                                <p className="text-[11.5px] text-[#6E6A63]">
                                  Landmark: {addr.landmark}
                                </p>
                              )}
                              <p className="text-[12px] text-[#4F4C46]">
                                {addr.city}, {addr.state}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                <span className="inline-flex items-center gap-1 bg-[#F2EFE8] border border-[#E5DFD4] text-[#183B2B] px-2 py-0.5 rounded-md font-mono font-bold text-[11px]">
                                  PIN: {addr.postalCode}
                                </span>
                                <span className="text-[11px] font-semibold text-[#77736D]">
                                  · {addr.country}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="inline-flex items-center gap-2 bg-[#FAF7F2] border border-[#EAE4DA] px-3 py-1.5 rounded-xl text-[12px] font-semibold text-[#20231F]">
                            <Phone className="w-3.5 h-3.5 text-[#315B3C] shrink-0" />
                            <span className="tracking-wide">{addr.phone}</span>
                          </div>
                        </div>

                        {/* Clean Action Footer */}
                        <div className="px-4 py-2.5 bg-[#FAF7F2]/75 border-t border-[#EFEAE2] flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingAddress(addr);
                                setIsAddressModalOpen(true);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#EEF5EC] border border-[#D8E0D4] text-[#183B2B] text-[11.5px] font-bold transition-colors shadow-sm"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                const res = await deleteAddress(addr.id);
                                if (res.success) setAddressFeedback('Address removed.');
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-red-50 border border-[#EFE0E0] text-red-600 text-[11.5px] font-semibold transition-colors shadow-sm"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Remove</span>
                            </button>
                          </div>

                          {!addr.isDefault && (
                            <button
                              type="button"
                              onClick={async () => {
                                const res = await setDefaultAddress(addr.id);
                                if (res.success) setAddressFeedback('Default address updated.');
                              }}
                              className="inline-flex items-center gap-1 bg-[#E8F0DB] hover:bg-[#D8E6C3] text-[#183B2B] px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors"
                            >
                              <Star className="w-3 h-3" />
                              <span>Set Default</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Quick Add New Address Card */}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAddress(null);
                      setIsAddressModalOpen(true);
                    }}
                    className="group min-h-[140px] sm:min-h-[210px] rounded-2xl border-2 border-dashed border-[#D5DDD0] hover:border-[#183B2B] bg-[#FAFBF9] hover:bg-[#F3F8F0] p-5 flex flex-col items-center justify-center gap-2 text-center transition-all"
                  >
                    <span className="w-11 h-11 rounded-2xl bg-[#E8F0DB] group-hover:bg-[#183B2B] text-[#183B2B] group-hover:text-white flex items-center justify-center transition-colors shadow-sm">
                      <Plus className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-[#183B2B]">Add Another Address</p>
                      <p className="text-[11px] text-[#6E6A63] mt-0.5">
                        Save Home, Work, or gift delivery address
                      </p>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ═══════════════ TAB 4: ACCOUNT DETAILS ═══════════════ */}
        {activeTab === 'profile' && (
          <section className="bg-white rounded-2xl border border-[#EAE4DA] shadow-sm overflow-hidden">
            <div className="px-4 py-3.5 sm:px-5 sm:py-4 border-b border-[#F0ECE4] flex items-center gap-2.5 sm:gap-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#EEF5EC] text-[#183B2B] flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-extrabold text-[#20231F]">
                  Account Details
                </h2>
                <p className="text-[10.5px] sm:text-[11px] text-[#6E6A63]">
                  Keep your name and phone numbers updated for smooth delivery
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
              <form onSubmit={handleSaveProfile} className="lg:col-span-7 space-y-3.5">
                {profileFeedback && (
                  <div
                    className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 border ${
                      profileFeedback.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-red-50 border-red-200 text-red-700'
                    }`}
                  >
                    {profileFeedback.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{profileFeedback.text}</span>
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-[#343833] block mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full h-11 sm:h-10 bg-[#FAF7F2] focus:bg-white border border-[#E6E1D8] focus:border-[#183B2B] rounded-xl px-3.5 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#343833] block mb-1">
                    Email Address (Linked Account)
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user.email}
                    className="w-full h-11 sm:h-10 bg-[#F2EEE6] border border-[#E6E1D8] rounded-xl px-3.5 text-sm text-[#6E6A63] cursor-not-allowed"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-xs font-semibold text-[#343833] block mb-1">
                      Primary Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full h-11 sm:h-10 bg-[#FAF7F2] focus:bg-white border border-[#E6E1D8] focus:border-[#183B2B] rounded-xl px-3.5 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#343833] block mb-1">
                      Alternate Mobile (Optional)
                    </label>
                    <input
                      type="tel"
                      value={profileAltPhone}
                      onChange={(e) => setProfileAltPhone(e.target.value)}
                      placeholder="+91 98765 00000"
                      className="w-full h-11 sm:h-10 bg-[#FAF7F2] focus:bg-white border border-[#E6E1D8] focus:border-[#183B2B] rounded-xl px-3.5 text-sm outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="w-full sm:w-auto h-11 sm:h-auto bg-[#183B2B] hover:bg-[#122D21] text-white px-5 py-2.5 rounded-full text-xs font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isSavingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Contact Details</span>
                </button>
              </form>

              <div className="lg:col-span-5">
                <div className="rounded-xl border border-[#EAE4DA] bg-[#FAF7F2]/80 p-3.5 sm:p-4 space-y-2.5 text-xs">
                  <div className="flex items-center gap-2 text-[#183B2B] font-extrabold text-sm">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Account Status</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[#EAE4DA]">
                    <span className="text-[#6E6A63]">Sign-in Method</span>
                    <span className="font-bold text-[#20231F]">
                      {user.provider === 'google' ? 'Google Account' : 'Email & Password'}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[#EAE4DA]">
                    <span className="text-[#6E6A63]">Email Verified</span>
                    <span className="font-bold text-emerald-700 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Yes
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#6E6A63]">Role</span>
                    <span className="font-bold text-[#20231F] capitalize">
                      {user.role || 'Member'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ═══════════════ TAB 5: SAVED FRAMES ═══════════════ */}
        {activeTab === 'designs' && (
          <section className="bg-white rounded-2xl border border-[#EAE4DA] shadow-sm overflow-hidden">
            <div className="px-4 py-3.5 sm:px-5 sm:py-4 border-b border-[#F0ECE4] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#EEF5EC] text-[#183B2B] flex items-center justify-center shrink-0">
                  <Bookmark className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-extrabold text-[#20231F]">
                    Saved Frame Designs
                  </h2>
                  <p className="text-[10.5px] sm:text-[11px] text-[#6E6A63] truncate">
                    Custom designs from our 3D Frame Studio
                  </p>
                </div>
              </div>
              <Link
                href="/custom-frames"
                className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-[#183B2B] hover:underline shrink-0"
              >
                <span>Open Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-4 sm:p-5">
              {savedDesigns.length === 0 ? (
                <div className="py-10 px-4 text-center rounded-xl border border-dashed border-[#DAD3C6] bg-[#FAF7F2]/50">
                  <Bookmark className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <h3 className="text-base font-bold mb-1">No Saved Frame Designs</h3>
                  <p className="text-xs text-[#6E6A63] mb-4 max-w-sm mx-auto">
                    Customize your own photo in the 3D Frame Studio and save favorite designs here.
                  </p>
                  <Link
                    href="/custom-frames"
                    className="inline-flex items-center gap-2 bg-[#183B2B] text-white px-5 py-2.5 rounded-full text-xs font-bold hover:bg-[#122D21]"
                  >
                    <span>Open 3D Frame Studio</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
                  {savedDesigns.map((design) => (
                    <div
                      key={design.id}
                      className="rounded-xl border border-[#EAE4DA] p-2.5 sm:p-3.5 flex flex-col justify-between bg-[#FCFBF8]"
                    >
                      <div>
                        <div className="relative aspect-[4/5] sm:aspect-[3/4] bg-[#F2EEE6] rounded-lg overflow-hidden mb-2 sm:mb-3 border border-[#EAE4DA]">
                          <Image
                            src={
                              design.config.photoUrl ||
                              'https://images.unsplash.com/photo-1509114397022-ed747cca3f65'
                            }
                            alt={design.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold text-[#20231F] line-clamp-1 mb-0.5">
                          {design.name}
                        </h4>
                        <p className="text-[10px] sm:text-[11px] text-[#6E6A63] line-clamp-1 mb-2.5 sm:mb-3">
                          {design.config.size}&quot; · {design.config.frameColor} ·{' '}
                          {design.config.glass}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#EAE4DA] flex items-center justify-between gap-1.5">
                        <span className="text-xs sm:text-sm font-extrabold text-[#183B2B]">
                          ₹{(design.config.totalPrice * 10).toLocaleString('en-IN')}
                        </span>
                        <div className="flex gap-1">
                          <Link
                            href="/custom-frames"
                            className="bg-[#E8F0DB] hover:bg-[#DCE8C8] text-[#183B2B] px-2.5 py-1 rounded-full text-[10.5px] sm:text-[11px] font-bold"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => deleteSavedDesign(design.id)}
                            className="p-1.5 rounded-full border border-red-200 text-red-500 hover:bg-red-50"
                            title="Delete design"
                          >
                            <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ═══════════════ TAB 6: WISHLIST ═══════════════ */}
        {activeTab === 'wishlist' && (
          <section className="bg-white rounded-2xl border border-[#EAE4DA] shadow-sm overflow-hidden">
            <div className="px-4 py-3.5 sm:px-5 sm:py-4 border-b border-[#F0ECE4] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center shrink-0">
                  <Heart className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-extrabold text-[#20231F]">
                    My Wishlist ({wishlistProducts.length})
                  </h2>
                  <p className="text-[10.5px] sm:text-[11px] text-[#6E6A63] truncate">
                    Liked frames synced across devices
                  </p>
                </div>
              </div>
              {wishlistProducts.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearWishlist();
                    setWishlistFeedback('Wishlist cleared.');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-red-600 hover:underline shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Clear Wishlist</span>
                  <span className="sm:hidden">Clear</span>
                </button>
              )}
            </div>

            <div className="p-3.5 sm:p-5 space-y-3.5 sm:space-y-4">
              {wishlistFeedback && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span className="truncate">{wishlistFeedback}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setWishlistFeedback(null)}
                    className="font-bold text-[11px] shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {isWishlistLoading ? (
                <div className="py-10 sm:py-12 text-center">
                  <Loader2 className="w-6 h-6 animate-spin text-[#183B2B] mx-auto mb-2" />
                  <p className="text-xs text-[#6E6A63] font-semibold">Loading liked items...</p>
                </div>
              ) : wishlistProducts.length === 0 ? (
                <div className="py-10 px-4 text-center rounded-xl border border-dashed border-[#DAD3C6] bg-[#FAF7F2]/50">
                  <Heart className="w-8 h-8 text-rose-300 mx-auto mb-2" />
                  <h3 className="text-base font-bold mb-1">Your Wishlist is Empty</h3>
                  <p className="text-xs text-[#6E6A63] mb-4 max-w-sm mx-auto">
                    Tap the heart icon on any frame you love to save it here.
                  </p>
                  <Link
                    href="/collections"
                    className="inline-flex items-center gap-2 bg-[#183B2B] text-white px-5 py-2.5 rounded-full text-xs font-bold hover:bg-[#122D21]"
                  >
                    <span>Browse Frames</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
                  {wishlistProducts.map((p) => {
                    const isAdded = wishlistAddedId === p.id;
                    return (
                      <div
                        key={p.id}
                        className="group rounded-xl border border-[#EAE4DA] bg-white hover:shadow-md overflow-hidden flex flex-col justify-between transition-all"
                      >
                        <div>
                          <div className="relative aspect-square bg-[#F5F2EC] overflow-hidden">
                            <Link href={`/product/${p.id}`} className="block w-full h-full">
                              <img
                                src={p.image}
                                alt={p.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            </Link>

                            {p.badge && (
                              <span
                                className={`absolute top-2 left-2 px-1.5 sm:px-2 py-0.5 rounded-full text-[8.5px] sm:text-[9.5px] font-bold shadow-sm ${
                                  p.badge === 'Trending'
                                    ? 'bg-[#183B2B] text-white'
                                    : p.badge === 'New Arrival'
                                    ? 'bg-[#315B3C] text-white'
                                    : 'bg-[#E9A52D] text-[#183B2B]'
                                }`}
                              >
                                {p.badge}
                              </span>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                removeFromWishlist(p.id);
                                setWishlistFeedback(`"${p.name}" removed from your wishlist.`);
                              }}
                              aria-label={`Remove ${p.name} from wishlist`}
                              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/95 hover:bg-red-50 flex items-center justify-center shadow-sm"
                            >
                              <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                            </button>
                          </div>

                          <div className="p-2.5 sm:p-3">
                            <p className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-[#315B3C] mb-0.5 truncate">
                              {p.category}
                            </p>
                            <h4 className="text-[11.5px] sm:text-xs font-bold text-[#20231F] line-clamp-2 min-h-[2.45em] leading-snug mb-1">
                              <Link href={`/product/${p.id}`} className="hover:text-[#183B2B]">
                                {p.name}
                              </Link>
                            </h4>
                            <div className="flex items-center gap-1 text-[10px] sm:text-[10.5px] text-[#6E6A63] mb-1">
                              <Star className="w-3 h-3 fill-[#E9A52D] text-[#E9A52D]" />
                              <span className="font-semibold text-[#20231F]">{p.rating}</span>
                              <span>({p.reviewsLabel})</span>
                            </div>
                            <div className="flex items-baseline gap-1.5 flex-wrap">
                              <span className="text-[13px] sm:text-sm font-extrabold text-[#183B2B]">
                                ₹{p.price.toLocaleString('en-IN')}
                              </span>
                              {p.originalPrice > p.price && (
                                <span className="text-[10px] sm:text-[10.5px] text-[#8E8A82] line-through">
                                  ₹{p.originalPrice.toLocaleString('en-IN')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="px-2.5 pb-2.5 sm:px-3 sm:pb-3 space-y-1.5">
                          <button
                            type="button"
                            disabled={!p.inStock}
                            onClick={() => handleAddWishlistToCart(p)}
                            className={`w-full h-8 rounded-lg text-[10.5px] sm:text-[11px] font-bold flex items-center justify-center gap-1 sm:gap-1.5 transition-colors disabled:opacity-45 ${
                              isAdded
                                ? 'bg-emerald-600 text-white'
                                : 'bg-[#183B2B] hover:bg-[#122D21] text-white'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="w-3 h-3" />
                                <span>{p.inStock ? 'Add to Cart' : 'Out of Stock'}</span>
                              </>
                            )}
                          </button>
                          <div className="flex items-center justify-between text-[10.5px] sm:text-[11px] pt-0.5">
                            <Link
                              href={`/product/${p.id}`}
                              className="font-bold text-[#183B2B] hover:underline"
                            >
                              Details →
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                removeFromWishlist(p.id);
                                setWishlistFeedback(`"${p.name}" removed from your wishlist.`);
                              }}
                              className="font-semibold text-red-500 hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      {/* Add / Edit Address Modal */}
      <AddressFormModal
        isOpen={isAddressModalOpen}
        onClose={() => {
          setIsAddressModalOpen(false);
          setEditingAddress(null);
        }}
        initialAddress={editingAddress}
        defaultName={user.name}
        defaultPhone={user.phone}
        onSubmit={async (data) => {
          setAddressFeedback(null);
          const res = editingAddress
            ? await updateAddress(editingAddress.id, data)
            : await addAddress(data);
          if (res.success) {
            setAddressFeedback(
              editingAddress ? 'Address updated successfully.' : 'New address saved.'
            );
          }
          return res;
        }}
      />
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-[#FAF7F2] min-h-screen pt-20 pb-24 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#183B2B]" />
        </div>
      }
    >
      <AccountPageContent />
    </Suspense>
  );
}
