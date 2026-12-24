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
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { resolveWishlistProducts, WishlistProductItem } from '@/lib/wishlist';
import { AuthForm, getAuthErrorMessage } from '@/components/auth/AuthForm';
import { AddressFormModal } from '@/components/account/AddressFormModal';
import { FrameNestLogo } from '@/components/framenest/FrameNestLogo';
import { UserAddress } from '@/types';

type AccountTab = 'orders' | 'payments' | 'addresses' | 'profile' | 'designs' | 'wishlist';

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

  // Wishlist UI feedback
  const [wishlistAddedId, setWishlistAddedId] = useState<string | null>(null);
  const [wishlistFeedback, setWishlistFeedback] = useState<string | null>(null);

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
      <div className="bg-[#FAF7F2] min-h-screen pt-16 pb-24 text-[#20231F] flex items-center justify-center px-4">
        <div className="w-full max-w-md p-8 sm:p-10 bg-white rounded-3xl border border-[#E6E1D8] shadow-sm">
          <div className="text-center mb-6">
            <div className="flex justify-center mb-4">
              <FrameNestLogo variant="dark" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#183B2B] bg-[#E8F0DB] px-3 py-1 rounded-full inline-block mb-2">
              Om Frames Customer Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#20231F] tracking-tight">
              Welcome to Om Frames
            </h1>
            <p className="text-xs text-gray-500 mt-1">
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
  const initials = (user.name || user.email || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  return (
    <div className="bg-[#FAF7F2] min-h-screen pt-8 pb-24 text-[#20231F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* User Profile Header Card */}
        <div className="bg-white rounded-3xl border border-[#E6E1D8] p-6 sm:p-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full border-2 border-[#183B2B] overflow-hidden relative bg-[#E8F0DB] shrink-0 flex items-center justify-center">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-xl font-extrabold text-[#183B2B]">{initials}</span>
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                <span className="text-[11px] font-bold text-[#183B2B] uppercase tracking-wider">
                  Om Frames Member
                </span>
                <span className="text-[10px] font-bold bg-[#E8F0DB] text-[#183B2B] px-2 py-0.5 rounded-full">
                  {user.provider === 'google' ? 'Google Account' : 'Email Account'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#20231F] tracking-tight">
                {user.name}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 mt-1">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-gray-400" />
                  {user.email}
                </span>
                {user.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    {user.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-between lg:justify-end">
            <div className="flex items-center gap-4 text-xs bg-[#FAF7F2] px-4 py-2.5 rounded-2xl border border-[#E6E1D8]">
              <div>
                <span className="text-gray-500 block text-[10px] uppercase font-bold">Orders</span>
                <span className="font-extrabold text-[#20231F] text-sm">{orders.length}</span>
              </div>
              <div className="h-6 w-px bg-gray-200" />
              <div>
                <span className="text-gray-500 block text-[10px] uppercase font-bold">
                  Addresses
                </span>
                <span className="font-extrabold text-[#20231F] text-sm">{addresses.length}</span>
              </div>
              <div className="h-6 w-px bg-gray-200" />
              <div>
                <span className="text-gray-500 block text-[10px] uppercase font-bold">
                  Wishlist
                </span>
                <span className="font-extrabold text-[#20231F] text-sm">{wishlistProducts.length}</span>
              </div>
              <div className="h-6 w-px bg-gray-200" />
              <div>
                <span className="text-gray-500 block text-[10px] uppercase font-bold">
                  Total Paid
                </span>
                <span className="font-extrabold text-[#183B2B] text-sm">
                  ₹{totalSpent.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-red-600 border border-gray-200 hover:border-red-200 bg-gray-50 hover:bg-red-50 px-4 py-2.5 rounded-xl transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-gray-200 pb-4 mb-8 scrollbar-thin">
          {[
            { id: 'orders', label: `My Orders (${orders.length})`, icon: Package },
            { id: 'payments', label: `Payments (${orders.length})`, icon: CreditCard },
            { id: 'addresses', label: `Saved Addresses (${addresses.length})`, icon: MapPin },
            { id: 'profile', label: 'Contact & Profile', icon: User },
            { id: 'designs', label: `Saved Frames (${savedDesigns.length})`, icon: Bookmark },
            { id: 'wishlist', label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
          ].map((tab) => {
            const Icon = tab.icon;
            const isCurrent = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as AccountTab)}
                className={`px-4 py-2.5 text-xs font-bold rounded-2xl transition-all flex items-center gap-2 whitespace-nowrap ${
                  isCurrent
                    ? 'bg-[#183B2B] text-white shadow-md shadow-[#183B2B]/15'
                    : 'bg-white text-gray-600 border border-[#E6E1D8] hover:border-[#183B2B] hover:text-[#183B2B]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: Orders */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {isOrdersLoading ? (
              <div className="py-16 text-center rounded-3xl border border-[#E6E1D8] bg-white p-8 shadow-sm">
                <Loader2 className="w-7 h-7 animate-spin text-[#183B2B] mx-auto mb-2" />
                <p className="text-xs text-gray-500 font-semibold">Loading your orders...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="py-16 text-center rounded-3xl border border-[#E6E1D8] bg-white p-8 shadow-sm">
                <div className="w-14 h-14 rounded-2xl bg-[#E8F0DB] text-[#183B2B] flex items-center justify-center mx-auto mb-3">
                  <Package className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold mb-1">No Orders Placed Yet</h3>
                <p className="text-xs text-gray-500 mb-6 max-w-sm mx-auto">
                  Start framing your favorite memories or choose from our best-selling fine art collections.
                </p>
                <Link
                  href="/collections"
                  className="inline-flex items-center gap-2 bg-[#183B2B] text-white px-6 py-3 rounded-2xl text-xs font-bold hover:bg-[#122D21] transition-all shadow-md shadow-[#183B2B]/15"
                >
                  <span>Browse Collections</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              orders.map((order) => {
                const payStatus = order.payment?.status || 'Paid';
                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-3xl border border-[#E6E1D8] p-6 shadow-sm space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-gray-100 gap-2">
                      <div>
                        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                          Order Reference
                        </span>
                        <span className="text-xl font-extrabold text-[#183B2B] tracking-tight">
                          {order.id}
                        </span>
                      </div>

                      <div className="text-left sm:text-right text-xs">
                        <span className="text-gray-500">Placed on {order.date}</span>
                        <div className="flex items-center sm:justify-end gap-2 mt-1">
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                              payStatus === 'Paid'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            Payment: {payStatus}
                          </span>
                          <span className="text-emerald-600 font-bold flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            {order.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div key={item.cartItemId} className="flex gap-4 items-center">
                          <div className="relative w-14 h-16 rounded-xl border border-gray-200 bg-gray-50 shrink-0 overflow-hidden">
                            <Image src={item.image} alt={item.name} fill className="object-cover" />
                          </div>
                          <div className="flex-grow flex justify-between items-center text-xs gap-3">
                            <div className="min-w-0">
                              <div className="text-[#20231F] font-bold text-sm truncate">
                                {item.name}
                              </div>
                              <div className="text-[11px] text-gray-500 truncate">
                                {item.summary} · Qty {item.quantity}
                              </div>
                            </div>
                            <span className="text-[#183B2B] font-bold text-sm shrink-0">
                              ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Shipping & Payment summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-gray-100 text-xs">
                      <div className="bg-[#FAF7F2] rounded-2xl p-3.5 text-gray-600">
                        <span className="text-[10px] font-bold uppercase text-gray-400 block mb-1">
                          Delivered To
                        </span>
                        <p className="font-bold text-[#20231F]">{order.customer.fullName}</p>
                        <p className="text-[11px] mt-0.5">
                          {order.customer.address}, {order.customer.city}
                          {order.customer.state ? `, ${order.customer.state}` : ''} -{' '}
                          {order.customer.postalCode}
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          Phone: {order.customer.phone}
                        </p>
                      </div>
                      <div className="bg-[#FAF7F2] rounded-2xl p-3.5 text-gray-600 flex flex-col justify-between">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-gray-400 block mb-1">
                            Payment &amp; Total
                          </span>
                          <p className="font-bold text-[#20231F]">{order.paymentMethod}</p>
                          <p className="text-[11px] text-gray-500">
                            Txn ID: {order.payment?.paymentId || order.paymentId || '—'}
                          </p>
                        </div>
                        <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-200/70">
                          <span className="font-semibold">Total Amount</span>
                          <span className="text-sm font-extrabold text-[#183B2B]">
                            ₹{order.total.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row justify-between items-start sm:items-center text-xs gap-3 text-gray-600">
                      <div>
                        Tracking:{' '}
                        <strong className="text-gray-800">
                          {order.trackingNumber || 'BD-EX-PENDING'}
                        </strong>{' '}
                        · Est. Delivery:{' '}
                        <strong className="text-[#183B2B]">{order.estimatedDelivery}</strong>
                      </div>
                      <Link
                        href={`/order-confirmation/${order.id}`}
                        className="text-[#183B2B] font-bold hover:underline flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>View Invoice &amp; Receipt</span>
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 2: Payments History */}
        {activeTab === 'payments' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="py-16 text-center rounded-3xl border border-[#E6E1D8] bg-white p-8 shadow-sm">
                <CreditCard className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <h3 className="text-xl font-bold mb-1">No Payment History Yet</h3>
                <p className="text-xs text-gray-500 mb-6">
                  All your UPI, card, net banking, and COD payment records will appear here.
                </p>
                <Link
                  href="/collections"
                  className="inline-flex items-center gap-2 bg-[#183B2B] text-white px-6 py-3 rounded-2xl text-xs font-bold hover:bg-[#122D21]"
                >
                  <span>Shop Frames</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-[#E6E1D8] overflow-x-auto shadow-sm">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF7F2] border-b border-gray-100 text-gray-600 uppercase font-bold">
                    <tr>
                      <th className="p-4">Payment ID</th>
                      <th className="p-4">Order Ref</th>
                      <th className="p-4">Date</th>
                      <th className="p-4">Method</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {orders.map((order) => {
                      const pay = order.payment;
                      const payStatus = pay?.status || 'Paid';
                      return (
                        <tr key={order.id} className="hover:bg-[#E8F0DB]/30 transition-colors">
                          <td className="p-4 font-mono text-[11px] font-semibold text-gray-800">
                            {pay?.paymentId || order.paymentId || '—'}
                          </td>
                          <td className="p-4 font-bold text-[#183B2B]">{order.id}</td>
                          <td className="p-4 text-gray-600">{order.date}</td>
                          <td className="p-4">
                            <span className="font-semibold text-gray-800 block">
                              {pay?.methodLabel || order.paymentMethod}
                            </span>
                            {pay?.upiId && (
                              <span className="text-[11px] text-gray-500">{pay.upiId}</span>
                            )}
                            {pay?.cardLast4 && (
                              <span className="text-[11px] text-gray-500">
                                Card •••• {pay.cardLast4}
                              </span>
                            )}
                            {pay?.bankName && (
                              <span className="text-[11px] text-gray-500">{pay.bankName}</span>
                            )}
                          </td>
                          <td className="p-4 font-extrabold text-[#20231F]">
                            ₹{order.total.toLocaleString('en-IN')}
                          </td>
                          <td className="p-4">
                            <span
                              className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                                payStatus === 'Paid'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}
                            >
                              {payStatus}
                            </span>
                          </td>
                          <td className="p-4 text-right">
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
            )}
          </div>
        )}

        {/* TAB 3: Saved Addresses */}
        {activeTab === 'addresses' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#20231F]">Saved Delivery Addresses</h2>
                <p className="text-xs text-gray-500">
                  Manage your addresses for fast selection during checkout.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingAddress(null);
                  setIsAddressModalOpen(true);
                }}
                className="bg-[#183B2B] hover:bg-[#122D21] text-white px-5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-md shadow-[#183B2B]/15 w-fit"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Address</span>
              </button>
            </div>

            {addressFeedback && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{addressFeedback}</span>
              </div>
            )}

            {addresses.length === 0 ? (
              <div className="py-14 text-center rounded-3xl border border-dashed border-gray-300 bg-white p-8">
                <MapPin className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-[#20231F] mb-1">No Saved Addresses Yet</h3>
                <p className="text-xs text-gray-500 mb-5 max-w-sm mx-auto">
                  Add your home or office address to speed up future orders and track deliveries.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingAddress(null);
                    setIsAddressModalOpen(true);
                  }}
                  className="bg-[#183B2B] hover:bg-[#122D21] text-white px-5 py-2.5 rounded-2xl text-xs font-bold inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Your First Address</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {addresses.map((addr) => {
                  const LabelIcon =
                    addr.label === 'Work'
                      ? Briefcase
                      : addr.label === 'Other'
                      ? MapPinned
                      : Home;
                  return (
                    <div
                      key={addr.id}
                      className={`bg-white rounded-3xl border p-6 shadow-sm flex flex-col justify-between transition-all ${
                        addr.isDefault ? 'border-[#183B2B] ring-2 ring-[#183B2B]/10' : 'border-[#E6E1D8]'
                      }`}
                    >
                      <div className="space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#183B2B] bg-[#E8F0DB] px-2.5 py-1 rounded-full">
                            <LabelIcon className="w-3.5 h-3.5" />
                            {addr.label}
                          </span>
                          {addr.isDefault && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                              <Star className="w-3 h-3 fill-emerald-600" />
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-bold text-[#20231F]">{addr.fullName}</p>
                        <p className="text-gray-600 leading-relaxed">
                          {addr.street}
                          {addr.landmark ? `, ${addr.landmark}` : ''}
                          <br />
                          {addr.city}, {addr.state} - <strong>{addr.postalCode}</strong>
                          <br />
                          {addr.country}
                        </p>
                        <p className="text-gray-600 pt-1 flex items-center gap-1.5 font-medium">
                          <Phone className="w-3.5 h-3.5 text-gray-400" />
                          {addr.phone}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-4 mt-4 border-t border-gray-100 text-xs">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingAddress(addr);
                              setIsAddressModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 text-[#183B2B] font-bold hover:underline"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await deleteAddress(addr.id);
                              if (res.success) setAddressFeedback('Address removed.');
                            }}
                            className="inline-flex items-center gap-1 text-red-500 font-semibold hover:underline ml-2"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Remove
                          </button>
                        </div>

                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await setDefaultAddress(addr.id);
                              if (res.success) setAddressFeedback('Default address updated.');
                            }}
                            className="text-gray-600 hover:text-[#183B2B] font-bold border border-gray-200 hover:border-[#183B2B] px-3 py-1 rounded-lg transition-colors"
                          >
                            Set Default
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Contact & Profile */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-3xl border border-[#E6E1D8] p-6 sm:p-8 max-w-xl shadow-sm">
            <h2 className="text-lg font-bold text-[#20231F] mb-1">Contact &amp; Account Details</h2>
            <p className="text-xs text-gray-500 mb-6">
              Keep your name and phone numbers updated for smooth courier delivery.
            </p>

            {profileFeedback && (
              <div
                className={`mb-4 p-3 rounded-xl text-xs font-medium flex items-center gap-2 border ${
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

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full h-11 bg-[#FAF7F2] focus:bg-white border border-gray-200 focus:border-[#183B2B] rounded-xl px-3.5 text-sm outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Email Address (Linked Account)
                </label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full h-11 bg-gray-100 border border-gray-200 rounded-xl px-3.5 text-sm text-gray-500 cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    Primary Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full h-11 bg-[#FAF7F2] focus:bg-white border border-gray-200 focus:border-[#183B2B] rounded-xl px-3.5 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    Alternate Mobile (Optional)
                  </label>
                  <input
                    type="tel"
                    value={profileAltPhone}
                    onChange={(e) => setProfileAltPhone(e.target.value)}
                    placeholder="+91 98765 00000"
                    className="w-full h-11 bg-[#FAF7F2] focus:bg-white border border-gray-200 focus:border-[#183B2B] rounded-xl px-3.5 text-sm outline-none"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-gray-100 flex items-center justify-between text-xs">
                <span className="text-gray-500 font-semibold">Sign-in Method</span>
                <span className="font-bold text-[#183B2B]">
                  {user.provider === 'google' ? 'Google OAuth' : 'Email & Password'}
                </span>
              </div>

              <button
                type="submit"
                disabled={isSavingProfile}
                className="w-full sm:w-auto bg-[#183B2B] hover:bg-[#122D21] text-white px-6 py-3 rounded-2xl text-xs font-bold shadow-md shadow-[#183B2B]/15 flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isSavingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Contact Details</span>
              </button>
            </form>
          </div>
        )}

        {/* TAB 5: Saved Custom Designs */}
        {activeTab === 'designs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedDesigns.length === 0 ? (
              <div className="col-span-full py-16 text-center rounded-3xl border border-[#E6E1D8] bg-white p-8 shadow-sm">
                <Bookmark className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <h3 className="text-xl font-bold mb-1">No Saved Frame Designs</h3>
                <p className="text-xs text-gray-500 mb-6">
                  Use our 3D Frame Studio to customize your own photo and save your favorite configurations.
                </p>
                <Link
                  href="/custom-frames"
                  className="inline-flex items-center gap-2 bg-[#183B2B] text-white px-6 py-3 rounded-2xl text-xs font-bold hover:bg-[#122D21] transition-all shadow-md shadow-[#183B2B]/15"
                >
                  <span>Open 3D Frame Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              savedDesigns.map((design) => (
                <div
                  key={design.id}
                  className="bg-white rounded-3xl border border-[#E6E1D8] p-5 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[3/4] bg-gray-50 rounded-2xl overflow-hidden mb-4 border border-gray-100">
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
                    <h4 className="text-base font-bold text-[#20231F] mb-1">{design.name}</h4>
                    <p className="text-xs text-gray-500 mb-4">
                      {design.config.size}&quot; · {design.config.frameColor} · {design.config.glass}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-base font-extrabold text-[#183B2B]">
                      ₹{(design.config.totalPrice * 10).toLocaleString('en-IN')}
                    </span>
                    <div className="flex gap-2">
                      <Link
                        href="/custom-frames"
                        className="bg-[#E8F0DB] hover:bg-[#E6E1D8] text-[#183B2B] px-3.5 py-1.5 rounded-xl text-xs font-bold"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => deleteSavedDesign(design.id)}
                        className="p-1.5 rounded-xl border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200"
                        title="Delete design"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 6: Wishlist */}
        {activeTab === 'wishlist' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#20231F]">
                  My Wishlist ({wishlistProducts.length})
                </h2>
                <p className="text-xs text-gray-500">
                  Your liked frames are saved to your account across devices.
                </p>
              </div>
              {wishlistProducts.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearWishlist();
                    setWishlistFeedback('Wishlist cleared.');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 border border-red-200 hover:bg-red-50 px-4 py-2 rounded-xl transition-colors w-fit"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear Wishlist</span>
                </button>
              )}
            </div>

            {wishlistFeedback && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{wishlistFeedback}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setWishlistFeedback(null)}
                  className="text-emerald-700/70 hover:text-emerald-900 font-bold text-[11px]"
                >
                  Dismiss
                </button>
              </div>
            )}

            {isWishlistLoading ? (
              <div className="py-16 text-center rounded-3xl border border-[#E6E1D8] bg-white p-8 shadow-sm">
                <Loader2 className="w-7 h-7 animate-spin text-[#183B2B] mx-auto mb-2" />
                <p className="text-xs text-gray-500 font-semibold">Loading your liked items...</p>
              </div>
            ) : wishlistProducts.length === 0 ? (
              <div className="py-16 text-center rounded-3xl border border-dashed border-gray-300 bg-white p-8">
                <div className="w-14 h-14 rounded-2xl bg-[#E8F0DB] text-[#183B2B] flex items-center justify-center mx-auto mb-3">
                  <Heart className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold mb-1">Your Wishlist is Empty</h3>
                <p className="text-xs text-gray-500 mb-6 max-w-sm mx-auto">
                  Tap the heart icon on any frame you love and it will appear here, synced with your profile.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href="/collections"
                    className="inline-flex items-center gap-2 bg-[#183B2B] text-white px-6 py-3 rounded-2xl text-xs font-bold hover:bg-[#122D21] transition-all shadow-md shadow-[#183B2B]/15"
                  >
                    <span>Browse Frames</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/custom-frames"
                    className="inline-flex items-center gap-2 bg-[#E8F0DB] text-[#183B2B] px-5 py-3 rounded-2xl text-xs font-bold hover:bg-[#DCE8C8] transition-colors"
                  >
                    <span>Customize a Frame</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {wishlistProducts.map((p) => {
                  const isAdded = wishlistAddedId === p.id;
                  return (
                    <div
                      key={p.id}
                      className="group bg-white rounded-2xl border border-[#E6E1D8] shadow-sm hover:shadow-card overflow-hidden flex flex-col justify-between transition-all"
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
                              className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-[10px] font-bold shadow-sm ${
                                p.badge === 'Trending'
                                  ? 'bg-[#183B2B] text-white'
                                  : p.badge === 'New Arrival'
                                  ? 'bg-[#315B3C] text-white'
                                  : 'bg-[#E9A52D] text-white'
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
                            title="Remove from wishlist"
                            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 hover:bg-red-50 flex items-center justify-center shadow-sm transition-colors"
                          >
                            <Heart className="w-4 h-4 fill-red-500 text-red-500" />
                          </button>

                          {!p.inStock && (
                            <div className="absolute inset-x-0 bottom-0 bg-black/60 text-white text-[10px] font-bold text-center py-1 uppercase tracking-wider">
                              Currently Out of Stock
                            </div>
                          )}
                        </div>

                        <div className="p-4">
                          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#315B3C] mb-1">
                            {p.category}
                          </p>
                          <h4 className="text-sm font-bold text-[#20231F] leading-snug line-clamp-1 mb-1">
                            <Link href={`/product/${p.id}`} className="hover:text-[#183B2B] transition-colors">
                              {p.name}
                            </Link>
                          </h4>
                          <div className="flex items-center gap-1 text-[11px] text-[#5A5752] mb-2">
                            <Star className="w-3.5 h-3.5 fill-[#E9A52D] text-[#E9A52D]" />
                            <span className="font-semibold text-[#20231F]">{p.rating}</span>
                            <span>({p.reviewsLabel})</span>
                          </div>
                          <div className="flex items-baseline gap-1.5 flex-wrap">
                            <span className="text-base font-extrabold text-[#183B2B]">
                              ₹{p.price.toLocaleString('en-IN')}
                            </span>
                            {p.originalPrice > p.price && (
                              <span className="text-[11px] text-[#8E8A82] line-through">
                                ₹{p.originalPrice.toLocaleString('en-IN')}
                              </span>
                            )}
                            {p.discountPercent > 0 && (
                              <span className="text-[10px] font-bold text-[#183B2B] bg-[#E8F0DB] px-1.5 py-0.5 rounded">
                                {p.discountPercent}% OFF
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="px-4 pb-4 space-y-2">
                        <button
                          type="button"
                          disabled={!p.inStock}
                          onClick={() => handleAddWishlistToCart(p)}
                          className={`w-full h-9 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all disabled:opacity-45 disabled:cursor-not-allowed ${
                            isAdded
                              ? 'bg-[#315B3C] text-white'
                              : 'bg-[#183B2B] hover:bg-[#122D21] text-white'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Added to Cart</span>
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="w-3.5 h-3.5" />
                              <span>{p.inStock ? 'Add to Cart' : 'Out of Stock'}</span>
                            </>
                          )}
                        </button>

                        <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                          <Link
                            href={`/product/${p.id}`}
                            className="font-bold text-[#183B2B] hover:underline"
                          >
                            View Details →
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              removeFromWishlist(p.id);
                              setWishlistFeedback(`"${p.name}" removed from your wishlist.`);
                            }}
                            className="font-semibold text-red-500 hover:text-red-700"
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
