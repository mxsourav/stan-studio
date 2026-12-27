import { useCallback } from 'react';
import { IconArrowRight, IconBoxSealedFill, IconRulerFill, IconSparkle, IconWhatsApp } from './icons';
import { WHATSAPP_NUMBER } from '../config';

function ChipIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-white">
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="0.5" />
      <path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" />
    </svg>
  );
}

interface ServiceLane {
  id: string;
  tag: string;
  title: string;
  tagline: string;
  body: string;
  specs: string[];
  icon: React.ReactNode;
  waText: string;
  actionLabel: string;
  onRoute?: string;
}

const SERVICE_LANES: ServiceLane[] = [
  {
    id: 'oled-gadgets',
    tag: 'SPECIALTY',
    title: 'ESP32 & OLED Desk Gadgets',
    tagline: 'Working mini electronics, built & soldered',
    body: 'Custom desk pets (Dasai Mochi style), I2C OLED keychains, sensor boxes, and working microcontroller gadgets housed in clean 3D printed shells.',
    specs: ['ESP32 / Arduino', 'soldering', 'custom firmware'],
    icon: <ChipIcon />,
    waText: 'Hi! I saw STΔN studio and want to ask about a custom ESP32 / OLED desk gadget.',
    actionLabel: 'Ask on WhatsApp',
  },
  {
    id: 'custom-parts',
    tag: 'COLLEGE & MAKERS',
    title: 'Custom Parts & Enclosures',
    tagline: 'Brackets, mounts & project housings',
    body: 'Accurate enclosures for college projects, robotics mounts, sensor holders, replacement clips, and functional PLA/PETG prototypes measured with digital calipers.',
    specs: ['zero MOQ', 'caliper fit', 'fast Kolkata'],
    icon: <IconBoxSealedFill size={17} className="text-white" />,
    waText: 'Hi! I need a custom 3D printed part / project enclosure. Can we discuss cost and timeline?',
    actionLabel: 'Quote my part',
  },
  {
    id: 'shadow-lamps',
    tag: 'GIFTS & DECOR',
    title: 'Shadow Lamps & Custom Gifts',
    tagline: 'Personalized light & desk pieces',
    body: 'Custom optical shadow lamps, nameplates, QR/NFC standees for local shops, and personalized gifts fabricated cleanly to order.',
    specs: ['custom photo', 'QR stands', 'desk decor'],
    icon: <IconSparkle size={18} className="text-white" />,
    waText: 'Hi! I want to ask about a custom shadow lamp / personalized gift.',
    actionLabel: 'Open Lamp Studio',
    onRoute: '/studio',
  },
  {
    id: 'stl-printing',
    tag: 'HAVE A FILE?',
    title: 'On-Demand STL Printing',
    tagline: 'Drop your file, get a clear ₹ estimate',
    body: 'Already have an STL or 3MF file? Check rough material weight, print time, and cost in the estimator, then confirm directly on WhatsApp.',
    specs: ['STL / 3MF', 'rough ₹ quote', '1-to-1 maker'],
    icon: <IconRulerFill size={17} className="text-white" />,
    waText: 'Hi! I have an STL file I want 3D printed. Can you quote me?',
    actionLabel: 'Open Estimator',
    onRoute: '/tools/print-estimator',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Send your idea or file',
    desc: 'Message a photo, rough sketch, measurement, or STL file directly on WhatsApp.',
  },
  {
    step: '02',
    title: 'Get a clear ₹ quote',
    desc: 'I reply directly with exact price, filament color options, and realistic turnaround time.',
  },
  {
    step: '03',
    title: 'Printed, checked & handed over',
    desc: 'Prepaid advance locks the print slot. Pick up in Maniktala, Kolkata or ship across India.',
  },
];

function useSpotlight<T extends HTMLElement>() {
  return useCallback((el: T | null) => {
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    el.addEventListener('mousemove', onMove);
    return () => el.removeEventListener('mousemove', onMove);
  }, []);
}

function waLink(text: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

function ServiceCard({
  lane,
  onNavigate,
}: {
  lane: ServiceLane;
  onNavigate: (dest: string, el: HTMLElement | null) => void;
}) {
  const ref = useSpotlight<HTMLElement>();

  const handleClick = (el: HTMLElement | null) => {
    if (lane.onRoute) {
      onNavigate(lane.onRoute, el);
      return;
    }
    window.open(waLink(lane.waText), '_blank', 'noopener,noreferrer');
  };

  return (
    <article
      ref={ref}
      id={lane.id}
      onClick={(e) => handleClick(e.currentTarget)}
      className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/[0.12] border-t-white/[0.3] bg-[#0d0d10]/80 backdrop-blur-2xl transition-[border-color,box-shadow] duration-300 hover:border-white/25 hover:shadow-[0_20px_50px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.35)]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.08), transparent 65%)',
        }}
      />

      <div className="relative flex h-full flex-col p-4 sm:p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.1] border-t-white/[0.25] bg-white/[0.06]">
            {lane.icon}
          </div>
          <span className="rounded-full border border-white/[0.12] bg-white/[0.06] px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-white/75">
            {lane.tag}
          </span>
        </div>

        <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-white sm:text-[16px]">
          {lane.title}
        </h3>
        <p className="mt-0.5 text-[11.5px] font-medium text-white/55">{lane.tagline}</p>
        <p className="mt-2 text-[12px] leading-relaxed text-white/45">{lane.body}</p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <span className="flex min-w-0 flex-wrap gap-1">
            {lane.specs.map((s) => (
              <span
                key={s}
                className="whitespace-nowrap rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px] leading-none tracking-tight text-white/50"
              >
                {s}
              </span>
            ))}
          </span>
          <span className="flex shrink-0 items-center gap-1 text-[11px] font-medium text-white/60 transition group-hover:text-white">
            <span className="hidden sm:inline">{lane.actionLabel}</span>
            <IconArrowRight
              size={13}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </span>
        </div>
      </div>
    </article>
  );
}

export default function DirectStudio({
  onNavigate,
}: {
  onNavigate: (dest: string, el: HTMLElement | null) => void;
}) {
  return (
    <section className="relative z-40 bg-[#070708] px-4 sm:px-6 pb-14 sm:pb-20 pt-14 sm:pt-16">
      {/* Seamless scrim veil from the 3D filament spool hero into the studio section */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-44 sm:-top-72 inset-x-0 h-44 sm:h-72"
        style={{
          background:
            'linear-gradient(to bottom, rgba(7,7,8,0) 0%, rgba(7,7,8,0.18) 35%, rgba(7,7,8,0.68) 68%, #070708 100%)',
        }}
      />

      <div className="relative mx-auto max-w-5xl space-y-10 sm:space-y-12">
        {/* Direct headline */}
        <div className="max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/[0.08] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-emerald-200/90">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.85)]" />
            Direct Maker · Zero MOQ · Kolkata
          </div>
          <h2 className="text-[24px] font-bold tracking-[-0.025em] text-white sm:text-[32px]">
            Need something 3D printed or built? Talk directly to me.
          </h2>
          <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/55 sm:text-[14.5px]">
            No complicated checkout cart. From ESP32/OLED desk gadgets and college project enclosures
            to custom shadow lamps and local QR stands — send your idea or STL on WhatsApp and get a
            straightforward ₹ quote.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <a
              href={waLink('Hi Sourav! I found STΔN studio and want to discuss a custom 3D print / build.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13px] font-semibold text-black transition hover:bg-white/90"
            >
              <IconWhatsApp size={15} />
              Chat on WhatsApp
            </a>
            <button
              type="button"
              onClick={(e) => onNavigate('/tools/print-estimator', e.currentTarget)}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 text-[13px] font-medium text-white/90 transition hover:bg-white/[0.12]"
            >
              <IconRulerFill size={14} />
              Check STL Cost
            </button>
          </div>
        </div>

        {/* 4 clear capability lanes */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SERVICE_LANES.map((lane) => (
            <ServiceCard key={lane.id} lane={lane} onNavigate={onNavigate} />
          ))}
        </div>

        {/* Simple 3-step direct commissioning flow */}
        <div className="rounded-2xl border border-white/[0.1] bg-white/[0.025] p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="text-[14px] font-semibold text-white">How ordering works</h3>
            <span className="font-mono text-[10px] uppercase tracking-widest text-white/35">
              1-to-1 · Prepaid
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="space-y-1">
                <span className="font-mono text-[11px] font-semibold text-white/40">
                  {item.step}
                </span>
                <div className="text-[13.5px] font-semibold text-white">{item.title}</div>
                <p className="text-[12px] leading-relaxed text-white/45">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
