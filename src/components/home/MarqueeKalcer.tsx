'use client';

import React from 'react';
import { Disc3, Flame, Zap, Radio, Sparkles, ShieldCheck } from 'lucide-react';

const ITEMS = [
  { text: 'HEAVYWEIGHT 240 GSM VINTAGE WASH', icon: Flame },
  { text: 'OFFICIAL & ARCHIVAL TOUR MERCH', icon: ShieldCheck },
  { text: 'ORIGINAL MASTER ANALOG WAX', icon: Disc3 },
  { text: 'SINGLE-STITCH VINTAGE DETAILS', icon: Zap },
  { text: 'CURATED FIRST-PRESSING VINYL', icon: Radio },
  { text: 'AGED VINTAGE SCREENPRINTS', icon: Sparkles },
];

export default function MarqueeKalcer() {
  return (
    <div className="relative w-full bg-[#161616] border-y border-[#D97706]/25 py-3.5 overflow-hidden select-none">
      <div className="animate-marquee flex items-center gap-12 whitespace-nowrap">
        {/* First Loop */}
        {ITEMS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={`item-1-${idx}`} className="flex items-center gap-4 text-[#F4EBD9]/85">
              <Icon className="w-4 h-4 text-[#D97706] animate-spin-slow shrink-0" />
              <span className="font-mono text-xs sm:text-sm uppercase tracking-[0.25em] font-semibold">
                {item.text}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]/40" />
            </div>
          );
        })}

        {/* Second Loop for seamless infinite scroll */}
        {ITEMS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={`item-2-${idx}`} className="flex items-center gap-4 text-[#F4EBD9]/85">
              <Icon className="w-4 h-4 text-[#D97706] animate-spin-slow shrink-0" />
              <span className="font-mono text-xs sm:text-sm uppercase tracking-[0.25em] font-semibold">
                {item.text}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]/40" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
