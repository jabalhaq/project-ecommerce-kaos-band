'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, Mail, Disc, User, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/auth-store';
import { isAdminEmail, isAdminUser, ADMIN_REGISTRATION_RESTRICTION } from '@/lib/auth-roles';
import { useRouter } from 'next/navigation';
import { signUpWithEmail, sendPasswordResetLink } from '@/app/actions/auth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const router = useRouter();
  const [tab, setTab] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);
  const [devRecoveryUrl, setDevRecoveryUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const setUser = useAuthStore((s) => s.setUser);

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

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (tab === 'signup') {
        // Enforce role & email distinction: Admin emails cannot be registered via customer form
        if (isAdminEmail(email)) {
          setError(ADMIN_REGISTRATION_RESTRICTION);
          setLoading(false);
          return;
        }

        const regRes = await signUpWithEmail(email, password, fullName);
        if (regRes.error) {
          if (regRes.isAlreadyRegistered) {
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
              onClose();
              const redirectParam =
                typeof window !== 'undefined'
                  ? new URLSearchParams(window.location.search).get('redirectTo')
                  : null;
              if (redirectParam && redirectParam !== '/admin' && redirectParam.startsWith('/')) {
                window.location.href = redirectParam;
              } else {
                router.refresh();
              }
              return;
            }
          }

          setError(regRes.error);
          setLoading(false);
          return;
        }

        // Auto sign in to issue session tokens and browser cookies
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

          onClose();
          const redirectParam =
            typeof window !== 'undefined'
              ? new URLSearchParams(window.location.search).get('redirectTo')
              : null;
          if (redirectParam && redirectParam !== '/admin' && redirectParam.startsWith('/')) {
            window.location.href = redirectParam;
          } else {
            router.refresh();
          }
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
            // Direct isolated redirect to dedicated Admin CMS station
            window.location.href = '/admin';
            return;
          }

          onClose();
          const redirectParam =
            typeof window !== 'undefined'
              ? new URLSearchParams(window.location.search).get('redirectTo')
              : null;
          if (redirectParam && redirectParam !== '/admin' && redirectParam.startsWith('/')) {
            window.location.href = redirectParam;
          } else {
            router.refresh();
          }
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const redirectParam =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('redirectTo')
          : null;
      const nextTarget =
        redirectParam && redirectParam.startsWith('/') ? redirectParam : '/';

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextTarget)}`,
        },
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || 'Google login failed');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop with Frosted Smoked Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-md z-50"
          />

          {/* Modal Box with Fixed Dimensions (No jumping / resizing) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', damping: 28, stiffness: 350 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="pointer-events-auto w-full max-w-[430px] h-[585px] sm:h-[605px] flex flex-col justify-between bg-[#0e0e0e]/95 backdrop-blur-2xl border border-[#D97706]/40 shadow-[0_25px_65px_rgba(0,0,0,0.95),0_0_30px_rgba(217,119,6,0.18)] rounded-2xl p-6 sm:p-7 relative overflow-hidden analog-noise">
              {/* Subtle Ambient Light Aura in corners */}
              <div className="absolute -top-16 -right-16 w-44 h-44 bg-[#D97706]/15 rounded-full blur-[70px] pointer-events-none" />
              <div className="absolute -bottom-16 -left-16 w-44 h-44 bg-[#B45309]/15 rounded-full blur-[70px] pointer-events-none" />

              {/* Watermark Catalog Code */}
              <div className="absolute top-4 left-5 flex items-center gap-1.5 text-[9px] font-mono tracking-widest text-[#F4EBD9]/30 select-none uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse" />
                <span>TERMINAL // 33⅓ RPM</span>
              </div>

              {/* Close Button with Glass Glow */}
              <button
                onClick={onClose}
                className="absolute top-3.5 right-4 w-7 h-7 rounded-full bg-white/[0.04] border border-white/10 hover:border-[#D97706]/70 hover:bg-[#D97706]/15 flex items-center justify-center text-[#F4EBD9]/60 hover:text-[#D97706] transition-all group"
                aria-label="Close modal"
              >
                <X className="h-4 w-4 transition-transform group-hover:rotate-90" />
              </button>

              {/* ── Top Header Section (Fixed Height) ── */}
              <div className="text-center mt-3">
                <div className="relative inline-flex items-center justify-center mb-2">
                  <div className="absolute inset-0 rounded-full bg-[#D97706]/20 blur-md animate-pulse" />
                  <div className="relative w-12 h-12 rounded-full bg-black/60 border border-[#D97706]/50 flex items-center justify-center text-[#D97706] shadow-inner">
                    <Disc className="h-7 w-7 animate-spin-slow drop-shadow-[0_0_8px_rgba(217,119,6,0.5)]" />
                    <div className="absolute w-1.5 h-1.5 rounded-full bg-[#121212]" />
                  </div>
                </div>

                <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-black text-[#F4EBD9] tracking-wide">
                  Collector Terminal
                </h2>

                <div className="flex items-center justify-center gap-2 mt-0.5">
                  <div className="flex items-center gap-0.5 h-3">
                    <span className="w-0.5 bg-[#D97706] h-2 animate-[equalizerWave_0.8s_ease-in-out_infinite]" />
                    <span className="w-0.5 bg-[#F4EBD9] h-3 animate-[equalizerWave_1.1s_ease-in-out_infinite_0.2s]" />
                    <span className="w-0.5 bg-[#D97706] h-1.5 animate-[equalizerWave_0.9s_ease-in-out_infinite_0.4s]" />
                  </div>
                  <p className="text-[11px] text-[#F4EBD9]/60 font-mono uppercase tracking-wider">
                    {tab === 'signin' ? 'Sign In' : tab === 'signup' ? 'Register' : 'Password Recovery'}
                  </p>
                </div>
              </div>

              {tab === 'forgot' ? (
                <div className="flex items-center justify-between border-b border-white/[0.08] my-3 pb-2.5">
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
                    <span>Back to Sign In</span>
                  </button>
                  <span className="text-[10px] font-mono text-[#D97706] uppercase tracking-wider font-bold">
                    Vault Recovery
                  </span>
                </div>
              ) : (
                <>
                  {/* ── Navigation Tabs (Fixed Position) ── */}
                  <div className="relative flex border-b border-white/[0.08] my-3">
                    <button
                      type="button"
                      onClick={() => {
                        setTab('signin');
                        setError(null);
                      }}
                      className={`flex-1 pb-2.5 text-xs font-mono uppercase tracking-[0.2em] relative transition-colors ${
                        tab === 'signin'
                          ? 'text-[#D97706] font-black'
                          : 'text-[#F4EBD9]/50 hover:text-[#F4EBD9]'
                      }`}
                    >
                      <span>Sign In</span>
                      {tab === 'signin' && (
                        <motion.div
                          layoutId="activeAuthTab"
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
                      className={`flex-1 pb-2.5 text-xs font-mono uppercase tracking-[0.2em] relative transition-colors ${
                        tab === 'signup'
                          ? 'text-[#D97706] font-black'
                          : 'text-[#F4EBD9]/50 hover:text-[#F4EBD9]'
                      }`}
                    >
                      <span>Register</span>
                      {tab === 'signup' && (
                        <motion.div
                          layoutId="activeAuthTab"
                          className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#D97706] shadow-[0_0_10px_#D97706]"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                    </button>
                  </div>

                  {/* ── Google SSO Button (Fixed Position) ── */}
                  <div>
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
                      <span>Continue with Google</span>
                    </button>

                    <div className="flex items-center gap-3 my-2.5">
                      <div className="h-px flex-1 bg-white/[0.08]" />
                      <span className="text-[9px] font-mono text-[#F4EBD9]/40 uppercase tracking-widest">
                        or email credentials
                      </span>
                      <div className="h-px flex-1 bg-white/[0.08]" />
                    </div>
                  </div>
                </>
              )}

              {/* ── Form Section with Fixed Height Container (100% stable, zero jumping) ── */}
              <form onSubmit={tab === 'forgot' ? handleResetPassword : handleEmailAuth} className="flex flex-col justify-between flex-1">
                {/* Fixed-Height Form Fields Slot */}
                <div className="h-[185px] flex flex-col justify-between">
                  {tab === 'forgot' ? (
                    resetSuccess ? (
                      <div className="py-2 text-center space-y-2.5 my-auto">
                        <div className="w-9 h-9 rounded-full bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-[#F4EBD9]">Tautan Pemulihan Terkirim</h4>
                          <p className="text-[11px] text-[#F4EBD9]/70 font-mono mt-1 px-1 leading-relaxed">
                            {resetSuccess}
                          </p>
                        </div>
                        {devRecoveryUrl && (
                          <a
                            href={devRecoveryUrl}
                            className="inline-block text-[10px] font-mono px-3 py-1 rounded bg-[#D97706]/20 border border-[#D97706] text-[#D97706] hover:bg-[#D97706] hover:text-black font-bold transition-all"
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
                          className="block mx-auto text-[11px] font-mono text-[#D97706] hover:underline uppercase tracking-wider cursor-pointer"
                        >
                          Kembali ke Sign In
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3 my-auto">
                        <p className="text-[11px] text-[#F4EBD9]/70 font-mono leading-relaxed">
                          Masukkan email terdaftar Anda. Kami akan mengirimkan tautan untuk mengatur ulang kata sandi.
                        </p>
                        <div>
                          <label className="block text-[10px] font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1">
                            Email Terdaftar
                          </label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#F4EBD9]/40" />
                            <input
                              type="email"
                              required
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="name@example.com"
                              className="w-full bg-black/45 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 focus:bg-black/70 text-[#F4EBD9] pl-9 pr-3 py-2 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/25"
                            />
                          </div>
                        </div>
                      </div>
                    )
                  ) : tab === 'signup' ? (
                    <>
                      {/* Register Field 1: Full Name */}
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1">
                          Full Name
                        </label>
                        <div className="relative">
                          <User className="absolute left-3 top-2.5 h-4 w-4 text-[#F4EBD9]/40" />
                          <input
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Johnny Rotten"
                            className="w-full bg-black/45 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 focus:bg-black/70 text-[#F4EBD9] pl-9 pr-3 py-2 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/25"
                          />
                        </div>
                      </div>

                      {/* Register Field 2: Email */}
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1">
                          Email
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#F4EBD9]/40" />
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                            className="w-full bg-black/45 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 focus:bg-black/70 text-[#F4EBD9] pl-9 pr-3 py-2 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/25"
                          />
                        </div>
                      </div>

                      {/* Register Field 3: Password */}
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1">
                          Password
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#F4EBD9]/40" />
                          <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-black/45 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 focus:bg-black/70 text-[#F4EBD9] pl-9 pr-3 py-2 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/25"
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Sign In Field 1: Email */}
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1">
                          Email
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#F4EBD9]/40" />
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                            className="w-full bg-black/45 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 focus:bg-black/70 text-[#F4EBD9] pl-9 pr-3 py-2 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/25"
                          />
                        </div>
                      </div>

                      {/* Sign In Field 2: Password */}
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1">
                          Password
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#F4EBD9]/40" />
                          <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-black/45 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 focus:bg-black/70 text-[#F4EBD9] pl-9 pr-3 py-2 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/25"
                          />
                        </div>
                      </div>

                      {/* Sign In Field 3: Session Persistence & Recovery Slot (Equal Height to Register Field) */}
                      <div className="pt-1 flex items-center justify-between text-xs font-mono bg-white/[0.02] border border-white/[0.06] rounded-lg px-3 py-2">
                        <label className="flex items-center gap-2 cursor-pointer text-[#F4EBD9]/70 hover:text-[#F4EBD9] select-none">
                          <input
                            type="checkbox"
                            defaultChecked
                            className="w-3.5 h-3.5 rounded bg-black/60 border border-white/20 accent-[#D97706]"
                          />
                          <span className="text-[11px]">Remember terminal</span>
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
                          Forgot pass?
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {/* Optional Status / Error Line (Reserved Fixed Space) */}
                <div className="h-5 flex items-center justify-center my-1">
                  {error && (
                    <p className="text-[10px] font-mono text-red-400 bg-red-950/50 border border-red-500/30 px-2 py-0.5 rounded truncate max-w-full">
                      {error}
                    </p>
                  )}
                </div>

                {/* Fixed-Position Submit Button */}
                {!(tab === 'forgot' && resetSuccess) && (
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 bg-[#D97706] hover:bg-[#F4EBD9] text-[#121212] rounded-lg font-black uppercase tracking-[0.2em] text-xs transition-all duration-300 shadow-[0_0_20px_rgba(217,119,6,0.3)] hover:shadow-[0_0_30px_rgba(244,235,217,0.4)] flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer select-none active:scale-[0.99]"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-[#121212] border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <span>
                        {tab === 'signin'
                          ? 'Sign In to Vault'
                          : tab === 'signup'
                          ? 'Create Collector Account'
                          : 'Kirim Tautan Reset'}
                      </span>
                    )}
                  </button>
                )}
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
