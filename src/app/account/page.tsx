import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isAdminUser } from '@/lib/auth-roles';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  Package,
  ArrowRight,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Truck,
  Shirt,
  User,
  ShoppingBag,
} from 'lucide-react';
import { formatIDR } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Akun Saya | SALAH SKENA',
  description: 'Profil akun collector dan ringkasan pesanan kaos band Anda.',
};

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login?redirectTo=%2Faccount');
  }

  const adminClient = createAdminClient();

  let profile: any = null;
  try {
    const { data } = await (adminClient.from('profiles') as any)
      .select('*')
      .eq('id', user.id)
      .single();
    profile = data;
  } catch {}

  const isAdmin = isAdminUser({
    role: profile?.role,
    email: user.email,
    app_metadata: (user as any)?.app_metadata,
    user_metadata: (user as any)?.user_metadata,
  });

  // Query customer orders
  const { data: orders } = await (adminClient.from('orders') as any)
    .select(`
      *,
      order_items (
        id,
        product_title,
        product_size,
        price_at_purchase,
        quantity,
        product_variants (
          products (
            title,
            product_images (
              image_url,
              is_primary
            )
          )
        )
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  const orderList = orders || [];
  const paidOrders = orderList.filter((o: any) => o.status === 'PAID');
  const shippedOrders = orderList.filter((o: any) => o.status === 'SHIPPED');

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-10">
      {/* ── Page Header ── */}
      <div className="border-b border-white/10 pb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-black text-[#F4EBD9]">
            Akun Collector
          </h1>
          <p className="text-xs font-mono text-[#D97706] mt-1 uppercase tracking-wider">
            PROFIL & VAULT PESANAN SAYA
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin ? (
            <Link
              href="/admin"
              className="px-4 py-2 rounded-xl bg-[#D97706] text-[#121212] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#F4EBD9] transition-all"
            >
              Backoffice CMS Admin
            </Link>
          ) : (
            <Link
              href="/account/orders"
              className="px-4 py-2 rounded-xl bg-[#D97706] text-[#121212] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#F4EBD9] transition-all flex items-center gap-1.5"
            >
              <Package className="w-3.5 h-3.5" />
              <span>Buka Pesanan Ku</span>
            </Link>
          )}
        </div>
      </div>

      {/* ── Profile & Metrics Overview ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Profile Card */}
        <div className="md:col-span-1 p-6 rounded-2xl bg-[#0e0e0e]/90 border border-white/10 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#D97706]/20 border border-[#D97706]/40 flex items-center justify-center font-bold font-mono text-[#D97706] text-lg uppercase">
              {profile?.full_name?.[0] || user.email?.[0] || 'C'}
            </div>
            <div className="min-w-0">
              <h2 className="font-[family-name:var(--font-playfair)] text-base font-bold text-[#F4EBD9] truncate">
                {profile?.full_name || 'Collector'}
              </h2>
              <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider ${
                isAdmin
                  ? 'bg-[#D97706]/20 text-[#D97706] border border-[#D97706]/40'
                  : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              }`}>
                {isAdmin ? 'Store Admin' : 'Verified Buyer'}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs font-mono border-t border-white/[0.08] pt-3 text-[#F4EBD9]/70">
            <div>Email: <span className="text-[#F4EBD9]">{user.email}</span></div>
            {profile?.phone && <div>No. Telp: <span className="text-[#F4EBD9]">{profile.phone}</span></div>}
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="md:col-span-2 grid grid-cols-3 gap-3">
          <div className="p-5 rounded-2xl bg-[#0e0e0e]/90 border border-white/10 flex flex-col justify-between">
            <span className="text-[11px] font-mono text-[#F4EBD9]/60 uppercase tracking-wider">
              Total Pesanan
            </span>
            <div className="my-2">
              <span className="font-mono text-3xl font-black text-[#F4EBD9]">
                {orderList.length}
              </span>
            </div>
            <span className="text-[10px] font-mono text-[#D97706]">Semua Transaksi</span>
          </div>

          <div className="p-5 rounded-2xl bg-[#0e0e0e]/90 border border-emerald-500/20 flex flex-col justify-between">
            <span className="text-[11px] font-mono text-emerald-400/80 uppercase tracking-wider">
              Pesanan Lunas
            </span>
            <div className="my-2">
              <span className="font-mono text-3xl font-black text-emerald-400">
                {paidOrders.length}
              </span>
            </div>
            <span className="text-[10px] font-mono text-emerald-400/60">Sudah Terbayar</span>
          </div>

          <div className="p-5 rounded-2xl bg-[#0e0e0e]/90 border border-sky-500/20 flex flex-col justify-between">
            <span className="text-[11px] font-mono text-sky-400/80 uppercase tracking-wider">
              Dalam Kirim
            </span>
            <div className="my-2">
              <span className="font-mono text-3xl font-black text-sky-400">
                {shippedOrders.length}
              </span>
            </div>
            <span className="text-[10px] font-mono text-sky-400/60">Kurir Ekspedisi</span>
          </div>
        </div>
      </div>

      {/* ── Section: Pesanan Ku Terakhir (Recent Paid & Active Orders) ── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div>
            <h3 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-[#F4EBD9]">
              Pesanan Ku Terakhir
            </h3>
            <p className="text-xs font-mono text-[#F4EBD9]/50">
              DAFTAR PESANAN YANG SUDAH DIBAYAR DAN DALAM PROSES
            </p>
          </div>

          <Link
            href="/account/orders"
            className="text-xs font-mono text-[#D97706] hover:underline flex items-center gap-1 uppercase tracking-wider font-bold"
          >
            Lihat Semua Pesanan <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {orderList.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-zinc-950/60 border border-white/10 space-y-3">
            <ShoppingBag className="w-8 h-8 text-[#D97706]/40 mx-auto" />
            <p className="text-xs font-mono text-[#F4EBD9]/60">
              Belum ada pesanan aktif. Mulai belanja sekarang untuk memiliki kaos vintage pertama Anda.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D97706] text-[#121212] font-mono font-bold text-xs uppercase hover:bg-[#F4EBD9] transition-all"
            >
              Belanja Kaos Band <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orderList.slice(0, 3).map((ord: any) => {
              const orderNum = ord.order_number || `SSK-${ord.id.slice(0, 8).toUpperCase()}`;
              const items = ord.order_items || [];
              const isPaid = ord.status === 'PAID';

              return (
                <div
                  key={ord.id}
                  className="p-5 rounded-2xl bg-[#0e0e0e]/80 border border-white/10 hover:border-[#D97706]/40 transition-all space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <span className="font-mono text-xs font-bold text-[#F4EBD9]">
                        #{orderNum}
                      </span>
                      <p className="text-[11px] font-mono text-[#F4EBD9]/50">
                        {new Date(ord.created_at).toLocaleDateString('id-ID', { dateStyle: 'medium' })} • Metode: {ord.payment_token || 'QRIS'}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase tracking-wider ${
                          isPaid
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : ord.status === 'SHIPPED'
                            ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                            : 'bg-[#D97706]/20 text-[#D97706] border border-[#D97706]/40'
                        }`}
                      >
                        {isPaid ? 'Lunas' : ord.status}
                      </span>
                      <span className="font-mono font-bold text-[#D97706] text-xs">
                        {formatIDR(ord.total_amount)}
                      </span>
                    </div>
                  </div>

                  {/* Merchandise items preview */}
                  <div className="border-t border-white/[0.05] pt-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                    <div className="flex items-center gap-2 text-[#F4EBD9]/80 truncate max-w-md">
                      <Shirt className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                      <span className="truncate">
                        {items.map((it: any) => `${it.product_title} (${it.product_size}) x${it.quantity}`).join(', ') || '1 Kaos Band'}
                      </span>
                    </div>

                    <Link
                      href={`/account/orders/${ord.id}`}
                      className="text-xs font-mono text-[#D97706] hover:underline flex items-center gap-1 font-bold shrink-0"
                    >
                      Detail Pesanan <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}