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
        <motion.div style={{ y: yText }} className="lg:col-span-7 space-y-8">
          {/* Tag Pill */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 px-3.5 py-1.5 border border-[#D97706]/40 bg-[#D97706]/10 text-[#D97706] text-xs font-mono uppercase tracking-[0.25em]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Curated Band Merch & First-Press Vinyl</span>
          </motion.div>

          {/* Main Title */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="space-y-2"
          >
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-[#F4EBD9] leading-[1.08] tracking-tight">
              RAW MERCH FOR <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#F4EBD9]">
                ANALOG SOULS.
              </span>
            </h1>
            <p className="text-sm font-mono tracking-widest text-[#D97706] uppercase pt-1">
              EST. 1994 // HEAVYWEIGHT 240 GSM // RAW SCREENPRINTS
            </p>
          </motion.div>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-base sm:text-lg text-[#F4EBD9]/75 max-w-xl leading-relaxed font-sans"
          >
            A temple for true audio devotees and underground disciples. Featuring museum-grade vintage washed band tees, single-stitch cuts, and pristine analog vinyl pressings from the legends that tore the speakers apart.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-wrap items-center gap-4 pt-2"
          >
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
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="pt-6 border-t border-[#F4EBD9]/10 grid grid-cols-3 gap-4 max-w-lg"
          >
            <div>
              <div className="text-xl sm:text-2xl font-black text-[#F4EBD9] font-mono">240 GSM</div>
              <div className="text-[11px] text-[#F4EBD9]/50 uppercase tracking-wider font-mono">Heavy Cotton</div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-[#D97706] font-mono">33⅓ RPM</div>
              <div className="text-[11px] text-[#F4EBD9]/50 uppercase tracking-wider font-mono">Analog Wax</div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-[#F4EBD9] font-mono">100% RAW</div>
              <div className="text-[11px] text-[#F4EBD9]/50 uppercase tracking-wider font-mono">Authentic Merch</div>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Column: Premium Gatefold Sleeve & Turntable Showcase */}
        <motion.div
          style={{ y: yDisc }}
          className="lg:col-span-5 relative flex flex-col items-center justify-center w-full"
        >
          {/* Main Vault Crate Console Frame */}
          <div
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') setIsHovered(true);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') setIsHovered(false);
            }}
            className="relative w-full max-w-[460px] bg-gradient-to-b from-[#141414]/95 via-[#0e0e0e]/95 to-[#070707] border border-[#D97706]/35 rounded-2xl p-4 sm:p-5 backdrop-blur-2xl shadow-[0_25px_60px_rgba(0,0,0,0.95),0_0_35px_rgba(217,119,6,0.12)] group"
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
        </motion.div>
      </div>
    </section>
  );
}
