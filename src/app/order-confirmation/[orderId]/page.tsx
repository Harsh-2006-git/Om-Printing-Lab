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
  Package,
  Truck,
  Sparkles,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { FrameNestLogo } from '@/components/framenest/FrameNestLogo';
import { Order, OrderStatus } from '@/types';

interface OrderConfirmationProps {
  params: { orderId: string };
}

const TRACKING_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'Received', label: 'Received' },
  { status: 'Printing', label: 'Printing' },
  { status: 'Custom Joinery', label: 'Framing' },
  { status: 'Glass Mounting', label: 'Mounting' },
  { status: 'Quality Check', label: 'QC Check' },
  { status: 'Shipped', label: 'Shipped' },
  { status: 'Delivered', label: 'Delivered' },
];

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
          <p className="text-xs font-semibold">Loading your order invoice…</p>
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
  const activeStepIdx = Math.max(
    0,
    TRACKING_STEPS.findIndex((s) => s.status === order.status)
  );
  const whatsappTrackUrl = `https://wa.me/916265303386?text=${encodeURIComponent(
    `Hi Om Frames, I'd like an update on my order ${order.id}.`
  )}`;
  const showFeeRows = Boolean(order.handlingFee && order.handlingFee > 0);
  const invoiceNum = `INV-${order.id.replace(/^ORD-/, '')}`;

  return (
    <div className="bg-[#FAF7F2] print:bg-white min-h-screen py-8 sm:py-12 print:py-0 text-[#20231F]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 print:px-0 space-y-6 print:space-y-0">
        {/* TOP SUCCESS HERO (hidden in print) */}
        <div className="print:hidden bg-[#183B2B] text-white rounded-3xl p-6 sm:p-8 shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#E8F0DB] text-[#183B2B] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <span
                className={`inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-1.5 ${
                  isCod ? 'bg-[#E9A52D] text-[#183B2B]' : 'bg-[#22C55E]/20 text-[#86EFAC]'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                {isCod ? 'Order Confirmed · Cash on Delivery' : 'Payment Verified · Order Confirmed'}
              </span>
              <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight">
                Thank You, {order.customer.fullName.split(' ')[0]}!
              </h1>
              <p className="text-xs sm:text-sm text-[#D8E5DC] mt-1">
                Order <strong>{order.id}</strong> has been received and queued for crafting at our Umaria studio.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 bg-[#E9A52D] hover:bg-[#d89421] text-[#183B2B] text-xs font-bold px-5 py-2.5 rounded-full transition-colors whitespace-nowrap shrink-0 shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save Invoice</span>
          </button>
        </div>

        {/* VISUAL ORDER PROGRESS TRACKER (hidden in print) */}
        <div className="print:hidden bg-white rounded-3xl border border-[#E6E1D8] p-5 sm:p-6 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#315B3C] flex items-center gap-1.5">
              <Truck className="w-4 h-4" />
              Order Progress
            </h2>
            <span className="text-[11px] font-semibold text-[#5A5752]">
              Est. Delivery: <strong className="text-[#183B2B]">{order.estimatedDelivery}</strong>
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2 relative">
            {TRACKING_STEPS.map((step, idx) => {
              const isDone = idx <= activeStepIdx;
              const isCurrent = idx === activeStepIdx;
              return (
                <div key={step.status} className="flex flex-col items-center text-center gap-1.5">
                  <div
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[11px] font-bold transition-all ${
                      isCurrent
                        ? 'bg-[#183B2B] text-white ring-4 ring-[#E8F0DB]'
                        : isDone
                        ? 'bg-[#315B3C] text-white'
                        : 'bg-[#F2EEE6] text-[#8E8A82]'
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : idx + 1}
                  </div>
                  <span
                    className={`text-[9px] sm:text-[10.5px] leading-tight font-semibold ${
                      isDone ? 'text-[#183B2B]' : 'text-[#8E8A82]'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ══════════════════ PRINTABLE A4 INVOICE SHEET ══════════════════ */}
        <div className="bg-white rounded-3xl print:rounded-none border border-[#E6E1D8] print:border-0 shadow-card print:shadow-none overflow-hidden">
          {/* Invoice Top Letterhead */}
          <div className="bg-[#FAF7F2] print:bg-[#F7F5F0] px-6 sm:px-9 py-6 border-b-2 border-[#183B2B] flex flex-col sm:flex-row justify-between items-start gap-5">
            <div className="space-y-1.5">
              <FrameNestLogo variant="dark" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#315B3C] pt-1">
                OM PHOTOGRAPHY &amp; PRINTING LAB
              </p>
              <p className="text-[11px] text-[#5A5752] leading-relaxed">
                Purana Bus Stand, Station Road, Umaria, Madhya Pradesh, India
                <br />
                Phone: +91 62653 03386 · Email: om.photography.2003@gmail.com
              </p>
            </div>

            <div className="text-left sm:text-right space-y-1">
              <span className="inline-block text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#183B2B] bg-[#E8F0DB] px-3 py-1 rounded-full mb-1">
                Tax Invoice / Receipt
              </span>
              <p className="text-lg font-extrabold text-[#183B2B] tracking-tight">
                {order.id}
              </p>
              <p className="text-[11px] text-[#5A5752]">
                Invoice No: <strong className="text-[#20231F] font-mono">{invoiceNum}</strong>
              </p>
              <p className="text-[11px] text-[#5A5752]">
                Order Date: <strong className="text-[#20231F]">{order.date}</strong>
              </p>
              <p className="pt-1">
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                    isCod
                      ? 'bg-amber-50 text-amber-800 border-amber-300'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-300'
                  }`}
                >
                  <ShieldCheck className="w-3 h-3" />
                  {isCod ? 'Payment Pending (COD)' : 'PAID'}
                </span>
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-9 space-y-7">
            {/* Billed/Delivered To & Payment/Dispatch Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#EAE4D9] space-y-1.5">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#315B3C] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  Billed &amp; Delivered To
                </p>
                <p className="text-sm font-bold text-[#20231F]">{order.customer.fullName}</p>
                <p className="text-[#4F4C46] leading-relaxed">
                  {order.customer.address}
                  {order.customer.landmark ? `, ${order.customer.landmark}` : ''}
                  <br />
                  {order.customer.city}
                  {order.customer.state ? `, ${order.customer.state}` : ''} –{' '}
                  <strong className="text-[#20231F]">{order.customer.postalCode}</strong>
                  <br />
                  {order.customer.country}
                </p>
                <div className="pt-1 space-y-0.5 text-[#4F4C46]">
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3 h-3 text-[#77736D]" />
                    {order.customer.phone}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Mail className="w-3 h-3 text-[#77736D]" />
                    {order.customer.email}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#EAE4D9] flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#315B3C] flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5" />
                    Payment Details
                  </p>
                  <p className="text-sm font-bold text-[#20231F]">
                    {pay?.methodLabel || order.paymentMethod}
                  </p>
                  {pay?.upiId && <p className="text-[#4F4C46]">UPI ID: {pay.upiId}</p>}
                  {pay?.cardLast4 && (
                    <p className="text-[#4F4C46]">Card ending in •••• {pay.cardLast4}</p>
                  )}
                  {pay?.bankName && <p className="text-[#4F4C46]">Bank: {pay.bankName}</p>}
                  <p className="text-[11px] font-mono text-[#5A5752]">
                    Txn ID: {pay?.paymentId || order.paymentId || '—'}
                  </p>
                  {pay?.providerOrderId && (
                    <p className="text-[10.5px] font-mono text-[#77736D]">
                      Gateway Ref: {pay.providerOrderId}
                    </p>
                  )}
                </div>

                <div className="pt-2.5 border-t border-[#E2DCD0] space-y-0.5">
                  <p className="text-[#20231F] font-bold flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#183B2B]" />
                    Est. Delivery: {order.estimatedDelivery}
                  </p>
                  <p className="text-[11px] text-[#5A5752] flex items-center gap-1.5">
                    <Package className="w-3 h-3 text-[#77736D]" />
                    Tracking: <strong className="font-mono">{order.trackingNumber || 'Pending dispatch'}</strong>
                  </p>
                </div>
              </div>
            </div>

            {/* Itemized Invoice Table */}
            <div>
              <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-[#315B3C] mb-3">
                Order Items
              </h3>
              <div className="border border-[#E6E1D8] rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#183B2B] text-white text-[10.5px] uppercase tracking-wider">
                    <tr>
                      <th className="py-2.5 px-3.5 w-10 text-center">#</th>
                      <th className="py-2.5 px-3.5">Item &amp; Specifications</th>
                      <th className="py-2.5 px-3 text-center w-16">Qty</th>
                      <th className="py-2.5 px-3.5 text-right w-24">Rate</th>
                      <th className="py-2.5 px-4 text-right w-28">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEAE2]">
                    {order.items.map((item, idx) => (
                      <tr key={item.cartItemId} className="align-middle">
                        <td className="py-3.5 px-3.5 text-center font-semibold text-[#77736D]">
                          {idx + 1}
                        </td>
                        <td className="py-3.5 px-3.5">
                          <div className="flex items-center gap-3">
                            <div className="relative w-11 h-12 rounded-lg border border-[#E6E1D8] bg-[#FAF7F2] shrink-0 overflow-hidden print:hidden">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-[#20231F] text-[13px]">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-[#6B675E] mt-0.5">
                                {item.summary || (item.isCustom ? 'Custom Handcrafted Frame' : 'Photo Frame')}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-center font-semibold text-[#20231F]">
                          {item.quantity}
                        </td>
                        <td className="py-3.5 px-3.5 text-right text-[#4F4C46]">
                          ₹{item.price.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4 text-right font-bold text-[#183B2B]">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Summary Totals Box */}
            <div className="flex justify-end">
              <div className="w-full sm:w-80 bg-[#FAF7F2] rounded-2xl border border-[#EAE4D9] p-4 space-y-2 text-xs">
                <div className="flex justify-between text-[#4F4C46]">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#20231F]">
                    ₹{order.subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                    <span>-₹{order.discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {showFeeRows && (
                  <>
                    <div className="flex justify-between text-[#4F4C46]">
                      <span>Packaging, Delivery &amp; Handling</span>
                      <span className="font-semibold text-[#20231F]">
                        ₹{(order.handlingFee || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#4F4C46]">
                      <span>All-India Express Delivery</span>
                      <span className="font-semibold text-emerald-700">
                        {order.shipping === 0 ? 'Included' : `₹${order.shipping}`}
                      </span>
                    </div>
                  </>
                )}
                <div className="flex justify-between text-[#4F4C46]">
                  <span>Taxes / GST</span>
                  <span className="font-semibold text-emerald-700">Included</span>
                </div>
                <div className="flex justify-between items-baseline pt-2.5 mt-1 border-t-2 border-[#183B2B] text-base font-extrabold">
                  <span className="text-[#20231F]">Grand Total</span>
                  <span className="text-[#183B2B] text-lg">
                    ₹{order.total.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            {/* Invoice Footer Note */}
            <div className="pt-5 border-t border-[#EFEAE2] flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 text-[11px] text-[#6B675E]">
              <div className="space-y-1 max-w-md">
                <p className="font-bold text-[#183B2B]">Thank you for shopping with Om Frames!</p>
                <p>
                  This is a computer-generated invoice and does not require a physical signature. For framing support or transit damage replacement, contact us within 48 hours of delivery.
                </p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <p className="font-bold text-[#183B2B] uppercase tracking-wider text-[10px]">
                  Om Photography &amp; Printing Lab
                </p>
                <p>Umaria, Madhya Pradesh · +91 62653 03386</p>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM ACTION BAR (hidden in print) */}
        <div className="print:hidden flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <Link
              href="/account?tab=orders"
              className="flex-1 sm:flex-initial bg-white border border-[#E6E1D8] hover:border-[#183B2B] text-[#20231F] hover:text-[#183B2B] px-5 py-2.5 rounded-full text-xs font-bold text-center transition-colors shadow-soft"
            >
              My Orders
            </Link>
            <a
              href={whatsappTrackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-initial bg-[#E8F0DB] hover:bg-[#DCE8C8] text-[#183B2B] px-5 py-2.5 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp Support</span>
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 sm:flex-initial bg-white border border-[#E6E1D8] hover:border-[#183B2B] text-[#20231F] hover:text-[#183B2B] px-5 py-2.5 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors shadow-soft"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Invoice</span>
            </button>
          </div>

          <Link
            href="/collections"
            className="w-full sm:w-auto bg-[#183B2B] hover:bg-[#122D21] text-white px-7 py-2.5 rounded-full text-xs font-bold inline-flex items-center justify-center gap-2 shadow-soft transition-colors"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
