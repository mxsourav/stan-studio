import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconArrowRight, IconWhatsApp, IconXmark } from './icons';
import { WHATSAPP_NUMBER } from '../config';

export interface HardwareBuild {
  id: string;
  code: string;
  name: string;
  brief: string;
  image: string;
  specs: string[];
  overview: string;
  highlights: string[];
  included: string[];
  repoUrl: string;
  orderText: string;
  quoteText: string;
}

/**
 * Exact 5 hardware builds requested by the studio owner — ordered so
 * Cyberdeck V3 opens centered on the curved arc (balanced 2 left · 1 center · 2 right).
 */
export const HARDWARE_BUILDS: HardwareBuild[] = [
  {
    id: 'bluebox-firmware',
    code: 'MK-01',
    name: 'BlueBox ESP32-S3',
    brief: 'ESP32-S3 N16R8 pocket dev kit with 3.5" touch display, dual NRF24 & CC1101 modules.',
    image: '/hardware/bluebox-firmware.webp',
    specs: ['ESP32-S3 N16R8', '3.5" Touch', 'NRF24', 'CC1101'],
    overview:
      'A compact multi-firmware development board setup built around the ESP32-S3 N16R8 with a capacitive 3.5-inch touch display, dual 2.4GHz NRF24 slots, and Sub-GHz CC1101 expansion. Designed for makers, students, and wireless lab learners who want clean hardware without wrestling raw jumper wiring.',
    highlights: [
      'Supports open-source community firmwares and custom Arduino / ESP-IDF builds',
      'Clean 3.5" TFT touch interface with USB-C power & flashing',
      'Dual-radio expansion architecture for authorized RF & IoT prototyping',
      'Optional custom-fit 3D printed enclosure with tactile switch cutouts',
    ],
    included: [
      'Pre-soldered & bench-tested hardware build',
      'Basic diagnostic / hardware self-test firmware flashed',
      'Custom 3D printed enclosure (PLA+ / PETG)',
      '1-to-1 WhatsApp setup & flashing guidance',
    ],
    repoUrl: 'https://github.com/mxsourav/firmware',
    orderText: 'Hi Sourav! I want to order a BlueBox ESP32-S3 dev kit. Please share current price & timeline.',
    quoteText: 'Hi Sourav! I want a custom quote for BlueBox ESP32-S3 with enclosure / custom tweaks.',
  },
  {
    id: 'bruceforce',
    code: 'MK-02',
    name: 'Bruce Force',
    brief: 'Multi-firmware handheld prototyping deck built for wireless diagnostics & display workflows.',
    image: '/hardware/bruceforce.webp',
    specs: ['Multi-Firmware', 'TFT Display', 'Custom Shell'],
    overview:
      'An all-in-one handheld prototyping build tailored for open-source wireless learning and multi-firmware experimentation. Assembled cleanly by hand so you skip burnt boards, fragile perfboard wiring, and pinout guesswork.',
    highlights: [
      'Open multi-firmware layout — flash your own lab tools via USB-C',
      'Integrated display & button matrix in a pocketable footprint',
      'Built for authorized network diagnostics, RF study & custom scripts',
      'Direct software & firmware troubleshooting support after delivery',
    ],
    included: [
      'Hand-soldered & QC-checked handheld unit',
      'Clean stock hardware-test firmware only',
      'Protective 3D printed case (matte black or white)',
      'Direct WhatsApp setup & documentation support',
    ],
    repoUrl: 'https://github.com/mxsourav/BruceForce',
    orderText: 'Hi Sourav! I want to order a Bruce Force handheld build. Please share pricing and availability.',
    quoteText: 'Hi Sourav! Can I get a quote for a custom Bruce Force build?',
  },
  {
    id: 'cyberdeck-v3',
    code: 'MK-03',
    name: 'Cyberdeck V3',
    brief: 'Dual-antenna portable terminal with telemetry HUD, tactile keys & rugged 3D shell.',
    image: '/hardware/cyberdeck-v3.webp',
    specs: ['Dual Antenna', 'Telemetry HUD', 'Mech Keys'],
    overview:
      'Our flagship portable hardware terminal combining dual external antennas, a live telemetry HUD, compact status display, and tactile mechanical buttons inside a ruggedized custom 3D printed body. Built for makers who want a serious pocketable lab deck.',
    highlights: [
      'Dual external SMA antenna ports for clean wireless signal work',
      'Main display + secondary status screen for telemetry & lab logs',
      'Crisp mechanical navigation switches with snug caliper-fit housing',
      'USB-C rechargeable prototyping architecture with open flashing access',
    ],
    included: [
      'Fully assembled & tested Cyberdeck V3 terminal',
      'Stock diagnostic / telemetry demo firmware',
      'Rugged custom 3D printed chassis & button caps',
      '1-to-1 WhatsApp firmware flashing & setup support',
    ],
    repoUrl: 'https://github.com/mxsourav/cyberdeck-v3',
    orderText: 'Hi Sourav! I want to order Cyberdeck V3. Please share exact pricing & delivery timeline.',
    quoteText: 'Hi Sourav! I want a custom quote for Cyberdeck V3 (custom color / modules).',
  },
  {
    id: 'raone',
    code: 'MK-04',
    name: 'RAONE RF Analyzer',
    brief: 'Compact dual-band 2.4 / 5GHz wireless diagnostic board with OLED UI & external antenna.',
    image: '/hardware/raone.webp',
    specs: ['BW16 RTL8720DN', '2.4 / 5GHz', 'OLED UI'],
    overview:
      'A pocket-sized dual-band 2.4GHz and 5GHz wireless network diagnostic unit built on the BW16 (RTL8720DN) platform with an external antenna and crisp OLED menu interface. Ideal for authorized wireless auditing, signal mapping, and IoT study.',
    highlights: [
      'Dual-band 2.4GHz & 5GHz chipset (RTL8720DN) with external SMA antenna',
      'Standalone OLED display with compact button navigation',
      'Clean open-source repository for custom firmware development',
      'Ultra-lightweight footprint with optional snap-fit 3D printed housing',
    ],
    included: [
      'Assembled & verified BW16 hardware unit',
      'External antenna & basic diagnostic test firmware',
      'Optional custom 3D printed pocket enclosure',
      'WhatsApp setup & documentation support',
    ],
    repoUrl: 'https://github.com/mxsourav/RAONE-5G-Deauther',
    orderText: 'Hi Sourav! I want to order the RAONE Dual-Band RF Analyzer. Please share pricing & timeline.',
    quoteText: 'Hi Sourav! Can I get a quote for RAONE RF Analyzer with a custom 3D enclosure?',
  },
  {
    id: 'tetrax',
    code: 'MK-05',
    name: 'TetraX RF Platform',
    brief: 'Compact ESP32 multi-radio board for 802.11, BLE & 2.4GHz ISM lab coordination.',
    image: '/hardware/tetrax.webp',
    specs: ['ESP32', 'BLE / 2.4GHz', 'UART'],
    overview:
      'A hardware-accelerated development board designed for exploring 802.11, Bluetooth Low Energy (BLE), and 2.4GHz ISM band experiments using coordinated UART messaging. Compact, modular, and built cleanly for repeatable bench work.',
    highlights: [
      'Modular ESP32 architecture with onboard status OLED',
      'Master / Slave UART coordination for multi-radio projects',
      'Great base for college lab demos, BLE tooling & RF learning',
      'Direct custom firmware tweaks and 3D case options available',
    ],
    included: [
      'Assembled & bench-verified TetraX module',
      'Basic hardware-test firmware preloaded',
      'Custom 3D case option available on request',
      'Direct WhatsApp technical setup support',
    ],
    repoUrl: 'https://github.com/mxsourav/TetraX',
    orderText: 'Hi Sourav! I want to order the TetraX RF Platform. Please share current price & lead time.',
    quoteText: 'Hi Sourav! I want a custom quote for TetraX RF Platform.',
  },
];

function waHref(text: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/** Shortest circular signed offset in [-2, 2] for a 5-item infinite arc. */
function circularOffset(index: number, active: number, count: number): number {
  let diff = index - active;
  if (diff > count / 2) diff -= count;
  if (diff < -count / 2) diff += count;
  return diff;
}

export default function HardwareCarousel() {
  const count = HARDWARE_BUILDS.length;
  // Open with Cyberdeck V3 (index 2) centered in the balanced 5-card arc.
  const [active, setActive] = useState(2);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [expanded, setExpanded] = useState(false);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false,
  );
  const dragStartX = useRef<number | null>(null);
  const didDrag = useRef(false);
  const wheelLock = useRef(0);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const step = useCallback(
    (dir: number) => {
      if (expanded) return; // Lock carousel navigation while card is expanded
      setSlideDir(dir >= 0 ? 1 : -1);
      setActive((prev) => (prev + dir + count) % count);
    },
    [count, expanded],
  );

  // Scroll wheel directly over the carousel images steps left/right when collapsed;
  // when expanded, carousel is locked so the page scrolls normally until closed.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || expanded) return;
    const onWheel = (e: WheelEvent) => {
      const primary = Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(primary) < 6) return;
      e.preventDefault();
      e.stopPropagation();
      const now = performance.now();
      if (now - wheelLock.current < 280) return;
      wheelLock.current = now;
      step(primary > 0 ? 1 : -1);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [step, expanded]);

  // Lock background page scroll cleanly while the expanded card is open
  useEffect(() => {
    if (!expanded) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [expanded]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && expanded) {
        setExpanded(false);
        return;
      }
      if (expanded) return;
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded, step]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (expanded) return;
    dragStartX.current = e.clientX;
    didDrag.current = false;
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (expanded || dragStartX.current === null) return;
    if (Math.abs(e.clientX - dragStartX.current) > 10) {
      didDrag.current = true;
    }
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (expanded || dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(dx) > 48) {
      step(dx < 0 ? 1 : -1);
    }
  };

  const current = HARDWARE_BUILDS[active];

  return (
    <div id="hardware-decks" className="space-y-6">
      {/* Header row — understated editorial, zero neon pills */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/40">
            01 · Hardware Archive · Swipe to Inspect
          </p>
          <h3 className="mt-1.5 text-[22px] font-bold tracking-[-0.025em] text-white sm:text-[26px]">
            Pocket Dev Decks &amp; Custom Builds
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => step(-1)}
            disabled={expanded}
            aria-label="Previous hardware build"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white/80 backdrop-blur-md transition hover:border-white/30 hover:bg-white/[0.12] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            disabled={expanded}
            aria-label="Next hardware build"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white/80 backdrop-blur-md transition hover:border-white/30 hover:bg-white/[0.12] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>

      {/* 3D Curved Coverflow Stage — side cards stay hidden when expanded */}
      <div
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative mx-auto flex h-[280px] w-full select-none items-center justify-center overflow-hidden sm:h-[340px] md:h-[370px]"
        style={{
          perspective: '1350px',
          touchAction: 'pan-y',
          opacity: expanded ? 0 : 1,
          transition: 'opacity 260ms ease',
        }}
      >
        {/* Subtle ambient floor arc glow under center deck */}
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-4 left-1/2 h-24 w-[62%] -translate-x-1/2 rounded-full bg-white/[0.06] blur-[48px]"
        />

        {HARDWARE_BUILDS.map((build, idx) => {
          const offset = circularOffset(idx, active, count);
          const abs = Math.abs(offset);
          const isCenter = offset === 0;

          const xStep = isMobile ? 148 : 265;
          const xOuter = isMobile ? 255 : 445;
          const translateX = abs === 0 ? 0 : abs === 1 ? offset * xStep : offset > 0 ? xOuter : -xOuter;
          const translateY = abs === 0 ? -18 : abs === 1 ? (isMobile ? 22 : 28) : isMobile ? 52 : 64;
          const translateZ = abs === 0 ? 0 : abs === 1 ? -115 : -280;
          const rotateY = abs === 0 ? 0 : abs === 1 ? -offset * 25 : -offset * 20;
          const scale = abs === 0 ? 1 : abs === 1 ? (isMobile ? 0.68 : 0.72) : 0.52;
          const dimOpacity = abs === 0 ? 0 : abs === 1 ? 0.38 : 0.64;
          const zIndex = 30 - abs * 10;

          return (
            <button
              key={build.id}
              ref={(node) => {
                cardRefs.current[idx] = node;
              }}
              type="button"
              onClick={() => {
                if (didDrag.current) return;
                if (isCenter) {
                  setExpanded(true);
                } else {
                  setSlideDir(offset >= 0 ? 1 : -1);
                  setActive(idx);
                }
              }}
              aria-label={isCenter ? `Expand details for ${build.name}` : `Focus ${build.name}`}
              style={{
                transform: `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                opacity: 1,
                zIndex,
                willChange: 'transform',
                backfaceVisibility: 'hidden',
                transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), border-color 320ms ease',
              }}
              className={`absolute aspect-video w-[74%] max-w-[440px] cursor-pointer touch-manipulation overflow-hidden rounded-2xl border bg-[#0e0e12] text-left focus:outline-none sm:w-[52%] md:w-[440px] ${
                isCenter
                  ? 'border-white/30 border-t-white/55 shadow-[0_32px_80px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.35)]'
                  : abs === 1
                    ? 'border-white/15 shadow-[0_26px_60px_rgba(0,0,0,0.95),0_8px_24px_rgba(0,0,0,0.8)] hover:border-white/30'
                    : 'border-white/10 shadow-[0_22px_50px_rgba(0,0,0,0.95)] hover:border-white/25'
              }`}
            >
              <img
                src={build.image}
                alt={build.name}
                draggable={false}
                decoding="async"
                className="h-full w-full object-cover"
              />
              {/* Compositor-only dimming overlay replaces expensive filter: brightness() repaint */}
              <div
                aria-hidden
                style={{
                  opacity: dimOpacity,
                  transition: 'opacity 420ms ease',
                }}
                className="pointer-events-none absolute inset-0 bg-black"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-white/[0.06]"
              />
              <span className="absolute left-3 top-3 rounded-md border border-white/15 bg-black/65 px-2 py-0.5 font-mono text-[9.5px] tracking-widest text-white/80">
                {build.code}
              </span>
              {isCenter && (
                <span className="absolute bottom-3 right-3 rounded-full border border-white/20 bg-black/70 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-wider text-white/90">
                  Click to expand
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Single Seamless Compact Expanded Card — portaled to body to escape backdrop-filter containing block */}
      {expanded &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={current.name}
            onClick={(e) => {
              if (e.target === e.currentTarget) setExpanded(false);
            }}
            style={{ animation: 'modalBackdropIn 200ms ease', willChange: 'opacity' }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/88 p-3 backdrop-blur-[6px] sm:p-5 sm:backdrop-blur-md"
          >
            <div
              style={{
                animation: 'modalCardIn 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'transform, opacity',
              }}
              className="relative flex max-h-[90vh] w-full max-w-[540px] flex-col overflow-hidden rounded-3xl border border-white/15 border-t-white/30 bg-[#0e0e12] shadow-[0_36px_100px_rgba(0,0,0,0.98)]"
            >
              {/* Floating close button */}
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Close detail view"
                className="absolute right-3.5 top-3.5 z-30 flex h-8 w-8 touch-manipulation items-center justify-center rounded-full border border-white/20 bg-black/75 text-white/85 transition hover:border-white/40 hover:text-white"
              >
                <IconXmark size={13} />
              </button>

              {/* Scroll ONLY inside this card if viewport is shorter than card */}
              <div className="no-scrollbar flex-1 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]">
                {/* Hero image melted seamlessly into #0e0e12 (static blurred image layer = zero scroll-time backdrop readback!) */}
                <div className="relative h-[200px] w-full overflow-hidden bg-[#0e0e12] sm:h-[225px]">
                  <img
                    src={current.image}
                    alt={current.name}
                    decoding="async"
                    className="block h-full w-full object-cover"
                  />
                  {/* Static pre-masked blurred clone reproduces identical frosted melt at 60fps on mobile */}
                  <img
                    src={current.image}
                    alt=""
                    aria-hidden
                    decoding="async"
                    className="pointer-events-none absolute inset-0 block h-full w-full scale-[1.06] object-cover"
                    style={{
                      filter: 'blur(9px)',
                      maskImage: 'linear-gradient(to bottom, transparent 42%, black 92%)',
                      WebkitMaskImage: 'linear-gradient(to bottom, transparent 42%, black 92%)',
                    }}
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[74%]"
                    style={{
                      background:
                        'linear-gradient(to bottom, rgba(14,14,18,0) 0%, rgba(14,14,18,0.36) 40%, rgba(14,14,18,0.82) 74%, #0e0e12 100%)',
                    }}
                  />
                  <div className="absolute bottom-2 left-5 right-5 z-10">
                    <span className="block font-mono text-[9.5px] uppercase tracking-[0.22em] text-white/60">
                      {current.code} · Open-Source Dev Hardware
                    </span>
                    <h3 className="mt-0.5 text-[21px] font-bold leading-tight tracking-[-0.02em] text-white sm:text-[23px]">
                      {current.name}
                    </h3>
                  </div>
                </div>

                {/* Text area directly flush against the dissolved image */}
                <div className="space-y-3 bg-[#0e0e12] px-5 pb-4 pt-2">
                  <div className="flex flex-wrap gap-1.5">
                    {current.specs.map((s) => (
                      <span
                        key={s}
                        className="rounded-md border border-white/12 bg-white/[0.06] px-2 py-0.5 font-mono text-[9.5px] text-white/75"
                      >
                        {s}
                      </span>
                    ))}
                  </div>

                  <p className="text-[12.5px] leading-relaxed text-white/70">{current.overview}</p>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                      <h4 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/45">
                        Key Capabilities
                      </h4>
                      <ul className="mt-1.5 space-y-1 text-[11.5px] leading-snug text-white/75">
                        {current.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-white/50" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                      <h4 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/45">
                        What&apos;s Included
                      </h4>
                      <ul className="mt-1.5 space-y-1 text-[11.5px] leading-snug text-white/75">
                        {current.included.map((inc) => (
                          <li key={inc} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-white/50" />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <p className="rounded-xl border border-white/[0.08] bg-white/[0.025] px-3.5 py-2 text-[10.5px] leading-relaxed text-white/45">
                    <strong className="font-semibold text-white/70">Responsible Use Notice:</strong>{' '}
                    Open-source prototyping hardware shipped with basic diagnostic firmware only — for
                    educational learning and authorized testing on your own devices.
                  </p>
                </div>
              </div>

              {/* Pinned Order / Quote / Repo action bar */}
              <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.09] bg-black/55 px-5 py-3">
                <a
                  href={waHref(current.orderText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-[12.5px] font-semibold text-black transition hover:bg-white/90"
                >
                  <IconWhatsApp size={14} />
                  Order Now
                </a>
                <a
                  href={waHref(current.quoteText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.08] px-4 py-2 text-[12.5px] font-medium text-white transition hover:bg-white/[0.15]"
                >
                  Quote Now
                </a>
                <a
                  href={current.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-2 font-mono text-[10.5px] text-white/70 transition hover:bg-white/[0.1] hover:text-white"
                >
                  Repo
                  <IconArrowRight size={11} />
                </a>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Centered Brief Under Active Deck — Apple optical directional dissolve */}
      {!expanded && (
      <div className="mx-auto max-w-xl text-center">
        <div
          key={current.id}
          style={{
            animation: `${slideDir >= 0 ? 'appleRevealNext' : 'appleRevealPrev'} 460ms cubic-bezier(0.25, 1, 0.5, 1)`,
          }}
          className="space-y-2.5"
        >
          <div className="flex items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
            <span>{current.code}</span>
            <span>·</span>
            <span>{active + 1} / {count}</span>
          </div>
          <h4 className="text-[20px] font-bold tracking-[-0.02em] text-white sm:text-[22px]">
            {current.name}
          </h4>
          <p className="text-[13px] leading-relaxed text-white/60 sm:text-[13.5px]">
            {current.brief}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
            {current.specs.map((s) => (
              <span
                key={s}
                className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 font-mono text-[9.5px] text-white/65"
              >
                {s}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-3">
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-[12.5px] font-semibold text-black transition hover:bg-white/90"
            >
              Expand Specs
              <svg
                width={13}
                height={13}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            <a
              href={waHref(current.orderText)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 py-2 text-[12.5px] font-medium text-white/90 backdrop-blur-md transition hover:bg-white/[0.14]"
            >
              <IconWhatsApp size={14} />
              Order / Quote
            </a>
          </div>
        </div>

        {/* Selector dots */}
        <div className="mt-5 flex items-center justify-center gap-1.5">
          {HARDWARE_BUILDS.map((b, idx) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                setSlideDir(idx >= active ? 1 : -1);
                setActive(idx);
              }}
              aria-label={`Select ${b.name}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === active ? 'w-6 bg-white' : 'w-1.5 bg-white/25 hover:bg-white/45'
              }`}
            />
          ))}
        </div>
      </div>
      )}
    </div>
  );
}
