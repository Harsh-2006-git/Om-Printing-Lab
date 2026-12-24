'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { CheckCircle2, ChevronRight, Sparkles, Award } from 'lucide-react';

interface ProcessStep {
  step: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  badge: string;
}

const PROCESS_STEPS: ProcessStep[] = [
  {
    step: '01',
    title: 'Chromatic Color Correction',
    subtitle: 'Spectral Proofing & ICC Profiling',
    description: 'Every uploaded file undergoes individual gamut evaluation under 5000K calibrated D50 proofing lighting. Highlights and deep shadow values are calibrated to prevent clipping.',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=85',
    badge: 'Stage 01 · Color Lab',
  },
  {
    step: '02',
    title: '12-Color Giclée Pigment',
    subtitle: 'UltraChrome PRO12 Ink Technology',
    description: 'We reject standard 4-color chemical prints. 12 distinct micro-encapsulated mineral pigments deliver archival Wilhelm Institute permanence ratings exceeding 200 years without discoloration.',
    image: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=900&q=85',
    badge: 'Stage 02 · Master Printing',
  },
  {
    step: '03',
    title: '100% Cotton Rag Paper',
    subtitle: 'Acid-Free Fine Art Substrates',
    description: 'Crafted at European paper mills established for centuries. Heavyweight 308gsm cotton fibres free of optical brightening agents guarantee natural warmth and tactile depth.',
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=85',
    badge: 'Stage 03 · Paper Lab',
  },
  {
    step: '04',
    title: 'Solid Hardwood Joinery',
    subtitle: 'Hand-Mitered Corner Reinforcement',
    description: 'Timbers of White Oak, Natural Walnut, and Ash cut with diamond-tipped miter blades. Corners reinforced with cross-grain hardwood splines rather than staples.',
    image: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=900&q=85',
    badge: 'Stage 04 · Wood Workshop',
  },
  {
    step: '05',
    title: 'Optical UV Acrylic Sealing',
    subtitle: '99% UV Conservation Barrier',
    description: 'Glazing cut to microscopic 0.5mm tolerances and sealed in a dust-free negative pressure cleanbox to prevent microscopic dust entrapment beneath the surface.',
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=900&q=85',
    badge: 'Stage 05 · Glazing Cleanroom',
  },
  {
    step: '06',
    title: 'Archival Sealed Backing',
    subtitle: 'Moisture & Dust Barrier Membrane',
    description: 'The reverse is hermetically sealed with water-activated pH-neutral backing tape, tension-adjusted steel hanging wire, and acid-free dust wraps.',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=85',
    badge: 'Stage 06 · Archival Seal',
  },
  {
    step: '07',
    title: 'Armored Vault Packaging',
    subtitle: 'Corner Reinforcements & Drop Testing',
    description: 'Custom-extruded shock absorbing foam corners and double-walled heavy-gauge corrugated cartons guarantee your finished piece arrives in pristine gallery condition.',
    image: 'https://images.unsplash.com/photo-1582561424760-0321d75e81fa?auto=format&fit=crop&w=900&q=85',
    badge: 'Stage 07 · White-Glove Dispatch',
  },
];

export const PrintingLab: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(0);
  const current = PROCESS_STEPS[activeStep];

  return (
    <section className="bg-white py-16 sm:py-24 border-b border-[#EFE8FC] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Headline */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 pb-6 border-b border-gray-100">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#7138C8] bg-[#F3EEFF] px-3 py-1 rounded-full mb-3 inline-block">
              The Craft Behind Every Frame
            </span>
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[#15172D] leading-[1.1] tracking-tight">
              We Don&apos;t Just Print. <br />
              <span className="text-[#7138C8]">We Preserve Your Stories</span>.
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-gray-600 max-w-md mt-4 lg:mt-0 leading-relaxed">
            From precision digital colour grading to hand-waxed hardwood finishes, explore our 7-step artisanal preservation methodology.
          </p>
        </div>

        {/* Interactive Step Navigator */}
        <div className="flex overflow-x-auto gap-2 pb-3 mb-8 scrollbar-thin border-b border-gray-100">
          {PROCESS_STEPS.map((step, idx) => (
            <button
              key={step.step}
              onClick={() => setActiveStep(idx)}
              className={`px-4 py-2.5 whitespace-nowrap text-xs font-bold rounded-2xl transition-all ${
                activeStep === idx
                  ? 'bg-[#7138C8] text-white shadow-md shadow-purple-500/20'
                  : 'bg-[#FAF7F2] text-gray-600 border border-gray-200 hover:border-[#7138C8] hover:text-[#7138C8]'
              }`}
            >
              {step.step} — {step.title.split(' ')[0]}
            </button>
          ))}
        </div>

        {/* Asymmetrical Process Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#FAF7F2] rounded-3xl border border-[#EFE8FC] p-6 sm:p-10 shadow-sm">
          {/* Left: Deep Story Details (6 cols) */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="inline-block bg-[#F3EEFF] text-[#7138C8] px-3 py-1 text-xs font-bold rounded-full mb-4">
                {current.badge}
              </div>

              <div className="text-3xl sm:text-4xl font-extrabold text-gray-300 mb-1">
                STEP {current.step}
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#15172D] mb-2">
                {current.title}
              </h3>

              <h4 className="text-xs sm:text-sm font-bold text-[#7138C8] uppercase tracking-wider mb-4">
                {current.subtitle}
              </h4>

              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6">
                {current.description}
              </p>
            </div>

            {/* Next / Prev Step Controls */}
            <div className="pt-4 border-t border-gray-200 flex items-center justify-between text-xs">
              <button
                disabled={activeStep === 0}
                onClick={() => setActiveStep((prev) => Math.max(0, prev - 1))}
                className="text-gray-500 hover:text-[#7138C8] font-bold disabled:opacity-30 uppercase transition-colors"
              >
                ← Previous Stage
              </button>

              <span className="text-[#7138C8] font-extrabold">
                {activeStep + 1} of {PROCESS_STEPS.length}
              </span>

              <button
                disabled={activeStep === PROCESS_STEPS.length - 1}
                onClick={() => setActiveStep((prev) => Math.min(PROCESS_STEPS.length - 1, prev + 1))}
                className="text-[#7138C8] hover:text-[#5E2CA5] font-bold disabled:opacity-30 uppercase transition-colors flex items-center gap-1"
              >
                <span>Next Stage</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right: Large Process Photography (6 cols) */}
          <div className="lg:col-span-6 relative h-[320px] sm:h-[420px] rounded-2xl overflow-hidden shadow-md group">
            <Image
              src={current.image}
              alt={current.title}
              fill
              unoptimized
              className="object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

            <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl text-[11px] font-bold text-[#15172D] shadow-sm">
              FrameJoy Quality Verified
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
