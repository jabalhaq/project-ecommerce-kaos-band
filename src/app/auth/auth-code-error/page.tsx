'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function AuthCodeErrorPage() {
  const supabase = createClient();
  const [forwarding, setForwarding] = useState(false);

  useEffect(() => {
    // Check if recovery tokens are in hash fragment
    if (typeof window !== 'undefined' && window.location.hash) {
      const hash = window.location.hash.substring(1);
      const params = new URLSearchParams(hash);
      const accessToken = params.get('access_token');
      const refreshToken = params.get('refresh_token');

      if (accessToken && refreshToken) {
        setForwarding(true);
        supabase.auth
          .setSession({ access_token: accessToken, refresh_token: refreshToken })
          .then(() => {
            window.location.replace('/auth/reset-password' + window.location.hash);
          })
          .catch(() => {
            window.location.replace('/auth/reset-password' + window.location.hash);
          });
      }
    }
  }, [supabase]);

  if (forwarding) {
    return (
      <div className="min-h-screen bg-[#121212] text-[#F4EBD9] flex items-center justify-center p-4">
        <div className="text-center font-mono text-xs uppercase tracking-widest text-[#D97706] flex items-center gap-3">
          <div className="w-4 h-4 border-2 border-[#D97706] border-t-transparent rounded-full animate-spin" />
          <span>Mengarahkan ke halaman reset kata sandi...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212] text-[#F4EBD9] flex items-center justify-center p-4 relative">
      <div className="w-full max-w-md bg-[#0e0e0e]/95 border border-[#D97706]/30 rounded-2xl p-6 sm:p-8 text-center space-y-5 shadow-2xl">
        <div className="w-12 h-12 rounded-full bg-amber-950/40 border border-amber-500/30 flex items-center justify-center mx-auto text-[#D97706]">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-[family-name:var(--font-playfair)] text-2xl font-black text-[#F4EBD9]">
            Tautan Kedaluwarsa atau Tidak Valid
          </h1>
          <p className="text-xs text-[#F4EBD9]/70 font-mono mt-2 leading-relaxed">
            Tautan verifikasi atau pemulihan kata sandi ini sudah kedaluwarsa atau telah digunakan sebelumnya.
          </p>
        </div>
        <div className="pt-2 flex flex-col gap-2.5">
          <Link
            href="/auth/login"
            className="w-full py-2.5 bg-[#D97706] hover:bg-[#F4EBD9] text-black font-mono font-bold text-xs uppercase tracking-wider rounded-lg transition-all shadow-md flex items-center justify-center gap-2"
          >
            <span>Minta Tautan Reset Baru</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/"
            className="text-xs font-mono text-[#F4EBD9]/50 hover:text-[#D97706] transition-colors"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
