'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Disc3, ArrowUpRight, Flame, ShieldCheck, Tag, ArrowRight } from 'lucide-react';
import ScrollTaperSection from '@/components/home/ScrollTaperSection';
import BorderBeamLinkCard from '@/components/ui/BorderBeamCard';

interface ProductItem {
  id: string;
  slug: string;
  title?: string | null;
  name?: string | null;
  base_price?: number;
  price?: number;
  origin_type?: 'IMPORT' | 'IN_HOUSE' | string;
  genre?: { name: string } | null;
  product_images?: { image_url: string }[] | null;
  images?: string[] | null;
  description?: string | null;
}

interface FeaturedKalcerProps {
  products: ProductItem[];
}

// Fallback curated showcase items if the database has not been seeded yet
const CURATED_ARCHIVE_ITEMS: ProductItem[] = [
  {
    id: 'curated-01',
    slug: 'midnight-ravens-world-tour-94-tee',
    title: "Midnight Ravens '94 World Tour Heavyweight Tee",
    base_price: 385000,
    origin_type: 'IMPORT',
    genre: { name: 'Metal' },
    product_images: [{ image_url: '/images/merch/midnight-ravens-tee.jpg' }],
    description: '240 GSM vintage washed black heavy cotton with skull & raven tour graphic, cracked screenprint.',
  },
  {
    id: 'curated-02',
    slug: 'black-velvet-revolution-first-pressing-vinyl',
    title: 'Black Velvet Revolution: The Nocturnal Hours (180g Wax)',
    base_price: 495000,
    origin_type: 'IMPORT',
    genre: { name: 'Classic Rock' },
    product_images: [{ image_url: '/images/merch/black-velvet-vinyl.jpg' }],
    description: 'Gatefold double-LP first pressing on 180-gram audiophile black vinyl cut from original master tapes.',
  },
  {
    id: 'curated-03',
    slug: 'static-wraith-feed-the-noise-grunge-tee',
    title: 'Static Wraith "Feed The Noise" Acid-Wash Tee',
    base_price: 360000,
    origin_type: 'IN_HOUSE',
    genre: { name: 'Grunge' },
    product_images: [{ image_url: '/images/merch/static-wraith-tee.jpg' }],
    description: 'Faded olive charcoal wash with 90s distressed grunge artwork, pre-shrunk boxy streetwear cut.',
  },
  {
    id: 'curated-04',
    slug: 'prism-classic-rock-tour-76-distressed-tee',
    title: 'Prism Mystic US Tour 1976 Single-Stitch Tee',
    base_price: 395000,
    origin_type: 'IMPORT',
    genre: { name: 'Classic Rock' },
    product_images: [{ image_url: '/images/merch/prism-tour-tee.jpg' }],
    description: 'Golden prism psychedelic illustration, single-needle sleeve hems on washed carbon black.',
  },
];

function formatIDR(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

export default function FeaturedKalcer({ products }: FeaturedKalcerProps) {
  // Use real database products if present, else fall back to our authentic curated drops
  const displayItems = products && products.length > 0 ? products : CURATED_ARCHIVE_ITEMS;
  const isCuratedFallback = !products || products.length === 0;

  return (
    <ScrollTaperSection
      containerClassName="bg-[#0e0e0e] border border-[#F4EBD9]/10 p-6 sm:p-10 lg:p-14 shadow-2xl"
      offset={['end end', 'end 0.15']}
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.3em] text-[#D97706] mb-3">
            <Disc3 className="w-4 h-4 animate-spin-slow" />
            <span>Vault Crate Spotlight</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#F4EBD9] tracking-tight">
            Latest Heavyweight Drops.
          </h2>
          {isCuratedFallback && (
            <p className="text-xs font-mono text-[#D97706] mt-2">
              CURATED ARCHIVAL SPOTLIGHT // READY TO DISPATCH
            </p>
          )}
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-[0.2em] text-[#D97706] hover:text-[#F4EBD9] transition-colors group"
        >
          <span>View Complete Catalog ({displayItems.length}+ Records & Merch)</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      {/* Grid of Products */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {displayItems.map((item, index) => {
          const itemTitle = item.title || item.name || 'Archival Product';
          const itemPrice = item.base_price || item.price || 0;
          const imageUrl =
            item.product_images?.[0]?.image_url ||
            item.images?.[0] ||
            '/images/merch/midnight-ravens-tee.jpg';
          const originLabel = item.origin_type || 'IMPORT';
          const genreLabel = item.genre?.name || 'Heavy Sound';

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              className="group relative h-full"
            >
              <BorderBeamLinkCard href={`/shop/${item.slug}`}>
                {/* Image Frame */}
                <div className="relative aspect-square w-full bg-zinc-950 overflow-hidden">
                  <Image
                    src={imageUrl}
                    alt={itemTitle}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
                    <span className="bg-[#D97706] text-[#121212] font-black text-[10px] font-mono px-2 py-0.5 uppercase tracking-wider shadow-md">
                      {originLabel}
                    </span>
                    <span className="bg-black/75 backdrop-blur-sm text-[#F4EBD9] border border-white/10 text-[9px] font-mono px-2 py-0.5 uppercase tracking-wider">
                      {genreLabel}
                    </span>
                  </div>

                  {/* Quick View Corner Hover Icon */}
                  <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/70 border border-white/15 flex items-center justify-center text-[#F4EBD9] opacity-0 group-hover:opacity-100 group-hover:bg-[#D97706] group-hover:text-[#121212] transition-all duration-300">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>

                {/* Info Container */}
                <div className="p-5 flex flex-col justify-between flex-1">
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#D97706] tracking-widest uppercase mb-1.5">
                      <span>CAT. NO. 0{index + 1}</span>
                      <span>AUTHENTIC</span>
                    </div>

                    <h3 className="font-bold text-base text-[#F4EBD9] group-hover:text-[#D97706] transition-colors line-clamp-2 leading-snug">
                      {itemTitle}
                    </h3>

                    {item.description && (
                      <p className="text-xs text-[#F4EBD9]/60 line-clamp-2 mt-2 font-sans">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {/* Price & Action */}
                  <div className="pt-4 mt-4 border-t border-[#F4EBD9]/10 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-[#F4EBD9]/40 uppercase tracking-widest block">
                        Crate Price
                      </span>
                      <span className="text-sm sm:text-base font-black font-mono text-[#D97706]">
                        {formatIDR(itemPrice)}
                      </span>
                    </div>

                    <span className="text-xs font-mono tracking-wider uppercase text-[#F4EBD9]/70 group-hover:text-[#D97706] kalcer-highlight transition-colors flex items-center gap-1">
                      <span>Dig In</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </BorderBeamLinkCard>
            </motion.div>
          );
        })}
      </div>
    </ScrollTaperSection>
  );
}
