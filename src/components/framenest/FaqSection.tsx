'use client';

import React, { useState } from 'react';
import { ChevronDown, ArrowRight } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    question: 'How do I customize a frame with my own photo?',
    answer:
      'Open any product or visit the Customize page, pick your frame design, wood color, mat background, and size, then upload your photo directly. You can drag, zoom, and rotate your image inside the live preview before adding it to your cart.',
  },
  {
    question: 'How long does delivery take across India?',
    answer:
      'Orders are handcrafted and dispatched from our Umaria studio within 24–48 hours. Standard delivery takes 2–4 days within Madhya Pradesh and 4–6 business days across the rest of India. Shipping is free on orders above ₹999.',
  },
  {
    question: 'What if my frame arrives damaged in transit?',
    answer:
      'Every frame ships wrapped in thick bubble protection with rigid corner guards and shatter-resistant glazing. In the rare event of transit damage, share a photo on WhatsApp within 48 hours of delivery and we will send a free replacement right away.',
  },
  {
    question: 'Can I preview my frame size and mat color before ordering?',
    answer:
      'Yes — every product page includes a live layered preview showing your photo inside the selected frame design, color finish, mat border, and exact aspect ratio before you place the order.',
  },
  {
    question: 'What payment methods do you accept?',
    answer:
      'We accept UPI (Google Pay, PhonePe, Paytm, BHIM), Debit & Credit Cards, Net Banking, and Cash on Delivery (COD) for eligible PIN codes.',
  },
  {
    question: 'Do you accept bulk or wedding gift orders?',
    answer:
      'Yes! We handle wedding return gifts, anniversary sets, family gallery walls, and corporate framing orders with custom pricing. Tap the Contact button or WhatsApp us at +91 62653 03386 for a quick quote.',
  },
];

const WHATSAPP_URL =
  'https://wa.me/916265303386?text=Hi%20Om%20Photography,%20I%20have%20a%20question%20about%20photo%20frames!';

export const FaqSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-12">
      {/* Header */}
      <div className="text-center mb-6 space-y-1.5">
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#20231F] tracking-tight">
          Frequently Asked <span className="text-[#315B3C]">Questions</span>
        </h2>
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#183B2B] hover:underline whitespace-nowrap"
        >
          <span>Still have a question? Chat with us</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Single-column Accordion List */}
      <div className="flex flex-col gap-3">
        {FAQS.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={faq.question}
              className={`bg-white rounded-2xl border transition-all overflow-hidden ${
                isOpen
                  ? 'border-[#315B3C]/50 shadow-card'
                  : 'border-[#EFEAE2] shadow-soft hover:border-[#D7D0C3]'
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left"
              >
                <span className="text-[13px] font-semibold text-[#20231F] leading-snug">
                  {faq.question}
                </span>
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all ${
                    isOpen
                      ? 'bg-[#183B2B] text-white rotate-180'
                      : 'bg-[#E8F0DB] text-[#183B2B]'
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </span>
              </button>

              {isOpen && (
                <div className="px-5 pb-4 pt-0 text-xs text-[#55524C] leading-relaxed border-t border-[#F2EEE6]">
                  <p className="pt-3">{faq.answer}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
