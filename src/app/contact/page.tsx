'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || !message.trim()) return;
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="bg-[#FAF7F2] min-h-screen py-12 text-[#20231F]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#E8F0DB] text-[#183B2B] text-[11px] font-bold uppercase tracking-wider mb-3">
            Customer Support
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#183B2B] tracking-tight">
            We&apos;d Love to Help
          </h1>
          <p className="text-sm text-[#77736D] mt-2">
            Questions about custom frame sizing, bulk wedding gifts, or an existing order? Reach out to our team.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Contact Details */}
          <div className="md:col-span-5 space-y-4">
            {[
              { icon: Mail, label: 'Email Address', value: 'om.photography.2003@gmail.com' },
              { icon: Phone, label: 'Call / WhatsApp Direct', value: '+91 62653 03386' },
              { icon: MapPin, label: 'Reach Our Studio', value: 'Purana Bus Stand, Station Road, Umaria, MP' },
              { icon: Clock, label: 'Studio Hours (Under 1 Hr Reply)', value: '10:00 AM – 8:00 PM (IST)' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="bg-white rounded-2xl border border-[#E6E1D8] p-4 flex items-center gap-3.5 shadow-soft"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#E8F0DB] text-[#183B2B] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase text-[#77736D]">{item.label}</p>
                    <p className="text-sm font-semibold text-[#20231F]">{item.value}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Contact Form */}
          <div className="md:col-span-7 bg-white rounded-2xl border border-[#E6E1D8] p-6 sm:p-8 shadow-soft">
            <h2 className="font-heading text-lg font-bold text-[#183B2B] mb-4">
              Send Us a Message
            </h2>

            {sent && (
              <div className="mb-4 p-3.5 rounded-xl bg-[#E8F0DB] border border-[#C9D9B0] text-[#183B2B] text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#315B3C]" />
                <span>Message received! Our support team will reply within 24 hours.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#20231F] block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] focus:border-[#183B2B] focus:bg-white text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#20231F] block mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] focus:border-[#183B2B] focus:bg-white text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#20231F] block mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help you?"
                  className="w-full p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] focus:border-[#183B2B] focus:bg-white text-sm outline-none resize-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 bg-[#183B2B] hover:bg-[#122D21] text-white text-xs font-semibold px-6 py-3 rounded-full transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Message</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
