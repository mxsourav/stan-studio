import { useCallback } from 'react';
import { IconArrowRight, IconBoxSealedFill, IconRulerFill, IconSparkle, IconWhatsApp } from './icons';
import { WHATSAPP_NUMBER } from '../config';
import HardwareCarousel from './HardwareCarousel';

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
    tag: 'CUSTOM BUILD',
    title: 'ESP32 & OLED Desk Gadgets',
    tagline: 'Working mini electronics, built & soldered',
    body: 'Custom desk pets (Dasai Mochi style), I2C OLED keychains, sensor boxes, and working microcontroller gadgets housed in clean 3D printed shells.',
    specs: ['ESP32 / Arduino', 'soldering', 'custom firmware'],
    icon: <ChipIcon />,
    waText: 'Hi Sourav! I saw STΔN studio and want to ask about a custom ESP32 / OLED desk gadget.',
    actionLabel: 'Ask on WhatsApp',
  },
  {
    id: 'custom-parts',
    tag: 'PARTS & CASES',
    title: 'Custom Parts & Enclosures',
    tagline: 'Brackets, mounts & project housings',
    body: 'Accurate enclosures for college projects, robotics mounts, sensor holders, replacement clips, and functional PLA/PETG prototypes measured with digital calipers.',
    specs: ['zero MOQ', 'caliper fit', 'fast Kolkata'],
    icon: <IconBoxSealedFill size={17} className="text-white" />,
    waText: 'Hi Sourav! I need a custom 3D printed part / project enclosure. Can we discuss cost and timeline?',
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
    waText: 'Hi Sourav! I want to ask about a custom shadow lamp / personalized gift.',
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
    waText: 'Hi Sourav! I have an STL file I want 3D printed. Can you quote me?',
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
    desc: 'We reply directly with exact price, filament color options, and realistic turnaround time.',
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
      className="group relative flex h-full cursor-pointer touch-manipulation flex-col overflow-hidden rounded-2xl border border-white/[0.12] border-t-white/[0.28] bg-[#0d0d10]/82 transition-[border-color,box-shadow] duration-300 hover:border-white/25 hover:shadow-[0_20px_50px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.32)] sm:bg-[#0d0d10]/55 sm:backdrop-blur-md"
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
          <span className="rounded-full border border-white/[0.1] bg-white/[0.05] px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-white/60">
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
    <section className="frosted-studio-stage relative z-40 px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-16">
      <div className="relative mx-auto max-w-6xl space-y-14 sm:space-y-20">
        {/* Clean editorial intro — Prototyping Lab positioning */}
        <div className="max-w-2xl">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-white/45">
            Kolkata · Prototyping &amp; Hardware Lab
          </p>
          <h2 className="mt-2 text-[26px] font-bold tracking-[-0.03em] text-white sm:text-[36px] sm:leading-[1.12]">
            Ideas turned into real hardware &amp; prototypes.
          </h2>
          <p className="mt-3 text-[13.5px] leading-relaxed text-white/55 sm:text-[15px]">
            Not just 3D printing — an independent prototyping lab covering ESP32 &amp; RF dev decks,
            custom electronics, soldered gadgets, precision enclosures, shadow lamps, and local QR
            stands. Talk directly to us on WhatsApp.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <a
              href={waLink('Hi Sourav! I found STΔN studio and want to discuss a prototype / custom hardware build.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13px] font-semibold text-black transition hover:bg-white/90"
            >
              <IconWhatsApp size={15} />
              Order / Quote Now
            </a>
            <button
              type="button"
              onClick={(e) => onNavigate('/tools/print-estimator', e.currentTarget)}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 text-[13px] font-medium text-white/90 backdrop-blur-md transition hover:bg-white/[0.12]"
            >
              <IconRulerFill size={14} />
              Check STL Cost
            </button>
          </div>
        </div>

        {/* Iron Man Mark-Suit 3D Curved Hardware Carousel */}
        <HardwareCarousel />

        {/* 4 clear capability lanes */}
        <div className="space-y-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/40">
              02 · Lab Capabilities
            </p>
            <h3 className="mt-1.5 text-[20px] font-bold tracking-[-0.02em] text-white sm:text-[24px]">
              What the Lab Builds
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SERVICE_LANES.map((lane) => (
              <ServiceCard key={lane.id} lane={lane} onNavigate={onNavigate} />
            ))}
          </div>
        </div>

        {/* Simple 3-step direct commissioning flow */}
        <div className="rounded-2xl border border-white/[0.1] bg-white/[0.03] p-5 backdrop-blur-md sm:p-6">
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

        {/* Final clean Order Now / Quote Now closing bar */}
        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-white/[0.14] border-t-white/[0.3] bg-white/[0.04] p-6 backdrop-blur-2xl sm:flex-row sm:items-center sm:p-8">
          <div className="max-w-xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/40">
              Custom Orders &amp; Hardware Builds
            </p>
            <h3 className="mt-1.5 text-[20px] font-bold tracking-[-0.02em] text-white sm:text-[24px]">
              Have an idea, STL, or custom deck in mind?
            </h3>
            <p className="mt-1 text-[13px] text-white/55">
              Drop a message directly on WhatsApp — fast replies, clear pricing, zero middlemen.
            </p>
          </div>
          <div className="flex w-full flex-wrap gap-2.5 sm:w-auto sm:shrink-0">
            <a
              href={waLink('Hi Sourav! I want to place an order with STΔN studio.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-[13px] font-semibold text-black transition hover:bg-white/90 sm:flex-none"
            >
              <IconWhatsApp size={15} />
              Order Now
            </a>
            <a
              href={waLink('Hi Sourav! Can I get a custom quote for a 3D print or hardware build?')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.07] px-6 py-3 text-[13px] font-medium text-white transition hover:bg-white/[0.14] sm:flex-none"
            >
              Quote Now
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
