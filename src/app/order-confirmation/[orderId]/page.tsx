'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  CheckCircle2,
  ArrowRight,
  Clock,
  Printer,
  Loader2,
  AlertCircle,
  CreditCard,
  MapPin,
  Phone,
  Mail,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Order } from '@/types';

interface OrderConfirmationProps {
  params: { orderId: string };
}

export default function OrderConfirmationPage({ params }: OrderConfirmationProps) {
  const { orderId } = params;
  const { orders } = useAuth();
  const cachedOrder = orders.find((o) => o.id === orderId) || null;

  const [order, setOrder] = useState<Order | null>(cachedOrder);
  const [isLoading, setIsLoading] = useState(!cachedOrder);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
          cache: 'no-store',
        });
        if (!active) return;
        if (res.ok) {
          const data = await res.json();
          if (data.order) {
            setOrder(data.order);
            setNotFound(false);
          }
        } else if (!cachedOrder) {
          setNotFound(true);
        }
      } catch {
        if (!cachedOrder && active) setNotFound(true);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [orderId, cachedOrder]);

  if (isLoading) {
    return (
      <div className="bg-[#FAF7F2] min-h-screen pt-24 pb-24 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-gray-500">
          <Loader2 className="w-8 h-8 animate-spin text-[#183B2B]" />
          <p className="text-xs font-semibold">Loading your order receipt...</p>
        </div>
      </div>
    );
  }

  if (notFound || !order) {
    return (
      <div className="bg-[#FAF7F2] min-h-screen pt-24 pb-24 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-[#E6E1D8] p-8 text-center shadow-sm">
          <AlertCircle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-[#20231F] mb-2">Order Not Found</h1>
          <p className="text-xs text-gray-500 mb-6">
            We couldn&apos;t locate order <strong>{orderId}</strong>. Sign in to view orders linked
            to your account.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <Link
              href="/account"
              className="bg-[#183B2B] text-white px-5 py-2.5 rounded-xl text-xs font-bold"
            >
              Go to My Account
            </Link>
            <Link
              href="/collections"
              className="border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-xs font-bold"
            >
              Browse Frames
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pay = order.payment;
  const isCod = pay?.method === 'cod' || pay?.status === 'Pending (COD)';

  return (
    <div className="bg-[#FAF7F2] min-h-screen pt-10 pb-24 text-[#20231F]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Success Banner */}
        <div className="bg-white rounded-3xl border border-[#E6E1D8] p-8 sm:p-10 text-center mb-8 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <span
            className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-3 inline-block ${
              isCod
                ? 'text-amber-700 bg-amber-50 border border-amber-200'
                : 'text-emerald-700 bg-emerald-50 border border-emerald-200'
            }`}
          >
            {isCod ? 'Order Confirmed · Cash on Delivery' : 'Payment Confirmed · Order Placed'}
          </span>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#20231F] tracking-tight mb-3">
            Thank You for Your Order!
          </h1>

          <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
            Your custom photo frames &amp; fine art prints have been received and queued for crafting.
          </p>
        </div>

        {/* Order Receipt Card */}
        <div className="bg-white rounded-3xl border border-[#E6E1D8] p-6 sm:p-10 mb-8 shadow-sm space-y-8">
          {/* Header Metadata */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-gray-100 gap-4">
            <div>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-0.5">
                Order Reference ID
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold text-[#183B2B] tracking-tight">
                {order.id}
              </span>
            </div>

            <div className="text-left sm:text-right text-xs">
              <span className="text-gray-500 block">
                Placed on: <strong className="text-gray-800">{order.date}</strong>
              </span>
              <span className="text-emerald-600 font-bold flex items-center sm:justify-end gap-1.5 mt-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Status: {order.status}
              </span>
            </div>
          </div>

          {/* Items Summary */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 mb-4">
              Ordered Frames &amp; Prints
            </h4>
            <div className="space-y-4 divide-y divide-gray-100">
              {order.items.map((item) => (
                <div key={item.cartItemId} className="pt-4 first:pt-0 flex gap-4">
                  <div className="relative w-16 h-20 rounded-xl border border-gray-200 bg-gray-50 shrink-0 overflow-hidden">
                    <Image src={item.image} alt={item.name} fill className="object-cover" />
                  </div>
                  <div className="flex-grow flex flex-col justify-between text-xs">
                    <div>
                      <div className="text-[#20231F] font-bold text-sm">{item.name}</div>
                      <div className="text-[11px] text-gray-500 mt-0.5">{item.summary}</div>
                    </div>
                    <div className="flex justify-between items-center text-gray-600 mt-2">
                      <span>
                        Qty: {item.quantity} × ₹{item.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[#183B2B] font-bold text-sm">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="bg-[#FAF7F2] rounded-2xl p-5 space-y-2 text-xs text-gray-600 border border-gray-100">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-semibold text-gray-900">
                ₹{order.subtotal.toLocaleString('en-IN')}
              </span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                <span>-₹{order.discount.toLocaleString('en-IN')}</span>
              </div>
            )}
            {Boolean(order.handlingFee) && (
              <div className="flex justify-between">
                <span>Packaging &amp; Handling Fee</span>
                <span className="font-semibold text-gray-900">
                  ₹{(order.handlingFee || 0).toLocaleString('en-IN')}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Express Delivery</span>
              <span className="font-semibold text-gray-900">
                {order.shipping === 0 ? 'FREE' : `₹${order.shipping}`}
              </span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-[#20231F] pt-2.5 border-t border-gray-200">
              <span>Total Amount</span>
              <span className="text-[#183B2B]">₹{order.total.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Delivery, Contact & Payment Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
            <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-gray-100 space-y-1.5">
              <span className="text-gray-500 font-semibold uppercase text-[10px] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#183B2B]" />
                Shipping Address &amp; Contact
              </span>
              <p className="text-[#20231F] font-bold text-sm">{order.customer.fullName}</p>
              <p className="text-gray-600">
                {order.customer.address}
                {order.customer.landmark ? `, ${order.customer.landmark}` : ''}
                <br />
                {order.customer.city}
                {order.customer.state ? `, ${order.customer.state}` : ''} -{' '}
                <strong>{order.customer.postalCode}</strong>
                <br />
                {order.customer.country}
              </p>
              <p className="text-gray-600 pt-1 flex items-center gap-1.5">
                <Phone className="w-3 h-3 text-gray-400" />
                {order.customer.phone}
              </p>
              <p className="text-gray-600 flex items-center gap-1.5">
                <Mail className="w-3 h-3 text-gray-400" />
                {order.customer.email}
              </p>
            </div>

            <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-gray-100 space-y-1.5">
              <span className="text-gray-500 font-semibold uppercase text-[10px] flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[#183B2B]" />
                Payment &amp; Delivery Estimate
              </span>
              <p className="text-[#20231F] font-bold text-sm">
                {pay?.methodLabel || order.paymentMethod}
              </p>
              {pay?.upiId && <p className="text-gray-600">UPI: {pay.upiId}</p>}
              {pay?.cardLast4 && <p className="text-gray-600">Card ending in •••• {pay.cardLast4}</p>}
              {pay?.bankName && <p className="text-gray-600">Bank: {pay.bankName}</p>}
              <p className="text-gray-600 font-mono text-[11px]">
                Txn ID: {pay?.paymentId || order.paymentId || '—'}
              </p>
              <p className="pt-1">
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                    isCod
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {pay?.status || 'Paid'}
                </span>
              </p>
              <div className="pt-2 mt-2 border-t border-gray-200/70">
                <p className="text-[#20231F] font-bold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#183B2B]" />
                  Est. Delivery: {order.estimatedDelivery}
                </p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Tracking: {order.trackingNumber || 'Pending dispatch'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Link
              href="/account"
              className="bg-white border border-gray-200 hover:border-[#183B2B] text-[#20231F] hover:text-[#183B2B] px-6 py-3 rounded-2xl text-xs font-bold text-center transition-colors shadow-sm"
            >
              View in My Account
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="bg-white border border-gray-200 hover:border-[#183B2B] text-gray-700 hover:text-[#183B2B] px-5 py-3 rounded-2xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Printer className="w-4 h-4" />
              Print Invoice
            </button>
          </div>

          <Link
            href="/collections"
            className="w-full sm:w-auto bg-[#183B2B] text-white px-8 py-3 rounded-2xl text-xs font-bold hover:bg-[#122D21] text-center transition-all flex items-center justify-center gap-2 shadow-md shadow-[#183B2B]/15"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
