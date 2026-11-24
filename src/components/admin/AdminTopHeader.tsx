'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Plus, Menu, Search, Database, RefreshCw } from 'lucide-react';

interface AdminTopHeaderProps {
  onMobileOpen: () => void;
}

export default function AdminTopHeader({ onMobileOpen }: AdminTopHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 800);
  };

  // Dynamic breadcrumb label
  const getSectionTitle = () => {
    if (pathname === '/admin') return 'OVERVIEW // DASHBOARD';
    if (pathname === '/admin/products') return 'CATALOG // PRODUCT MANAGEMENT';
    if (pathname === '/admin/products/new') return 'CATALOG // NEW PRODUCT DROP';
    if (pathname === '/admin/orders') return 'FULFILLMENT // ORDER DISPATCH';
    return 'ADMINISTRATION STATION';
  };

  return (
    <header className="h-16 bg-[#0c0c0c]/90 border-b border-[#F4EBD9]/10 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30 backdrop-blur-xl">
      {/* Left: Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileOpen}
          className="lg:hidden p-2 rounded-lg bg-white/[0.04] border border-white/10 text-[#F4EBD9] hover:text-[#D97706] transition-colors"
          aria-label="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-[#D97706] font-bold">CMS</span>
          <span className="text-[#F4EBD9]/30">/</span>
          <span className="text-[#F4EBD9]/80 uppercase tracking-widest font-semibold hidden sm:inline">
            {getSectionTitle()}
          </span>
          <span className="text-[#F4EBD9]/80 uppercase tracking-widest font-semibold sm:hidden">
            ARCHIVE
          </span>
        </div>
      </div>

      {/* Right: Status Pill & Actions */}
      <div className="flex items-center gap-3">
        {/* Supabase Live Status Pill */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-white/10 text-[10px] font-mono text-[#F4EBD9]/70">
          <Database className="w-3 h-3 text-[#D97706]" />
          <span>SUPABASE DB</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        </div>

        {/* Sync Live Refresh Button */}
        <button
          onClick={handleRefresh}
          title="Sinkronisasi data database terbaru"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900 border border-white/10 hover:border-[#D97706]/60 text-[10px] font-mono text-[#F4EBD9]/80 hover:text-[#D97706] transition-all cursor-pointer"
        >
          <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin text-[#D97706]' : ''}`} />
          <span className="hidden sm:inline">Sync Live</span>
        </button>

        {/* Add Product Shortcut */}
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-1.5 bg-[#D97706] hover:bg-[#F4EBD9] text-[#121212] font-black text-xs font-mono uppercase tracking-wider px-3.5 py-1.5 rounded-full transition-all duration-300 shadow-[0_0_15px_rgba(217,119,6,0.25)] hover:shadow-[0_0_20px_rgba(244,235,217,0.35)]"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span className="hidden sm:inline">New Drop</span>
        </Link>
      </div>
    </header>
  );
}
