'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Zap, Disc3, Radio, ArrowUpRight, Sparkles } from 'lucide-react';
import BorderBeamLinkCard from '@/components/ui/BorderBeamCard';

const GENRES_KALCER = [
  {
    name: 'Metal',
    title: 'Heavy Metal & Thrash',
    icon: Flame,
    tag: 'BLAST BEATS & BLEACHED PRINTS',
    cat: 'ARC-MTL-01',
    description: 'Double-kick blast fury, distorted Marshall stacks, and weathered 90s world tour graveyard tees.',
    accent: '#D97706',
    border: 'bg-[#D97706]/40',
    bg: 'from-zinc-950 via-zinc-900/90 to-black',
  },
  {
    name: 'Punk',
    title: 'Punk & Hardcore',
    icon: Zap,
    tag: 'DIY ZINE & STAGE DIVES',
    cat: 'ARC-PNK-02',
    description: 'Fast power chords, screenprinted safety-pin aesthetics, raw underground zine attitude and grit.',
    accent: '#EF4444',
    border: 'bg-[#EF4444]/30',
    bg: 'from-zinc-950 via-neutral-900/90 to-black',
  },
  {
    name: 'Grunge',
    title: 'Grunge & Alternative',
    icon: Disc3,
    tag: 'FUZZ PEDALS & ACID WASH',
    cat: 'ARC-GRG-03',
    description: 'Fuzz-soaked drop-D overdrive, moody Pacific Northwest riffs, and authentically faded vintage garments.',
    accent: '#EAB308',
    border: 'bg-[#EAB308]/30',
    bg: 'from-zinc-950 via-stone-900/90 to-black',
  },
  {
    name: 'Classic Rock',
    title: 'Classic & Psychedelic',
    icon: Radio,
    tag: 'TUBE AMPS & 180G WAX',
    cat: 'ARC-RCK-04',
    description: 'Analog tape fidelity, prism light shows, Abbey Road pedigree, and holy grail 1970s concert merch.',
    accent: '#F59E0B',
    border: 'bg-[#F59E0B]/30',
    bg: 'from-zinc-950 via-zinc-900/90 to-black',
  },
  {
    name: 'Indie',
    title: 'Indie & Post-Punk',
    icon: Sparkles,
    tag: 'JANGLE REVERB & DIY CASSETTE',
    cat: 'ARC-IND-05',
    description: 'Jangle melodies, chorus pedal swirls, nostalgic cassette tape warmth, and authentic underground indie revival.',
    accent: '#38BDF8',
    border: 'bg-[#38BDF8]/30',
    bg: 'from-zinc-950 via-slate-900/90 to-black',
  },
];

export default function GenresKalcer() {
  return (
    <section className="relative px-4 sm:px-6 lg:px-8 py-20 lg:py-28 max-w-7xl mx-auto w-full">
      {/* Header with Archival Index styling */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b border-[#F4EBD9]/10 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.3em] text-[#D97706] mb-3">
            <span className="w-2 h-2 bg-[#D97706]" />
            <span>Sound Spectrum Archive</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#F4EBD9] tracking-tight">
            Curated by Movement.
          </h2>
        </div>
        <p className="text-sm text-[#F4EBD9]/60 max-w-md font-sans">
          Select your sonic frequency. Each crate category is cataloged with authentic provenance, certified vintage wash, and analog fidelity.
        </p>
      </div>

      {/* Grid of Culture Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
        {GENRES_KALCER.map((genre, index) => {
          const Icon = genre.icon;
          return (
            <motion.div
              key={genre.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="group relative h-full"
            >
              <BorderBeamLinkCard
                href={`/shop?genre=${encodeURIComponent(genre.name)}`}
                accent={genre.accent}
                borderBgClass={genre.border}
                linkClassName="relative z-10 block h-full p-[1px] overflow-hidden shadow-lg transition-all duration-500"
                innerClassName={`relative z-10 h-full p-6 sm:p-7 bg-[#121212] bg-gradient-to-b ${genre.bg} overflow-hidden`}
                beamSize={720}
              >
                  {/* Subtle Vinyl Grooves Ring Background on Hover */}
                  <div className="absolute -bottom-16 -right-16 w-44 h-44 rounded-full border border-white/5 opacity-40 group-hover:opacity-100 group-hover:scale-125 transition-all duration-700 pointer-events-none" />
                  <div className="absolute -bottom-24 -right-24 w-60 h-60 rounded-full border border-white/5 opacity-20 group-hover:opacity-60 transition-all duration-700 pointer-events-none" />

                  {/* Top Bar: Catalog No & Icon */}
                  <div className="flex items-center justify-between mb-8">
                    <span className="font-mono text-[10px] tracking-widest text-[#F4EBD9]/40 group-hover:text-[#D97706] transition-colors">
                      {genre.cat}
                    </span>
                    <div className="w-10 h-10 rounded-sm bg-black/60 border border-[#F4EBD9]/15 flex items-center justify-center text-[#F4EBD9] group-hover:text-[#121212] group-hover:bg-[#D97706] transition-all duration-300">
                      <Icon className="w-5 h-5 transition-transform group-hover:scale-110" />
                    </div>
                  </div>

                  {/* Tag */}
                  <div className="text-[10px] font-mono tracking-widest text-[#D97706] uppercase mb-2">
                    {genre.tag}
                  </div>

                  {/* Genre Name */}
                  <h3 className="text-xl sm:text-2xl font-black text-[#F4EBD9] mb-3 group-hover:text-[#D97706] transition-colors">
                    {genre.title}
                  </h3>

                  {/* Description */}
                  <p className="text-xs text-[#F4EBD9]/65 leading-relaxed font-sans mb-8">
                    {genre.description}
                  </p>

                  {/* Bottom Action Indicator */}
                  <div className="pt-4 border-t border-[#F4EBD9]/10 flex items-center justify-between text-xs font-mono tracking-widest text-[#F4EBD9]/70 group-hover:text-[#F4EBD9]">
                    <span className="uppercase text-[11px]">Dig {genre.name} Crate</span>
                    <ArrowUpRight className="w-4 h-4 text-[#D97706] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </div>
              </BorderBeamLinkCard>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
