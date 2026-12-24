'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Lock,
  CreditCard,
  Smartphone,
  Check,
  ArrowRight,
  Truck,
  MapPin,
  ChevronRight,
  Tag,
  Banknote,
  Plus,
  Home,
  Briefcase,
  MapPinned,
  X,
  User as UserIcon,
  Phone,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { AddressFormModal } from '@/components/account/AddressFormModal';
import { AVAILABLE_COUPONS, INDIAN_STATES } from '@/lib/pricing';
import { AddressLabel, PaymentMethodId } from '@/types';
import confetti from 'canvas-confetti';

const BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India (SBI)',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Punjab National Bank',
  'Bank of Baroda',
  'IndusInd Bank',
];

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    subtotal,
    discountAmount,
    handlingFee,
    shippingAmount,
    total,
    totalItemsCount,
    clearCart,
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
    addOrder,
    refreshProfile,
    refreshOrders,
    openLoginModal,
  } = useAuth();

  // Address selection state
  const [selectedAddressId, setSelectedAddressId] = useState<string | 'new'>('new');
  const [isAddAddressModalOpen, setIsAddAddressModalOpen] = useState(false);
  const [saveNewAddress, setSaveNewAddress] = useState(true);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    addressLabel: 'Home' as AddressLabel,
    address: '',
    landmark: '',
    city: '',
    state: 'Maharashtra',
    postalCode: '',
    country: 'India',
  });

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [bankName, setBankName] = useState(BANKS[0]);

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Pre-fill contact details from signed-in user
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  // Auto-select default saved address when addresses load
  useEffect(() => {
    if (addresses.length === 0) {
      setSelectedAddressId('new');
      return;
    }
    setSelectedAddressId((prev) => {
      if (prev !== 'new' && addresses.some((a) => a.id === prev)) return prev;
      const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
      return defaultAddr.id;
    });
  }, [addresses]);

  const selectedSavedAddress =
    selectedAddressId !== 'new'
      ? addresses.find((a) => a.id === selectedAddressId) || null
      : null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'postalCode' ? value.replace(/\D/g, '').slice(0, 6) : value,
    }));
  };

  const handleCardNumberChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(.{4})/g, '$1 ').trim();
    setCardNumber(formatted);
  };

  const handleExpiryChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setCardExpiry(digits);
    }
  };

  const handleApplyCoupon = () => {
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput);
    setCouponFeedback(res);
    if (res.success) setCouponInput('');
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg('Your cart is empty. Please add frames before checking out.');
      return;
    }

    const activeCustomer = selectedSavedAddress
      ? {
          fullName: selectedSavedAddress.fullName,
          email: (formData.email || user?.email || '').trim(),
          phone: selectedSavedAddress.phone,
          address: selectedSavedAddress.street,
          landmark: selectedSavedAddress.landmark || '',
          city: selectedSavedAddress.city,
          state: selectedSavedAddress.state,
          postalCode: selectedSavedAddress.postalCode,
          country: selectedSavedAddress.country || 'India',
          addressLabel: selectedSavedAddress.label,
        }
      : {
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          address: formData.address.trim(),
          landmark: formData.landmark.trim(),
          city: formData.city.trim(),
          state: formData.state,
          postalCode: formData.postalCode.trim(),
          country: formData.country || 'India',
          addressLabel: formData.addressLabel,
        };

    // Client-side contact & address validation
    if (activeCustomer.fullName.length < 2) {
      setErrorMsg('Please enter the recipient full name.');
      return;
    }
    if (!activeCustomer.email.includes('@')) {
      setErrorMsg('Please enter a valid email address for order confirmation & invoice.');
      return;
    }
    if (!/^[+]?[\d\s-]{10,16}$/.test(activeCustomer.phone)) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (activeCustomer.address.length < 5) {
      setErrorMsg('Please enter a complete street address.');
      return;
    }
    if (activeCustomer.city.length < 2) {
      setErrorMsg('Please enter your city.');
      return;
    }
    if (!/^\d{6}$/.test(activeCustomer.postalCode)) {
      setErrorMsg('Please enter a valid 6-digit Indian PIN code.');
      return;
    }

    // Payment validation (never send raw card number or CVV to server!)
    let paymentPayload: {
      method: PaymentMethodId;
      upiId?: string;
      bankName?: string;
      cardLast4?: string;
    } = { method: paymentMethod };

    if (paymentMethod === 'upi') {
      if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim())) {
        setErrorMsg('Please enter a valid UPI ID (e.g. yourname@okhdfcbank).');
        return;
      }
      paymentPayload = { method: 'upi', upiId: upiId.trim() };
    } else if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12) {
        setErrorMsg('Please enter a valid card number.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setErrorMsg('Please enter expiry date in MM/YY format.');
        return;
      }
      if (cardCvv.replace(/\D/g, '').length < 3) {
        setErrorMsg('Please enter a valid 3 or 4 digit CVV.');
        return;
      }
      paymentPayload = { method: 'card', cardLast4: digits.slice(-4) };
    } else if (paymentMethod === 'netbanking') {
      paymentPayload = { method: 'netbanking', bankName };
    }

    setIsProcessing(true);

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          customer: activeCustomer,
          couponCode,
          payment: paymentPayload,
          saveAddress: isAuthenticated && !selectedSavedAddress && saveNewAddress,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Payment failed');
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
          colors: ['#183B2B', '#A855F7', '#EC4899', '#FAF7F2'],
        });
      } catch {
        // ignore
      }

      clearCart();
      router.push(`/order-confirmation/${data.order.id}`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Payment processing error');
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-[#FAF7F2] min-h-screen pt-24 pb-24 text-[#20231F] flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center p-8 bg-white rounded-3xl border border-[#E6E1D8] shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-[#E8F0DB] text-[#183B2B] flex items-center justify-center mx-auto mb-4">
            <Truck className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Your Cart is Empty</h2>
          <p className="text-xs text-gray-500 mb-6">
            Looks like you haven&apos;t added any photo frames or art prints yet.
          </p>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 bg-[#183B2B] text-white px-6 py-3 rounded-2xl text-xs font-bold hover:bg-[#122D21] transition-all shadow-md shadow-[#183B2B]/15"
          >
            <span>Explore Frames &amp; Prints</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF7F2] min-h-screen pt-6 pb-24 text-[#20231F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs font-medium text-gray-500 mb-6">
          <Link href="/" className="hover:text-[#183B2B] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <Link href="/collections" className="hover:text-[#183B2B] transition-colors">
            Collections
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-[#183B2B] font-semibold">Secure Checkout</span>
        </div>

        <div className="border-b border-gray-200 pb-5 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#183B2B] bg-[#E8F0DB] px-2.5 py-0.5 rounded-full inline-block mb-1.5">
              100% Safe &amp; Secure Checkout
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#20231F] tracking-tight">
              Complete Your Order
            </h1>
          </div>
          <div className="flex items-center gap-3 text-xs text-emerald-700 bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-200">
            <ShieldCheck className="w-4 h-4" />
            <span className="font-semibold">Server-Verified Pricing · 256-Bit SSL</span>
          </div>
        </div>

        {/* Sign-in Prompt for Guests */}
        {!isAuthenticated && (
          <div className="mb-6 p-4 rounded-2xl bg-[#E8F0DB] border border-[#D1DFBA] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-[#20231F]">
              <UserIcon className="w-4 h-4 text-[#183B2B] shrink-0" />
              <span>
                <strong>Have an account?</strong> Sign in to use your saved addresses, sync your
                cart, and track all orders &amp; payments in one place.
              </span>
            </div>
            <button
              type="button"
              onClick={() => openLoginModal('login')}
              className="bg-[#183B2B] hover:bg-[#122D21] text-white font-bold px-4 py-2 rounded-xl whitespace-nowrap shrink-0"
            >
              Sign In / Sign Up
            </button>
          </div>
        )}

        <form
          onSubmit={handleCheckoutSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
        >
          {/* LEFT: Checkout Steps (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Contact Information */}
            <div className="bg-white rounded-3xl border border-[#E6E1D8] p-6 sm:p-7 shadow-sm">
              <h3 className="text-lg font-bold text-[#20231F] mb-4 flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-[#183B2B] text-white text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <span>Contact Details</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    Email Address (For Invoice &amp; Order Updates){' '}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full bg-[#FAF7F2] border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#183B2B] focus:bg-white transition-colors"
                  />
                </div>
                {!selectedSavedAddress && (
                  <>
                    <div>
                      <label className="text-xs font-semibold text-gray-700 block mb-1">
                        Recipient Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        required
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="Enter full name"
                        className="w-full bg-[#FAF7F2] border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#183B2B] focus:bg-white transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-700 block mb-1">
                        Mobile Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="10-digit mobile number"
                        className="w-full bg-[#FAF7F2] border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#183B2B] focus:bg-white transition-colors"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Step 2: Delivery Address Selection */}
            <div className="bg-white rounded-3xl border border-[#E6E1D8] p-6 sm:p-7 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h3 className="text-lg font-bold text-[#20231F] flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-[#183B2B] text-white text-xs font-bold flex items-center justify-center">
                    2
                  </span>
                  <span>Delivery Address</span>
                </h3>

                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={() => setIsAddAddressModalOpen(true)}
                    className="text-xs font-bold text-[#183B2B] hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add New Saved Address
                  </button>
                )}
              </div>

              {/* Saved Address Cards (for authenticated users) */}
              {isAuthenticated && addresses.length > 0 && (
                <div className="space-y-3 mb-4">
                  {addresses.map((addr) => {
                    const isSelected = selectedAddressId === addr.id;
                    const LabelIcon =
                      addr.label === 'Work'
                        ? Briefcase
                        : addr.label === 'Other'
                        ? MapPinned
                        : Home;
                    return (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => setSelectedAddressId(addr.id)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                          isSelected
                            ? 'border-[#183B2B] bg-[#E8F0DB] ring-2 ring-[#183B2B]/20'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        }`}
                      >
                        <div className="space-y-1 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-[#183B2B] bg-white px-2 py-0.5 rounded-full border border-[#E6E1D8]">
                              <LabelIcon className="w-3 h-3" />
                              {addr.label}
                            </span>
                            <span className="font-bold text-[#20231F]">{addr.fullName}</span>
                            {addr.isDefault && (
                              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600">
                            {addr.street}
                            {addr.landmark ? `, ${addr.landmark}` : ''}, {addr.city}, {addr.state}{' '}
                            - <strong>{addr.postalCode}</strong>
                          </p>
                          <p className="text-gray-500 flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {addr.phone}
                          </p>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center mt-0.5 ${
                            isSelected
                              ? 'border-[#183B2B] bg-[#183B2B]'
                              : 'border-gray-300 bg-white'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 text-white" />}
                        </div>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setSelectedAddressId('new')}
                    className={`w-full text-left p-3.5 rounded-2xl border border-dashed text-xs font-bold flex items-center gap-2 transition-all ${
                      selectedAddressId === 'new'
                        ? 'border-[#183B2B] bg-[#E8F0DB] text-[#183B2B]'
                        : 'border-gray-300 text-gray-600 hover:border-[#183B2B] hover:text-[#183B2B]'
                    }`}
                  >
                    <MapPin className="w-4 h-4" />
                    <span>Deliver to a different address</span>
                  </button>
                </div>
              )}

              {/* New Address Form */}
              {selectedAddressId === 'new' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {addresses.length > 0 && (
                    <>
                      <div>
                        <label className="text-xs font-semibold text-gray-700 block mb-1">
                          Recipient Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="fullName"
                          required
                          value={formData.fullName}
                          onChange={handleChange}
                          className="w-full bg-[#FAF7F2] border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#183B2B] focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-700 block mb-1">
                          Mobile Number <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          required
                          value={formData.phone}
                          onChange={handleChange}
                          className="w-full bg-[#FAF7F2] border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#183B2B] focus:bg-white"
                        />
                      </div>
                    </>
                  )}

                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-gray-700 block mb-1">
                      Flat / House No., Building &amp; Street <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="address"
                      required
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Flat 402, Sunshine Heights, MG Road"
                      className="w-full bg-[#FAF7F2] border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#183B2B] focus:bg-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-gray-700 block mb-1">
                      Landmark (Optional)
                    </label>
                    <input
                      type="text"
                      name="landmark"
                      value={formData.landmark}
                      onChange={handleChange}
                      placeholder="Near Metro Station / Park"
                      className="w-full bg-[#FAF7F2] border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#183B2B] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">
                      City <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="city"
                      required
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Mumbai"
                      className="w-full bg-[#FAF7F2] border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#183B2B] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">
                      State <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      className="w-full bg-[#FAF7F2] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#183B2B] focus:bg-white"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">
                      Postal PIN Code <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="postalCode"
                      required
                      maxLength={6}
                      value={formData.postalCode}
                      onChange={handleChange}
                      placeholder="400013"
                      className="w-full bg-[#FAF7F2] border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#183B2B] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">
                      Address Label
                    </label>
                    <select
                      name="addressLabel"
                      value={formData.addressLabel}
                      onChange={handleChange}
                      className="w-full bg-[#FAF7F2] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#183B2B] focus:bg-white"
                    >
                      <option value="Home">Home</option>
                      <option value="Work">Work</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {isAuthenticated && (
                    <label className="sm:col-span-2 flex items-center gap-2 text-xs text-gray-700 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={saveNewAddress}
                        onChange={(e) => setSaveNewAddress(e.target.checked)}
                        className="w-4 h-4 rounded accent-[#183B2B]"
                      />
                      <span className="font-medium">
                        Save this address to my account for faster future checkouts
                      </span>
                    </label>
                  )}
                </div>
              )}
            </div>

            {/* Step 3: Payment Selection */}
            <div className="bg-white rounded-3xl border border-[#E6E1D8] p-6 sm:p-7 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-[#20231F] flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-[#183B2B] text-white text-xs font-bold flex items-center justify-center">
                    3
                  </span>
                  <span>Payment Method</span>
                </h3>
                <span className="text-[11px] font-bold bg-[#E8F0DB] text-[#183B2B] px-2.5 py-0.5 rounded-full">
                  Simulated Razorpay Gateway
                </span>
              </div>

              <div className="space-y-3 mb-5">
                {[
                  {
                    id: 'upi' as const,
                    label: 'UPI / QR Code (Google Pay, PhonePe, Paytm, BHIM)',
                    icon: Smartphone,
                    tag: 'Recommended',
                  },
                  {
                    id: 'card' as const,
                    label: 'Credit & Debit Cards (Visa, MasterCard, RuPay, Amex)',
                    icon: CreditCard,
                  },
                  {
                    id: 'netbanking' as const,
                    label: 'Net Banking (SBI, HDFC, ICICI, Axis & More)',
                    icon: Lock,
                  },
                  {
                    id: 'cod' as const,
                    label: 'Cash on Delivery (Pay at doorstep)',
                    icon: Banknote,
                  },
                ].map((method) => {
                  const Icon = method.icon;
                  const isSelected = paymentMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      className={`w-full p-4 rounded-2xl border flex items-center justify-between text-xs transition-all text-left ${
                        isSelected
                          ? 'border-[#183B2B] bg-[#E8F0DB] text-[#20231F] ring-2 ring-[#183B2B]/20 shadow-sm'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                            isSelected ? 'bg-[#183B2B] text-white' : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-bold block">{method.label}</span>
                          {method.tag && (
                            <span className="text-[10px] text-emerald-600 font-bold">
                              {method.tag}
                            </span>
                          )}
                        </div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          isSelected ? 'border-[#183B2B] bg-[#183B2B]' : 'border-gray-300'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 text-white" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {paymentMethod === 'upi' && (
                <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-[#D9E5C5] space-y-2">
                  <label className="text-xs font-semibold text-gray-700 block">
                    Enter UPI ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="e.g. yourname@okhdfcbank"
                    className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#183B2B]"
                  />
                  <span className="text-[10px] text-gray-500 block">
                    Demo payment — no real money is debited.
                  </span>
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-[#D9E5C5] grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-gray-700 block mb-1">
                      Card Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(e) => handleCardNumberChange(e.target.value)}
                      placeholder="4111 2222 3333 4444"
                      className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs font-mono focus:outline-none focus:border-[#183B2B]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">
                      Expiry (MM/YY) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cardExpiry}
                      onChange={(e) => handleExpiryChange(e.target.value)}
                      placeholder="08/29"
                      className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs font-mono focus:outline-none focus:border-[#183B2B]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">
                      CVV <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                      placeholder="123"
                      className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs font-mono focus:outline-none focus:border-[#183B2B]"
                    />
                  </div>
                  <p className="col-span-2 text-[10px] text-gray-500">
                    For security, only the last 4 digits are recorded with your order (never your full card number or CVV).
                  </p>
                </div>
              )}

              {paymentMethod === 'netbanking' && (
                <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-[#D9E5C5] space-y-2">
                  <label className="text-xs font-semibold text-gray-700 block">
                    Select Your Bank
                  </label>
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#183B2B]"
                  >
                    {BANKS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {paymentMethod === 'cod' && (
                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-800">
                  Pay <strong>₹{total.toLocaleString('en-IN')}</strong> in cash or UPI directly to the courier partner upon delivery.
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Order Summary Card (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E6E1D8] p-6 sm:p-7 shadow-sm sticky top-28 space-y-6">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <h3 className="text-lg font-bold text-[#20231F]">Order Summary</h3>
                <span className="text-xs font-bold text-[#183B2B] bg-[#E8F0DB] px-2.5 py-0.5 rounded-full">
                  {totalItemsCount} {totalItemsCount === 1 ? 'Item' : 'Items'}
                </span>
              </div>

              {/* Items List */}
              <div className="space-y-3.5 max-h-[280px] overflow-y-auto pr-2 divide-y divide-gray-100 my-4 scrollbar-thin">
                {items.map((item) => (
                  <div key={item.cartItemId} className="pt-3.5 first:pt-0 flex gap-3">
                    <div className="relative w-14 h-16 rounded-xl border border-gray-200 bg-gray-50 shrink-0 overflow-hidden">
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="flex-grow flex flex-col justify-between text-xs min-w-0">
                      <div>
                        <div className="font-bold text-[#20231F] line-clamp-1">{item.name}</div>
                        <div className="text-[11px] text-gray-500 line-clamp-1">
                          {item.summary}
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-gray-600 mt-1">
                        <span>Qty: {item.quantity}</span>
                        <span className="font-bold text-[#183B2B]">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon Code Input */}
              <div className="pt-4 border-t border-gray-100">
                {couponCode ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-xs">
                    <span className="font-bold text-emerald-700 flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5" />
                      {couponCode} ({couponLabel || `₹${discountAmount} OFF`})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        removeCoupon();
                        setCouponFeedback(null);
                      }}
                      className="text-emerald-700 hover:text-red-600 font-bold text-[11px] flex items-center gap-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <select
                      aria-label="Select available coupon"
                      defaultValue=""
                      onChange={(e) => {
                        const code = e.target.value;
                        if (!code) return;
                        const res = applyCoupon(code);
                        setCouponFeedback(res);
                      }}
                      className="w-full bg-[#FAF7F2] border border-[#C9D6B5] rounded-xl px-3 py-2 text-xs font-semibold text-[#183B2B] focus:border-[#183B2B] outline-none cursor-pointer"
                    >
                      <option value="">Select an available coupon…</option>
                      {AVAILABLE_COUPONS.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code} — {c.label} ({c.description})
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-2">
                      <div className="relative flex-grow">
                        <Tag className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
                        <input
                          type="text"
                          placeholder="Or enter coupon code"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                          className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium uppercase text-gray-800 focus:outline-none focus:border-[#183B2B] focus:bg-white"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="px-4 py-2 bg-[#E8F0DB] hover:bg-[#E6E1D8] text-[#183B2B] font-bold text-xs rounded-xl transition-colors"
                      >
                        Apply
                      </button>
                    </div>
                    {couponFeedback && (
                      <p
                        className={`text-[11px] font-medium ${
                          couponFeedback.success ? 'text-emerald-600' : 'text-red-500'
                        }`}
                      >
                        {couponFeedback.message}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Financial Breakdown */}
              <div className="border-t border-gray-100 pt-4 space-y-2.5 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-900">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Discount ({couponCode})</span>
                    <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Packaging &amp; Handling Fee</span>
                  <span className="font-semibold text-gray-900">
                    ₹{handlingFee.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>All-India Express Delivery</span>
                  <span
                    className={
                      shippingAmount === 0
                        ? 'font-bold text-emerald-600'
                        : 'font-semibold text-gray-900'
                    }
                  >
                    {shippingAmount === 0 ? 'FREE' : `₹${shippingAmount}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>GST &amp; Handling</span>
                  <span className="font-bold text-emerald-600">Included</span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#20231F] pt-3 border-t border-gray-200">
                  <span>Total Amount</span>
                  <span className="text-[#183B2B] text-xl font-extrabold">
                    ₹{total.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-3">
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-[#183B2B] hover:bg-[#122D21] text-white py-3.5 px-4 rounded-2xl font-bold text-sm transition-all shadow-md shadow-[#183B2B]/15 hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Placing Order...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {paymentMethod === 'cod'
                        ? `Place Order · ₹${total.toLocaleString('en-IN')} (COD)`
                        : `Pay ₹${total.toLocaleString('en-IN')} Securely`}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-gray-500">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                <span>100% Encrypted &amp; Safe · Zero-Risk Guarantee</span>
              </div>
            </div>
          </div>
        </form>
      </div>

      <AddressFormModal
        isOpen={isAddAddressModalOpen}
        onClose={() => setIsAddAddressModalOpen(false)}
        defaultName={user?.name || formData.fullName}
        defaultPhone={user?.phone || formData.phone}
        onSubmit={async (data) => {
          const res = await addAddress(data);
          return res;
        }}
      />
    </div>
  );
}
