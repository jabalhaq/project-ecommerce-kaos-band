import { Suspense } from 'react';
import { createAdminClient } from '@/lib/supabase/admin';
import OrderManager from '@/components/admin/OrderManager';

export const metadata = {
  title: 'Order Fulfillment | Admin CMS – SALAH SKENA',
  description: 'Manage and update customer orders, waybills, shipping tracking, and order statuses.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function OrdersSection() {
  const adminClient = createAdminClient();
  const { data, error } = await (adminClient.from('orders') as any)
    .select('*, profiles(full_name, phone), order_items(id, product_title, product_size, price_at_purchase, quantity)')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Failed to query orders for admin:', error);
  }

  const orders = data ?? [];

  return <OrderManager initialOrders={orders} />;
}

export default function AdminOrdersPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="pb-4 border-b border-[#F4EBD9]/10">
        <h1 className="font-[family-name:var(--font-playfair)] text-2xl sm:text-3xl text-[#F4EBD9] font-black">
          Order Dispatch & Fulfillment
        </h1>
        <p className="text-xs font-mono text-[#D97706] uppercase tracking-wider mt-1">
          SHIPMENT CONTROL // INVOICES, COURIERS, WAYBILLS & STATUS
        </p>
      </div>

      <Suspense
        fallback={
          <div className="p-16 text-center text-[#F4EBD9]/60 font-mono text-xs uppercase tracking-widest animate-pulse">
            Syncing order transactions...
          </div>
        }
      >
        <OrdersSection />
      </Suspense>
    </div>
  );
}
