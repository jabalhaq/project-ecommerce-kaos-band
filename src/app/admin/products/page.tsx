import { Suspense } from 'react';
import { createAdminClient } from '@/lib/supabase/admin';
import ProductManager from '@/components/admin/ProductManager';

export const metadata = {
  title: 'Products Catalogue | Admin CMS – SALAH SKENA',
  description: 'Manage product catalogue: create, edit, update stock, toggle status, and delete drops.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function ProductsSection() {
  const adminClient = createAdminClient();

  const [{ data: products, error: prodErr }, { data: categories }, { data: genres }] =
    await Promise.all([
      (adminClient.from('products') as any)
        .select(
          'id, title, slug, description, base_price, weight_grams, is_active, origin_type, genre_id, category_id, product_variants(id, stock_quantity, size, sku), product_images(id, image_url, is_primary)'
        )
        .order('created_at', { ascending: false }),
      (adminClient.from('categories') as any).select('id, name, slug').order('name'),
      (adminClient.from('genres') as any).select('id, name, slug').order('name'),
    ]);

  if (prodErr) {
    console.error('Failed to fetch admin products:', prodErr);
  }

  return (
    <ProductManager
      initialProducts={products ?? []}
      categories={categories ?? []}
      genres={genres ?? []}
    />
  );
}

export default function AdminProductsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="pb-4 border-b border-[#F4EBD9]/10">
        <h1 className="font-[family-name:var(--font-playfair)] text-2xl sm:text-3xl text-[#F4EBD9] font-black">
          Product Catalogue Management
        </h1>
        <p className="text-xs font-mono text-[#D97706] uppercase tracking-wider mt-1">
          MASTER CONTROL // INVENTORY, STOCKS, METADATA & PRICING
        </p>
      </div>

      <Suspense
        fallback={
          <div className="p-16 text-center text-[#F4EBD9]/60 font-mono text-xs uppercase tracking-widest animate-pulse">
            Syncing catalog archives...
          </div>
        }
      >
        <ProductsSection />
      </Suspense>
    </div>
  );
}
