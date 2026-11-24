import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isAdminUser } from '@/lib/auth-roles';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Package } from 'lucide-react';
import CustomerOrdersClient from '@/components/account/CustomerOrdersClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata = {
  title: 'Pesanan Ku | SALAH SKENA',
  description: 'Daftar kaos band yang telah Anda beli dan status pengiriman paket.',
};

export default async function CustomerOrdersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login?redirectTo=%2Faccount%2Forders');
  }

  const adminClient = createAdminClient();

  let profile: any = null;
  try {
    const { data } = await (adminClient.from('profiles') as any)
      .select('role')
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

  if (isAdmin) {
    redirect('/admin/orders');
  }

  // Fetch customer's own orders with complete nested merchandise info
  const { data: orders, error } = await (adminClient.from('orders') as any)
    .select(`
      *,
      order_items (
        id,
        product_title,
        product_size,
        price_at_purchase,
        quantity,
        variant_id,
        product_variants (
          id,
          products (
            id,
            slug,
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

  if (error) {
    console.error('Error fetching customer orders:', error);
  }

  const orderList = orders || [];

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-8">
      {/* Header */}
      <div className="border-b border-white/10 pb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-black text-[#F4EBD9]">
            Pesanan Ku
          </h1>
          <p className="text-xs font-mono text-[#D97706] mt-1 uppercase tracking-wider">
            ARSIP PEMBELIAN KAOS BAND & STATUS PENGIRIMAN
          </p>
        </div>
        <Link
          href="/shop"
          className="text-xs font-mono text-[#D97706] hover:underline flex items-center gap-1 font-bold uppercase tracking-wider"
        >
          Belanja Produk Lain <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Interactive Orders Vault */}
      <CustomerOrdersClient orders={orderList} />
    </div>
  );
}
