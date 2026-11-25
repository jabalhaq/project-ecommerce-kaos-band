'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingBag, User, Menu, X, Disc, LogOut, Package } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '@/stores/cart-store';
import { useAuthStore } from '@/stores/auth-store';
import { isAdminUser } from '@/lib/auth-roles';
import SalahSkenaLogo from '@/components/ui/SalahSkenaLogo';
import AuthModal from '@/components/auth/AuthModal';
import CartDrawer from '@/components/cart/CartDrawer';
import { createClient } from '@/lib/supabase/client';

interface NavbarProps {
  onCartOpen?: () => void;
  onAuthOpen?: () => void;
}

export default function Navbar({ onCartOpen, onAuthOpen }: NavbarProps) {
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [internalAuthOpen, setInternalAuthOpen] = useState(false);
  const [internalCartOpen, setInternalCartOpen] = useState(false);

  const totalItems = useCartStore((state) => state.getTotalItems());
  const { user, clearUser } = useAuthStore();
  const isAdmin = isAdminUser(user);

  const handleOpenAuth = () => {
    if (onAuthOpen) {
      onAuthOpen();
    } else {
      setInternalAuthOpen(true);
    }
  };

  const handleOpenCart = () => {
    if (onCartOpen) {
      onCartOpen();
    } else {
      setInternalCartOpen(true);
    }
  };

  useEffect(() => {
    setMounted(true);
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const isScrolled = window.scrollY > 30;
          setScrolled((prev) => (prev !== isScrolled ? isScrolled : prev));
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full px-3 sm:px-6 transition-all duration-300 ease-out ${
          scrolled ? 'pt-1.5 sm:pt-2 pb-1' : 'pt-3 sm:pt-4 pb-2'
        }`}
      >
        {/* ── Unique Floating Smoked-Glass Audio Console Pill ── */}
        <div
          className={`mx-auto rounded-full flex items-center justify-between transition-all duration-300 ease-out ${
            scrolled
              ? 'max-w-5xl h-13 sm:h-15 px-4 sm:px-6 bg-[#0c0c0c]/90 backdrop-blur-2xl border border-[#D97706]/40 shadow-[0_12px_40px_rgba(0,0,0,0.85),0_0_24px_rgba(217,119,6,0.2)]'
              : 'max-w-6xl h-16 sm:h-20 px-5 sm:px-8 bg-black/40 backdrop-blur-xl border border-[#F4EBD9]/15 hover:border-[#D97706]/40 shadow-[0_8px_32px_rgba(0,0,0,0.5),0_0_15px_rgba(217,119,6,0.08)]'
          }`}
        >
          {/* Left: Animated Salah Skena Logo with Proportional Scale */}
          <Link
            href="/"
            className={`shrink-0 transition-transform duration-300 ease-out origin-left ${
              scrolled ? 'scale-[0.88]' : 'scale-100'
            }`}
          >
            <SalahSkenaLogo size="md" showSubtitle={true} />
          </Link>

          {/* Center: Desktop Navigation in Nested Glass Capsule */}
          <nav
            className={`hidden md:flex items-center font-medium text-[#F4EBD9]/85 bg-black/40 border border-white/[0.08] rounded-full backdrop-blur-md shadow-inner transition-all duration-300 ease-out ${
              scrolled
                ? 'px-4.5 py-1.5 space-x-4.5 text-[11px] uppercase tracking-[0.18em]'
                : 'px-6 py-2 space-x-6 text-xs uppercase tracking-[0.2em]'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-0.5" title="Vault Live" />
            <Link href="/shop" className="nav-kalcer-link py-0.5 hover:text-[#D97706] transition-colors">
              Shop
            </Link>
            <Link href="/shop?genre=Metal" className="nav-kalcer-link py-0.5 hover:text-[#D97706] transition-colors">
              Genres
            </Link>
            <Link href="/account/orders" className="nav-kalcer-link py-0.5 hover:text-[#D97706] transition-colors font-medium">
              My Orders
            </Link>
            <Link href="/account" className="nav-kalcer-link py-0.5 hover:text-[#D97706] transition-colors">
              Account
            </Link>
          </nav>

          {/* Right: Actions (Cart & Translucent Terminal Pass) */}
          <div
            className={`flex items-center transition-all duration-300 ease-out ${
              scrolled ? 'gap-2 sm:gap-2.5' : 'gap-2.5 sm:gap-3'
            }`}
          >
            {/* Cart Circular Glass Button */}
            <button
              onClick={handleOpenCart}
              className={`relative rounded-full bg-white/[0.04] border border-white/10 hover:border-[#D97706]/70 hover:bg-[#D97706]/15 flex items-center justify-center text-[#F4EBD9] hover:text-[#D97706] transition-all duration-300 group ${
                scrolled
                  ? 'w-8 h-8 sm:w-8.5 sm:h-8.5'
                  : 'w-9 h-9 sm:w-10 sm:h-10'
              }`}
              aria-label="Open Cart"
            >
              <ShoppingBag
                className={`transition-transform group-hover:scale-110 ${
                  scrolled ? 'h-3.5 w-3.5 sm:h-4 sm:w-4' : 'h-4 w-4 sm:h-4.5 sm:w-4.5'
                }`}
              />
              {mounted && totalItems > 0 && (
                <span
                  className={`absolute -top-1 -right-1 bg-[#D97706] text-[#121212] font-black rounded-full flex items-center justify-center shadow-md transition-all duration-300 ${
                    scrolled ? 'text-[9px] w-4 h-4' : 'text-[10px] w-4.5 h-4.5'
                  }`}
                >
                  {totalItems}
                </span>
              )}
            </button>

            {/* User Profile or Translucent Sign In Badge */}
            {mounted && user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className={`flex items-center rounded-full bg-white/[0.04] transition-all duration-300 ${
                    isAdmin
                      ? 'border border-[#D97706]/70 shadow-[0_0_12px_rgba(217,119,6,0.25)] hover:bg-[#D97706]/10'
                      : 'border border-[#F4EBD9]/20 hover:border-[#D97706]'
                  } ${
                    scrolled
                      ? 'px-2.5 py-1 gap-1.5'
                      : 'px-3 py-1.5 gap-2'
                  }`}
                >
                  <div
                    className={`rounded-full flex items-center justify-center font-bold uppercase transition-all duration-300 ${
                      isAdmin
                        ? 'bg-[#D97706] text-[#121212]'
                        : 'bg-[#D97706]/20 text-[#D97706]'
                    } ${
                      scrolled ? 'w-5 h-5 text-[9px]' : 'w-6 h-6 text-[10px]'
                    }`}
                  >
                    {user.full_name?.[0] || (isAdmin ? 'A' : 'C')}
                  </div>
                  <div className="hidden sm:flex items-center gap-1.5">
                    <span
                      className={`text-[#F4EBD9] max-w-[90px] truncate font-mono transition-all duration-300 ${
                        scrolled ? 'text-[11px]' : 'text-xs'
                      }`}
                    >
                      {user.full_name || (isAdmin ? 'Admin' : 'Collector')}
                    </span>
                    {isAdmin ? (
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#D97706] text-[#121212] tracking-wider uppercase">
                        ADMIN
                      </span>
                    ) : (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-[#F4EBD9]/60 uppercase">
                        BUYER
                      </span>
                    )}
                  </div>
                </button>

                <AnimatePresence>
                  {profileDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-56 bg-[#0e0e0e]/95 backdrop-blur-2xl border border-[#D97706]/40 shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_20px_rgba(217,119,6,0.15)] rounded-xl z-50 overflow-hidden"
                    >
                      {/* Identity header with role badge */}
                      <div className="p-3 border-b border-white/[0.08] bg-white/[0.02]">
                        <div className="text-xs font-mono font-bold text-[#F4EBD9] truncate">
                          {user.full_name || (isAdmin ? 'Admin' : 'Collector')}
                        </div>
                        <div className="text-[11px] font-mono text-[#F4EBD9]/60 truncate">
                          {user.email}
                        </div>
                        <div className="pt-1.5">
                          {isAdmin ? (
                            <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#D97706]/20 text-[#D97706] border border-[#D97706]/40 uppercase tracking-wider">
                              Admin
                            </span>
                          ) : (
                            <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase tracking-wider">
                              Customer
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="py-1">
                        {isAdmin ? (
                          <Link
                            href="/admin"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-bold text-[#D97706] hover:bg-[#D97706]/15 transition-colors"
                          >
                            <Disc className="h-4 w-4 animate-spin-slow text-[#D97706]" /> CMS Admin Station
                          </Link>
                        ) : (
                          <>
                            <Link
                              href="/account/orders"
                              onClick={() => setProfileDropdownOpen(false)}
                              className="flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold text-[#D97706] hover:bg-[#D97706]/15 transition-colors"
                            >
                              <Package className="h-4 w-4" /> My Orders
                            </Link>
                            <Link
                              href="/account"
                              onClick={() => setProfileDropdownOpen(false)}
                              className="flex items-center gap-2 px-4 py-2 text-xs font-mono text-[#F4EBD9] hover:bg-white/[0.04] hover:text-[#D97706] transition-colors"
                            >
                              <User className="h-4 w-4" /> Account Profile
                            </Link>
                          </>
                        )}

                        <button
                          onClick={async () => {
                            const supabase = createClient();
                            await supabase.auth.signOut();
                            clearUser();
                            setProfileDropdownOpen(false);
                            window.location.href = '/';
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-400 hover:bg-red-500/10 text-left transition-colors"
                        >
                          <LogOut className="h-4 w-4" /> Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                onClick={handleOpenAuth}
                className={`flex items-center rounded-full border border-[#D97706]/60 bg-[#D97706]/15 hover:bg-[#D97706] text-[#F4EBD9] hover:text-[#121212] font-mono font-bold uppercase tracking-wider backdrop-blur-md shadow-[0_0_15px_rgba(217,119,6,0.15)] hover:shadow-[0_0_25px_rgba(217,119,6,0.45)] transition-all duration-300 group ${
                  scrolled
                    ? 'px-3.5 py-1 sm:py-1.5 text-[11px] gap-1.5'
                    : 'px-4 py-1.5 sm:py-2 text-xs gap-2'
                }`}
              >
                <User
                  className={`text-[#D97706] group-hover:text-[#121212] transition-all duration-300 ${
                    scrolled ? 'h-3 w-3' : 'h-3.5 w-3.5'
                  }`}
                />
                <span>Sign In</span>
              </button>
            )}

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`md:hidden rounded-full bg-white/[0.04] border border-white/10 hover:border-[#D97706]/60 flex items-center justify-center text-[#F4EBD9] hover:text-[#D97706] transition-all duration-300 ${
                scrolled
                  ? 'w-8 h-8 sm:w-8.5 sm:h-8.5'
                  : 'w-9 h-9 sm:w-10 sm:h-10'
              }`}
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? (
                <X className={scrolled ? 'h-4 w-4' : 'h-5 w-5'} />
              ) : (
                <Menu className={scrolled ? 'h-4 w-4' : 'h-5 w-5'} />
              )}
            </button>
          </div>
        </div>

        {/* ── Mobile Responsive Smoked-Glass Card ── */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              className="md:hidden mt-2 max-w-6xl mx-auto rounded-2xl bg-[#0e0e0e]/95 backdrop-blur-2xl border border-[#D97706]/30 p-6 shadow-2xl space-y-4"
            >
              <nav className="flex flex-col space-y-3 text-xs uppercase tracking-[0.2em] font-medium text-[#F4EBD9]">
                <Link
                  href="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="nav-kalcer-link py-2 border-b border-white/[0.06] hover:text-[#D97706] transition-colors"
                >
                  Shop
                </Link>
                <Link
                  href="/shop?genre=Metal"
                  onClick={() => setMobileMenuOpen(false)}
                  className="nav-kalcer-link py-2 border-b border-white/[0.06] hover:text-[#D97706] transition-colors"
                >
                  Genres
                </Link>
                {mounted && isAdmin ? (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="nav-kalcer-link py-2 border-b border-white/[0.06] text-[#D97706] font-bold flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <Disc className="w-3.5 h-3.5 animate-spin-slow" /> CMS Station
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#D97706] text-[#121212] font-mono font-bold">
                      ADMIN
                    </span>
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/account/orders"
                      onClick={() => setMobileMenuOpen(false)}
                      className="nav-kalcer-link py-2 border-b border-white/[0.06] hover:text-[#D97706] transition-colors flex items-center justify-between"
                    >
                      <span>My Orders</span>
                      <Package className="w-3.5 h-3.5 text-[#D97706]" />
                    </Link>
                    <Link
                      href="/account"
                      onClick={() => setMobileMenuOpen(false)}
                      className="nav-kalcer-link py-2 border-b border-white/[0.06] hover:text-[#D97706] transition-colors"
                    >
                      Account
                    </Link>
                  </>
                )}
              </nav>

              <div className="pt-2">
                {mounted && user ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-[#F4EBD9]/70">
                        {isAdmin ? 'Admin:' : 'User:'}{' '}
                        <span className="text-[#D97706] font-bold">
                          {user.full_name || (isAdmin ? 'Admin' : 'Collector')}
                        </span>
                      </span>
                      <button
                        onClick={async () => {
                          const supabase = createClient();
                          await supabase.auth.signOut();
                          clearUser();
                          setMobileMenuOpen(false);
                          window.location.href = '/';
                        }}
                        className="text-red-400 hover:text-red-300 uppercase tracking-wider font-bold text-[11px]"
                      >
                        Sign Out
                      </button>
                    </div>
                    <div className="text-[10px] font-mono text-[#F4EBD9]/50">
                      {user.email}
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleOpenAuth();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-[#D97706]/60 bg-[#D97706]/20 hover:bg-[#D97706] text-[#F4EBD9] hover:text-[#121212] text-xs font-mono font-bold uppercase tracking-wider transition-all"
                  >
                    <User className="h-3.5 w-3.5" />
                    <span>Sign In to Vault</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ── Global Auth Modal ── */}
      <AuthModal
        isOpen={internalAuthOpen}
        onClose={() => setInternalAuthOpen(false)}
      />

      {/* ── Global Cart Drawer ── */}
      <CartDrawer
        isOpen={internalCartOpen}
        onClose={() => setInternalCartOpen(false)}
      />
    </>
  );
}
