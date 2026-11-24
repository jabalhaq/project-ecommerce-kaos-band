'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowUpRight, Flame, Zap, Disc3, Radio, ArrowRight, ShieldCheck } from 'lucide-react';

export interface ShopProductProps {
  id: string;
  slug: string;
  title?: string | null;
  name?: string | null;
  base_price?: number;
  price?: number;
  origin_type?: 'IMPORT' | 'IN_HOUSE' | string | null;
  genre?: { name: string; slug?: string } | null;
  product_images?: { image_url: string }[] | null;
  images?: string[] | null;
  description?: string | null;
  index: number;
}

function formatIDR(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

function getGenreIcon(genreName?: string) {
  const g = genreName?.toLowerCase() || '';
  if (g.includes('metal') || g.includes('thrash')) return Flame;
  if (g.includes('punk') || g.includes('hardcore')) return Zap;
  if (g.includes('grunge') || g.includes('alt')) return Disc3;
  return Radio;
}

export default function ShopProductCard({
  slug,
  title,
  name,
  base_price,
  price,
  origin_type,
  genre,
  product_images,
  images,
  description,
  index,
}: ShopProductProps) {
  const displayTitle = title || name || 'Archival Merch Item';
  const displayPrice = base_price || price || 0;
  const imageUrl =
    product_images?.[0]?.image_url ||
    images?.[0] ||
    '/images/merch/midnight-ravens-tee.jpg';
  const genreName = genre?.name || 'Heavy Sound';
  const GenreIcon = getGenreIcon(genreName);
  const isImport = origin_type === 'IMPORT';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: (index % 6) * 0.06 }}
      className="h-full"
    >
      <Link
        href={`/shop/${slug}`}
        className="group flex flex-col h-full bg-[#141414] border border-[#F4EBD9]/15 hover:border-[#D97706] transition-all duration-500 overflow-hidden shadow-lg hover:shadow-[0_0_35px_rgba(217,119,6,0.18)]"
      >
        {/* Image Container with Zoom & Vignette */}
        <div className="relative aspect-square w-full bg-zinc-950 overflow-hidden">
          <Image
            src={imageUrl}
            alt={displayTitle}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />

          {/* Vignette Shadow */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30 pointer-events-none" />

          {/* Badges on Image */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
            <span
              className={`text-[10px] font-mono font-black px-2 py-0.5 uppercase tracking-wider shadow-md ${
                isImport
                  ? 'bg-[#D97706] text-[#121212]'
                  : 'bg-[#F4EBD9] text-[#121212]'
              }`}
            >
              {origin_type || 'ARCHIVE'}
            </span>
            <div className="inline-flex items-center gap-1 bg-black/75 backdrop-blur-sm text-[#F4EBD9] border border-white/10 text-[9px] font-mono px-2 py-0.5 uppercase tracking-wider">
              <GenreIcon className="w-3 h-3 text-[#D97706]" />
              <span>{genreName}</span>
            </div>
          </div>

          {/* Catalog Index Stamp */}
          <div className="absolute bottom-3 left-3 font-mono text-[9px] tracking-widest text-[#F4EBD9]/50 uppercase">
            ARC // {String(index + 1).padStart(3, '0')}
          </div>

          {/* Hover Arrow Icon */}
          <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/70 border border-white/15 flex items-center justify-center text-[#F4EBD9] opacity-0 group-hover:opacity-100 group-hover:bg-[#D97706] group-hover:text-[#121212] transition-all duration-300">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

        {/* Content Section */}
        <div className="p-5 flex flex-col justify-between flex-1">
          <div>
            <div className="flex items-center justify-between text-[10px] font-mono text-[#D97706] tracking-widest uppercase mb-1.5">
              <span>240 GSM / 180G WAX</span>
              <span>CERTIFIED</span>
            </div>

            <h3 className="font-bold text-base text-[#F4EBD9] group-hover:text-[#D97706] transition-colors line-clamp-2 leading-snug">
              {displayTitle}
            </h3>

            {description && (
              <p className="text-xs text-[#F4EBD9]/60 line-clamp-2 mt-2 font-sans">
                {description}
              </p>
            )}
          </div>

          {/* Pricing & Callout */}
          <div className="pt-4 mt-4 border-t border-[#F4EBD9]/10 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono text-[#F4EBD9]/40 uppercase tracking-widest block">
                Crate Value
              </span>
              <span className="text-base font-black font-mono text-[#D97706]">
                {formatIDR(displayPrice)}
              </span>
            </div>

            <span className="text-xs font-mono tracking-wider uppercase text-[#F4EBD9]/70 group-hover:text-[#D97706] kalcer-highlight transition-colors flex items-center gap-1">
              <span>Dig In</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
