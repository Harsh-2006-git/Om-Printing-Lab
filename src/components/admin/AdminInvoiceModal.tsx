'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Printer,
  Copy,
  Check,
  ShieldCheck,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  Truck,
  Sparkles,
  FileText,
  ZoomIn,
  ZoomOut,
  Globe,
} from 'lucide-react';
import { Order } from '@/types';
import { FrameNestLogo } from '@/components/framenest/FrameNestLogo';
import { STUDIO_INFO } from '@/data/priceList';

interface AdminInvoiceModalProps {
  order: Order | null;
  onClose: () => void;
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitsToWords(n: number): string {
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return `${TENS[t]}${o ? ` ${ONES[o]}` : ''}`;
}

function numberToIndianWords(amount: number): string {
  const num = Math.round(Math.max(0, Number(amount) || 0));
  if (num === 0) return 'Rupees Zero Only';

  const parts: string[] = [];
  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const hundred = Math.floor((num % 1000) / 100);
  const rest = num % 100;

  if (crore > 0) parts.push(`${numberToIndianWordsRaw(crore)} Crore`);
  if (lakh > 0) parts.push(`${twoDigitsToWords(lakh)} Lakh`);
  if (thousand > 0) parts.push(`${twoDigitsToWords(thousand)} Thousand`);
  if (hundred > 0) parts.push(`${ONES[hundred]} Hundred`);
  if (rest > 0) parts.push(twoDigitsToWords(rest));

  return `Rupees ${parts.join(' ').trim()} Only`;
}

function numberToIndianWordsRaw(n: number): string {
  if (n < 100) return twoDigitsToWords(n);
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  return `${ONES[hundred]} Hundred${rest ? ` ${twoDigitsToWords(rest)}` : ''}`;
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

function formatDateOnly(iso?: string, fallback?: string): string {
  if (!iso) return fallback || '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return fallback || iso;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatCustomSpecLabel(value?: string): string {
  if (!value) return '';
  return value
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export const AdminInvoiceModal: React.FC<AdminInvoiceModalProps> = ({ order, onClose }) => {
  const [mounted, setMounted] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [fullWidth, setFullWidth] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!order) return;
    document.body.classList.add('printing-invoice');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.classList.remove('printing-invoice');
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [order, onClose]);

  if (!mounted || !order) return null;

  const pay = order.payment;
  const paymentStatus = pay?.status || 'Paid';
  const isPaid = paymentStatus === 'Paid';
  const isFailed = paymentStatus === 'Failed';
  const isRefunded = paymentStatus === 'Refunded';
  const invoiceNum = `INV-${order.id.replace(/^ORD-/, '')}`;
  const totalQty = order.items.reduce((sum, it) => sum + (it.quantity || 1), 0);
  const showFeeRows = Boolean(order.handlingFee && order.handlingFee > 0);
  const paymentId = pay?.paymentId || order.paymentId || '—';
  const providerOrderId = pay?.providerOrderId;
  const invoiceDate = formatDateOnly(new Date().toISOString(), order.date);

  const badgeClasses = isPaid
    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
    : isFailed
    ? 'bg-red-50 text-red-700 border-red-300'
    : isRefunded
    ? 'bg-slate-100 text-slate-700 border-slate-300'
    : 'bg-amber-50 text-amber-800 border-amber-300';

  const copyText = (key: string, value?: string) => {
    if (!value || value === '—') return;
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const handlePrint = () => {
    const prevTitle = document.title;
    document.title = `${invoiceNum}-${order.customer.fullName.replace(/\s+/g, '-')}`;
    window.print();
    setTimeout(() => {
      document.title = prevTitle;
    }, 500);
  };

  const portalContent = (
    <div
      id="om-admin-invoice-portal"
      className="fixed inset-0 z-[160] flex flex-col bg-[#1B2420]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Invoice ${invoiceNum}`}
    >
      {/* Top Action Toolbar (Hidden in print) */}
      <div className="print:hidden shrink-0 px-4 sm:px-6 py-3 bg-[#164B36] text-white border-b border-white/15 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4 text-[#E9A52D]" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-heading font-bold text-sm sm:text-base tracking-tight">
                Tax Invoice · {invoiceNum}
              </span>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white/15 text-[#D8E5DC]">
                A4 · 210 × 297 mm
              </span>
            </div>
            <p className="text-[11px] text-[#C8D8CE] truncate">
              Order {order.id} · {order.customer.fullName} · ₹{order.total.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => copyText('inv', invoiceNum)}
            className="h-9 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            title="Copy Invoice Number"
          >
            {copiedKey === 'inv' ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#86EFAC]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Copy Invoice #</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setFullWidth((prev) => !prev)}
            className="hidden md:inline-flex h-9 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold items-center gap-1.5 transition-colors"
            title={fullWidth ? 'Fit A4 preview' : 'Expand A4 width'}
          >
            {fullWidth ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
            <span>{fullWidth ? 'Fit View' : 'Actual A4'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="h-9 px-4 rounded-xl bg-[#E9A52D] hover:bg-[#d89421] text-[#183B2B] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save A4 PDF</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close invoice preview"
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Backdrop Containing A4 Sheet */}
      <div
        className="flex-1 overflow-y-auto p-3 sm:p-6 md:p-8 print:p-0 print:overflow-visible"
        onClick={onClose}
      >
        <div
          id="om-admin-invoice-sheet"
          onClick={(e) => e.stopPropagation()}
          className={`mx-auto bg-white text-[#20231F] shadow-2xl border border-[#DDD6CA] rounded-2xl print:rounded-none print:border-0 print:shadow-none flex flex-col overflow-hidden transition-all ${
            fullWidth ? 'w-[210mm] min-h-[297mm]' : 'w-full max-w-[820px] min-h-[297mm]'
          }`}
        >
          {/* Accent Top Stripe */}
          <div className="h-2 w-full bg-[#183B2B] shrink-0" />

          {/* Letterhead */}
          <div className="px-6 sm:px-9 py-6 bg-[#FAF7F2] border-b-2 border-[#183B2B] flex flex-col sm:flex-row justify-between items-start gap-5">
            <div className="space-y-1.5">
              <FrameNestLogo variant="dark" />
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#315B3C] pt-1">
                {STUDIO_INFO.labName}
              </p>
              <p className="text-[11px] text-[#4F4C46] leading-relaxed max-w-md">
                {STUDIO_INFO.location}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-[#4F4C46]">
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3 h-3 text-[#183B2B]" />
                  {STUDIO_INFO.displayPhone}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mail className="w-3 h-3 text-[#183B2B]" />
                  om.photography.2003@gmail.com
                </span>
                <span className="inline-flex items-center gap-1">
                  <Globe className="w-3 h-3 text-[#183B2B]" />
                  om-photography.in
                </span>
              </div>
            </div>

            <div className="text-left sm:text-right space-y-1 shrink-0">
              <span className="inline-block text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#183B2B] bg-[#E8F0DB] border border-[#C8DABA] px-3 py-1 rounded-full">
                Tax Invoice / Receipt
              </span>
              <p className="text-xl font-extrabold text-[#183B2B] tracking-tight pt-1 font-mono">
                {invoiceNum}
              </p>
              <p className="text-[11px] text-[#5A5752]">
                Order ID: <strong className="text-[#20231F] font-mono">{order.id}</strong>
              </p>
              <p className="text-[11px] text-[#5A5752]">
                Order Date:{' '}
                <strong className="text-[#20231F]">
                  {formatDateTime(order.createdAt, order.date)}
                </strong>
              </p>
              <p className="text-[11px] text-[#5A5752]">
                Invoice Date: <strong className="text-[#20231F]">{invoiceDate}</strong>
              </p>
              <div className="pt-1">
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${badgeClasses}`}
                >
                  <ShieldCheck className="w-3 h-3" />
                  {paymentStatus.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          {/* Main Body */}
          <div className="px-6 sm:px-9 py-6 space-y-5 flex-1 flex flex-col">
            {/* Billed To & Order Dispatch Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11.5px]">
              {/* Customer Address */}
              <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E6E0D5] space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#315B3C] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    Billed &amp; Delivered To
                  </p>
                  {order.customer.addressLabel && (
                    <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#E8F0DB] text-[#183B2B]">
                      {order.customer.addressLabel}
                    </span>
                  )}
                </div>

                <p className="text-[13.5px] font-extrabold text-[#20231F]">
                  {order.customer.fullName}
                </p>
                <p className="text-[#403E3A] leading-relaxed">
                  {order.customer.address}
                  {order.customer.landmark ? `, Near ${order.customer.landmark}` : ''}
                  <br />
                  {order.customer.city}
                  {order.customer.state ? `, ${order.customer.state}` : ''} –{' '}
                  <strong className="text-[#20231F]">{order.customer.postalCode}</strong>
                  <br />
                  {order.customer.country || 'India'}
                </p>
                <div className="pt-1.5 border-t border-[#E6E0D5] space-y-0.5 text-[#403E3A]">
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3 h-3 text-[#315B3C]" />
                    <span className="font-semibold">{order.customer.phone}</span>
                  </p>
                  <p className="flex items-center gap-1.5 break-all">
                    <Mail className="w-3 h-3 text-[#315B3C] shrink-0" />
                    <span>{order.customer.email}</span>
                  </p>
                </div>
              </div>

              {/* Order & Shipping Info */}
              <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E6E0D5] flex flex-col justify-between space-y-2.5">
                <div className="space-y-1.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#315B3C] flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5" />
                    Order &amp; Dispatch Details
                  </p>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px]">
                    <span className="text-[#6E6A63]">Order Stage</span>
                    <span className="font-bold text-[#183B2B] text-right">{order.status}</span>

                    <span className="text-[#6E6A63]">Total Units</span>
                    <span className="font-bold text-[#20231F] text-right">
                      {totalQty} {totalQty === 1 ? 'unit' : 'units'} ({order.items.length}{' '}
                      {order.items.length === 1 ? 'item' : 'items'})
                    </span>

                    <span className="text-[#6E6A63]">Est. Delivery</span>
                    <span className="font-bold text-[#20231F] text-right">
                      {order.estimatedDelivery}
                    </span>

                    <span className="text-[#6E6A63]">Tracking ID</span>
                    <span className="font-mono font-bold text-[#183B2B] text-right">
                      {order.trackingNumber || 'Pending dispatch'}
                    </span>

                    <span className="text-[#6E6A63]">Place of Supply</span>
                    <span className="font-semibold text-[#20231F] text-right">
                      {order.customer.state || order.customer.city || 'India'}
                    </span>

                    <span className="text-[#6E6A63]">Origin Lab</span>
                    <span className="font-semibold text-[#20231F] text-right">
                      Umaria, MP
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dedicated Payment Details Band */}
            <div className="rounded-xl border border-[#DCE6D4] bg-[#F4F8F0] px-4 py-3 text-[11px]">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#183B2B] flex items-center gap-1.5 mb-2">
                <CreditCard className="w-3.5 h-3.5" />
                Payment &amp; Transaction Summary
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <span className="text-[9.5px] uppercase font-bold text-[#6B7066] block">
                    Method
                  </span>
                  <span className="font-bold text-[#20231F] block mt-0.5">
                    {pay?.methodLabel || order.paymentMethod}
                  </span>
                  {pay?.upiId && (
                    <span className="text-[10px] font-mono text-[#5A5752] block">{pay.upiId}</span>
                  )}
                  {pay?.cardLast4 && (
                    <span className="text-[10px] font-mono text-[#5A5752] block">
                      •••• {pay.cardLast4}
                    </span>
                  )}
                  {pay?.bankName && (
                    <span className="text-[10px] text-[#5A5752] block">{pay.bankName}</span>
                  )}
                </div>

                <div>
                  <span className="text-[9.5px] uppercase font-bold text-[#6B7066] block">
                    Payment ID
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText('payId', paymentId)}
                    className="font-mono font-bold text-[#183B2B] mt-0.5 inline-flex items-center gap-1 text-left break-all hover:underline"
                  >
                    <span>{paymentId}</span>
                    {paymentId !== '—' && (
                      <span className="print:hidden shrink-0">
                        {copiedKey === 'payId' ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3 opacity-60" />
                        )}
                      </span>
                    )}
                  </button>
                </div>

                <div>
                  <span className="text-[9.5px] uppercase font-bold text-[#6B7066] block">
                    Gateway Order Ref
                  </span>
                  <span className="font-mono font-semibold text-[#20231F] block mt-0.5 break-all">
                    {providerOrderId || '—'}
                  </span>
                </div>

                <div>
                  <span className="text-[9.5px] uppercase font-bold text-[#6B7066] block">
                    {pay?.paidAt ? 'Paid At' : 'Status / Amount'}
                  </span>
                  <span className="font-bold text-[#183B2B] block mt-0.5">
                    {pay?.paidAt
                      ? formatDateTime(pay.paidAt)
                      : `${paymentStatus} · ₹${order.total.toLocaleString('en-IN')}`}
                  </span>
                  <span className="text-[10px] text-[#5A5752] block">Currency: INR (₹)</span>
                </div>
              </div>
            </div>

            {/* Itemized Products Table */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#315B3C]">
                  Itemized Product &amp; Service Breakdown
                </h3>
                <span className="text-[10px] text-[#6E6A63]">All prices in Indian Rupees (₹)</span>
              </div>

              <div className="border border-[#DDD6CA] rounded-xl overflow-hidden">
                <table className="w-full text-left text-[11.5px] border-collapse">
                  <thead className="bg-[#183B2B] text-white text-[10px] uppercase tracking-wider">
                    <tr>
                      <th className="py-2.5 px-3 w-10 text-center">#</th>
                      <th className="py-2.5 px-3">Product Description &amp; Specifications</th>
                      <th className="py-2.5 px-2.5 text-center w-14">Qty</th>
                      <th className="py-2.5 px-3 text-right w-24">Unit Rate</th>
                      <th className="py-2.5 px-3.5 text-right w-28">Total (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE4D9]">
                    {order.items.map((item, idx) => {
                      const cd = item.customDetails;
                      return (
                        <tr
                          key={item.cartItemId}
                          className={`${idx % 2 === 1 ? 'bg-[#FAF8F4]' : 'bg-white'} break-inside-avoid`}
                        >
                          <td className="py-3 px-3 text-center font-bold text-[#6E6A63] align-top">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-3 align-top">
                            <div className="flex items-start gap-2.5">
                              {item.image && (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-10 h-11 rounded-md object-cover border border-[#E6E0D5] bg-[#FAF7F2] shrink-0"
                                />
                              )}
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <p className="font-bold text-[#20231F] text-[12.5px]">
                                    {item.name}
                                  </p>
                                  {item.isCustom && (
                                    <span className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#E8F0DB] text-[#183B2B]">
                                      <Sparkles className="w-2.5 h-2.5" />
                                      Custom
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10.5px] text-[#5A5752]">
                                  {item.summary ||
                                    (item.isCustom
                                      ? 'Custom Handcrafted Photo Frame'
                                      : 'Handcrafted Photo Frame')}
                                </p>
                                {cd && (
                                  <p className="text-[9.5px] text-[#77736D]">
                                    Size:{' '}
                                    <strong className="text-[#403E3A]">
                                      {cd.size === 'custom' && cd.customWidth && cd.customHeight
                                        ? `${cd.customWidth}×${cd.customHeight} in`
                                        : cd.size}
                                    </strong>
                                    {' · '}Moulding: {formatCustomSpecLabel(cd.frameColor)} (
                                    {formatCustomSpecLabel(cd.frameThickness)})
                                    {' · '}Mat: {formatCustomSpecLabel(cd.matBoard)}
                                    {' · '}Glass: {formatCustomSpecLabel(cd.glass)}
                                    {' · '}Paper: {formatCustomSpecLabel(cd.paper)}
                                  </p>
                                )}
                                {item.productId && (
                                  <p className="text-[9.5px] font-mono text-[#8E8A82]">
                                    SKU / Ref: {item.productId}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-2.5 text-center font-bold text-[#20231F] align-top">
                            {item.quantity}
                          </td>
                          <td className="py-3 px-3 text-right text-[#403E3A] align-top whitespace-nowrap">
                            ₹{item.price.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-3.5 text-right font-extrabold text-[#183B2B] align-top whitespace-nowrap">
                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Amount in Words + Totals Box */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch pt-1 break-inside-avoid">
              <div className="sm:col-span-7 p-4 rounded-xl bg-[#FAF7F2] border border-[#E6E0D5] flex flex-col justify-between space-y-2.5">
                <div>
                  <p className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-[#315B3C]">
                    Amount Chargeable (in words)
                  </p>
                  <p className="text-[12.5px] font-bold text-[#20231F] italic mt-1">
                    {numberToIndianWords(order.total)}
                  </p>
                </div>
                <div className="pt-2 border-t border-[#E6E0D5] text-[10px] text-[#5A5752] space-y-0.5">
                  <p className="font-bold text-[#183B2B]">{STUDIO_INFO.deliveryGuarantee}</p>
                  <p>
                    Custom-packed with multi-layer corner protection and archival framing materials.
                  </p>
                </div>
              </div>

              <div className="sm:col-span-5 p-4 rounded-xl bg-[#FAF7F2] border border-[#E6E0D5] space-y-1.5 text-[11.5px]">
                <div className="flex justify-between text-[#4F4C46]">
                  <span>Items Subtotal</span>
                  <span className="font-semibold text-[#20231F]">
                    ₹{order.subtotal.toLocaleString('en-IN')}
                  </span>
                </div>

                {showFeeRows && (
                  <>
                    <div className="flex justify-between text-[#4F4C46]">
                      <span>Packaging, Delivery &amp; Handling</span>
                      <span className="font-semibold text-[#20231F]">
                        ₹{(order.handlingFee || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between text-[10.5px] text-[#6E6A63] pl-2">
                      <span>All-India Express Delivery</span>
                      <span className="font-semibold text-emerald-700">
                        {order.shipping === 0 ? 'Included' : `₹${order.shipping}`}
                      </span>
                    </div>
                    <div className="flex justify-between text-[10.5px] text-[#6E6A63] pl-2">
                      <span>GST &amp; Handling</span>
                      <span className="font-semibold text-emerald-700">Included</span>
                    </div>
                  </>
                )}

                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                    <span>-₹{order.discount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex justify-between text-[#4F4C46]">
                  <span>Taxes / GST</span>
                  <span className="font-semibold text-emerald-700">Included</span>
                </div>

                <div className="flex justify-between items-baseline pt-2 mt-1 border-t-2 border-[#183B2B]">
                  <span className="text-[13px] font-extrabold text-[#20231F]">Grand Total</span>
                  <span className="text-[18px] font-extrabold text-[#183B2B]">
                    ₹{order.total.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            {/* Terms & Authorised Signatory (pushed to bottom of A4 page) */}
            <div className="mt-auto pt-6 break-inside-avoid">
              <div className="border-t border-[#E6E0D5] pt-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                <div className="sm:col-span-8 space-y-1 text-[10px] text-[#5A5752] leading-relaxed">
                  <p className="font-extrabold text-[#183B2B] uppercase tracking-wider text-[10px]">
                    Terms &amp; Declaration
                  </p>
                  <p>
                    1. We declare that this invoice shows the actual price of the goods described
                    and that all particulars are true and correct.
                  </p>
                  <p>
                    2. For any transit damage or print defect, please share an unboxing photo/video
                    within 48 hours of delivery on WhatsApp ({STUDIO_INFO.displayPhone}).
                  </p>
                  <p>
                    3. Custom-framed &amp; personalized orders are non-returnable except for
                    verified transit damage or studio production errors.
                  </p>
                  <p className="text-[#8E8A82] pt-1">
                    This is a computer-generated invoice from Om Frames and requires no physical
                    signature.
                  </p>
                </div>

                <div className="sm:col-span-4 text-left sm:text-right space-y-5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#183B2B]">
                    For {STUDIO_INFO.labName}
                  </p>
                  <div className="inline-block text-center sm:text-right">
                    <div className="w-36 border-b border-dashed border-[#183B2B]/50 mb-1 sm:ml-auto" />
                    <p className="text-[10.5px] font-bold text-[#20231F]">Authorised Signatory</p>
                    <p className="text-[9.5px] text-[#6E6A63]">Om Frames · Umaria, MP</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#F0ECE4] flex flex-wrap items-center justify-between gap-2 text-[9.5px] text-[#77736D]">
                <span>Thank you for choosing Om Frames — Frame Your Moments!</span>
                <span>
                  {STUDIO_INFO.shortLocation} · {STUDIO_INFO.displayPhone} ·
                  om.photography.2003@gmail.com
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Brand Accent Bar */}
          <div className="h-1.5 w-full bg-[#E9A52D] shrink-0" />
        </div>
      </div>
    </div>
  );

  return createPortal(portalContent, document.body);
};
