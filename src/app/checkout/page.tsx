'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  ArrowRight,
  Truck,
  MapPin,
  ChevronRight,
  Tag,
  Phone,
  Mail,
  AlertCircle,
  Loader2,
  Sparkles,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { AddressFormModal } from '@/components/account/AddressFormModal';
import { AddressPickerModal } from '@/components/checkout/AddressPickerModal';
import { ContactVerifyModal } from '@/components/checkout/ContactVerifyModal';
import { CouponInputBar } from '@/components/CouponInputBar';
import { PaymentMethodId, UserAddress } from '@/types';
import confetti from 'canvas-confetti';

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    subtotal,
    discountAmount,
    handlingFee,
    total,
    totalItemsCount,
    clearCart,
    updateQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
    couponCode,
    couponLabel,
  } = useCart();
  const {
    user,
    isAuthenticated,
    addresses,
    addAddress,
    updateProfile,
    addOrder,
    refreshProfile,
    refreshOrders,
  } = useAuth();

  // Guest local address fallback (when shopper adds address without logging in)
  const [guestAddresses, setGuestAddresses] = useState<UserAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

  // Verified contact state
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [verifiedEmail, setVerifiedEmail] = useState('');

  // Popup modals
  const [isAddressPickerOpen, setIsAddressPickerOpen] = useState(false);
  const [isAddAddressModalOpen, setIsAddAddressModalOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  // UI state (Razorpay online payment only)
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRedirectingOrder, setIsRedirectingOrder] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Unified address list (saved MongoDB addresses for logged-in users, local list for guests)
  const allAddresses = useMemo(
    () => (isAuthenticated ? addresses : guestAddresses),
    [isAuthenticated, addresses, guestAddresses]
  );

  // Auto-select default address
  useEffect(() => {
    if (allAddresses.length === 0) {
      setSelectedAddressId(null);
      return;
    }
    setSelectedAddressId((prev) => {
      if (prev && allAddresses.some((a) => a.id === prev)) return prev;
      return (allAddresses.find((a) => a.isDefault) || allAddresses[0]).id;
    });
  }, [allAddresses]);

  const selectedAddress =
    allAddresses.find((a) => a.id === selectedAddressId) || null;

  // Hydrate contact details from authenticated user (Google login automatically verifies email!)
  useEffect(() => {
    if (user) {
      if (user.email) {
        setContactEmail(user.email.toLowerCase());
        setVerifiedEmail(user.email.toLowerCase());
      }
      if (user.phone) {
        setContactPhone((prev) => prev || user.phone || '');
      }
    }
  }, [user]);

  // Pre-fill phone from selected address if contact phone is still empty
  useEffect(() => {
    if (selectedAddress?.phone && !contactPhone) {
      setContactPhone(selectedAddress.phone);
    }
  }, [selectedAddress, contactPhone]);

  const hasValidPhone = /^[+]?[\d\s-]{10,16}$/.test(contactPhone.trim());
  const hasVerifiedEmail = Boolean(
    contactEmail.trim() && verifiedEmail === contactEmail.trim().toLowerCase()
  );
  const isContactReady = hasValidPhone && hasVerifiedEmail;

  const handleAddAddressSubmit = async (
    addrData: Omit<UserAddress, 'id'>
  ): Promise<{ success: boolean; error?: string }> => {
    if (isAuthenticated) {
      const res = await addAddress(addrData);
      if (res.success && addrData.phone && !contactPhone) {
        setContactPhone(addrData.phone);
      }
      return res;
    }
    const newGuestAddr: UserAddress = {
      ...addrData,
      id: `guest_${Date.now()}`,
      isDefault: true,
    };
    setGuestAddresses((prev) => [
      newGuestAddr,
      ...prev.map((a) => ({ ...a, isDefault: false })),
    ]);
    setSelectedAddressId(newGuestAddr.id);
    if (addrData.phone) setContactPhone(addrData.phone);
    return { success: true };
  };

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (typeof window === 'undefined') return resolve(false);
      if ((window as unknown as { Razorpay?: unknown }).Razorpay) return resolve(true);
      const existing = document.querySelector<HTMLScriptElement>(
        'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
      );
      if (existing) {
        existing.addEventListener('load', () => resolve(true), { once: true });
        existing.addEventListener('error', () => resolve(false), { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const finalizeOrder = async (
    activeCustomer: {
      fullName: string;
      email: string;
      phone: string;
      address: string;
      landmark: string;
      city: string;
      state: string;
      postalCode: string;
      country: string;
      addressLabel: UserAddress['label'];
    },
    paymentPayload: {
      method: PaymentMethodId;
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      razorpaySignature?: string;
    }
  ) => {
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items,
        customer: activeCustomer,
        couponCode,
        payment: paymentPayload,
        saveAddress: false,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Order verification failed.');
    }

    addOrder(data.order);
    if (isAuthenticated) {
      refreshProfile();
      refreshOrders();
    }

    try {
      confetti({
        particleCount: 80,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#183B2B', '#E9A52D', '#315B3C', '#FAF7F2'],
      });
    } catch {
      // ignore
    }

    setIsRedirectingOrder(true);
    clearCart();
    router.push(`/order-confirmation/${data.order.id}`);
  };

  const handleCheckoutSubmit = async () => {
    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg('Your cart is empty. Please add frames before checking out.');
      return;
    }

    // 1. Prompt address selector popup if no address chosen
    if (!selectedAddress) {
      setIsAddressPickerOpen(true);
      return;
    }

    // 2. Prompt contact verification popup (mobile + Google/OTP email) if missing/unverified
    if (!isContactReady) {
      setIsContactModalOpen(true);
      return;
    }

    const activeCustomer = {
      fullName: selectedAddress.fullName,
      email: contactEmail.trim().toLowerCase(),
      phone: contactPhone.trim(),
      address: selectedAddress.street,
      landmark: selectedAddress.landmark || '',
      city: selectedAddress.city,
      state: selectedAddress.state,
      postalCode: selectedAddress.postalCode,
      country: selectedAddress.country || 'India',
      addressLabel: selectedAddress.label,
    };

    setIsProcessing(true);

    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        throw new Error('Could not load Razorpay checkout. Please check your internet connection.');
      }

      const orderRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((it) => ({
            productId: it.productId,
            price: it.price,
            quantity: it.quantity,
          })),
          couponCode,
          customerEmail: activeCustomer.email,
        }),
      });

      const rzpOrderData = await orderRes.json();
      if (!orderRes.ok || !rzpOrderData.orderId) {
        throw new Error(rzpOrderData.error || 'Could not initiate Razorpay payment.');
      }

      type RazorpayInstance = {
        open: () => void;
        on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
      };
      const RazorpayCtor = (
        window as unknown as { Razorpay: new (opts: Record<string, unknown>) => RazorpayInstance }
      ).Razorpay;

      const rzp = new RazorpayCtor({
        key: rzpOrderData.keyId,
        amount: rzpOrderData.amount,
        currency: rzpOrderData.currency || 'INR',
        name: 'Om Frames',
        description: `Order for ${totalItemsCount} ${totalItemsCount === 1 ? 'item' : 'items'}`,
        order_id: rzpOrderData.orderId,
        prefill: {
          name: activeCustomer.fullName,
          email: activeCustomer.email,
          contact: activeCustomer.phone,
        },
        notes: {
          city: activeCustomer.city,
          postalCode: activeCustomer.postalCode,
        },
        theme: { color: '#183B2B' },
        modal: {
          ondismiss: () => setIsProcessing(false),
        },
        handler: async (resp: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await finalizeOrder(activeCustomer, {
              method: 'upi',
              razorpayOrderId: resp.razorpay_order_id,
              razorpayPaymentId: resp.razorpay_payment_id,
              razorpaySignature: resp.razorpay_signature,
            });
          } catch (err) {
            setErrorMsg(
              err instanceof Error
                ? err.message
                : 'Payment received, but order confirmation failed. Please contact +91 62653 03386.'
            );
            setIsProcessing(false);
          }
        },
      });

      rzp.on('payment.failed', (resp) => {
        setErrorMsg(resp.error?.description || 'Payment failed or was declined. Please try again.');
        setIsProcessing(false);
      });

      rzp.open();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Payment processing error');
      setIsProcessing(false);
    }
  };

  if (isRedirectingOrder) {
    return (
      <div className="bg-[#FAF7F2] min-h-screen pt-24 pb-24 text-[#20231F] flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center p-10 bg-white rounded-3xl border border-[#E6E1D8] shadow-sm space-y-3">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <Loader2 className="w-7 h-7 animate-spin" />
          </div>
          <h2 className="text-2xl font-bold text-[#183B2B]">Order Confirmed!</h2>
          <p className="text-xs text-gray-500">
            Payment verified. Opening your order details &amp; invoice…
          </p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    const quickCategories = [
      {
        label: 'Wooden Frames',
        href: '/collections?category=wooden-frames',
        img: '/images/frames/walnut-front.jpg',
        price: 'From ₹399',
      },
      {
        label: 'Collage Frames',
        href: '/collections?category=collage-frames',
        img: '/images/frames/collage-front.jpg',
        price: 'From ₹699',
      },
      {
        label: 'Acrylic Frames',
        href: '/collections?category=acrylic-frames',
        img: '/images/frames/acrylic-angled.jpg',
        price: 'From ₹599',
      },
    ];

    return (
      <div className="bg-[#FAF7F2] min-h-[75vh] py-10 sm:py-14 px-4 text-[#20231F] flex flex-col items-center justify-center">
        <div className="max-w-2xl w-full space-y-5">
          {/* Main Empty Card */}
          <div className="bg-white rounded-3xl border border-[#E6E1D8] shadow-[0_8px_30px_rgba(24,59,43,0.06)] p-7 sm:p-10 text-center space-y-5 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-14 left-1/2 -translate-x-1/2 w-64 h-32 rounded-full bg-[#E8F0DB]/70 blur-2xl"
            />

            <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
              <div className="w-20 h-20 rounded-full bg-[#E8F0DB]/60 flex items-center justify-center">
                <div className="w-14 h-14 rounded-2xl bg-[#183B2B] text-white flex items-center justify-center shadow-md shadow-[#183B2B]/20">
                  <ShoppingBag className="w-7 h-7 stroke-[1.8]" />
                </div>
              </div>
              <span className="absolute -top-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#E9A52D] text-[#183B2B] flex items-center justify-center shadow-sm ring-2 ring-white">
                <Sparkles className="w-3.5 h-3.5" />
              </span>
            </div>

            <div className="space-y-1.5 relative">
              <h1 className="font-heading text-2xl sm:text-[28px] font-extrabold text-[#183B2B] tracking-tight">
                Your Cart Is Empty
              </h1>
              <p className="text-xs sm:text-sm text-[#6E6A63] max-w-md mx-auto leading-relaxed">
                You haven&apos;t added any frames yet. Explore our handcrafted solid wood, collage, and acrylic frames or design your own in seconds.
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EEF6F0] border border-[#CFE0CE] text-[11px] font-bold text-[#183B2B]">
              <Tag className="w-3.5 h-3.5 text-emerald-700" />
              <span>Extra ₹50 OFF auto-applied + flat ₹100 all-inclusive delivery</span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
              <Link
                href="/collections"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#183B2B] hover:bg-[#122D21] text-white px-7 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all shadow-md shadow-[#183B2B]/15"
              >
                <span>Browse Best Sellers</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/custom-frames"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#FAF7F2] hover:bg-[#E8F0DB] border border-[#D4E0C5] text-[#183B2B] px-7 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Customize a Frame</span>
              </Link>
            </div>
          </div>

          {/* Quick Shop Suggestions */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6E6A63] text-center">
              Popular Categories
            </p>
            <div className="grid grid-cols-3 gap-3">
              {quickCategories.map((cat) => (
                <Link
                  key={cat.label}
                  href={cat.href}
                  className="bg-white rounded-2xl border border-[#E6E1D8] hover:border-[#183B2B]/50 p-3 text-center transition-all hover:-translate-y-0.5 shadow-soft group"
                >
                  <div className="relative w-full aspect-square max-w-[84px] mx-auto mb-2 rounded-xl bg-white overflow-hidden">
                    <Image
                      src={cat.img}
                      alt={cat.label}
                      fill
                      className="object-contain p-1 group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <p className="text-[11.5px] sm:text-xs font-bold text-[#20231F] leading-tight">
                    {cat.label}
                  </p>
                  <p className="text-[10.5px] text-[#315B3C] font-semibold mt-0.5">
                    {cat.price}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          {/* Trust Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
            {[
              { icon: Truck, label: 'All-India Delivery' },
              { icon: ShieldCheck, label: 'Breakage-Free Guarantee' },
              { icon: Sparkles, label: 'Archival Quality Print' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="bg-white rounded-xl border border-[#E6E1D8] py-2.5 px-3 flex items-center justify-center gap-2 text-[11px] font-semibold text-[#20231F]"
                >
                  <Icon className="w-3.5 h-3.5 text-[#183B2B] shrink-0" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF7F2] pb-6 text-[#20231F]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-5">
        {/* Breadcrumb + Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#77736D] mb-1.5">
              <Link href="/" className="hover:text-[#183B2B]">Home</Link>
              <ChevronRight className="w-3 h-3" />
              <Link href="/collections" className="hover:text-[#183B2B]">Shop</Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-[#183B2B] font-semibold">Checkout</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#183B2B] tracking-tight">
              Secure Checkout
            </h1>
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full self-start sm:self-auto">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>256-Bit SSL · Server-Verified Pricing</span>
          </div>
        </div>

        {/* Main Compact 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: Ordered Items + Delivery & Contact Summary (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Your Order Items Card */}
            <div className="bg-white rounded-2xl border border-[#E6E1D8] p-4 sm:p-5 shadow-soft space-y-3.5">
              <div className="flex items-center justify-between pb-3 border-b border-[#EFEAE2]">
                <h2 className="font-heading text-base font-bold text-[#183B2B]">
                  Your Order
                </h2>
                <span className="text-[11px] font-bold text-[#183B2B] bg-[#E8F0DB] px-2.5 py-0.5 rounded-full">
                  {totalItemsCount} {totalItemsCount === 1 ? 'Item' : 'Items'}
                </span>
              </div>

              <div className="space-y-3 divide-y divide-[#F2EEE6]">
                {items.map((item) => (
                  <div key={item.cartItemId} className="pt-3 first:pt-0 flex gap-3.5 items-center">
                    <div className="relative w-16 h-16 rounded-xl border border-[#EAE4D9] bg-[#FAF7F2] shrink-0 overflow-hidden">
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#20231F] line-clamp-1">{item.name}</p>
                      <p className="text-[11.5px] text-[#77736D] line-clamp-1 mt-0.5">
                        {item.summary}
                      </p>
                      <div className="flex flex-wrap items-center gap-2.5 mt-2">
                        <div className="inline-flex items-center border border-[#D8D3C9] rounded-lg bg-[#FAF7F2] h-7 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="w-7 h-full flex items-center justify-center hover:bg-[#E8F0DB] text-[#183B2B] transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold text-[#20231F]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="w-7 h-full flex items-center justify-center hover:bg-[#E8F0DB] text-[#183B2B] transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-[11px] text-[#77736D]">
                          ₹{item.price.toLocaleString('en-IN')} each
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(item.cartItemId)}
                          aria-label={`Remove ${item.name}`}
                          className="text-gray-400 hover:text-red-500 p-1 rounded-md hover:bg-red-50 transition-colors ml-auto sm:ml-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-sm sm:text-base font-extrabold text-[#183B2B]">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Compact Selected Delivery & Contact Summary Card */}
            <div className="bg-white rounded-2xl border border-[#E6E1D8] p-4 sm:p-5 shadow-soft grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Address Tile */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#315B3C] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    Delivery Address
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsAddressPickerOpen(true)}
                    className="text-[11px] font-bold text-[#183B2B] hover:underline"
                  >
                    {selectedAddress ? 'Change' : '+ Add'}
                  </button>
                </div>
                {selectedAddress ? (
                  <div className="text-xs text-[#5A5752] leading-snug">
                    <p className="font-bold text-[#20231F]">{selectedAddress.fullName}</p>
                    <p className="mt-0.5">{selectedAddress.street}</p>
                    <p>
                      {selectedAddress.city}, {selectedAddress.state} –{' '}
                      <strong>{selectedAddress.postalCode}</strong>
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsAddAddressModalOpen(true)}
                    className="w-full py-2.5 rounded-xl border border-dashed border-[#C9D6B5] bg-[#FAF7F2] hover:border-[#183B2B] text-xs font-bold text-[#183B2B] transition-colors"
                  >
                    + Add Delivery Address
                  </button>
                )}
              </div>

              {/* Contact Tile */}
              <div className="space-y-1.5 sm:border-l sm:border-[#EFEAE2] sm:pl-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#315B3C] flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Contact &amp; Invoice
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsContactModalOpen(true)}
                    className="text-[11px] font-bold text-[#183B2B] hover:underline"
                  >
                    {isContactReady ? 'Edit' : 'Verify'}
                  </button>
                </div>
                <div className="text-xs space-y-1">
                  <p className="flex items-center gap-1.5 text-[#20231F]">
                    <Phone className="w-3.5 h-3.5 text-[#77736D] shrink-0" />
                    <span className={hasValidPhone ? 'font-semibold' : 'text-amber-700 font-medium'}>
                      {hasValidPhone ? contactPhone : 'Mobile number required'}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5 text-[#20231F] min-w-0">
                    <Mail className="w-3.5 h-3.5 text-[#77736D] shrink-0" />
                    <span className="truncate">
                      {contactEmail ? contactEmail : 'Email verification required'}
                    </span>
                    {hasVerifiedEmail && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Payment Amount Details Card (5 cols, sticky) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E6E1D8] p-4 sm:p-5 shadow-soft lg:sticky lg:top-[92px] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFEAE2]">
              <h2 className="font-heading text-base font-bold text-[#183B2B]">
                Payment Details
              </h2>
              <span className="text-[10.5px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                Online Payment
              </span>
            </div>

            {/* Single Unified Coupon Bar */}
            <CouponInputBar
              couponCode={couponCode}
              couponLabel={couponLabel}
              discountAmount={discountAmount}
              onApply={applyCoupon}
              onRemove={removeCoupon}
            />

            {/* Totals Breakdown */}
            <div className="border-t border-[#EFEAE2] pt-3 space-y-2 text-xs text-[#5A5752]">
              <div className="flex justify-between">
                <span>Subtotal ({totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'})</span>
                <span className="font-semibold text-[#20231F]">
                  ₹{subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              {handlingFee > 0 && (
                <>
                  <div className="flex justify-between">
                    <span>Packaging, Delivery &amp; Handling</span>
                    <span className="font-semibold text-[#20231F]">
                      ₹{handlingFee.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] text-[#77736D] pl-2">
                    <span>All-India Express Delivery</span>
                    <span className="font-semibold text-emerald-600">Included</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-[#77736D] pl-2">
                    <span>GST &amp; Handling</span>
                    <span className="font-semibold text-emerald-600">Included</span>
                  </div>
                </>
              )}
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Extra Discount ({couponCode})</span>
                  <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline text-base font-bold text-[#20231F] pt-3 border-t border-[#E6E1D8]">
                <span>Total Amount</span>
                <span className="text-[#183B2B] text-2xl font-extrabold">
                  ₹{total.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-[11.5px] rounded-xl font-medium flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="button"
              disabled={isProcessing}
              onClick={handleCheckoutSubmit}
              className="w-full h-12 bg-[#183B2B] hover:bg-[#122D21] text-white rounded-2xl font-bold text-sm transition-all shadow-md shadow-[#183B2B]/15 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Opening Razorpay...</span>
                </>
              ) : (
                <>
                  <span>
                    {!selectedAddress
                      ? 'Select Address to Continue'
                      : !isContactReady
                      ? 'Verify Phone & Email to Pay'
                      : `Pay ₹${total.toLocaleString('en-IN')} Securely`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[10.5px] text-[#77736D]">
              <Lock className="w-3 h-3 text-emerald-600" />
              <span>Razorpay Secured · UPI, Cards, Net Banking &amp; Wallets</span>
            </div>
          </div>
        </div>

        {/* Full-width Trust Strip above footer */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[#E6E1D8]">
          {[
            { icon: Truck, label: 'All-India Delivery' },
            { icon: ShieldCheck, label: 'Breakage-Free Guarantee' },
            { icon: Sparkles, label: 'Archival Quality Print' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="bg-white rounded-2xl border border-[#E6E1D8] py-3 px-4 flex items-center justify-center gap-2.5 text-xs font-semibold text-[#20231F] shadow-soft"
              >
                <Icon className="w-4 h-4 text-[#183B2B] shrink-0" />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tap-to-select Address Popup */}
      <AddressPickerModal
        isOpen={isAddressPickerOpen}
        onClose={() => setIsAddressPickerOpen(false)}
        addresses={allAddresses}
        selectedAddressId={selectedAddressId}
        onSelect={(addr) => {
          setSelectedAddressId(addr.id);
          if (addr.phone && !contactPhone) setContactPhone(addr.phone);
        }}
        onAddNew={() => setIsAddAddressModalOpen(true)}
      />

      {/* Working Add New Address Modal */}
      <AddressFormModal
        isOpen={isAddAddressModalOpen}
        onClose={() => setIsAddAddressModalOpen(false)}
        defaultName={user?.name || ''}
        defaultPhone={contactPhone || user?.phone || ''}
        onSubmit={handleAddAddressSubmit}
      />

      {/* Contact Details + Email OTP / Google Verification Popup */}
      <ContactVerifyModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        initialEmail={contactEmail || user?.email || ''}
        initialPhone={contactPhone || selectedAddress?.phone || user?.phone || ''}
        isEmailAlreadyVerified={hasVerifiedEmail}
        verifiedEmail={verifiedEmail}
        onSave={async ({ phone, email, verified }) => {
          setContactPhone(phone);
          setContactEmail(email);
          if (verified) setVerifiedEmail(email);
          if (isAuthenticated && user) {
            await updateProfile({ name: user.name, phone });
          }
        }}
        onGoogleVerified={async () => {
          await refreshProfile();
        }}
      />
    </div>
  );
}
