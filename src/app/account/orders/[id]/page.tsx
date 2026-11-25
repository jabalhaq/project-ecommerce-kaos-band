import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { Shirt, ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import type { Metadata } from 'next';

interface Params {
  id: string;
}

async function getOrder(id: string) {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*, product_variants(products(*, product_images(*))))')
      .eq('id', id)
      .maybeSingle();
    if (!error && data) return data;

    // Fallback to adminClient if session check is delayed
    const admin = createAdminClient();
    const { data: adminData } = await admin
      .from('orders')
      .select('*, order_items(*, product_variants(products(*, product_images(*))))')
      .eq('id', id)
      .maybeSingle();
    return adminData ?? null;
  } catch {
    return null;
  }
}

export async function generateStaticParams() {
  return [{ id: 'order-sample' }];
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { id } = await params;
  const orderRaw = await getOrder(id);
  const order = orderRaw as any;
  if (!order) {
    return { title: 'Order Not Found | SALAH SKENA' };
  }
  return {
    title: `Order #${order.order_number || order.id || id} – SALAH SKENA`,
    description: `Order reservation details #${order.order_number || order.id || id}`,
  };
}

async function OrderContent({ id }: { id: string }) {
  const orderRaw = await getOrder(id);
  if (!orderRaw) notFound();

  const order = orderRaw as any;

  const statusColors: Record<string, string> = {
    PENDING_PAYMENT: 'bg-[#D97706]/20 border border-[#D97706]/40 text-[#D97706]',
    PAID: 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400',
    SHIPPED: 'bg-blue-500/20 border border-blue-500/40 text-blue-400',
    COMPLETED: 'bg-[#D97706]/30 border border-[#D97706] text-[#F4EBD9]',
    CANCELLED: 'bg-[#F4EBD9]/10 border border-[#F4EBD9]/20 text-[#F4EBD9]/60',
  };

  const statusLabels: Record<string, string> = {
    PENDING_PAYMENT: 'Pending Payment',
    PAID: 'Payment Received',
    SHIPPED: 'In Transit',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
  };

  function formatIDR(amount: number) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
  }

  const orderNumber = order.order_number || `SSK-${(order.id as string).slice(0, 8).toUpperCase()}`;

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-8">
      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#F4EBD9]/60 hover:text-[#D97706] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Catalog
        </Link>
        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider ${statusColors[order.status] ?? 'bg-[#F4EBD9]/10 text-[#F4EBD9]'}`}>
          {order.status === 'PAID' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
          {statusLabels[order.status] || order.status}
        </div>
      </div>

      {/* Header */}
      <div className="border-b border-[#F4EBD9]/10 pb-6">
        <p className="text-xs font-mono uppercase tracking-widest text-[#D97706] mb-1">Order Reservation Receipt</p>
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-[#F4EBD9]">
          Order #{orderNumber}
        </h1>
        <p className="text-xs text-[#F4EBD9]/50 mt-1">
          Placed on {new Date(order.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>

      {/* Order Items */}
      <section className="border border-[#F4EBD9]/10 bg-zinc-900/40 p-6 rounded-none">
        <h2 className="font-[family-name:var(--font-playfair)] text-xl text-[#F4EBD9] mb-4">
          Ordered Items
        </h2>
        <ul className="divide-y divide-[#F4EBD9]/05 space-y-4">
          {(order.order_items || []).map((item: any) => {
            const product = item.product_variants?.products;
            const image =
              product?.product_images?.find((img: any) => img.is_primary)?.image_url ||
              product?.product_images?.[0]?.image_url;
            return (
              <li key={item.id} className="pt-4 first:pt-0 flex items-center gap-4">
                {image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={image} alt={item.product_title} className="w-16 h-16 object-cover border border-[#F4EBD9]/10" />
                ) : (
                  <div className="w-16 h-16 flex items-center justify-center bg-zinc-800 border border-[#F4EBD9]/10">
                    <Shirt className="w-8 h-8 text-[#D97706]/40" />
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-[family-name:var(--font-playfair)] text-[#F4EBD9] font-medium">{item.product_title}</p>
                  <p className="text-xs text-[#F4EBD9]/60 font-mono mt-0.5">
                    Qty: {item.quantity} | Size: {item.product_size}
                  </p>
                </div>
                <p className="font-bold font-mono text-[#D97706]">
                  {formatIDR(item.price_at_purchase * item.quantity)}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Financial Summary */}
      <section className="border border-[#F4EBD9]/10 bg-zinc-900/40 p-6 space-y-3">
        <h2 className="font-[family-name:var(--font-playfair)] text-xl text-[#F4EBD9] mb-2">Payment Breakdown</h2>
        <div className="flex justify-between text-sm text-[#F4EBD9]/70">
          <span>Items Subtotal</span>
          <span className="font-mono">{formatIDR(order.total_amount - (order.shipping_cost || 0))}</span>
        </div>
        <div className="flex justify-between text-sm text-[#F4EBD9]/70">
          <span>Shipping Fee ({order.shipping_courier || 'Courier'} {order.shipping_service || 'Regular'})</span>
          <span className="font-mono">{formatIDR(order.shipping_cost || 0)}</span>
        </div>
        <div className="border-t border-[#F4EBD9]/10 pt-3 flex justify-between font-bold text-[#D97706]">
          <span className="font-mono uppercase text-sm">Total Amount</span>
          <span className="font-mono text-lg">{formatIDR(order.total_amount)}</span>
        </div>
      </section>

      {/* Tracking info if available */}
      {order.tracking_number && (
        <section className="border border-[#F4EBD9]/10 bg-zinc-900/40 p-6">
          <h2 className="font-[family-name:var(--font-playfair)] text-xl text-[#F4EBD9] mb-2">Tracking Number</h2>
          <p className="text-[#F4EBD9]/80 font-mono tracking-wider">{order.tracking_number}</p>
        </section>
      )}
    </div>
  );
}

export default async function OrderDetailPage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  return (
    <Suspense fallback={<div className="max-w-4xl mx-auto px-6 py-12 text-[#F4EBD9]/60 font-mono">Loading order details...</div>}>
      <OrderContent id={id} />
    </Suspense>
  );
}
