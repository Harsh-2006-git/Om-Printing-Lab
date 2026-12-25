'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  Truck,
  Package,
  Printer,
  MessageCircle,
  Trash2,
  ExternalLink,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { Order, OrderStatus, PaymentStatus } from '@/types';

interface AdminOrderDetailModalProps {
  order: Order | null;
  onClose: () => void;
  onOpenInvoice: (order: Order) => void;
  onUpdateOrder: (
    orderId: string,
    patch: { status?: OrderStatus; paymentStatus?: PaymentStatus; trackingNumber?: string }
  ) => Promise<void> | void;
  onDeleteOrder: (orderId: string) => Promise<void> | void;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Received',
  'Printing',
  'Custom Joinery',
  'Glass Mounting',
  'Quality Check',
  'Shipped',
  'Delivered',
];

const PAYMENT_STATUSES: PaymentStatus[] = ['Paid', 'Pending (COD)', 'Failed', 'Refunded'];

function paymentBadgeClasses(status?: string) {
  if (status === 'Paid') return 'bg-emerald-500/20 text-emerald-100 border-emerald-300/40';
  if (status === 'Failed') return 'bg-red-500/25 text-red-100 border-red-300/40';
  if (status === 'Refunded') return 'bg-slate-500/25 text-slate-100 border-slate-300/40';
  return 'bg-amber-400/25 text-amber-100 border-amber-300/40';
}

function formatDateTime(iso?: string, fallback?: string): string {
  if (!iso) return fallback || '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return fallback || iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const AdminOrderDetailModal: React.FC<AdminOrderDetailModalProps> = ({
  order,
  onClose,
  onOpenInvoice,
  onUpdateOrder,
  onDeleteOrder,
}) => {
  const [trackingDraft, setTrackingDraft] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isSavingTrack, setIsSavingTrack] = useState(false);

  useEffect(() => {
    setTrackingDraft(order?.trackingNumber || '');
    setCopiedKey(null);
  }, [order]);

  if (!order) return null;

  const pay = order.payment;
  const paymentStatus = pay?.status || 'Paid';
  const activeStepIdx = Math.max(0, ORDER_STATUSES.indexOf(order.status));
  const totalQty = (order.items || []).reduce((s, it) => s + (it.quantity || 1), 0);
  const cleanPhoneDigits = (order.customer.phone || '').replace(/\D/g, '').slice(-10);
  const whatsappUrl = cleanPhoneDigits
    ? `https://wa.me/91${cleanPhoneDigits}?text=${encodeURIComponent(
        `Hi ${order.customer.fullName}, update regarding your Om Frames order ${order.id} (Status: ${order.status}).${
          order.trackingNumber ? ` Tracking ID: ${order.trackingNumber}` : ''
        }`
      )}`
    : null;

  const copyText = (key: string, value?: string) => {
    if (!value) return;
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const handleSaveTracking = async () => {
    setIsSavingTrack(true);
    try {
      await onUpdateOrder(order.id, { trackingNumber: trackingDraft.trim() });
    } finally {
      setIsSavingTrack(false);
    }
  };

  const showFeeRows = Boolean(order.handlingFee && order.handlingFee > 0);

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
    >
      <div className="fixed inset-0 bg-black/55 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-3xl bg-white rounded-3xl border border-[#EAE5DC] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-[#164B36] text-white flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E9A52D]">
                Order Details
              </span>
              <span
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${paymentBadgeClasses(
                  paymentStatus
                )}`}
              >
                {paymentStatus}
              </span>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white/15 border border-white/25 text-white">
                {order.status}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <h3 className="font-heading text-xl sm:text-2xl font-extrabold tracking-tight">
                {order.id}
              </h3>
              <button
                type="button"
                onClick={() => copyText('orderId', order.id)}
                title="Copy Order ID"
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors"
              >
                {copiedKey === 'orderId' ? (
                  <Check className="w-3.5 h-3.5 text-[#4ADE80]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            <p className="text-[11px] text-[#C8D8CE] flex items-center gap-1.5">
              <Calendar className="w-3 h-3" />
              Placed {formatDateTime(order.createdAt, order.date)} · {totalQty}{' '}
              {totalQty === 1 ? 'item' : 'items'} · ₹{order.total.toLocaleString('en-IN')}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-xs bg-[#FAF8F4]/50">
          {/* Interactive 7-Stage Production Pipeline */}
          <div className="bg-white rounded-2xl border border-[#EAE5DC] p-4 shadow-[0_1px_4px_rgba(22,75,54,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#164B36] flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5" />
                Production &amp; Delivery Stage
              </span>
              <span className="text-[10.5px] text-[#6E6A63]">
                Click any stage to update status live
              </span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
              {ORDER_STATUSES.map((st, idx) => {
                const isDone = idx <= activeStepIdx;
                const isCurrent = idx === activeStepIdx;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => void onUpdateOrder(order.id, { status: st })}
                    className={`flex flex-col items-center text-center gap-1 p-1.5 rounded-xl border transition-all ${
                      isCurrent
                        ? 'bg-[#EEF6F0] border-[#164B36] shadow-sm'
                        : isDone
                        ? 'bg-[#FAF8F4] border-[#DCE6D4] hover:border-[#164B36]/50'
                        : 'bg-white border-[#EFEAE2] hover:border-[#164B36]/40'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center ${
                        isCurrent
                          ? 'bg-[#164B36] text-white ring-2 ring-[#CBE5D3]'
                          : isDone
                          ? 'bg-[#315B3C] text-white'
                          : 'bg-[#F0ECE4] text-[#8E8A82]'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                    </span>
                    <span
                      className={`text-[9.5px] font-bold leading-tight ${
                        isDone ? 'text-[#164B36]' : 'text-[#8E8A82]'
                      }`}
                    >
                      {st === 'Custom Joinery'
                        ? 'Joinery'
                        : st === 'Glass Mounting'
                        ? 'Mounting'
                        : st === 'Quality Check'
                        ? 'QC Check'
                        : st}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2-Column Customer & Payment Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Customer & Delivery Address */}
            <div className="bg-white rounded-2xl border border-[#EAE5DC] p-4 space-y-2.5 shadow-[0_1px_4px_rgba(22,75,54,0.03)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#164B36] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  Customer &amp; Shipping Address
                </span>
                {order.customer.addressLabel && (
                  <span className="text-[9.5px] font-bold uppercase bg-[#EEF6F0] text-[#164B36] px-2 py-0.5 rounded-full">
                    {order.customer.addressLabel}
                  </span>
                )}
              </div>

              <div className="space-y-1 text-[#3F433E] leading-relaxed">
                <p className="text-sm font-extrabold text-[#252525]">
                  {order.customer.fullName}
                </p>
                <p>{order.customer.address}</p>
                {order.customer.landmark && (
                  <p className="text-[#6E6A63]">Landmark: {order.customer.landmark}</p>
                )}
                <p>
                  {order.customer.city}, {order.customer.state} –{' '}
                  <strong className="text-[#252525]">{order.customer.postalCode}</strong>
                </p>
                <p className="text-[11px] text-[#77736D]">{order.customer.country || 'India'}</p>
              </div>

              <div className="pt-2.5 border-t border-[#F2EEE6] space-y-1.5">
                <a
                  href={`tel:${order.customer.phone}`}
                  className="flex items-center gap-2 text-[#164B36] font-semibold hover:underline"
                >
                  <Phone className="w-3.5 h-3.5 text-[#315B3C]" />
                  <span>{order.customer.phone}</span>
                </a>
                <a
                  href={`mailto:${order.customer.email}`}
                  className="flex items-center gap-2 text-[#3F433E] hover:text-[#164B36] hover:underline truncate"
                >
                  <Mail className="w-3.5 h-3.5 text-[#315B3C] shrink-0" />
                  <span className="truncate">{order.customer.email}</span>
                </a>
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-[11px] transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Send WhatsApp Update
                  </a>
                )}
              </div>
            </div>

            {/* Payment & Courier Dispatch */}
            <div className="bg-white rounded-2xl border border-[#EAE5DC] p-4 space-y-3 shadow-[0_1px_4px_rgba(22,75,54,0.03)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#164B36] flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5" />
                  Payment &amp; Dispatch
                </span>
                <select
                  value={paymentStatus}
                  onChange={(e) =>
                    void onUpdateOrder(order.id, {
                      paymentStatus: e.target.value as PaymentStatus,
                    })
                  }
                  className="h-7 px-2 rounded-lg bg-[#FAF8F4] border border-[#EAE5DC] text-[10.5px] font-bold text-[#164B36] outline-none focus:border-[#164B36]"
                >
                  {PAYMENT_STATUSES.map((ps) => (
                    <option key={ps} value={ps}>
                      {ps}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 text-[#3F433E]">
                <div className="flex justify-between gap-2">
                  <span className="text-[#77736D]">Method</span>
                  <span className="font-bold text-[#252525] text-right">
                    {pay?.methodLabel || order.paymentMethod}
                  </span>
                </div>
                {pay?.upiId && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#77736D]">UPI ID</span>
                    <span className="font-mono font-semibold">{pay.upiId}</span>
                  </div>
                )}
                {pay?.cardLast4 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#77736D]">Card</span>
                    <span className="font-mono font-semibold">•••• {pay.cardLast4}</span>
                  </div>
                )}
                {pay?.bankName && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#77736D]">Bank</span>
                    <span className="font-semibold">{pay.bankName}</span>
                  </div>
                )}
                <div className="flex justify-between items-center gap-2">
                  <span className="text-[#77736D]">Payment ID</span>
                  <button
                    type="button"
                    onClick={() => copyText('payId', pay?.paymentId || order.paymentId)}
                    className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#164B36] hover:underline"
                  >
                    <span>{pay?.paymentId || order.paymentId || '—'}</span>
                    {(pay?.paymentId || order.paymentId) &&
                      (copiedKey === 'payId' ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3 opacity-60" />
                      ))}
                  </button>
                </div>
                {pay?.providerOrderId && (
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-[#77736D]">Razorpay Order</span>
                    <button
                      type="button"
                      onClick={() => copyText('rzpOrd', pay.providerOrderId)}
                      className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#5A5752] hover:text-[#164B36]"
                    >
                      <span>{pay.providerOrderId}</span>
                      {copiedKey === 'rzpOrd' ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3 opacity-60" />
                      )}
                    </button>
                  </div>
                )}
                {pay?.paidAt && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#77736D]">Paid At</span>
                    <span className="text-[11px] font-medium">
                      {formatDateTime(pay.paidAt)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="text-[#77736D]">Est. Delivery</span>
                  <span className="font-bold text-[#164B36]">{order.estimatedDelivery}</span>
                </div>
              </div>

              {/* Tracking Number Editor */}
              <div className="pt-2.5 border-t border-[#F2EEE6]">
                <label className="text-[10px] font-bold uppercase text-[#77736D] block mb-1">
                  Courier Tracking Number
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={trackingDraft}
                    onChange={(e) => setTrackingDraft(e.target.value)}
                    placeholder="e.g. BD-EX-12345678"
                    className="flex-1 h-8 px-2.5 rounded-lg border border-[#EAE5DC] focus:border-[#164B36] bg-[#FAF8F4] focus:bg-white text-[11px] font-mono outline-none"
                  />
                  <button
                    type="button"
                    disabled={isSavingTrack}
                    onClick={handleSaveTracking}
                    className="px-3.5 h-8 rounded-lg bg-[#164B36] hover:bg-[#113A2A] disabled:opacity-50 text-white font-bold text-[11px]"
                  >
                    {isSavingTrack ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Ordered Items List */}
          <div className="bg-white rounded-2xl border border-[#EAE5DC] p-4 shadow-[0_1px_4px_rgba(22,75,54,0.03)] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#164B36] flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5" />
                Ordered Items ({order.items.length})
              </span>
              <span className="text-[10.5px] text-[#77736D]">
                Click any thumbnail to open full-size photo
              </span>
            </div>

            <div className="divide-y divide-[#F2EEE6]">
              {order.items.map((it) => (
                <div
                  key={it.cartItemId}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <a
                      href={it.image}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open full-size image / uploaded photo"
                      className="relative w-14 h-14 rounded-xl overflow-hidden border border-[#EAE5DC] bg-[#F5F2EC] shrink-0 group block"
                    >
                      <img
                        src={it.image}
                        alt={it.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute inset-0 bg-black/0 group-hover:bg-black/30 flex items-center justify-center transition-colors">
                        <ExternalLink className="w-3.5 h-3.5 text-white opacity-0 group-hover:opacity-100" />
                      </span>
                    </a>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="font-bold text-[13px] text-[#252525] truncate">
                          {it.name}
                        </p>
                        {it.isCustom && (
                          <span className="inline-flex items-center gap-0.5 text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-[#E8F0DB] text-[#164B36]">
                            <Sparkles className="w-2.5 h-2.5" />
                            Custom Photo
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#6E6A63] mt-0.5">
                        {it.summary || (it.isCustom ? 'Custom Handcrafted Frame' : 'Photo Frame')}
                      </p>
                      <p className="text-[10.5px] text-[#8E8A82] mt-0.5">
                        Qty: <strong className="text-[#252525]">{it.quantity}</strong> × ₹
                        {it.price.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-extrabold text-[#164B36] shrink-0">
                    ₹{(it.price * it.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="bg-white rounded-2xl border border-[#EAE5DC] p-4 shadow-[0_1px_4px_rgba(22,75,54,0.03)] space-y-1.5 max-w-sm ml-auto">
            <div className="flex justify-between text-[#5A5752]">
              <span>Subtotal</span>
              <span className="font-semibold text-[#252525]">
                ₹{order.subtotal.toLocaleString('en-IN')}
              </span>
            </div>
            {showFeeRows && (
              <>
                <div className="flex justify-between text-[#5A5752]">
                  <span>Packaging, Delivery &amp; Handling</span>
                  <span className="font-semibold text-[#252525]">
                    ₹{(order.handlingFee || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-[#77736D] pl-2">
                  <span>All-India Express Delivery</span>
                  <span className="font-semibold text-emerald-700">
                    {order.shipping === 0 ? 'Included' : `₹${order.shipping}`}
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-[#77736D] pl-2">
                  <span>GST &amp; Handling</span>
                  <span className="font-semibold text-emerald-700">Included</span>
                </div>
              </>
            )}
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                <span>-₹{order.discount.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline pt-2 border-t border-[#EAE5DC] text-sm font-extrabold">
              <span className="text-[#252525]">Grand Total</span>
              <span className="text-lg text-[#164B36]">
                ₹{order.total.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-white border-t border-[#EAE5DC] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void onDeleteOrder(order.id)}
            className="px-3.5 py-2 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Order
          </button>

          <div className="flex flex-wrap items-center gap-2 ml-auto">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp
              </a>
            )}
            <button
              type="button"
              onClick={() => onOpenInvoice(order)}
              className="px-4 py-2 rounded-xl bg-[#164B36] hover:bg-[#113A2A] text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              View &amp; Print A4 Invoice
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
