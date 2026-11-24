'use client';

import Link from 'next/link';
import { Package, ShoppingBag, Plus, ArrowUpRight } from 'lucide-react';

export default function QuickLinks() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2">
      <Link
        href="/admin/products"
        className="p-6 rounded-xl bg-zinc-950/80 border border-[#F4EBD9]/15 hover:border-[#D97706] transition-all duration-300 group shadow-lg hover:shadow-[0_0_25px_rgba(217,119,6,0.15)] flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-lg bg-[#D97706]/15 text-[#D97706] flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-[#F4EBD9]/40 group-hover:text-[#D97706] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <h3 className="font-bold text-lg text-[#F4EBD9] group-hover:text-[#D97706] transition-colors">
            Manage Products
          </h3>
          <p className="text-xs text-[#F4EBD9]/60 mt-1.5 leading-relaxed font-sans">
            Catalog inventory, update pricing, toggle status & view SKUs.
          </p>
        </div>
        <div className="mt-5 pt-3 border-t border-white/[0.06] text-[11px] font-mono text-[#D97706] uppercase tracking-wider">
          Open Catalogue →
        </div>
      </Link>

      <Link
        href="/admin/orders"
        className="p-6 rounded-xl bg-zinc-950/80 border border-[#F4EBD9]/15 hover:border-[#D97706] transition-all duration-300 group shadow-lg hover:shadow-[0_0_25px_rgba(217,119,6,0.15)] flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-lg bg-[#D97706]/15 text-[#D97706] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-[#F4EBD9]/40 group-hover:text-[#D97706] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <h3 className="font-bold text-lg text-[#F4EBD9] group-hover:text-[#D97706] transition-colors">
            Order Management
          </h3>
          <p className="text-xs text-[#F4EBD9]/60 mt-1.5 leading-relaxed font-sans">
            Monitor customer orders, track shipping status & receipts.
          </p>
        </div>
        <div className="mt-5 pt-3 border-t border-white/[0.06] text-[11px] font-mono text-[#D97706] uppercase tracking-wider">
          View Orders →
        </div>
      </Link>

      <Link
        href="/admin/products/new"
        className="p-6 rounded-xl bg-zinc-950/80 border border-[#D97706]/40 hover:border-[#D97706] transition-all duration-300 group shadow-lg hover:shadow-[0_0_25px_rgba(217,119,6,0.2)] flex flex-col justify-between bg-gradient-to-br from-zinc-950 to-[#D97706]/10"
      >
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-lg bg-[#D97706] text-[#121212] flex items-center justify-center shadow-md">
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-[#D97706] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <h3 className="font-bold text-lg text-[#F4EBD9] group-hover:text-[#D97706] transition-colors">
            Add New Product
          </h3>
          <p className="text-xs text-[#F4EBD9]/60 mt-1.5 leading-relaxed font-sans">
            Drop fresh vintage heavy cotton tees or first-press analog vinyl.
          </p>
        </div>
        <div className="mt-5 pt-3 border-t border-white/[0.06] text-[11px] font-mono text-[#D97706] uppercase tracking-wider">
          Create Entry →
        </div>
      </Link>
    </div>
  );
}

