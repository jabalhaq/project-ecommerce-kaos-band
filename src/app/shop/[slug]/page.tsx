import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import AddToCartButton from '@/components/AddToCartButton';
import { Disc, ArrowLeft, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { detectProductSizeCategory } from '@/lib/size-charts';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = 'force-dynamic';
export const dynamicParams = true;
export const revalidate = 0;

// Curated fallbacks in case of fresh / unseeded database
const CURATED_SHOP_FALLBACKS: any[] = [
  {
    id: 'curated-01',
    slug: 'midnight-ravens-world-tour-94-tee',
    title: "Midnight Ravens '94 World Tour Heavyweight Tee",
    base_price: 385000,
    origin_type: 'IMPORT',
    genres: { name: 'Metal', slug: 'metal' },
    product_images: [{ image_url: '/images/merch/midnight-ravens-tee.jpg', is_primary: true }],
    product_variants: [
      { id: 'v-m', size: 'M', stock_quantity: 25, sku: 'MR94-M' },
      { id: 'v-l', size: 'L', stock_quantity: 25, sku: 'MR94-L' },
      { id: 'v-xl', size: 'XL', stock_quantity: 25, sku: 'MR94-XL' },
    ],
    description: '240 GSM vintage washed black heavy cotton with skull & raven tour graphic, authentic distressed screenprint.',
  },
  {
    id: 'curated-02',
    slug: 'black-velvet-revolution-first-pressing-vinyl',
    title: 'Black Velvet Revolution: The Nocturnal Hours (180g Wax)',
    base_price: 495000,
    origin_type: 'IMPORT',
    genres: { name: 'Classic Rock', slug: 'classic-rock' },
    product_images: [{ image_url: '/images/merch/black-velvet-vinyl.jpg', is_primary: true }],
    product_variants: [
      { id: 'v-wax', size: 'L', stock_quantity: 25, sku: 'BVR-180G' },
    ],
    description: 'Gatefold double-LP first pressing on 180-gram audiophile black vinyl cut from original master tapes.',
  },
  {
    id: 'curated-03',
    slug: 'static-wraith-feed-the-noise-grunge-tee',
    title: 'Static Wraith "Feed The Noise" Acid-Wash Tee',
    base_price: 360000,
    origin_type: 'IN_HOUSE',
    genres: { name: 'Grunge', slug: 'grunge' },
    product_images: [{ image_url: '/images/merch/static-wraith-tee.jpg', is_primary: true }],
    product_variants: [
      { id: 'v-s', size: 'S', stock_quantity: 25, sku: 'SW-S' },
      { id: 'v-m', size: 'M', stock_quantity: 25, sku: 'SW-M' },
      { id: 'v-l', size: 'L', stock_quantity: 25, sku: 'SW-L' },
      { id: 'v-xl', size: 'XL', stock_quantity: 25, sku: 'SW-XL' },
    ],
    description: 'Faded olive charcoal wash with 90s distressed grunge artwork, pre-shrunk boxy streetwear cut.',
  },
  {
    id: 'curated-04',
    slug: 'prism-classic-rock-tour-76-distressed-tee',
    title: 'Prism Mystic US Tour 1976 Single-Stitch Tee',
    base_price: 395000,
    origin_type: 'IMPORT',
    genres: { name: 'Classic Rock', slug: 'classic-rock' },
    product_images: [{ image_url: '/images/merch/prism-tour-tee.jpg', is_primary: true }],
    product_variants: [
      { id: 'v-m', size: 'M', stock_quantity: 25, sku: 'PRISM-M' },
      { id: 'v-l', size: 'L', stock_quantity: 25, sku: 'PRISM-L' },
      { id: 'v-xl', size: 'XL', stock_quantity: 25, sku: 'PRISM-XL' },
      { id: 'v-xxl', size: 'XXL', stock_quantity: 25, sku: 'PRISM-XXL' },
    ],
    description: 'Golden prism psychedelic illustration, single-needle sleeve hems on washed carbon black.',
  },
];

async function getProduct(slug: string) {
  try {
    const adminClient = createAdminClient();
    const { data, error } = await (adminClient
      .from('products') as any)
      .select('*, product_images(*), product_variants(*), categories(name, slug), genres(name, slug)')
      .eq('slug', slug)
      .single();

    if (error || !data) {
      const fallback = CURATED_SHOP_FALLBACKS.find((it) => it.slug === slug);
      if (fallback) return fallback;
      return null;
    }
    return data;
  } catch {
    const fallback = CURATED_SHOP_FALLBACKS.find((it) => it.slug === slug);
    if (fallback) return fallback;
    return null;
  }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return { title: 'Product Not Found | SALAH SKENA' };
  }

  const primaryImage =
    product.product_images?.find((img: any) => img.is_primary)?.image_url ||
    product.product_images?.[0]?.image_url;

  return {
    title: `${product.title} | SALAH SKENA`,
    description: product.description,
    openGraph: {
      title: product.title,
      description: product.description,
      images: primaryImage ? [{ url: primaryImage }] : [],
    },
  };
}

function formatIDR(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

async function ProductContent({ slug }: { slug: string }) {
  const product = await getProduct(slug);
  if (!product) notFound();

  const primaryImage =
    product.product_images?.find((img: any) => img.is_primary)?.image_url ||
    product.product_images?.[0]?.image_url ||
    '/images/merch/midnight-ravens-tee.jpg';
  const secondaryImages =
    product.product_images?.filter((img: any) => img.image_url !== primaryImage) || [];

  const genreName = product.genres?.name || product.genre?.name || 'Underground';
  const categoryObj = product.categories || product.category || null;
  const isAccessory =
    detectProductSizeCategory({
      categoryName: categoryObj?.name,
      categorySlug: categoryObj?.slug,
      title: product.title,
    }) === 'ACCESSORIES';

  return (
    <div className="space-y-8">
      {/* Back to shop */}
      <div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#F4EBD9]/60 hover:text-[#D97706] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Vault Catalog</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
        {/* Left: Product Images */}
        <div className="space-y-4">
          <div className="aspect-[4/5] bg-zinc-950 border border-[#F4EBD9]/15 rounded-2xl overflow-hidden relative shadow-2xl group">
            {/* Ambient glow */}
            <div className="absolute inset-0 bg-[#D97706]/5 group-hover:bg-[#D97706]/10 transition-colors pointer-events-none" />

            {primaryImage ? (
              <img
                src={primaryImage}
                alt={product.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[#D97706]/20">
                <Disc className="w-16 h-16 animate-spin-slow mb-2" />
                <span className="font-mono text-xs uppercase tracking-widest">Salah Skena Wax</span>
              </div>
            )}

            {product.origin_type && (
              <span className="absolute top-4 left-4 bg-[#D97706] text-[#121212] px-3 py-1 font-black text-xs font-mono uppercase tracking-widest rounded shadow-md">
                {product.origin_type === 'IMPORT' ? 'Official Import' : 'In-House Custom'}
              </span>
            )}
          </div>

          {secondaryImages.length > 0 && (
            <div className="grid grid-cols-4 gap-3">
              {secondaryImages.map((imgObj: any, idx: number) => (
                <div
                  key={idx}
                  className="aspect-square bg-zinc-900 border border-[#F4EBD9]/10 rounded-xl overflow-hidden hover:border-[#D97706] transition-all cursor-pointer"
                >
                  <img
                    src={imgObj.image_url}
                    alt={`${product.title} ${idx + 2}`}
                    className="w-full h-full object-cover opacity-70 hover:opacity-100 transition-opacity"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details & Add to Cart */}
        <div className="space-y-6 flex flex-col justify-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#D97706] uppercase tracking-widest mb-2 font-bold">
              <span>GENRE // {genreName}</span>
              <span>•</span>
              <span>AUTHENTIC ARCHIVE</span>
            </div>
            <h1 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl lg:text-5xl font-black text-[#F4EBD9] leading-tight">
              {product.title}
            </h1>
            <p className="text-2xl sm:text-3xl text-[#D97706] font-bold font-mono mt-3">
              {formatIDR(product.base_price)}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 text-xs sm:text-sm text-[#F4EBD9]/80 leading-relaxed font-sans">
            {product.description ||
              (isAccessory
                ? 'Handcrafted archival accessory engineered for comfort, durability, and underground street utility.'
                : 'Crafted from heavyweight combed cotton with authentic vintage wash and distressed finish.')}
          </div>

          {/* Size Selector & Add to Cart Component */}
          <AddToCartButton
            product={{
              id: product.id,
              title: product.title,
              base_price: product.base_price,
              images: [primaryImage],
              variants: product.product_variants || [],
              category: categoryObj,
            }}
            inventory={product.product_variants || []}
            category={categoryObj}
          />

          {/* Guarantee Badges */}
          <div className="pt-6 border-t border-white/10 grid grid-cols-3 gap-3 text-center text-[10px] font-mono text-[#F4EBD9]/60">
            <div className="p-3 rounded-xl bg-black/40 border border-white/05 flex flex-col items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#D97706]" />
              <span>{isAccessory ? 'Custom Craftsmanship' : 'Authentic Screenprint'}</span>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-white/05 flex flex-col items-center gap-1.5">
              <Truck className="w-4 h-4 text-[#D97706]" />
              <span>Nationwide Shipping</span>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-white/05 flex flex-col items-center gap-1.5">
              <RefreshCw className="w-4 h-4 text-[#D97706]" />
              <span>{isAccessory ? 'Archival Fit S–L' : 'Heavyweight 240 GSM'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <Suspense
        fallback={
          <div className="p-24 text-center text-[#F4EBD9]/60 font-mono text-xs uppercase tracking-widest animate-pulse">
            Loading archival piece from crate...
          </div>
        }
      >
        <ProductContent slug={slug} />
      </Suspense>
    </div>
  );
}
