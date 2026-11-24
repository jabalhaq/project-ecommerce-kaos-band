'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Disc3, ShieldCheck, Layers, Radio, Check, ArrowRight } from 'lucide-react';

export default function ManifestoKalcer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
    }
  };

  return (
    <section className="relative px-4 sm:px-6 lg:px-8 py-20 lg:py-28 max-w-7xl mx-auto w-full border-t border-[#F4EBD9]/10">
      {/* Editorial Banner */}
      <div className="bg-[#141414] border border-[#F4EBD9]/15 p-8 sm:p-12 lg:p-16 relative overflow-hidden shadow-2xl">
        {/* Ambient Amber Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#D97706]/10 rounded-full blur-[100px] pointer-events-none" />

        {/* Top Stamp */}
        <div className="flex items-center justify-between border-b border-[#F4EBD9]/10 pb-6 mb-10">
          <div className="flex items-center gap-3">
            <Disc3 className="w-5 h-5 text-[#D97706] animate-spin-slow" />
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#D97706]">
              SALAH SKENA CODE // MANIFESTO
            </span>
          </div>
          <span className="font-mono text-xs text-[#F4EBD9]/40 tracking-widest hidden sm:inline">
            EST. 1994 • BANDUNG // JAKARTA // TOKYO
          </span>
        </div>

        {/* Manifesto Big Text */}
        <div className="max-w-3xl mb-14">
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-[#F4EBD9] leading-tight mb-6">
            Against disposable fast-fashion. For sound you can hold in your hands.
          </h2>
          <p className="text-sm sm:text-base text-[#F4EBD9]/70 leading-relaxed font-sans">
            Every garment in our crate is crafted from heavyweight 240 GSM combed cotton, custom-washed with an artisanal enzyme treatment to reproduce the authentic hand-feel of vintage 90s tour tees. Every vinyl is pressed on heavy 180-gram virgin wax for sonic immortality.
          </p>
        </div>

        {/* 3 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-14">
          <div className="border-t border-[#D97706]/30 pt-6">
            <div className="w-10 h-10 rounded-sm bg-zinc-900 border border-[#F4EBD9]/20 flex items-center justify-center text-[#D97706] mb-4">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-black text-[#F4EBD9] mb-2 font-mono uppercase">
              240 GSM Heavy Cotton
            </h3>
            <p className="text-xs text-[#F4EBD9]/60 leading-relaxed">
              Boxy streetwear drape, vintage single-stitch hems, pre-shrunk so your tee preserves its authentic silhouette for decades.
            </p>
          </div>

          <div className="border-t border-[#D97706]/30 pt-6">
            <div className="w-10 h-10 rounded-sm bg-zinc-900 border border-[#F4EBD9]/20 flex items-center justify-center text-[#D97706] mb-4">
              <Disc3 className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-black text-[#F4EBD9] mb-2 font-mono uppercase">
              180g Mastered Wax
            </h3>
            <p className="text-xs text-[#F4EBD9]/60 leading-relaxed">
              Cut from analog master recordings with full dynamic range. Crackles, warmth, and raw sonic frequency intact.
            </p>
          </div>

          <div className="border-t border-[#D97706]/30 pt-6">
            <div className="w-10 h-10 rounded-sm bg-zinc-900 border border-[#F4EBD9]/20 flex items-center justify-center text-[#D97706] mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-black text-[#F4EBD9] mb-2 font-mono uppercase">
              Crate Vault Protection
            </h3>
            <p className="text-xs text-[#F4EBD9]/60 leading-relaxed">
              Packed inside custom rigid corrugated vinyl crates and antistatic archival sleeves. Built to survive worldwide transit.
            </p>
          </div>
        </div>

        {/* Secret Drop Club Newsletter Box */}
        <div className="border border-[#D97706]/40 bg-black/60 p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-6 backdrop-blur-sm">
          <div className="max-w-xl text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-[#D97706] mb-1">
              <Radio className="w-3.5 h-3.5" />
              <span>Midnight Drop Frequency</span>
            </div>
            <h4 className="text-xl font-black text-[#F4EBD9] mb-1">
              Join The Salah Skena Underground Society
            </h4>
            <p className="text-xs text-[#F4EBD9]/65">
              Receive early-bird access to holy grail deadstock tees and limited-edition 1st press vinyl before public restocks.
            </p>
          </div>

          {subscribed ? (
            <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-wider bg-emerald-950/40 border border-emerald-500/30 px-6 py-3.5">
              <Check className="w-4 h-4" />
              <span>You are locked into the crate frequency.</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex w-full sm:w-auto items-stretch gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@domain.com"
                required
                className="bg-[#0f0f0f] border border-[#F4EBD9]/20 text-[#F4EBD9] px-4 py-3 text-xs font-mono focus:border-[#D97706] outline-none min-w-[240px]"
              />
              <button
                type="submit"
                className="bg-[#D97706] hover:bg-[#F4EBD9] text-[#121212] font-black text-xs font-mono uppercase tracking-widest px-6 py-3 transition-colors shrink-0 flex items-center gap-2"
              >
                <span>Subscribe</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
