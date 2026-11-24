'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Search,
  X,
  SlidersHorizontal,
  Flame,
  Zap,
  Disc3,
  Radio,
  Sparkles,
  Music,
  ArrowUpDown,
  RotateCcw,
} from 'lucide-react';

interface ShopFilterBarProps {
  currentGenre?: string;
  currentOrigin?: string;
  currentSearch?: string;
  currentSort?: string;
  totalResults: number;
}

const GENRES = [
  { label: 'All Subcultures', slug: '', icon: Sparkles },
  { label: 'Heavy Metal', slug: 'metal', icon: Flame },
  { label: 'Punk & HC', slug: 'punk', icon: Zap },
  { label: 'Grunge', slug: 'grunge', icon: Disc3 },
  { label: 'Classic Rock', slug: 'classic-rock', icon: Radio },
  { label: 'Indie Rock', slug: 'indie', icon: Music },
];

const ORIGINS = [
  { label: 'All Origins', value: '' },
  { label: 'Import Editions', value: 'IMPORT' },
  { label: 'In-House Custom', value: 'IN_HOUSE' },
];

const SORTS = [
  { label: 'Newest Arrivals', value: 'newest' },
  { label: 'Price: Low → High', value: 'price-asc' },
  { label: 'Price: High → Low', value: 'price-desc' },
];

export default function ShopFilterBar({
  currentGenre,
  currentOrigin,
  currentSearch,
  currentSort = 'newest',
  totalResults,
}: ShopFilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchInput, setSearchInput] = useState(currentSearch || '');

  // Helper to build URL with updated params
  const buildUrl = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (!val) {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    });
    params.delete('page'); // Reset to page 1 on filter change
    return `/shop?${params.toString()}`;
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(buildUrl({ search: searchInput.trim() || null }));
  };

  const handleClearSearch = () => {
    setSearchInput('');
    router.push(buildUrl({ search: null }));
  };

  const hasActiveFilters = Boolean(currentGenre || currentOrigin || currentSearch || (currentSort && currentSort !== 'newest'));

  return (
    <div className="space-y-6 mb-10">
      {/* ── 1. Top Genre Subculture Ribbon ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-[#F4EBD9]/10">
        {GENRES.map((g) => {
          const isActive =
            (!currentGenre && !g.slug) ||
            currentGenre?.toLowerCase() === g.slug ||
            currentGenre?.toLowerCase() === g.label.toLowerCase();
          const Icon = g.icon;

          return (
            <Link
              key={g.slug || 'all'}
              href={buildUrl({ genre: g.slug || null })}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all duration-300 shrink-0 border ${
                isActive
                  ? 'bg-[#D97706] text-[#121212] font-black border-[#D97706] shadow-[0_0_15px_rgba(217,119,6,0.3)]'
                  : 'bg-zinc-900/60 text-[#F4EBD9]/75 border-[#F4EBD9]/15 hover:border-[#D97706] hover:text-[#D97706]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{g.label}</span>
            </Link>
          );
        })}
      </div>

      {/* ── 2. Main Search & Toolbar ── */}
      <div className="bg-[#141414] border border-[#F4EBD9]/15 p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="relative flex-1 max-w-xl flex items-center"
        >
          <div className="absolute left-3.5 text-[#F4EBD9]/40 pointer-events-none">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search band, album, tour or garment..."
            className="w-full bg-[#0a0a0a] border border-[#F4EBD9]/20 text-[#F4EBD9] pl-10 pr-10 py-2.5 text-xs sm:text-sm font-mono focus:border-[#D97706] outline-none transition-colors"
          />
          {searchInput && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-3 text-[#F4EBD9]/50 hover:text-[#D97706]"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>

        {/* Origin Switch Pills */}
        <div className="flex items-center gap-1.5 self-start lg:self-auto overflow-x-auto pb-1 lg:pb-0">
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#F4EBD9]/40 mr-1 hidden sm:inline">
            Origin:
          </span>
          {ORIGINS.map((o) => {
            const isActive =
              (!currentOrigin && !o.value) ||
              currentOrigin?.toUpperCase() === o.value;

            return (
              <Link
                key={o.value || 'all'}
                href={buildUrl({ origin: o.value || null })}
                className={`text-[11px] font-mono px-3 py-1.5 uppercase tracking-wider transition-colors border ${
                  isActive
                    ? 'bg-[#F4EBD9] text-[#121212] font-black border-[#F4EBD9]'
                    : 'bg-zinc-900/50 text-[#F4EBD9]/70 border-[#F4EBD9]/15 hover:border-[#D97706] hover:text-[#D97706]'
                }`}
              >
                {o.label}
              </Link>
            );
          })}
        </div>

        {/* Sort Controls */}
        <div className="flex items-center gap-2 self-start lg:self-auto">
          <ArrowUpDown className="w-4 h-4 text-[#D97706] shrink-0" />
          <div className="flex gap-1">
            {SORTS.map((s) => {
              const isActive =
                (!currentSort && s.value === 'newest') ||
                currentSort === s.value;

              return (
                <Link
                  key={s.value}
                  href={buildUrl({ sort: s.value })}
                  className={`text-[10px] font-mono px-2.5 py-1 uppercase tracking-wider transition-colors border ${
                    isActive
                      ? 'bg-[#D97706] text-[#121212] font-black border-[#D97706]'
                      : 'bg-zinc-900/40 text-[#F4EBD9]/60 border-[#F4EBD9]/10 hover:text-[#F4EBD9] hover:border-[#F4EBD9]/30'
                  }`}
                >
                  {s.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── 3. Active Status & Quick Reset Bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[#F4EBD9]/60 px-1">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>
            SHOWING <strong className="text-[#F4EBD9]">{totalResults}</strong> ARCHIVAL RELEASES
          </span>
          {currentGenre && (
            <span className="bg-zinc-800 text-[#D97706] px-2 py-0.5 border border-[#D97706]/30 uppercase text-[10px]">
              GENRE: {currentGenre}
            </span>
          )}
          {currentOrigin && (
            <span className="bg-zinc-800 text-[#D97706] px-2 py-0.5 border border-[#D97706]/30 uppercase text-[10px]">
              ORIGIN: {currentOrigin}
            </span>
          )}
          {currentSearch && (
            <span className="bg-zinc-800 text-[#D97706] px-2 py-0.5 border border-[#D97706]/30 uppercase text-[10px]">
              QUERY: &quot;{currentSearch}&quot;
            </span>
          )}
        </div>

        {hasActiveFilters && (
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-[11px] text-[#D97706] hover:text-[#F4EBD9] transition-colors border-b border-[#D97706]/40 pb-0.5 uppercase tracking-wider"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Crate Filters</span>
          </Link>
        )}
      </div>
    </div>
  );
}
