import React from 'react';
import { ShoppingBag, Package, TrendingUp } from 'lucide-react';
import { createAdminClient } from '@/lib/supabase/admin';

export default async function StatsOverview() {
  let allOrders: any[] = [];
  let allProducts: any[] = [];
  let allVariants: any[] = [];

  try {
    const adminClient = createAdminClient();

    // 1. Fetch live orders
    const { data: orders, error: ordersErr } = await (adminClient.from('orders') as any)
      .select('id, total_amount, status, created_at');
    if (!ordersErr && orders) {
      allOrders = orders;
    }

    // 2. Fetch live products
    const { data: products, error: prodErr } = await (adminClient.from('products') as any)
      .select('id, is_active');
    if (!prodErr && products) {
      allProducts = products;
    }

    // 3. Fetch live variants & inventory stock
    const { data: variants, error: varErr } = await (adminClient.from('product_variants') as any)
      .select('id, stock_quantity, sku');
    if (!varErr && variants) {
      allVariants = variants;
    }
  } catch (err) {
    console.error('Failed to query live dashboard stats:', err);
  }

  // ── Computations ──
  const paidOrders = allOrders.filter((o: any) =>
    ['PAID', 'SHIPPED', 'PROCESSING'].includes(o.status?.toUpperCase())
  );
  const totalRevenue = paidOrders.reduce(
    (sum: number, o: any) => sum + (Number(o.total_amount) || 0),
    0
  );

  const todayStr = new Date().toDateString();
  const ordersToday = allOrders.filter(
    (o: any) => o.created_at && new Date(o.created_at).toDateString() === todayStr
  ).length;

  const totalOrders = allOrders.length;
  const activeProductsCount = allProducts.filter((p: any) => p.is_active !== false).length;
  const totalSkus = allVariants.length;
  const totalStockUnits = allVariants.reduce(
    (sum: number, v: any) => sum + (Number(v.stock_quantity) || 0),
    0
  );

  const stats = [
    {
      label: 'Gross Vault Revenue',
      value: new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
      }).format(totalRevenue),
      change: totalRevenue > 0 ? `${paidOrders.length} Pesanan Lunas` : 'Rp 0 Terkumpul',
      period: totalRevenue > 0 ? 'Total omset berhasil dibayar' : 'Belum ada transaksi masuk',
      icon: TrendingUp,
      accent: totalRevenue > 0 ? 'text-emerald-400' : 'text-[#F4EBD9]/60',
      badge:
        totalRevenue > 0
          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
          : 'bg-white/[0.04] border-white/10 text-[#F4EBD9]/50',
    },
    {
      label: 'Crate Orders',
      value: `${totalOrders} Orders`,
      change: ordersToday > 0 ? `+${ordersToday} baru hari ini` : '0 pesanan baru',
      period: totalOrders > 0 ? `${paidOrders.length} pesanan aktif` : 'Menunggu pesanan pertama',
      icon: ShoppingBag,
      accent: totalOrders > 0 ? 'text-[#D97706]' : 'text-[#F4EBD9]/60',
      badge:
        totalOrders > 0
          ? 'bg-[#D97706]/15 border-[#D97706]/30 text-[#D97706]'
          : 'bg-white/[0.04] border-white/10 text-[#F4EBD9]/50',
    },
    {
      label: 'Katalog & Stok Fisik',
      value: `${activeProductsCount} Produk Aktif`,
      change: totalStockUnits > 0 ? `${totalStockUnits} Pcs Ready` : 'Stok Kosong',
      period: `${totalSkus} varian ukuran di etalase`,
      icon: Package,
      accent: 'text-[#D97706]',
      badge:
        totalStockUnits > 0
          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
          : 'bg-red-500/10 border-red-500/20 text-red-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="p-5 sm:p-6 rounded-2xl bg-[#0e0e0e]/90 border border-[#F4EBD9]/15 hover:border-[#D97706]/60 transition-all duration-300 shadow-lg relative overflow-hidden group"
          >
            {/* Subtle glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#D97706]/5 rounded-full blur-[40px] pointer-events-none group-hover:bg-[#D97706]/10 transition-all" />

            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#F4EBD9]/60 font-semibold">
                {stat.label}
              </span>
              <div className="w-9 h-9 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-center text-[#D97706]">
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-2xl sm:text-3xl font-black font-mono text-[#F4EBD9] tracking-tight">
                {stat.value}
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono">
                <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${stat.badge}`}>
                  {stat.change}
                </span>
                <span className="text-[#F4EBD9]/50">{stat.period}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
