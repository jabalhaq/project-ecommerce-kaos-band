'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface BorderBeamLayerProps {
  accent: string;
  showDimTrack?: boolean;
  size?: number;
}

/** Renders a centered, continuously rotating conic-gradient light beam layer. */
export function BorderBeamLayer({
  accent,
  showDimTrack = false,
  size = 960,
}: BorderBeamLayerProps) {
  const trackBase = showDimTrack ? `${accent}22` : 'transparent';

  return (
    <div className="relative w-full h-full overflow-hidden flex items-center justify-center">
      <motion.div
        aria-hidden="true"
        animate={{ rotate: 360 }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
        className="shrink-0"
        style={{
          width: size,
          height: size,
          background: `conic-gradient(from 0deg, ${trackBase} 0deg 200deg, ${accent}66 245deg, ${accent} 325deg, #FFF7ED 348deg, ${accent} 357deg, ${trackBase} 360deg)`,
        }}
      />
    </div>
  );
}

interface BorderBeamLinkCardProps {
  href: string;
  accent?: string;
  borderBgClass?: string;
  innerClassName?: string;
  linkClassName?: string;
  beamSize?: number;
  children: React.ReactNode;
}

/** Interactive link card with static 1px border at rest and a rotating accent border beam on hover. */
export default function BorderBeamLinkCard({
  href,
  accent = '#D97706',
  borderBgClass = 'bg-[#F4EBD9]/15',
  innerClassName = 'relative z-10 flex flex-col h-full bg-[#141414] overflow-hidden',
  linkClassName = 'relative z-10 flex flex-col h-full p-[1px] overflow-hidden shadow-lg transition-all duration-500',
  beamSize = 960,
  children,
}: BorderBeamLinkCardProps) {
  return (
    <>
      {/* Soft Synced Outer Glow Beam on Hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[2px] opacity-0 group-hover:opacity-80 blur-[8px] transition-opacity duration-500"
      >
        <BorderBeamLayer accent={accent} size={beamSize} />
      </div>

      <Link href={href} className={`${linkClassName} ${borderBgClass}`}>
        {/* Rotating 1px Border Beam Layer (visible on hover) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#101010] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        >
          <BorderBeamLayer accent={accent} showDimTrack={true} size={beamSize} />
        </div>

        {/* Inner Card Surface */}
        <div className={innerClassName}>{children}</div>
      </Link>
    </>
  );
}
