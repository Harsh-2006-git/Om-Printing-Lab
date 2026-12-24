'use client';

import React from 'react';
import Link from 'next/link';
import { Printer, Truck, MapPin, Phone, ArrowRight } from 'lucide-react';
import {
  ACRYLIC_FRAME_PRICES,
  LARGE_FRAME_PRICES,
  LED_LIGHT_FRAME_PRICES,
  STANDARD_FRAME_PRICES,
  STUDIO_INFO,
} from '@/data/priceList';

export default function CatalogPage() {
  return (
    <div className="bg-[#FAF7F2] min-h-screen py-10 px-4 sm:px-6 lg:px-8 text-[#20231F]">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header Card */}
        <div className="bg-[#183B2B] text-white rounded-2xl px-6 py-7 text-center shadow-soft">
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight">
            {STUDIO_INFO.labName}
          </h1>
          <p className="text-xs text-[#E9A52D] font-semibold uppercase tracking-widest mt-1">
            Premium Framing, Custom Printing &amp; Art Preservation
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs text-[#DCE8C8] mt-3">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#E9A52D]" />
              Location: {STUDIO_INFO.shortLocation}
            </span>
            <a
              href={`tel:+91${STUDIO_INFO.phone}`}
              className="inline-flex items-center gap-1.5 hover:text-white"
            >
              <Phone className="w-3.5 h-3.5 text-[#E9A52D]" />
              Contact: {STUDIO_INFO.phone}
            </a>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Price List
            </button>
            <Link
              href="/product/premium-wooden-frame"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E9A52D] hover:bg-[#D5931E] text-xs font-bold text-[#143325] transition-colors"
            >
              <span>Customize a Frame</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Specialities Strip */}
        <div className="bg-[#E8F0DB] border border-[#D4E2BE] rounded-xl px-4 py-3 text-xs text-[#183B2B] text-center">
          <strong className="uppercase tracking-wide mr-1.5">Our Specialities:</strong>
          <span>{STUDIO_INFO.specialities.join(' • ')}</span>
        </div>

        {/* 2-Column Rate Tables */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          {/* Standard Photo & Print Frames */}
          <div className="bg-white rounded-2xl border border-[#E6E1D8] shadow-soft overflow-hidden">
            <div className="px-5 py-3 bg-[#FAF7F2] border-b border-[#E6E1D8]">
              <h2 className="font-heading text-xs sm:text-sm font-bold text-[#183B2B] uppercase tracking-wide">
                Standard Photo &amp; Print Frames
              </h2>
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#183B2B] text-white text-[11px] uppercase">
                  <th className="py-2.5 px-5 text-left font-semibold">Frame Size (Inches)</th>
                  <th className="py-2.5 px-5 text-right font-semibold">Price (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2]">
                {STANDARD_FRAME_PRICES.map((row, idx) => (
                  <tr key={row.size} className={idx % 2 === 1 ? 'bg-[#FAF7F2]/60' : 'bg-white'}>
                    <td className="py-2.5 px-5 font-medium">{row.size}</td>
                    <td className="py-2.5 px-5 text-right font-bold text-[#183B2B]">
                      ₹{row.price.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Right Column: Large + LED */}
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-[#E6E1D8] shadow-soft overflow-hidden">
              <div className="px-5 py-3 bg-[#FAF7F2] border-b border-[#E6E1D8]">
                <h2 className="font-heading text-xs sm:text-sm font-bold text-[#183B2B] uppercase tracking-wide">
                  Large &amp; Gallery Frames
                </h2>
              </div>
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[#183B2B] text-white text-[11px] uppercase">
                    <th className="py-2.5 px-5 text-left font-semibold">Frame Size (Inches)</th>
                    <th className="py-2.5 px-5 text-right font-semibold">Price (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEAE2]">
                  {LARGE_FRAME_PRICES.map((row, idx) => (
                    <tr key={row.size} className={idx % 2 === 1 ? 'bg-[#FAF7F2]/60' : 'bg-white'}>
                      <td className="py-2.5 px-5 font-medium">{row.size}</td>
                      <td className="py-2.5 px-5 text-right font-bold text-[#183B2B]">
                        ₹{row.price.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white rounded-2xl border border-[#E6E1D8] shadow-soft overflow-hidden">
              <div className="px-5 py-3 bg-[#FAF7F2] border-b border-[#E6E1D8]">
                <h2 className="font-heading text-xs sm:text-sm font-bold text-[#183B2B] uppercase tracking-wide">
                  Light Frames (LED)
                </h2>
              </div>
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[#183B2B] text-white text-[11px] uppercase">
                    <th className="py-2.5 px-5 text-left font-semibold">Frame Size (Inches)</th>
                    <th className="py-2.5 px-5 text-right font-semibold">Price (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEAE2]">
                  {LED_LIGHT_FRAME_PRICES.map((row, idx) => (
                    <tr key={row.size} className={idx % 2 === 1 ? 'bg-[#FAF7F2]/60' : 'bg-white'}>
                      <td className="py-2.5 px-5 font-medium">{row.size}</td>
                      <td className="py-2.5 px-5 text-right font-bold text-[#183B2B]">
                        ₹{row.price.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Acrylic Frames Pricing */}
        <div className="bg-white rounded-2xl border border-[#E6E1D8] shadow-soft overflow-hidden">
          <div className="px-5 py-3 bg-[#FAF7F2] border-b border-[#E6E1D8]">
            <h2 className="font-heading text-xs sm:text-sm font-bold text-[#183B2B] uppercase tracking-wide">
              Acrylic Frames Pricing
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#183B2B] text-white text-[11px] uppercase">
                  <th className="py-2.5 px-5 text-left font-semibold">Frame Size (Inches)</th>
                  <th className="py-2.5 px-5 text-right font-semibold">Classic Acrylic Rate (₹)</th>
                  <th className="py-2.5 px-5 text-right font-semibold">Original Acrylic Rate (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2]">
                {ACRYLIC_FRAME_PRICES.map((row, idx) => (
                  <tr key={row.size} className={idx % 2 === 1 ? 'bg-[#FAF7F2]/60' : 'bg-white'}>
                    <td className="py-2.5 px-5 font-medium">{row.size}</td>
                    <td className="py-2.5 px-5 text-right font-bold text-[#183B2B]">
                      ₹{row.classicPrice.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-5 text-right font-bold text-[#315B3C]">
                      ₹{row.originalPrice.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Delivery Guarantee */}
        <div className="rounded-xl border border-dashed border-[#315B3C]/50 bg-[#EAF1DF] px-4 py-3 text-center text-xs sm:text-[13px] font-bold text-[#183B2B] flex items-center justify-center gap-2">
          <Truck className="w-4 h-4 shrink-0" />
          <span className="uppercase tracking-wide">{STUDIO_INFO.deliveryGuarantee}</span>
        </div>

        <p className="text-center text-xs text-[#77736D] pt-1">
          Thank you for choosing <strong className="text-[#183B2B]">{STUDIO_INFO.labName}</strong>! Best Quality &amp; Perfect Preservation Guaranteed.
        </p>
      </div>
    </div>
  );
}
