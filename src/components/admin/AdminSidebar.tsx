'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingBag,
  ExternalLink,
  LogOut,
  Disc,
  ShieldCheck,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/auth-store';

interface AdminSidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export default function AdminSidebar({
  mobileOpen = false,
  onMobileClose,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, clearUser } = useAuthStore();
  const supabase = createClient();

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
    clearUser();
    window.location.href = '/';
  };

  const navItems = [
    {
      group: 'CORE OVERVIEW',
      items: [
        {
          label: 'Dashboard',
          href: '/admin',
          icon: LayoutDashboard,
          active: pathname === '/admin',
        },
      ],
    },
    {
      group: 'STORE CATALOG',
      items: [
        {
          label: 'All Products',
          href: '/admin/products',
          icon: Package,
          active: pathname === '/admin/products',
        },
        {
          label: 'Add New Drop',
          href: '/admin/products/new',
          icon: PlusCircle,
          active: pathname === '/admin/products/new',
        },
      ],
    },
    {
      group: 'FULFILLMENT',
      items: [
        {
          label: 'Orders & Tracking',
          href: '/admin/orders',
          icon: ShoppingBag,
          active: pathname === '/admin/orders',
        },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={onMobileClose}
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#090909] border-r border-[#D97706]/20 flex flex-col justify-between transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top: Brand Header */}
        <div className="p-5 border-b border-[#F4EBD9]/10">
          <div className="flex items-center justify-between">
            <Link href="/admin" className="flex items-center gap-2.5 group select-none">
              <div className="relative w-8 h-8 rounded-full bg-black/80 border border-[#D97706]/60 flex items-center justify-center text-[#D97706] shadow-[0_0_12px_rgba(217,119,6,0.25)]">
                <Disc className="w-5 h-5 animate-spin-slow" />
                <div className="absolute w-1.5 h-1.5 rounded-full bg-[#D97706]" />
              </div>
              <div className="flex flex-col">
                <span
                  className="text-base font-black tracking-wider text-[#F4EBD9]"
                  style={{ fontFamily: 'Playfair Display, serif' }}
                >
                  SALAH SKENA
                </span>
                <span className="text-[8px] font-mono tracking-[0.25em] text-[#D97706] uppercase font-bold -mt-0.5">
                  CMS ARCHIVE // v2.4
                </span>
              </div>
            </Link>

            {/* Mobile close button */}
            <button
              onClick={onMobileClose}
              className="lg:hidden p-1 text-[#F4EBD9]/60 hover:text-[#F4EBD9]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#D97706]/15 border border-[#D97706]/35 text-[#D97706] text-[9px] font-mono uppercase tracking-wider font-bold">
            <ShieldCheck className="w-3 h-3" />
            <span>SUPER ADMIN ACCESS</span>
          </div>
        </div>

        {/* Center: Navigation Menu */}
        <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          {navItems.map((section) => (
            <div key={section.group}>
              <div className="px-3 mb-2 text-[9px] font-mono uppercase tracking-[0.25em] text-[#F4EBD9]/40 font-semibold">
                {section.group}
              </div>
              <nav className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onMobileClose}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-200 ${
                        item.active
                          ? 'bg-[#D97706] text-[#121212] font-black shadow-[0_0_15px_rgba(217,119,6,0.3)]'
                          : 'text-[#F4EBD9]/70 hover:text-[#F4EBD9] hover:bg-white/[0.04]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* Bottom: Store Link & Admin Identity Card */}
        <div className="p-4 border-t border-[#F4EBD9]/10 space-y-3 bg-[#060606]">
          {/* Link back to Storefront */}
          <Link
            href="/"
            className="flex items-center justify-between w-full px-3 py-2 rounded-lg border border-white/10 hover:border-[#D97706]/60 bg-white/[0.02] hover:bg-[#D97706]/10 text-[#F4EBD9]/80 hover:text-[#D97706] text-xs font-mono uppercase tracking-wider transition-all"
          >
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Storefront
            </span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          {/* Admin User Profile */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#D97706]/20 border border-[#D97706]/50 flex items-center justify-center text-[#D97706] text-xs font-black font-mono shrink-0">
                AD
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#F4EBD9] truncate font-mono">
                  {user?.full_name || 'Admin Station'}
                </p>
                <p className="text-[10px] text-[#D97706] font-mono truncate">
                  {user?.email || 'admin@salahskena.id'}
                </p>
                <span className="inline-block px-1.5 py-0.2 rounded text-[8px] font-mono font-bold bg-[#D97706]/20 text-[#D97706] border border-[#D97706]/40 uppercase mt-0.5">
                  ADMINISTRATOR
                </span>
              </div>
            </div>

            <button
              onClick={handleSignOut}
              title="Sign Out"
              className="p-1.5 text-[#F4EBD9]/50 hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
