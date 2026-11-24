'use client';

import React from 'react';
import Link from 'next/link';
import { Lock, ArrowRight } from 'lucide-react';

interface AdminCheckoutBlockedProps {
  email: string;
}

export default function AdminCheckoutBlocked({ email }: AdminCheckoutBlockedProps) {
  return (
    <div className="max-w-md mx-auto my-12 p-8 rounded-xl bg-zinc-950/80 border border-white/10 text-center space-y-5">
      <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto">
        <Lock className="w-5 h-5" />
      </div>

      <div className="space-y-2">
        <h2 className="text-xl font-bold text-[#F4EBD9] font-mono">
          Checkout Dinonaktifkan
        </h2>
        <p className="text-xs text-[#F4EBD9]/60 font-mono">
          Akun admin (<span className="text-[#D97706]">{email}</span>) tidak dapat melakukan transaksi pembelian.
        </p>
      </div>

      <div className="pt-2 flex flex-col gap-2">
        <Link
          href="/admin"
          className="w-full px-4 py-2.5 rounded-lg bg-[#D97706] text-[#121212] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#F4EBD9] transition"
        >
          Ke Halaman Admin
        </Link>
        <Link
          href="/"
          className="w-full px-4 py-2.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-[#F4EBD9] font-mono text-xs uppercase tracking-wider transition"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
