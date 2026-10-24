'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Disc3, Volume2, VolumeX, Sparkles, ArrowUpRight, Flame, Layers } from 'lucide-react';

export default function HeroKalcer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);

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

        {/* Right Column: Interactive Vinyl Turntable & Merch Spotlight */}
        <motion.div
          style={{ y: yDisc }}
          className="lg:col-span-5 relative flex flex-col items-center justify-center"
        >
          {/* Turntable / Sleeve Container */}
          <div className="relative w-full max-w-[420px] aspect-square flex items-center justify-center">
            {/* Spinning Vinyl Record Disc */}
            <motion.div
              style={{ rotate: vinylRotate }}
              animate={isPlaying ? { rotate: [0, 360] } : false}
              transition={{ repeat: Infinity, duration: 16, ease: 'linear' }}
              className="absolute w-[320px] sm:w-[380px] h-[320px] sm:h-[380px] rounded-full vinyl-grooves shadow-[0_20px_60px_rgba(0,0,0,0.9),0_0_40px_rgba(217,119,6,0.15)] flex items-center justify-center border-4 border-zinc-900 cursor-pointer"
              onClick={() => setIsPlaying(!isPlaying)}
              title="Click to toggle vinyl spin"
            >
              {/* Record Grooves Overlay */}
              <div className="absolute inset-3 rounded-full border border-zinc-700/30" />
              <div className="absolute inset-8 rounded-full border border-zinc-700/20" />
              <div className="absolute inset-16 rounded-full border border-zinc-700/30" />
              <div className="absolute inset-24 rounded-full border border-zinc-700/20" />
              <div className="absolute inset-32 rounded-full border border-zinc-700/40" />

              {/* Center Vinyl Label */}
              <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#D97706] text-[#121212] p-2 flex flex-col items-center justify-center text-center shadow-inner border-2 border-[#B45309]">
                <span className="text-[9px] font-black uppercase tracking-widest leading-none">THE VINYL CRATE</span>
                <span className="text-[7px] font-mono tracking-widest mt-0.5">STEREO // 33⅓</span>
                <div className="w-4 h-4 rounded-full bg-[#121212] my-1 border border-[#F4EBD9]/40 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#F4EBD9]" />
                </div>
                <span className="text-[7px] font-mono uppercase tracking-tight">SIDE A • FIRST CUT</span>
                <span className="text-[6px] text-zinc-900/80 font-mono mt-0.5">MADE IN ARCHIVE</span>
              </div>
            </motion.div>

            {/* Front Floating Album Sleeve Mockup */}
            <motion.div
              initial={{ x: 60, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative z-20 w-[240px] sm:w-[270px] aspect-square rounded-sm overflow-hidden shadow-2xl border border-[#F4EBD9]/20 bg-zinc-950 group -translate-x-8 translate-y-6"
            >
              <Image
                src="/images/merch/midnight-ravens-tee.jpg"
                alt="Midnight Ravens Vintage Tour Tee"
                fill
                sizes="(max-width: 768px) 240px, 270px"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                priority
              />

              {/* Distressed Sleeve Corner Badge */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none" />

              <div className="absolute top-2.5 left-2.5 bg-black/80 border border-[#D97706]/40 px-2 py-0.5 text-[9px] font-mono text-[#D97706] tracking-wider uppercase backdrop-blur-sm">
                SERIES 01 // CRATE
              </div>

              <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-end justify-between">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-widest text-[#D97706]">Tour Edition</p>
                  <p className="text-xs font-bold text-[#F4EBD9] leading-tight">Midnight Ravens '94</p>
                </div>
                <span className="text-[10px] font-mono text-[#F4EBD9]/80 bg-zinc-900/90 px-2 py-0.5 border border-[#F4EBD9]/15">
                  Rp 385.000
                </span>
              </div>
            </motion.div>
          </div>

          {/* Interactive Player Needle & Equalizer Controls */}
          <div className="mt-8 flex items-center gap-4 bg-zinc-900/90 border border-[#F4EBD9]/15 px-4 py-2.5 backdrop-blur-md">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-1.5 rounded-full hover:bg-[#D97706]/20 text-[#D97706] transition-colors"
              aria-label={isPlaying ? 'Pause vinyl spin' : 'Play vinyl spin'}
            >
              {isPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
            </button>

            {/* Audio Waveform Bars Simulation */}
            <div className="flex items-center gap-1 h-5 w-20">
              <span
                className={`w-1 bg-[#D97706] transition-all duration-300 ${
                  isPlaying ? 'h-4 animate-[equalizerWave_0.8s_ease-in-out_infinite]' : 'h-1.5 opacity-40'
                }`}
              />
              <span
                className={`w-1 bg-[#F4EBD9] transition-all duration-300 ${
                  isPlaying ? 'h-3 animate-[equalizerWave_1.1s_ease-in-out_infinite_0.2s]' : 'h-1.5 opacity-40'
                }`}
              />
              <span
                className={`w-1 bg-[#D97706] transition-all duration-300 ${
                  isPlaying ? 'h-5 animate-[equalizerWave_0.9s_ease-in-out_infinite_0.4s]' : 'h-1.5 opacity-40'
                }`}
              />
              <span
                className={`w-1 bg-[#F4EBD9] transition-all duration-300 ${
                  isPlaying ? 'h-3 animate-[equalizerWave_1.3s_ease-in-out_infinite_0.1s]' : 'h-1.5 opacity-40'
                }`}
              />
              <span
                className={`w-1 bg-[#D97706] transition-all duration-300 ${
                  isPlaying ? 'h-4 animate-[equalizerWave_0.7s_ease-in-out_infinite_0.3s]' : 'h-1.5 opacity-40'
                }`}
              />
            </div>

            <div className="text-[11px] font-mono text-[#F4EBD9]/80 pl-2 border-l border-[#F4EBD9]/15">
              <span>{isPlaying ? 'TURNTABLE: 33⅓ RPM' : 'CRATE PAUSED'}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
