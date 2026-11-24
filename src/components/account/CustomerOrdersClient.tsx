'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Package,
  ArrowRight,
  Clock,
  CheckCircle2,
  Truck,
  Shirt,
  Search,
  CreditCard,
  ExternalLink,
  ShoppingBag,
} from 'lucide-react';
import { formatIDR } from '@/lib/utils';

export interface CustomerOrderItem {
  id: string;
  product_title: string;
  product_size: string;
  price_at_purchase: number;
  quantity: number;
  variant_id: string | null;
  product_variants?: {
    id: string;
    products?: {
      id: string;
      slug: string;
      title: string;
      product_images?: {
        image_url: string;
        is_primary: boolean;
      }[];
    } | null;
  } | null;
}

export interface CustomerOrder {
  id: string;
  order_number: string | null;
  total_amount: number;
  shipping_cost: number;
  shipping_courier: string | null;
  shipping_service: string | null;
  tracking_number: string | null;
  status: string;
  payment_token: string | null;
  created_at: string;
  order_items?: CustomerOrderItem[];
}

interface CustomerOrdersClientProps {
  orders: CustomerOrder[];
}

export default function CustomerOrdersClient({ orders }: CustomerOrdersClientProps) {
  const [activeTab, setActiveTab] = useState<'ALL' | 'PAID' | 'PROCESSING' | 'SHIPPED' | 'PENDING_PAYMENT'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOrders = orders.filter((ord) => {
    // Tab filter
    if (activeTab !== 'ALL') {
      if (ord.status !== activeTab) return false;
    }

    // Search filter
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchNumber = (ord.order_number || ord.id).toLowerCase().includes(q);
      const matchCourier = (ord.shipping_courier || '').toLowerCase().includes(q);
      const matchTracking = (ord.tracking_number || '').toLowerCase().includes(q);
      const matchItems = (ord.order_items || []).some((it) =>
        it.product_title.toLowerCase().includes(q)
      );
      if (!matchNumber && !matchCourier && !matchTracking && !matchItems) {
        return false;
      }
    }

    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'PAID':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Lunas (Sudah Dibayar)
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D97706]/20 border border-[#D97706]/40 text-[#D97706] text-xs font-mono font-bold uppercase tracking-wider">
            <Clock className="w-3.5 h-3.5" />
            Sedang Diproses Toko
          </span>
        );
      case 'SHIPPED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-400 text-xs font-mono font-bold uppercase tracking-wider">
            <Truck className="w-3.5 h-3.5" />
            Dalam Pengiriman
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-mono font-bold uppercase tracking-wider">
            Dibatalkan
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-mono font-bold uppercase tracking-wider">
            <Clock className="w-3.5 h-3.5" />
            Menunggu Pembayaran
          </span>
        );
    }
  };

  const paidCount = orders.filter((o) => o.status === 'PAID').length;
  const shippingCount = orders.filter((o) => o.status === 'SHIPPED').length;
  const pendingCount = orders.filter((o) => o.status === 'PENDING_PAYMENT').length;

  return (
    <div className="space-y-8">
      {/* ── Filter Tabs & Search Bar ── */}
      <div className="space-y-4">
        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-3 text-xs font-mono">
          <button
            onClick={() => setActiveTab('ALL')}
            className={`px-4 py-2 rounded-lg transition-all font-bold uppercase tracking-wider ${
              activeTab === 'ALL'
                ? 'bg-[#D97706] text-[#121212]'
                : 'bg-white/[0.03] text-[#F4EBD9]/70 hover:text-[#F4EBD9] hover:bg-white/[0.06]'
            }`}
          >
            Semua ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('PAID')}
            className={`px-4 py-2 rounded-lg transition-all font-bold uppercase tracking-wider ${
              activeTab === 'PAID'
                ? 'bg-emerald-500 text-[#121212]'
                : 'bg-white/[0.03] text-emerald-400/80 hover:text-emerald-300 hover:bg-emerald-500/10'
            }`}
          >
            Sudah Dibayar ({paidCount})
          </button>
          <button
            onClick={() => setActiveTab('SHIPPED')}
            className={`px-4 py-2 rounded-lg transition-all font-bold uppercase tracking-wider ${
              activeTab === 'SHIPPED'
                ? 'bg-sky-500 text-[#121212]'
                : 'bg-white/[0.03] text-sky-400/80 hover:text-sky-300 hover:bg-sky-500/10'
            }`}
          >
            Sedang Dikirim ({shippingCount})
          </button>
          <button
            onClick={() => setActiveTab('PENDING_PAYMENT')}
            className={`px-4 py-2 rounded-lg transition-all font-bold uppercase tracking-wider ${
              activeTab === 'PENDING_PAYMENT'
                ? 'bg-amber-500 text-[#121212]'
                : 'bg-white/[0.03] text-amber-300/80 hover:text-amber-200 hover:bg-amber-500/10'
            }`}
          >
            Menunggu Pembayaran ({pendingCount})
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#F4EBD9]/40" />
          <input
            type="text"
            placeholder="Cari berdasarkan nomor pesanan, judul kaos, atau kurir..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[#0e0e0e]/80 border border-white/10 rounded-xl text-xs font-mono text-[#F4EBD9] placeholder:text-[#F4EBD9]/40 outline-none focus:border-[#D97706] transition-all"
          />
        </div>
      </div>

      {/* ── Orders Listing ── */}
      {filteredOrders.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-zinc-950/60 border border-white/10 space-y-4">
          <div className="w-14 h-14 rounded-full bg-white/[0.03] border border-white/10 flex items-center justify-center mx-auto text-[#D97706]">
            <Package className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-[#F4EBD9] font-mono">
            {searchTerm || activeTab !== 'ALL'
              ? 'Tidak Ada Pesanan yang Sesuai'
              : 'Belum Ada Pesanan yang Terdaftar'}
          </h3>
          <p className="text-xs text-[#F4EBD9]/60 max-w-sm mx-auto font-sans">
            {searchTerm || activeTab !== 'ALL'
              ? 'Coba ubah filter kategori atau kata kunci pencarian Anda.'
              : 'Anda belum memiliki transaksi pembelian. Silakan jelajahi koleksi kaos band langka di katalog toko.'}
          </p>
          <div className="pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D97706] text-[#121212] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#F4EBD9] transition-all"
            >
              Jelajahi Katalog Shop <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((ord) => {
            const orderNum = ord.order_number || `SSK-${ord.id.slice(0, 8).toUpperCase()}`;
            const items = ord.order_items || [];
            const paymentName = ord.payment_token || 'QRIS / Virtual Account';

            return (
              <div
                key={ord.id}
                className="bg-[#0e0e0e]/90 border border-white/10 hover:border-[#D97706]/40 rounded-2xl p-6 transition-all duration-300 shadow-[0_10px_30px_rgba(0,0,0,0.6)] space-y-5"
              >
                {/* 1. Card Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-[#D97706] uppercase tracking-widest block font-bold">
                      Nomor Pesanan
                    </span>
                    <span className="font-mono text-sm font-bold text-[#F4EBD9]">
                      #{orderNum}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] font-mono text-[#F4EBD9]/50">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {new Date(ord.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        WIB
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:items-end gap-1.5">
                    <div>{getStatusBadge(ord.status)}</div>
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#F4EBD9]/70">
                      <CreditCard className="w-3 h-3 text-[#D97706]" />
                      <span>{paymentName}</span>
                    </div>
                  </div>
                </div>

                {/* 2. Merchandise Showcase (Menu Melihat Barang Pesanan Kita) */}
                <div className="space-y-3">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#D97706] font-bold block">
                    Kaos Band yang Dipesan ({items.length} Barang):
                  </span>

                  <div className="divide-y divide-white/[0.05] border border-white/[0.08] rounded-xl bg-black/40 p-4 space-y-3">
                    {items.length === 0 ? (
                      <p className="text-xs font-mono text-[#F4EBD9]/50 py-2">
                        Tidak ada rincian item.
                      </p>
                    ) : (
                      items.map((it) => {
                        const product = it.product_variants?.products;
                        const image =
                          product?.product_images?.find((img) => img.is_primary)?.image_url ||
                          product?.product_images?.[0]?.image_url;

                        return (
                          <div
                            key={it.id}
                            className="pt-3 first:pt-0 flex items-center gap-4 text-xs font-mono"
                          >
                            {/* Thumbnail */}
                            <div className="w-16 h-16 rounded-lg overflow-hidden bg-zinc-900 border border-white/10 shrink-0 flex items-center justify-center">
                              {image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={image}
                                  alt={it.product_title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Shirt className="w-7 h-7 text-[#D97706]/40" />
                              )}
                            </div>

                            {/* Details */}
                            <div className="flex-1 min-w-0">
                              <h4 className="font-[family-name:var(--font-playfair)] text-sm font-bold text-[#F4EBD9] truncate">
                                {it.product_title}
                              </h4>
                              <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-[#F4EBD9]/60">
                                <span className="px-1.5 py-0.5 rounded bg-white/[0.06] text-[#D97706] font-bold">
                                  Size {it.product_size}
                                </span>
                                <span>Jumlah: {it.quantity}x</span>
                                <span>&times;</span>
                                <span>{formatIDR(it.price_at_purchase)}</span>
                              </div>
                            </div>

                            {/* Line subtotal */}
                            <div className="text-right shrink-0">
                              <span className="font-bold text-[#D97706] text-xs">
                                {formatIDR(it.price_at_purchase * it.quantity)}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* 3. Card Footer (Courier, Tracking, Total, Actions) */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/[0.08]">
                  {/* Delivery & Tracking info */}
                  <div className="space-y-1 text-xs font-mono text-[#F4EBD9]/70">
                    <div className="flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-[#D97706]" />
                      <span>
                        Kurir: <strong className="text-[#F4EBD9]">{ord.shipping_courier?.toUpperCase() || 'JNE'}</strong> ({ord.shipping_service || 'REG'})
                      </span>
                    </div>
                    {ord.tracking_number && (
                      <div className="text-[11px] text-sky-400">
                        No. Resi: <strong className="font-mono">{ord.tracking_number}</strong>
                      </div>
                    )}
                  </div>

                  {/* Total & Action Button */}
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[10px] font-mono text-[#F4EBD9]/50 block uppercase">
                        Total Tagihan
                      </span>
                      <span className="font-mono text-base font-bold text-[#D97706]">
                        {formatIDR(ord.total_amount)}
                      </span>
                    </div>

                    <Link
                      href={`/account/orders/${ord.id}`}
                      className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-[#D97706] text-[#F4EBD9] hover:text-[#121212] border border-white/10 hover:border-[#D97706] text-xs font-mono font-bold uppercase tracking-wider transition-all duration-200 flex items-center gap-1.5"
                    >
                      <span>Lihat Rincian</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
