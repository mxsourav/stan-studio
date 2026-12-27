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

interface HardwareBuild {
  id: string;
  name: string;
  image: string;
  summary: string;
  specs: string[];
  repoUrl: string;
  waText: string;
}

const HARDWARE_BUILDS: HardwareBuild[] = [
  {
    id: 'raone',
    name: 'RAONE Dual-Band RF Analyzer',
    image: '/hardware/raone.webp',
    summary: 'Compact dual-band 2.4/5GHz wireless diagnostic handheld built on BW16 RTL8720DN with untethered OLED interface.',
    specs: ['BW16 RTL8720DN', '2.4 / 5GHz', 'OLED UI'],
    repoUrl: 'https://github.com/mxsourav/RAONE-5G-Deauther',
    waText: 'Hi Sourav! I saw RAONE Dual-Band RF Analyzer on STΔN studio and want to ask about a custom assembled build / enclosure quote.',
  },
  {
    id: 'tetrax',
    name: 'TetraX RF Platform',
    image: '/hardware/tetrax.webp',
    summary: 'Multi-radio analysis platform for 802.11, BLE, and 2.4GHz ISM lab bands with Master/Slave UART coordination.',
    specs: ['ESP32', 'BLE / 2.4GHz', 'Dual-Core'],
    repoUrl: 'https://github.com/mxsourav/TetraX',
    waText: 'Hi Sourav! I want to ask about a custom TetraX RF Platform build & setup support.',
  },
  {
    id: 'bluebox-v3',
    name: 'Blue-Box V3',
    image: '/hardware/bluebox-v3.webp',
    summary: 'Portable wireless research handheld with spectrum view, SD logging, and custom 3D-printed snap enclosure.',
    specs: ['ESP32-S3', 'Spectrum View', 'SD Logging'],
    repoUrl: 'https://github.com/mxsourav/Blue-Box',
    waText: 'Hi Sourav! I want to inquire about a custom Blue-Box V3 dev deck build and pricing.',
  },
  {
    id: 'bruceforce',
    name: 'Bruce Force Handheld',
    image: '/hardware/bruceforce.webp',
    summary: 'Multi-firmware pocket prototyping board supporting open-source wireless research, NFC, and display workflows.',
    specs: ['Multi-Firmware', 'TFT Display', 'Prototyping'],
    repoUrl: 'https://github.com/mxsourav/BruceForce',
    waText: 'Hi Sourav! I want to ask about a custom Bruce Force pocket dev build with enclosure & support.',
  },
  {
    id: 'cyberdeck-v3',
    name: 'Cyberdeck V3',
    image: '/hardware/cyberdeck-v3.webp',
    summary: 'Ruggedized portable hardware terminal featuring telemetry HUD, dual external antennas, and tactile mechanical keys.',
    specs: ['Dual Antenna', 'Telemetry HUD', 'Mech Keys'],
    repoUrl: 'https://github.com/mxsourav/cyberdeck-v3',
    waText: 'Hi Sourav! I saw Cyberdeck V3 on STΔN studio and want to ask about custom hardware / enclosure pricing.',
  },
  {
    id: 'bluebox-firmware',
    name: 'BlueBox ESP32-S3 Firmware Kit',
    image: '/hardware/bluebox-firmware.webp',
    summary: 'Custom ESP32-S3 N16R8 board setup driving 3.5" TFT touch, dual NRF24, and CC1101 transceivers for lab learning.',
    specs: ['ESP32-S3 N16R8', '3.5" Touch', 'NRF24 / CC1101'],
    repoUrl: 'https://github.com/mxsourav/firmware',
    waText: 'Hi Sourav! I want to ask about the ESP32-S3 N16R8 3.5" Touch dev kit & firmware setup support.',
  },
];

function HardwareCard({ build }: { build: HardwareBuild }) {
  const ref = useSpotlight<HTMLElement>();
  return (
    <article
      ref={ref}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.12] border-t-white/[0.28] bg-[#0d0d10]/85 backdrop-blur-2xl transition-[border-color,box-shadow] duration-300 hover:border-white/25 hover:shadow-[0_20px_50px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.3)]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.07), transparent 65%)',
        }}
      />

      <div className="relative aspect-video w-full overflow-hidden border-b border-white/[0.08] bg-black">
        <img
          src={build.image}
          alt={build.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>

      <div className="relative z-20 flex flex-1 flex-col p-4">
        <h4 className="text-[14.5px] font-semibold tracking-[-0.015em] text-white">
          {build.name}
        </h4>
        <p className="mt-1.5 text-[12px] leading-relaxed text-white/50">{build.summary}</p>

        <div className="mt-3 flex flex-wrap gap-1">
          {build.specs.map((s) => (
            <span
              key={s}
              className="rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px] leading-none text-white/55"
            >
              {s}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center gap-2 pt-4">
          <a
            href={waLink(build.waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11.5px] font-semibold text-black transition hover:bg-white/90"
          >
            <IconWhatsApp size={12} />
            Request Build
          </a>
          <a
            href={build.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 font-mono text-[10.5px] text-white/80 transition hover:bg-white/[0.12] hover:text-white"
          >
            Repo
            <IconArrowRight size={11} />
          </a>
        </div>
      </div>
    </article>
  );
}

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

        {/* Custom Hardware & Open-Source Dev Decks Showcase */}
        <div id="hardware-decks" className="space-y-4 pt-2">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
                Open-Source Hardware · Custom Enclosures · Setup Support
              </div>
              <h3 className="text-[20px] font-bold tracking-[-0.02em] text-white sm:text-[24px]">
                Dev Decks &amp; Custom Hardware Builds
              </h3>
              <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-white/50">
                Pre-soldered, 3D-enclosed ESP32 &amp; multi-radio prototyping hardware for learners,
                makers, and authorized wireless labs. Ships with clean diagnostic firmware and setup guidance.
              </p>
            </div>
            <a
              href={waLink('Hi Sourav! I want to request a custom hardware / dev deck build.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[12px] font-medium text-white/90 transition hover:bg-white/[0.12]"
            >
              Custom Hardware Request
              <IconArrowRight size={13} />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {HARDWARE_BUILDS.map((build) => (
              <HardwareCard key={build.id} build={build} />
            ))}
          </div>

          <div className="rounded-xl border border-amber-300/20 bg-amber-300/[0.05] px-4 py-3 text-[11.5px] leading-relaxed text-amber-100/80">
            <strong className="font-semibold text-amber-100">Educational &amp; Authorized Use Only:</strong>{' '}
            All dev decks are multi-purpose open-source prototyping hardware shipped with basic hardware-test
            firmware only. Buyers are responsible for ensuring any community firmware they flash is used
            strictly on their own networks and devices with explicit permission.
          </div>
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
