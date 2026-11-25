'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform, AnimatePresence, type PanInfo } from 'framer-motion';
import {
  Volume2,
  VolumeX,
  Sparkles,
  ArrowUpRight,
  Flame,
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
} from 'lucide-react';
import type { ProductWithRelations } from '@/types/database';

interface VaultDisplayItem {
  id: string;
  shortName: string;
  title: string;
  spec: string;
  catNo: string;
  edition: string;
  price: string;
  slug: string;
  image: string;
  tag: string;
  origin: 'IMPORT' | 'IN_HOUSE';
}

const FALLBACK_VAULT_ITEMS: VaultDisplayItem[] = [
  {
    id: 'ravens',
    shortName: "Midnight Ravens '94",
    title: "Midnight Ravens '94 World Tour Heavyweight Tee",
    spec: '240 GSM HEAVY COTTON // ACID WASH',
    catNo: 'ARC-TEE-01',
    edition: 'TOUR EDITION DEADSTOCK',
    price: 'Rp 385.000',
    slug: 'midnight-ravens-world-tour-94-tee',
    image: '/images/merch/midnight-ravens-tee.jpg',
    tag: 'IMPORT VINTAGE',
    origin: 'IMPORT',
  },
  {
    id: 'vinyl',
    shortName: 'Black Velvet 180g',
    title: 'Black Velvet Revolution: The Nocturnal Hours',
    spec: '180G VIRGIN WAX // DOUBLE GATEFOLD',
    catNo: 'ARC-WAX-02',
    edition: '1ST MASTER PRESSING',
    price: 'Rp 495.000',
    slug: 'black-velvet-revolution-first-pressing-vinyl',
    image: '/images/merch/black-velvet-vinyl.jpg',
    tag: 'ANALOG MASTER',
    origin: 'IMPORT',
  },
  {
    id: 'static',
    shortName: 'Static Wraith',
    title: 'Static Wraith "Feed The Noise" Acid-Wash Tee',
    spec: '240 GSM HEAVY COTTON // DISTRESSED PRINT',
    catNo: 'ARC-TEE-03',
    edition: 'CUSTOM IN-HOUSE RUN',
    price: 'Rp 360.000',
    slug: 'static-wraith-feed-the-noise-grunge-tee',
    image: '/images/merch/static-wraith-tee.jpg',
    tag: 'IN-HOUSE MERCH',
    origin: 'IN_HOUSE',
  },
];

const sleeveVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? 64 : -64,
    scale: 0.94,
    rotate: dir > 0 ? 3 : -3,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
    rotate: 0,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? -64 : 64,
    scale: 0.94,
    rotate: dir > 0 ? -3 : 3,
  }),
};

function formatIDR(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

const HERO_STAGGER_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.075,
      delayChildren: 0.04,
    },
  },
};

const HERO_FADE_UP = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.42,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const VINYL_RIM_SPARKS = [
  { angle: 18, radiusPct: 51, size: 3, delay: 0, duration: 2.1 },
  { angle: 74, radiusPct: 54, size: 2.5, delay: 0.5, duration: 2.6 },
  { angle: 132, radiusPct: 50, size: 2.5, delay: 1.1, duration: 1.9 },
  { angle: 196, radiusPct: 53, size: 3, delay: 0.3, duration: 2.4 },
  { angle: 248, radiusPct: 52, size: 2, delay: 0.8, duration: 2.2 },
  { angle: 312, radiusPct: 54, size: 2.5, delay: 1.4, duration: 2.5 },
];

const FILM_GRAIN_SVG =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/** Renders muted orange lightning streaks and analog film grain behind the hero grid. */
function HeroBackgroundLayers() {
  return (
    <>
      {/* Subtle Muted Orange Lightning Streaks Behind Grid */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 1440 800"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        animate={{ opacity: [0.1, 0.22, 0.12, 0.2, 0.1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <linearGradient id="hero-bolt-1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D97706" stopOpacity="0" />
            <stop offset="45%" stopColor="#D97706" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="hero-bolt-2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#B45309" stopOpacity="0" />
            <stop offset="50%" stopColor="#D97706" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-40 160 L320 265 L270 330 L640 435 L585 495 L980 615"
          stroke="url(#hero-bolt-1)"
          strokeWidth="1.5"
        />
        <path
          d="M840 -20 L740 190 L805 225 L675 440 L735 470 L590 740"
          stroke="url(#hero-bolt-2)"
          strokeWidth="1.2"
        />
        <path
          d="M1180 60 L1050 250 L1105 280 L955 515"
          stroke="url(#hero-bolt-1)"
          strokeWidth="1"
        />
      </motion.svg>

      {/* Subtle 35mm Film Grain Texture */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.045] mix-blend-overlay pointer-events-none"
        style={{ backgroundImage: FILM_GRAIN_SVG }}
      />
    </>
  );
}

/** Renders the warm glowing "INDIE SOULS." headline accent with intermittent RGB-split glitch bursts. */
function GlitchIndieTitle() {
  const [isGlitching, setIsGlitching] = useState(false);

  useEffect(() => {
    let outerTimer: ReturnType<typeof setTimeout>;
    let burstTimer: ReturnType<typeof setTimeout>;

    const scheduleGlitch = () => {
      const waitMs = 2600 + Math.random() * 3000;
      outerTimer = setTimeout(() => {
        setIsGlitching(true);
        burstTimer = setTimeout(() => {
          setIsGlitching(false);
          scheduleGlitch();
        }, 190);
      }, waitMs);
    };

    scheduleGlitch();
    return () => {
      clearTimeout(outerTimer);
      clearTimeout(burstTimer);
    };
  }, []);

  return (
    <span className="relative inline-block">
      {/* Soft Orange Ambient Halo Behind Text */}
      <span
        aria-hidden="true"
        className="absolute -inset-x-3 -inset-y-1 bg-[#D97706]/15 blur-xl rounded-full pointer-events-none"
      />

      {/* Red / Warm RGB-Split Glitch Ghost */}
      <motion.span
        aria-hidden="true"
        animate={
          isGlitching
            ? { opacity: [0, 0.85, 0.4, 0.75, 0], x: [0, -3, 2, -2, 0], y: [0, 1, -1, 0] }
            : { opacity: 0, x: 0, y: 0 }
        }
        transition={{ duration: 0.19, ease: 'linear' }}
        className="absolute inset-0 text-[#EF4444] pointer-events-none select-none mix-blend-screen"
      >
        INDIE SOULS.
      </motion.span>

      {/* Cyan / Electric RGB-Split Glitch Ghost */}
      <motion.span
        aria-hidden="true"
        animate={
          isGlitching
            ? { opacity: [0, 0.75, 0.35, 0.7, 0], x: [0, 3, -2, 2, 0], y: [0, -1, 1, 0] }
            : { opacity: 0, x: 0, y: 0 }
        }
        transition={{ duration: 0.19, ease: 'linear' }}
        className="absolute inset-0 text-[#38BDF8] pointer-events-none select-none mix-blend-screen"
      >
        INDIE SOULS.
      </motion.span>

      {/* Primary Glowing Orange Headline Text */}
      <motion.span
        animate={
          isGlitching
            ? { x: [0, -1.5, 1.5, -0.5, 0], y: [0, 0.5, -0.5, 0], skewX: [0, -3, 2, 0] }
            : { x: 0, y: 0, skewX: 0 }
        }
        transition={{ duration: 0.19, ease: 'linear' }}
        className="relative inline-block text-[#F59E0B] [text-shadow:0_0_24px_rgba(217,119,6,0.55),0_0_56px_rgba(245,158,11,0.28)]"
      >
        INDIE SOULS.
      </motion.span>
    </span>
  );
}

/** Renders a constantly spinning dark SVG vinyl disc (4s linear) with glowing orange edge particles. */
function AmbientVinylBackdrop() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none relative inline-flex items-center justify-center shrink-0 w-16 h-16 sm:w-20 sm:h-20 xl:w-28 xl:h-28 -my-2 select-none"
    >
      {/* Subtle Orange Spark Particles Around Vinyl Rim */}
      {VINYL_RIM_SPARKS.map((spark, idx) => {
        const rad = (spark.angle * Math.PI) / 180;
        const leftPct = (50 + Math.cos(rad) * spark.radiusPct).toFixed(2);
        const topPct = (50 + Math.sin(rad) * spark.radiusPct).toFixed(2);
        return (
          <motion.span
            key={idx}
            animate={{
              opacity: [0.2, 1, 0.3],
              scale: [0.8, 1.4, 0.85],
            }}
            transition={{
              duration: spark.duration,
              delay: spark.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F59E0B] shadow-[0_0_8px_#D97706]"
            style={{
              width: spark.size,
              height: spark.size,
              left: `${leftPct}%`,
              top: `${topPct}%`,
            }}
          />
        );
      })}

      {/* Constantly Spinning Dark SVG Vinyl Record */}
      <motion.svg
        viewBox="0 0 240 240"
        animate={{ rotate: 360 }}
        transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        className="w-full h-full drop-shadow-[0_0_24px_rgba(217,119,6,0.28)]"
      >
        <defs>
          <radialGradient id="dark-vinyl-surface" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1f1f23" />
            <stop offset="55%" stopColor="#0d0d0f" />
            <stop offset="100%" stopColor="#050506" />
          </radialGradient>
        </defs>
        <circle cx="120" cy="120" r="114" fill="url(#dark-vinyl-surface)" stroke="#27272a" strokeWidth="2" />
        <circle cx="120" cy="120" r="102" fill="none" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="1" />
        <circle cx="120" cy="120" r="88" fill="none" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1" />
        <circle cx="120" cy="120" r="74" fill="none" stroke="#D97706" strokeOpacity="0.22" strokeWidth="1" />
        <circle cx="120" cy="120" r="60" fill="none" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1" />
        {/* Light Reflection Arcs so the 4s spin is clearly visible */}
        <path d="M 38 70 A 96 96 0 0 1 92 28" fill="none" stroke="#F4EBD9" strokeOpacity="0.24" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 148 212 A 96 96 0 0 0 202 170" fill="none" stroke="#D97706" strokeOpacity="0.4" strokeWidth="2.5" strokeLinecap="round" />
        {/* Center Amber Hub */}
        <circle cx="120" cy="120" r="32" fill="#D97706" fillOpacity="0.92" stroke="#F59E0B" strokeWidth="2" />
        <circle cx="120" cy="120" r="24" fill="none" stroke="#121212" strokeOpacity="0.45" strokeWidth="1.2" />
        <circle cx="120" cy="120" r="6" fill="#121212" stroke="#F4EBD9" strokeOpacity="0.7" strokeWidth="1.2" />
      </motion.svg>
    </span>
  );
}

/** Circular stamp badge with micro-vibration and subtle analog flicker. */
function ArchiveStampBadge() {
  return (
    <motion.div
      aria-hidden="true"
      animate={{
        x: [0, -0.7, 0.8, -0.5, 0.4, 0],
        y: [0, 0.6, -0.5, 0.4, -0.6, 0],
        rotate: [-4, -3.2, -4.7, -3.6, -4],
        opacity: [0.88, 0.96, 0.72, 0.94, 0.8, 0.9],
      }}
      transition={{
        duration: 1.8,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className="pointer-events-none select-none absolute -top-9 -left-2 sm:-top-11 sm:-left-7 w-24 h-24 sm:w-28 sm:h-28 z-30"
    >
      <div className="w-full h-full rounded-full bg-[#121212]/90 border border-[#D97706]/45 shadow-[0_0_24px_rgba(217,119,6,0.22)] backdrop-blur-sm flex items-center justify-center">
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <defs>
            <path
              id="hero-archive-stamp-ring"
              d="M 60,60 m -42,0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
            />
          </defs>
          <circle cx="60" cy="60" r="54" fill="none" stroke="#D97706" strokeOpacity="0.3" strokeDasharray="2 3" strokeWidth="1" />
          <text
            fill="#F4EBD9"
            fillOpacity="0.88"
            fontSize="8.2"
            fontWeight="700"
            letterSpacing="2.2"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          >
            <textPath href="#hero-archive-stamp-ring" startOffset="0%">
              SALAH SKENA ARCHIVE • EST. 2026 •
            </textPath>
          </text>
          <circle cx="60" cy="60" r="22" fill="none" stroke="#D97706" strokeOpacity="0.5" strokeWidth="1" />
          <text
            x="60"
            y="63"
            textAnchor="middle"
            fill="#D97706"
            fontSize="10"
            fontWeight="900"
            letterSpacing="1.5"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          >
            SS//26
          </text>
        </svg>
      </div>
    </motion.div>
  );
}

interface HeroKalcerProps {
  products?: ProductWithRelations[];
}

export default function HeroKalcer({ products = [] }: HeroKalcerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const items = useMemo<VaultDisplayItem[]>(() => {
    if (!products || products.length === 0) {
      return FALLBACK_VAULT_ITEMS;
    }

    return products.map((product, idx) => {
      const sortedImages = [...(product.product_images ?? [])].sort((a, b) => {
        if (a.is_primary && !b.is_primary) return -1;
        if (!a.is_primary && b.is_primary) return 1;
        return (a.display_order ?? 0) - (b.display_order ?? 0);
      });

      const primaryImage =
        sortedImages[0]?.image_url || '/images/merch/midnight-ravens-tee.jpg';
      const sku =
        product.product_variants?.find((v) => v.sku)?.sku ||
        `ARC-${String(idx + 1).padStart(2, '0')}`;
      const genreLabel = product.genre?.name?.toUpperCase() || 'ANALOG ARCHIVE';
      const categoryLabel = product.category?.name?.toUpperCase() || 'MERCH';
      const isImport = product.origin_type === 'IMPORT';

      return {
        id: product.id,
        shortName: product.title,
        title: product.title,
        spec: `${genreLabel} // ${product.weight_grams || 240}G ${categoryLabel}`,
        catNo: sku,
        edition: isImport ? 'IMPORT ARCHIVE EDITION' : 'IN-HOUSE CUSTOM DROP',
        price: formatIDR(product.base_price),
        slug: product.slug,
        image: primaryImage,
        tag: isImport ? 'IMPORT VINTAGE' : 'IN-HOUSE MERCH',
        origin: isImport ? 'IMPORT' : 'IN_HOUSE',
      };
    });
  }, [products]);

  const safeIndex = activeIndex < items.length ? activeIndex : 0;
  const activeItem = items[safeIndex] ?? FALLBACK_VAULT_ITEMS[0];

  const handleNext = useCallback(() => {
    if (items.length <= 1) return;
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % items.length);
  }, [items.length]);

  const handlePrev = useCallback(() => {
    if (items.length <= 1) return;
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  }, [items.length]);

  const handleSelectIndex = useCallback(
    (idx: number) => {
      if (idx === safeIndex || idx < 0 || idx >= items.length) return;
      setDirection(idx > safeIndex ? 1 : -1);
      setActiveIndex(idx);
    },
    [items.length, safeIndex]
  );

  // Auto-advance every 2 seconds unless user hovers with mouse or actively swipes
  useEffect(() => {
    if (items.length <= 1 || isHovered || isDragging) return;

    const timer = setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 2000);

    return () => clearInterval(timer);
  }, [items.length, safeIndex, isHovered, isDragging]);

  const handleSleeveDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsDragging(false);
    if (items.length <= 1) return;

    if (info.offset.x < -35 || info.velocity.x < -280) {
      handleNext();
    } else if (info.offset.x > 35 || info.velocity.x > 280) {
      handlePrev();
    }
  };

  // Parallax scroll controls
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const vinylRotate = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const yText = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const yDisc = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const bgOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.2]);

  return (
    <section
      ref={containerRef}
      className="relative min-h-[92vh] flex items-center justify-center overflow-hidden border-b border-[#D97706]/20 bg-[#0d0d0d] analog-noise"
    >
      {/* Cinematic Ambient Glows */}
      <div className="absolute top-1/4 -left-48 w-96 h-96 bg-[#D97706]/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 -right-48 w-96 h-96 bg-[#B45309]/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Retro Grid Background Overlay */}
      <motion.div
        style={{ opacity: bgOpacity }}
        className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none"
      />

      {/* Muted Orange Lightning Streaks & Subtle Film Grain */}
      <HeroBackgroundLayers />

      {/* Catalog Numbering Watermark */}
      <div className="absolute top-8 left-8 hidden lg:flex flex-col gap-1 text-[10px] font-mono tracking-widest text-[#F4EBD9]/30 select-none">
        <span>ARCHIVE REF // VC-77-94</span>
        <span>LATITUDE 33⅓ RPM STEREO</span>
        <span>STATUS: CRATE LIVE</span>
      </div>

      <div className="absolute top-8 right-8 hidden lg:flex items-center gap-3 bg-zinc-900/80 border border-[#F4EBD9]/10 px-3.5 py-1.5 rounded-full backdrop-blur-md">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-xs font-mono text-[#F4EBD9]/80 uppercase tracking-wider">
          Analog Audio Live Feed
        </span>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center w-full">
        {/* Left Column: Editorial Headline & Actions */}
        <motion.div style={{ y: yText }} className="lg:col-span-7">
          <motion.div
            variants={HERO_STAGGER_CONTAINER}
            initial="hidden"
            animate="visible"
            className="space-y-8"
          >
            {/* Tag Pill */}
            <motion.div
              variants={HERO_FADE_UP}
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 border border-[#D97706]/40 bg-[#D97706]/10 text-[#D97706] text-xs font-mono uppercase tracking-[0.25em]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>CURATED BAND MERCH &amp; INDIE ACCESSORIES</span>
            </motion.div>

            {/* Main Title */}
            <motion.div variants={HERO_FADE_UP} className="space-y-2">
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-[#F4EBD9] leading-[1.08] tracking-tight">
                RAW MERCH FOR <br />
                <span className="inline-flex items-center gap-3.5 sm:gap-5 align-middle">
                  <GlitchIndieTitle />
                  <AmbientVinylBackdrop />
                </span>
              </h1>
              <p className="text-sm font-mono tracking-widest text-[#D97706] uppercase pt-1">
                EST. 2026 // 100% ORIGINAL MERCH // RAW SCREENPRINTS
              </p>
            </motion.div>

            {/* Subheading */}
            <motion.p
              variants={HERO_FADE_UP}
              className="text-base sm:text-lg text-[#F4EBD9]/75 max-w-xl leading-relaxed font-sans"
            >
              A temple for true audio devotees and underground disciples. Featuring museum-grade vintage washed band tees, single-stitch cuts, and pristine analog vinyl pressings from the legends that tore the speakers apart.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div variants={HERO_FADE_UP} className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/shop"
                className="group relative inline-flex items-center justify-center gap-3 bg-[#D97706] hover:bg-[#F4EBD9] text-[#121212] font-black text-xs sm:text-sm uppercase tracking-[0.2em] px-8 py-4 transition-all duration-300 shadow-[0_0_30px_rgba(217,119,6,0.25)] hover:shadow-[0_0_40px_rgba(244,235,217,0.35)]"
              >
                <span>Dig The Crate</span>
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </Link>

              <Link
                href="/shop?origin=IMPORT"
                className="inline-flex items-center justify-center gap-2.5 border border-[#F4EBD9]/30 hover:border-[#D97706] text-[#F4EBD9] hover:text-[#D97706] font-bold text-xs sm:text-sm uppercase tracking-[0.2em] px-7 py-4 transition-all duration-300 bg-zinc-900/40 backdrop-blur-sm"
              >
                <Flame className="w-4 h-4 text-[#D97706]" />
                <span>Import Archives</span>
              </Link>
            </motion.div>

            {/* Specs / Credibility Bar */}
            <motion.div
              variants={HERO_FADE_UP}
              className="pt-6 border-t border-[#F4EBD9]/10 grid grid-cols-3 gap-4 max-w-lg"
            >
              <div>
                <div className="text-xl sm:text-2xl font-black text-[#F4EBD9] font-mono">240 GSM</div>
                <div className="text-[11px] text-[#F4EBD9]/50 uppercase tracking-wider font-mono">HEAVY COTTON</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-black text-[#D97706] font-mono">WASHED</div>
                <div className="text-[11px] text-[#F4EBD9]/50 uppercase tracking-wider font-mono">VINTAGE FINISH</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-black text-[#F4EBD9] font-mono">100% RAW</div>
                <div className="text-[11px] text-[#F4EBD9]/50 uppercase tracking-wider font-mono">AUTHENTIC MERCH</div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Right Column: Premium Gatefold Sleeve & Turntable Showcase */}
        <motion.div
          style={{ y: yDisc }}
          className="lg:col-span-5 relative flex flex-col items-center justify-center w-full"
        >
          <div className="relative w-full max-w-[460px]">
            {/* Circular Stamp Badge with Micro-Jitter & Subtle Flicker */}
            <ArchiveStampBadge />

            {/* Main Vault Crate Console Frame */}
            <div
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setIsHovered(true);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') setIsHovered(false);
              }}
              className="relative z-10 w-full bg-gradient-to-b from-[#141414]/95 via-[#0e0e0e]/95 to-[#070707] border border-[#D97706]/35 rounded-2xl p-4 sm:p-5 backdrop-blur-2xl shadow-[0_25px_60px_rgba(0,0,0,0.95),0_0_35px_rgba(217,119,6,0.12)] group"
            >
            {/* Top Subtle Amber Ambient Bloom inside the card */}
            <div className="absolute top-0 right-1/4 w-48 h-32 bg-[#D97706]/10 rounded-full blur-[60px] pointer-events-none" />

            {/* Header: Studio Status & Interactive Prev/Next Controls */}
            <div className="flex items-center justify-between border-b border-[#F4EBD9]/10 pb-3 mb-4 select-none gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span className="text-[10px] font-mono tracking-widest text-[#D97706] uppercase font-bold shrink-0">
                  VAULT SPECIMEN
                </span>
                <span className="text-[9px] font-mono text-[#F4EBD9]/40 tracking-wider truncate">
                  [{activeItem.catNo}]
                </span>
              </div>

              {/* Manual Swipe Prev/Next & Counter */}
              <div className="flex items-center gap-1 bg-black/60 p-1 rounded-full border border-white/10 shrink-0">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={items.length <= 1}
                  aria-label="Previous product"
                  className="p-1 rounded-full text-[#F4EBD9]/70 hover:text-[#121212] hover:bg-[#D97706] disabled:opacity-30 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 text-[10px] font-mono text-[#F4EBD9]/80 tracking-wider">
                  {String(safeIndex + 1).padStart(2, '0')}/{String(items.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={items.length <= 1}
                  aria-label="Next product"
                  className="p-1 rounded-full text-[#F4EBD9]/70 hover:text-[#121212] hover:bg-[#D97706] disabled:opacity-30 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Main Stage: Realistic Gatefold Album Jacket with Pull-Out Vinyl */}
            <div className="relative h-[270px] sm:h-[300px] w-full flex items-center justify-center my-1 select-none overflow-hidden sm:overflow-visible">
              {/* Spinning 12" Vinyl Disc (Sliding out to the right) */}
              <motion.div
                style={{ rotate: vinylRotate }}
                animate={isPlaying ? { rotate: [0, 360] } : false}
                transition={{ repeat: Infinity, duration: 16, ease: 'linear' }}
                onClick={() => setIsPlaying(!isPlaying)}
                title="Click to toggle vinyl playback spin"
                className="absolute right-0 sm:right-2 w-[210px] sm:w-[245px] h-[210px] sm:h-[245px] rounded-full vinyl-grooves shadow-[0_20px_50px_rgba(0,0,0,0.95),0_0_30px_rgba(217,119,6,0.2)] flex items-center justify-center border-4 border-zinc-900 cursor-pointer z-10 hover:brightness-110 transition-all"
              >
                {/* Vinyl Grooves Rings */}
                <div className="absolute inset-2 sm:inset-3 rounded-full border border-zinc-700/30 pointer-events-none" />
                <div className="absolute inset-6 sm:inset-8 rounded-full border border-zinc-700/20 pointer-events-none" />
                <div className="absolute inset-12 sm:inset-16 rounded-full border border-zinc-700/30 pointer-events-none" />
                <div className="absolute inset-20 sm:inset-24 rounded-full border border-zinc-700/20 pointer-events-none" />

                {/* Grooves Light Flare sheen */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/[0.04] to-transparent pointer-events-none" />

                {/* Center Vinyl Label */}
                <div className="relative w-22 h-22 sm:w-26 sm:h-26 rounded-full bg-[#D97706] text-[#121212] p-2 flex flex-col items-center justify-center text-center shadow-inner border-2 border-[#B45309]">
                  <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest leading-none">
                    SALAH SKENA
                  </span>
                  <span className="text-[6px] sm:text-[7px] font-mono tracking-widest mt-0.5">
                    STEREO // 33⅓
                  </span>
                  <div className="w-3.5 h-3.5 rounded-full bg-[#121212] my-1 border border-[#F4EBD9]/40 flex items-center justify-center">
                    <div className="w-1 h-1 rounded-full bg-[#F4EBD9]" />
                  </div>
                  <span className="text-[6px] font-mono uppercase tracking-tight">
                    {activeItem.origin === 'IMPORT' ? 'IMPORT CUT' : 'IN-HOUSE'}
                  </span>
                  <span className="text-[5px] text-zinc-900/80 font-mono">
                    ARCHIVE WAX
                  </span>
                </div>
              </motion.div>

              {/* Swipeable Front Gatefold Album Jacket / Merch Specimen Sleeve */}
              <AnimatePresence mode="sync" custom={direction} initial={false}>
                <motion.div
                  key={activeItem.id}
                  custom={direction}
                  variants={sleeveVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  drag={items.length > 1 ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.45}
                  dragSnapToOrigin
                  whileDrag={{ scale: 0.98 }}
                  onDragStart={() => setIsDragging(true)}
                  onDragEnd={handleSleeveDragEnd}
                  className="absolute left-0 sm:left-2 w-[210px] sm:w-[240px] h-[210px] sm:h-[240px] rounded-sm overflow-hidden shadow-[0_20px_45px_rgba(0,0,0,0.9),0_0_25px_rgba(217,119,6,0.1)] border border-[#F4EBD9]/25 bg-zinc-950 z-20 group/sleeve cursor-grab active:cursor-grabbing touch-pan-y"
                >
                  {/* Left Spine Cardboard Edge */}
                  <div className="absolute left-0 top-0 bottom-0 w-2.5 bg-gradient-to-r from-zinc-800 via-zinc-900 to-transparent border-r border-white/10 z-30 pointer-events-none" />

                  <Image
                    src={activeItem.image}
                    alt={activeItem.title}
                    fill
                    sizes="(max-width: 640px) 210px, 240px"
                    draggable={false}
                    unoptimized={
                      activeItem.image.startsWith('http://') ||
                      activeItem.image.startsWith('data:')
                    }
                    className="object-cover transition-transform duration-700 ease-out group-hover/sleeve:scale-105 select-none pointer-events-none"
                    priority
                  />

                  {/* Clean Film Overlay with subtle vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/30 pointer-events-none" />

                  {/* Top-Right Technical Archival Registration Mark */}
                  <div className="absolute top-2 right-2 text-[9px] font-mono text-[#F4EBD9]/40 tracking-wider pointer-events-none">
                    ⌜ ⌝
                  </div>
                  <div className="absolute bottom-2 left-4 text-[9px] font-mono text-[#F4EBD9]/40 tracking-wider pointer-events-none">
                    ⌞ ⌟
                  </div>

                  {/* Top Obi / Archival Badge */}
                  <div className="absolute top-2.5 left-4 flex flex-col gap-1 items-start pointer-events-none">
                    <span className="bg-[#D97706] text-[#121212] font-black text-[9px] font-mono px-2 py-0.5 uppercase tracking-wider shadow-md rounded-xs">
                      {activeItem.tag}
                    </span>
                  </div>

                  {/* Bottom Jacket Overlay Info */}
                  <div className="absolute bottom-2.5 left-4 right-2.5 flex items-end justify-between pointer-events-none">
                    <div className="pr-1">
                      <p className="text-[9px] font-mono uppercase tracking-widest text-[#D97706] font-semibold">
                        {activeItem.edition}
                      </p>
                      <p className="text-xs font-black text-[#F4EBD9] leading-tight drop-shadow truncate max-w-[155px]">
                        {activeItem.shortName}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Interactive Swipe Dots & Gesture Hint */}
            {items.length > 1 && (
              <div className="flex items-center justify-between gap-3 pt-2 pb-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {items.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectIndex(idx)}
                      aria-label={`Select product ${item.title}`}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        safeIndex === idx
                          ? 'w-6 bg-[#D97706] shadow-[0_0_8px_rgba(217,119,6,0.6)]'
                          : 'w-1.5 bg-[#F4EBD9]/25 hover:bg-[#F4EBD9]/50'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-widest text-[#F4EBD9]/45 shrink-0 select-none">
                  <MoveHorizontal className="w-3 h-3 text-[#D97706]" />
                  <span>{isHovered ? 'PAUSED' : 'SWIPE / 2S'}</span>
                </div>
              </div>
            )}

            {/* Bottom Metadata & Spec Callout Bar */}
            <div className="mt-3 pt-3.5 border-t border-[#F4EBD9]/10">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[9px] font-mono text-[#D97706] uppercase tracking-widest font-semibold mb-0.5">
                    <span className="truncate">{activeItem.spec}</span>
                  </div>
                  <Link href={`/shop/${activeItem.slug}`} className="block group/title">
                    <h3 className="text-sm sm:text-base font-black text-[#F4EBD9] group-hover/title:text-[#D97706] transition-colors leading-snug truncate">
                      {activeItem.title}
                    </h3>
                  </Link>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[9px] font-mono text-[#F4EBD9]/40 uppercase tracking-widest block">
                    Crate Price
                  </span>
                  <span className="text-sm sm:text-base font-black font-mono text-[#D97706]">
                    {activeItem.price}
                  </span>
                </div>
              </div>

              {/* Integrated Turntable Controls & Quick Dig CTA */}
              <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/[0.06]">
                {/* Turntable spin toggle & Equalizer */}
                <div className="flex items-center gap-2.5 bg-black/50 px-3 py-1.5 rounded-full border border-white/10">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="p-1 rounded-full hover:bg-[#D97706]/20 text-[#D97706] transition-colors"
                    aria-label={isPlaying ? 'Pause vinyl spin' : 'Play vinyl spin'}
                    title={isPlaying ? 'Pause turntable' : 'Spin turntable'}
                  >
                    {isPlaying ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-zinc-500" />}
                  </button>

                  {/* Equalizer Frequency Bars */}
                  <div className="flex items-center gap-0.5 h-4 w-14">
                    <span
                      className={`w-1 bg-[#D97706] rounded-full transition-all duration-300 ${isPlaying ? 'h-3.5 animate-[equalizerWave_0.8s_ease-in-out_infinite]' : 'h-1 opacity-30'
                        }`}
                    />
                    <span
                      className={`w-1 bg-[#F4EBD9] rounded-full transition-all duration-300 ${isPlaying ? 'h-2.5 animate-[equalizerWave_1.1s_ease-in-out_infinite_0.2s]' : 'h-1 opacity-30'
                        }`}
                    />
                    <span
                      className={`w-1 bg-[#D97706] rounded-full transition-all duration-300 ${isPlaying ? 'h-4 animate-[equalizerWave_0.9s_ease-in-out_infinite_0.4s]' : 'h-1 opacity-30'
                        }`}
                    />
                    <span
                      className={`w-1 bg-[#F4EBD9] rounded-full transition-all duration-300 ${isPlaying ? 'h-2 animate-[equalizerWave_1.3s_ease-in-out_infinite_0.1s]' : 'h-1 opacity-30'
                        }`}
                    />
                    <span
                      className={`w-1 bg-[#D97706] rounded-full transition-all duration-300 ${isPlaying ? 'h-3 animate-[equalizerWave_0.7s_ease-in-out_infinite_0.3s]' : 'h-1 opacity-30'
                        }`}
                    />
                  </div>

                  <span className="text-[10px] font-mono text-[#F4EBD9]/70 tracking-wider">
                    {isPlaying ? '33⅓ RPM' : 'OFF'}
                  </span>
                </div>

                {/* Inspect Link CTA */}
                <Link
                  href={`/shop/${activeItem.slug}`}
                  className="inline-flex items-center gap-1.5 bg-[#D97706] hover:bg-[#F4EBD9] text-[#121212] font-black text-xs font-mono uppercase tracking-wider px-3.5 py-1.5 rounded-full transition-all duration-300 shadow-[0_0_15px_rgba(217,119,6,0.25)] hover:shadow-[0_0_20px_rgba(244,235,217,0.4)] group/btn"
                >
                  <span>Dig Piece</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                </Link>
              </div>
            </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
