'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Disc, Lock, Mail, User, ArrowRight, ArrowLeft, CheckCircle2, ShieldCheck, ShoppingBag, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/auth-store';
import { isAdminEmail, isAdminUser, ADMIN_REGISTRATION_RESTRICTION } from '@/lib/auth-roles';
import { signUpWithEmail, sendPasswordResetLink } from '@/app/actions/auth';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get('redirectTo');
  const redirectTo = rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
    ? rawRedirect
    : null;

  const isCheckoutRedirect = redirectTo === '/checkout';

  const [tab, setTab] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);
  const [devRecoveryUrl, setDevRecoveryUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { user, setUser } = useAuthStore();
  const supabase = createClient();

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetSuccess(null);
    setDevRecoveryUrl(null);
    setLoading(true);

    try {
      const res = await sendPasswordResetLink(email);
      if (res.error) throw new Error(res.error);
      setResetSuccess(res.message || 'Tautan pemulihan kata sandi telah dikirim.');
      if (res.recoveryUrl) {
        setDevRecoveryUrl(res.recoveryUrl);
      }
    } catch (err: any) {
      setError(err?.message || 'Gagal memproses reset kata sandi.');
    } finally {
      setLoading(false);
    }
  };

  // If already authenticated on client or server, redirect immediately
  useEffect(() => {
    let isMounted = true;
    supabase.auth.getUser().then(({ data: { user: authUser } }) => {
      if (!isMounted) return;
      if (authUser) {
        const dest = redirectTo || '/';
        window.location.href = dest;
      }
    });

    return () => {
      isMounted = false;
    };
  }, [redirectTo, supabase]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (tab === 'signup') {
        if (isAdminEmail(email)) {
          setError(ADMIN_REGISTRATION_RESTRICTION);
          setLoading(false);
          return;
        }

        const regRes = await signUpWithEmail(email, password, fullName);
        if (regRes.error) {
          if (regRes.isAlreadyRegistered) {
            // Check if password matches existing account to auto sign-in smoothly
            const { data: autoSignIn, error: autoErr } = await supabase.auth.signInWithPassword({
              email,
              password,
            });

            if (!autoErr && autoSignIn.user) {
              const { data: profile } = await (supabase.from('profiles') as any)
                .select('*')
                .eq('id', autoSignIn.user.id)
                .single();

              const userProfile = profile
                ? { ...profile, email: autoSignIn.user.email, role: 'customer' }
                : {
                    id: autoSignIn.user.id,
                    email: autoSignIn.user.email,
                    role: 'customer' as const,
                    full_name: fullName || 'Collector',
                    phone: null,
                    avatar_url: null,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                  };

              setUser(userProfile as any);
              const dest = redirectTo || '/';
              window.location.href = dest;
              return;
            }
          }

          setError(regRes.error);
          setLoading(false);
          return;
        }

        // Auto sign-in to establish browser cookies & session
        const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInErr) throw signInErr;

        if (signInData.user) {
          const { data: profile } = await (supabase.from('profiles') as any)
            .select('*')
            .eq('id', signInData.user.id)
            .single();

          const newUser = {
            id: signInData.user.id,
            email: signInData.user.email,
            role: 'customer' as const,
            full_name: fullName || 'Collector',
            phone: null,
            avatar_url: null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };

          setUser(profile ? { ...profile, email: signInData.user.email, role: 'customer' } : newUser);

          const dest = redirectTo || '/';
          window.location.href = dest;
        }
      } else {
        const { data, error: signInErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInErr) throw signInErr;

        if (data.user) {
          const { data: profile } = await (supabase.from('profiles') as any)
            .select('*')
            .eq('id', data.user.id)
            .single();

          const isAdmin = isAdminUser({
            role: (profile as any)?.role,
            email: data.user.email || email,
            app_metadata: (data.user as any)?.app_metadata,
            user_metadata: (data.user as any)?.user_metadata,
          });

          const userProfile = profile
            ? { ...profile, email: data.user.email || email, role: isAdmin ? 'admin' : 'customer' }
            : {
                id: data.user.id,
                email: data.user.email || email,
                role: isAdmin ? 'admin' : 'customer',
                full_name: (profile as any)?.full_name || (isAdmin ? 'Admin Station' : 'Collector'),
                phone: null,
                avatar_url: null,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              };

          setUser(userProfile as any);

          if (isAdmin) {
            window.location.href = '/admin';
            return;
          }

          const dest = redirectTo || '/';
          window.location.href = dest;
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Proses otentikasi gagal. Silakan periksa kembali email dan kata sandi Anda.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const nextTarget = redirectTo || '/';
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextTarget)}`,
        },
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err?.message || 'Login dengan Google gagal');
    }
  };


  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Background Ambience Glow */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-[#D97706]/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-[#B45309]/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-[440px] relative">
        {/* Context Banner if redirected from checkout */}
        {isCheckoutRedirect && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 p-4 rounded-xl bg-[#D97706]/10 border border-[#D97706]/30 backdrop-blur-md flex items-start gap-3 shadow-[0_4px_20px_rgba(217,119,6,0.15)]"
          >
            <div className="w-8 h-8 rounded-lg bg-[#D97706]/20 border border-[#D97706]/40 flex items-center justify-center text-[#D97706] shrink-0 mt-0.5">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold font-mono text-[#F4EBD9] uppercase tracking-wider flex items-center gap-1.5">
                <span>Langkah Autentikasi Checkout</span>
              </h4>
              <p className="text-[11px] font-sans text-[#F4EBD9]/70 leading-relaxed">
                Silakan masuk atau daftarkan akun kolektor Anda untuk melanjutkan transaksi, memilih kurir pengiriman, dan mereservasi stok produk.
              </p>
            </div>
          </motion.div>
        )}

        {/* Auth Terminal Card */}
        <div className="bg-[#0e0e0e]/95 backdrop-blur-2xl border border-[#D97706]/40 shadow-[0_25px_65px_rgba(0,0,0,0.95),0_0_30px_rgba(217,119,6,0.15)] rounded-2xl p-6 sm:p-8 relative overflow-hidden analog-noise">
          {/* Subtle Ambient Light Aura inside card */}
          <div className="absolute -top-16 -right-16 w-44 h-44 bg-[#D97706]/15 rounded-full blur-[70px] pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-44 h-44 bg-[#B45309]/15 rounded-full blur-[70px] pointer-events-none" />

          {/* Watermark Code */}
          <div className="flex items-center justify-between text-[9px] font-mono tracking-widest text-[#F4EBD9]/40 select-none uppercase mb-4">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse" />
              <span>TERMINAL // 33⅓ RPM</span>
            </div>
            <span className="text-[#D97706]/70">SALAH SKENA VAULT</span>
          </div>

          {/* Header */}
          <div className="text-center mb-6">
            <div className="relative inline-flex items-center justify-center mb-3">
              <div className="absolute inset-0 rounded-full bg-[#D97706]/20 blur-md animate-pulse" />
              <div className="relative w-13 h-13 rounded-full bg-black/60 border border-[#D97706]/50 flex items-center justify-center text-[#D97706] shadow-inner">
                <Disc className="h-7 w-7 animate-spin-slow drop-shadow-[0_0_8px_rgba(217,119,6,0.5)]" />
                <div className="absolute w-1.5 h-1.5 rounded-full bg-[#121212]" />
              </div>
            </div>

            <h1 className="font-[family-name:var(--font-playfair)] text-2xl font-black text-[#F4EBD9] tracking-wide">
              Collector Terminal
            </h1>

            <p className="text-[11px] text-[#F4EBD9]/60 font-mono uppercase tracking-wider mt-1">
              {tab === 'signin'
                ? 'Masuk ke Vault Akun Kolektor'
                : tab === 'signup'
                ? 'Daftar Akun Kolektor Baru'
                : 'Pemulihan Kata Sandi Akun'}
            </p>
          </div>

          {tab === 'forgot' ? (
            <div className="flex items-center justify-between border-b border-white/[0.08] mb-5 pb-2.5">
              <button
                type="button"
                onClick={() => {
                  setTab('signin');
                  setError(null);
                  setResetSuccess(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-mono text-[#F4EBD9]/60 hover:text-[#D97706] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Halaman Masuk</span>
              </button>
              <span className="text-[10px] font-mono text-[#D97706] uppercase tracking-wider font-bold">
                Reset Password
              </span>
            </div>
          ) : (
            <>
              {/* Tabs */}
              <div className="relative flex border-b border-white/[0.08] mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setTab('signin');
                    setError(null);
                  }}
                  className={`flex-1 pb-3 text-xs font-mono uppercase tracking-[0.2em] relative transition-colors ${
                    tab === 'signin'
                      ? 'text-[#D97706] font-black'
                      : 'text-[#F4EBD9]/50 hover:text-[#F4EBD9]'
                  }`}
                >
                  <span>Masuk (Sign In)</span>
                  {tab === 'signin' && (
                    <motion.div
                      layoutId="activeAuthLoginPageTab"
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#D97706] shadow-[0_0_10px_#D97706]"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('signup');
                    setError(null);
                  }}
                  className={`flex-1 pb-3 text-xs font-mono uppercase tracking-[0.2em] relative transition-colors ${
                    tab === 'signup'
                      ? 'text-[#D97706] font-black'
                      : 'text-[#F4EBD9]/50 hover:text-[#F4EBD9]'
                  }`}
                >
                  <span>Daftar (Register)</span>
                  {tab === 'signup' && (
                    <motion.div
                      layoutId="activeAuthLoginPageTab"
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#D97706] shadow-[0_0_10px_#D97706]"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              </div>

              {/* Google SSO Button */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full py-2.5 px-4 bg-white/[0.03] border border-white/10 hover:border-[#D97706]/70 hover:bg-[#D97706]/10 text-[#F4EBD9] hover:text-[#D97706] text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2.5 rounded-lg transition-all duration-300 shadow-sm hover:shadow-[0_0_15px_rgba(217,119,6,0.18)] group"
              >
                <svg className="h-4 w-4 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Lanjutkan dengan Google</span>
              </button>

              <div className="flex items-center gap-3 my-4">
                <div className="h-px flex-1 bg-white/[0.08]" />
                <span className="text-[9px] font-mono text-[#F4EBD9]/40 uppercase tracking-widest">
                  atau kredensial email
                </span>
                <div className="h-px flex-1 bg-white/[0.08]" />
              </div>
            </>
          )}

          {/* Form */}
          <form onSubmit={tab === 'forgot' ? handleResetPassword : handleAuth} className="space-y-4">
            {tab === 'forgot' ? (
              resetSuccess ? (
                <div className="py-4 text-center space-y-3 bg-white/[0.02] border border-white/[0.06] rounded-xl p-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#F4EBD9]">Tautan Pemulihan Berhasil Dikirim</h3>
                    <p className="text-xs text-[#F4EBD9]/70 font-mono mt-1 leading-relaxed">
                      {resetSuccess}
                    </p>
                  </div>
                  {devRecoveryUrl && (
                    <a
                      href={devRecoveryUrl}
                      className="inline-block text-xs font-mono px-4 py-2 rounded-lg bg-[#D97706]/20 border border-[#D97706] text-[#D97706] hover:bg-[#D97706] hover:text-black font-bold transition-all shadow-md"
                    >
                      Buka Tautan Reset (Mode Dev)
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setTab('signin');
                      setError(null);
                      setResetSuccess(null);
                    }}
                    className="block mx-auto text-xs font-mono text-[#D97706] hover:underline uppercase tracking-wider pt-1"
                  >
                    Kembali ke Halaman Masuk
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-[#F4EBD9]/70 font-mono leading-relaxed">
                    Masukkan email akun kolektor Anda. Kami akan mengirimkan tautan untuk menyetel ulang kata sandi Anda.
                  </p>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1">
                      Alamat Email Terdaftar
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#F4EBD9]/40" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@domain.com"
                        className="w-full bg-black/45 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 focus:bg-black/70 text-[#F4EBD9] pl-9 pr-3 py-2.5 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/25"
                      />
                    </div>
                  </div>
                </div>
              )
            ) : (
              <>
                {tab === 'signup' && (
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1">
                      Nama Lengkap
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 h-4 w-4 text-[#F4EBD9]/40" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Contoh: Budi Punk"
                        className="w-full bg-black/45 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 focus:bg-black/70 text-[#F4EBD9] pl-9 pr-3 py-2.5 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/25"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1">
                    Alamat Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#F4EBD9]/40" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@domain.com"
                      className="w-full bg-black/45 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 focus:bg-black/70 text-[#F4EBD9] pl-9 pr-3 py-2.5 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/25"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1">
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#F4EBD9]/40" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-black/45 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 focus:bg-black/70 text-[#F4EBD9] pl-9 pr-3 py-2.5 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/25"
                    />
                  </div>
                </div>

                {tab === 'signin' && (
                  <div className="flex items-center justify-between text-xs font-mono bg-white/[0.02] border border-white/[0.06] rounded-lg px-3 py-2">
                    <label className="flex items-center gap-2 cursor-pointer text-[#F4EBD9]/70 hover:text-[#F4EBD9] select-none">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="w-3.5 h-3.5 rounded bg-black/60 border border-white/20 accent-[#D97706]"
                      />
                      <span className="text-[11px]">Ingat terminal ini</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setTab('forgot');
                        setError(null);
                        setResetSuccess(null);
                      }}
                      className="text-[11px] text-[#D97706] hover:underline uppercase tracking-wider font-semibold cursor-pointer"
                    >
                      Lupa sandi?
                    </button>
                  </div>
                )}
              </>
            )}

            {error && (
              <div className="p-3 rounded-lg bg-red-950/40 border border-red-500/30 text-xs font-mono text-red-300 space-y-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
                  <span>{error}</span>
                </div>
                {tab === 'signup' && (
                  <button
                    type="button"
                    onClick={() => {
                      setTab('signin');
                      setError(null);
                    }}
                    className="w-full py-1.5 px-3 rounded bg-[#D97706] hover:bg-[#F4EBD9] text-[#121212] font-black uppercase tracking-wider text-[11px] transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>Beralih ke Tab Masuk (Sign In)</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}

            {!(tab === 'forgot' && resetSuccess) && (
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-[#D97706] hover:bg-[#F4EBD9] text-[#121212] rounded-lg font-black uppercase tracking-[0.2em] text-xs transition-all duration-300 shadow-[0_0_20px_rgba(217,119,6,0.3)] hover:shadow-[0_0_30px_rgba(244,235,217,0.4)] flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer select-none active:scale-[0.99] mt-2"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-[#121212] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span className="flex items-center gap-1.5">
                    {tab === 'signin'
                      ? isCheckoutRedirect
                        ? 'Masuk & Lanjut Checkout'
                        : 'Masuk ke Vault'
                      : tab === 'signup'
                      ? isCheckoutRedirect
                        ? 'Daftar & Lanjut Checkout'
                        : 'Buat Akun Kolektor'
                      : 'Kirim Tautan Reset'}
                    <ArrowRight className="h-4 w-4" />
                  </span>
                )}
              </button>
            )}
          </form>

          {/* Secure Badge */}
          <div className="flex items-center justify-center gap-2 text-[10px] text-[#F4EBD9]/40 font-mono mt-5 pt-4 border-t border-white/[0.06]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#D97706]" />
            <span>Enkripsi Kriptografis Aman 256-Bit</span>
          </div>
        </div>

        {/* Footer Back Link */}
        <div className="text-center mt-6">
          <Link
            href="/shop"
            className="text-xs font-mono text-[#F4EBD9]/60 hover:text-[#D97706] transition-colors uppercase tracking-wider inline-flex items-center gap-1.5"
          >
            <span>&larr; Kembali ke Etalase Kaos Toko</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[75vh] flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-[#D97706] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}