import { Suspense } from 'react';
import Link from 'next/link';
import { createAdminClient } from '@/lib/supabase/admin';
import { ArrowLeft } from 'lucide-react';
import NewProductClientForm from '@/components/admin/NewProductClientForm';

export const metadata = {
  title: 'New Product Drop | Admin CMS – SALAH SKENA',
  description: 'Create a new product entry with images, variants, and metadata.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function NewProductLoader() {
  const adminClient = createAdminClient();
  const [{ data: categories }, { data: genres }] = await Promise.all([
    (adminClient.from('categories') as any).select('id, name').order('name'),
    (adminClient.from('genres') as any).select('id, name').order('name'),
  ]);

  return (
    <NewProductClientForm
      categories={categories ?? []}
      genres={genres ?? []}
    />
  );
}

export default function NewProductPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-[#F4EBD9]/10">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="p-2 rounded-full bg-white/[0.04] border border-white/10 hover:border-[#D97706] text-[#F4EBD9] hover:text-[#D97706] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-[family-name:var(--font-playfair)] text-2xl sm:text-3xl text-[#F4EBD9] font-black">
              Add New Product Drop
            </h1>
            <p className="text-xs font-mono text-[#D97706] uppercase tracking-wider mt-0.5">
              CATALOG ENTRY // HEAVYWEIGHT 240 GSM & 180G WAX
            </p>
          </div>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="p-16 text-center text-[#F4EBD9]/60 font-mono text-xs uppercase tracking-widest animate-pulse">
            Loading merchandise form...
          </div>
        }
      >
        <NewProductLoader />
      </Suspense>
    </div>
  );
}
