'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface SalahSkenaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  className?: string;
}

export default function SalahSkenaLogo({
  size = 'md',
  showSubtitle = true,
  className = '',
}: SalahSkenaLogoProps) {
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  const iconDimension = isSm ? 'w-6 h-6' : isLg ? 'w-10 h-10' : 'w-7 h-7 sm:w-8 sm:h-8';
  const titleTextSize = isSm
    ? 'text-base font-black'
    : isLg
    ? 'text-2xl sm:text-3xl font-black'
    : 'text-lg sm:text-xl font-black';

  return (
    <div className={`flex items-center gap-2.5 sm:gap-3 group select-none ${className}`}>
      {/* ── Emblem: Animated Grooved Vinyl & Sound Needle Crosshair ── */}
      <div className={`relative ${iconDimension} shrink-0 flex items-center justify-center`}>
        {/* Ambient Glowing Aura */}
        <div className="absolute inset-0 rounded-full bg-[#D97706]/20 blur-md group-hover:bg-[#D97706]/40 transition-all duration-500 animate-pulse" />

        {/* Outer Rotating Vinyl Ring with Grooves */}
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full text-[#D97706] transition-transform duration-700 ease-out group-hover:rotate-180 group-hover:scale-105 drop-shadow-[0_0_8px_rgba(217,119,6,0.5)]"
        >
          {/* Outer Record Rim */}
          <circle cx="50" cy="50" r="46" fill="#121212" stroke="#D97706" strokeWidth="4" />
          
          {/* Micro Vinyl Sound Grooves */}
          <circle cx="50" cy="50" r="38" fill="none" stroke="#F4EBD9" strokeOpacity="0.2" strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="50" cy="50" r="30" fill="none" stroke="#F4EBD9" strokeOpacity="0.15" strokeWidth="1.5" />
          <circle cx="50" cy="50" r="23" fill="none" stroke="#D97706" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="4 2" />
          
          {/* Center Amber Record Label */}
          <circle cx="50" cy="50" r="16" fill="#D97706" />

          {/* Center Spindle Hole */}
          <circle cx="50" cy="50" r="5" fill="#121212" stroke="#F4EBD9" strokeWidth="1" />

          {/* Subtle Stylized Crosshair / Audio Needle Notch */}
          <line x1="50" y1="4" x2="50" y2="12" stroke="#F4EBD9" strokeWidth="2" strokeLinecap="round" />
          <line x1="50" y1="88" x2="50" y2="96" stroke="#F4EBD9" strokeWidth="2" strokeLinecap="round" />
          <line x1="4" y1="50" x2="12" y2="50" stroke="#F4EBD9" strokeWidth="2" strokeLinecap="round" />
          <line x1="88" y1="50" x2="96" y2="50" stroke="#F4EBD9" strokeWidth="2" strokeLinecap="round" />
        </svg>

        {/* Center Glowing Needle Dot */}
        <span className="absolute w-1 h-1 rounded-full bg-[#F4EBD9] pointer-events-none group-hover:scale-150 transition-transform duration-300" />
      </div>

      {/* ── Brand Typography: SALAH SKENA with Shimmer Animation ── */}
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5">
          <span
            className={`${titleTextSize} tracking-wider text-[#F4EBD9] group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-[#F4EBD9] group-hover:via-[#D97706] group-hover:to-[#F59E0B] transition-all duration-500`}
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            SALAH SKENA
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] group-hover:scale-125 group-hover:shadow-[0_0_8px_#D97706] transition-all duration-300" />
        </div>

        {showSubtitle && (
          <div className="flex items-center gap-1.5 -mt-0.5">
            <span className="text-[8px] font-mono tracking-[0.25em] text-[#D97706] uppercase font-semibold">
              ARCHIVE // 33⅓ RPM
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
