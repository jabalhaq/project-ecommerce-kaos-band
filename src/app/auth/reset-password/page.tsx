'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Disc, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/auth-store';

function ResetPasswordForm() {
  const router = useRouter();
  const supabase = createClient();
  const setUser = useAuthStore((s) => s.setUser);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [hasSession, setHasSession] = useState<boolean | null>(null);

  useEffect(() => {
    let isMounted = true;

    // Check if user has an active session or tokens in hash fragment
    const checkSession = async () => {
      // 1. Inspect window hash fragment for recovery tokens
      if (typeof window !== 'undefined' && window.location.hash) {
        const hash = window.location.hash.substring(1);
        const params = new URLSearchParams(hash);
        const accessToken = params.get('access_token');
        const refreshToken = params.get('refresh_token');

        if (accessToken && refreshToken) {
          try {
            const { data, error } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            if (!error && data.session && isMounted) {
              setHasSession(true);
              return;
            }
          } catch (e) {
            console.error('Failed to set session from hash:', e);
          }
        }
      }

      // 2. Fallback to existing session
      const { data: { session } } = await supabase.auth.getSession();
      if (isMounted) {
        setHasSession(!!session);
      }
    };

    checkSession();

    // 3. Listen for auth state change (PASSWORD_RECOVERY event)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (isMounted && (event === 'PASSWORD_RECOVERY' || !!session)) {
        setHasSession(true);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError('Kata sandi baru minimal harus 6 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setLoading(true);

    try {
      const { data, error: updateErr } = await supabase.auth.updateUser({
        password: password,
      });

      if (updateErr) throw updateErr;

      setSuccess(true);

      // Fetch updated profile
      if (data.user) {
        const { data: profile } = await (supabase.from('profiles') as any)
          .select('*')
          .eq('id', data.user.id)
          .single();

        if (profile) {
          setUser(profile);
        }
      }

      // Auto redirect to account or home after 2 seconds
      setTimeout(() => {
        router.push('/account');
        router.refresh();
      }, 2000);
    } catch (err: any) {
      setError(err?.message || 'Gagal memperbarui kata sandi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-[#0e0e0e]/95 backdrop-blur-2xl border border-[#D97706]/40 shadow-[0_25px_65px_rgba(0,0,0,0.95),0_0_30px_rgba(217,119,6,0.18)] rounded-2xl p-6 sm:p-8 relative overflow-hidden">
      {/* Watermark Code */}
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-6">
        <div className="flex items-center gap-1.5 text-[10px] font-mono tracking-widest text-[#D97706] uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse" />
          <span>VAULT RECOVERY // 33⅓ RPM</span>
        </div>
        <Link
          href="/auth/login"
          className="text-[11px] font-mono text-[#F4EBD9]/60 hover:text-[#D97706] transition-colors"
        >
          Masuk
        </Link>
      </div>

      {/* Header */}
      <div className="text-center mb-6">
        <div className="relative inline-flex items-center justify-center mb-3">
          <div className="absolute inset-0 rounded-full bg-[#D97706]/20 blur-md animate-pulse" />
          <div className="relative w-12 h-12 rounded-full bg-black/60 border border-[#D97706]/50 flex items-center justify-center text-[#D97706]">
            <Disc className="h-6 w-6 animate-spin-slow" />
          </div>
        </div>

        <h1 className="font-[family-name:var(--font-playfair)] text-2xl sm:text-3xl font-black text-[#F4EBD9] tracking-wide">
          Atur Kata Sandi Baru
        </h1>
        <p className="text-xs text-[#F4EBD9]/60 font-mono mt-1">
          RECOVERY CREDENTIALS // COLLECTOR VAULT
        </p>
      </div>

      {hasSession === null ? (
        <div className="py-12 flex flex-col items-center justify-center space-y-3">
          <div className="w-6 h-6 border-2 border-[#D97706] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-mono text-[#D97706] uppercase tracking-wider">
            Memverifikasi Tautan Pemulihan...
          </p>
        </div>
      ) : hasSession === false && !success ? (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-amber-950/30 border border-[#D97706]/30 text-amber-300 text-xs font-mono space-y-2">
            <div className="flex items-center gap-2 font-bold text-[#D97706]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Sesi Reset Belum Ditemukan</span>
            </div>
            <p className="text-[#F4EBD9]/70 leading-relaxed">
              Tautan pemulihan kata sandi harus dibuka melalui tautan yang dikirimkan ke email Anda. Silakan minta tautan baru jika Anda belum membukanya.
            </p>
          </div>
          <Link
            href="/auth/login"
            className="w-full py-3 bg-[#D97706] hover:bg-[#F4EBD9] text-[#121212] font-mono font-black uppercase text-xs tracking-wider rounded-lg flex items-center justify-center gap-2 transition-all shadow-md"
          >
            <span>Kembali ke Halaman Masuk</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : success ? (
        <div className="space-y-4 text-center py-4">
          <div className="w-14 h-14 rounded-full bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#F4EBD9]">Kata Sandi Berhasil Diperbarui!</h3>
            <p className="text-xs text-[#F4EBD9]/70 font-mono mt-1">
              Kredensial akun Anda telah diperbarui. Mengalihkan Anda ke panel akun...
            </p>
          </div>
          <Link
            href="/account"
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#D97706] text-black font-mono font-bold text-xs uppercase rounded-lg hover:bg-white transition-all shadow-md"
          >
            <span>Buka Akun Saya Sekarang</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
              Kata Sandi Baru
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#F4EBD9]/40" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full bg-black/50 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 text-[#F4EBD9] pl-10 pr-4 py-2.5 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/30"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
              Konfirmasi Kata Sandi Baru
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#F4EBD9]/40" />
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi baru"
                className="w-full bg-black/50 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 text-[#F4EBD9] pl-10 pr-4 py-2.5 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/30"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-950/40 border border-red-500/30 rounded-lg text-red-300 text-xs font-mono flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#D97706] hover:bg-[#F4EBD9] text-[#121212] font-mono font-black uppercase text-xs tracking-wider rounded-lg flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(217,119,6,0.3)] disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>Simpan Kata Sandi Baru</span>
            )}
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-[#121212] text-[#F4EBD9] flex items-center justify-center px-4 py-16 relative overflow-hidden">
      {/* Background radial atmosphere */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#D97706]/10 rounded-full blur-[100px] pointer-events-none" />
      <Suspense
        fallback={
          <div className="text-center font-mono text-xs uppercase tracking-widest text-[#D97706] animate-pulse">
            Memuat terminal autentikasi...
          </div>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
