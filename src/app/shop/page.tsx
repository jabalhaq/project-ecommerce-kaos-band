import React, { Suspense } from 'react';
import Link from 'next/link';
import { getProducts } from '@/app/actions/products';
import ShopFilterBar from '@/components/shop/ShopFilterBar';
import ShopProductCard, { ShopProductProps } from '@/components/shop/ShopProductCard';
import { Disc3, Layers, ShieldCheck, Flame, RotateCcw, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

interface SearchParams {
  genre?: string;
  origin?: string;
  search?: string;
  sort?: string;
  page?: string;
}

// Fallback curated archival pieces if database is unseeded
const CURATED_SHOP_ITEMS: Omit<ShopProductProps, 'index'>[] = [
  {
    id: 'curated-01',
    slug: 'midnight-ravens-world-tour-94-tee',
    title: "Midnight Ravens '94 World Tour Heavyweight Tee",
    base_price: 385000,
    origin_type: 'IMPORT',
    genre: { name: 'Metal', slug: 'metal' },
    product_images: [{ image_url: '/images/merch/midnight-ravens-tee.jpg' }],
    description: '240 GSM vintage washed black heavy cotton with skull & raven tour graphic, authentic distressed screenprint.',
  },
  {
    id: 'curated-02',
    slug: 'black-velvet-revolution-first-pressing-vinyl',
    title: 'Black Velvet Revolution: The Nocturnal Hours (180g Wax)',
    base_price: 495000,
    origin_type: 'IMPORT',
    genre: { name: 'Classic Rock', slug: 'classic-rock' },
    product_images: [{ image_url: '/images/merch/black-velvet-vinyl.jpg' }],
    description: 'Gatefold double-LP first pressing on 180-gram audiophile black vinyl cut from original master tapes.',
  },
  {
    id: 'curated-03',
    slug: 'static-wraith-feed-the-noise-grunge-tee',
    title: 'Static Wraith "Feed The Noise" Acid-Wash Tee',
    base_price: 360000,
    origin_type: 'IN_HOUSE',
    genre: { name: 'Grunge', slug: 'grunge' },
    product_images: [{ image_url: '/images/merch/static-wraith-tee.jpg' }],
    description: 'Faded olive charcoal wash with 90s distressed grunge artwork, pre-shrunk boxy streetwear cut.',
  },
  {
    id: 'curated-04',
    slug: 'prism-classic-rock-tour-76-distressed-tee',
    title: 'Prism Mystic US Tour 1976 Single-Stitch Tee',
    base_price: 395000,
    origin_type: 'IMPORT',
    genre: { name: 'Classic Rock', slug: 'classic-rock' },
    product_images: [{ image_url: '/images/merch/prism-tour-tee.jpg' }],
    description: 'Golden prism psychedelic illustration, single-needle sleeve hems on washed carbon black.',
  },
];

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Number(params?.page) || 1;
  const limit = 12;

  const result = await getProducts({
    genre: params?.genre,
    origin: params?.origin,
    search: params?.search,
    sort: params?.sort,
    page,
    limit,
  });

  const products = result?.data ?? [];
  const dbTotal = result?.total ?? 0;

  // If the database has 0 products and no active filter applied, use our curated fallback
  const isZeroDb = dbTotal === 0 && !params?.genre && !params?.origin && !params?.search;
  
  // Filter fallback items if filter params are set when DB has 0 items
  let displayProducts: any[] = products;
  let totalCount = dbTotal;

  if (products.length === 0 && (isZeroDb || dbTotal === 0)) {
    let filtered = [...CURATED_SHOP_ITEMS];
    if (params?.genre) {
      filtered = filtered.filter((item) =>
        item.genre?.name.toLowerCase().includes(params.genre!.toLowerCase()) ||
        item.genre?.slug?.toLowerCase().includes(params.genre!.toLowerCase())
      );
    }
    if (params?.origin) {
      filtered = filtered.filter((item) =>
        item.origin_type?.toUpperCase() === params.origin!.toUpperCase()
      );
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      filtered = filtered.filter((item) =>
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
      );
    }
    displayProducts = filtered;
    totalCount = filtered.length;
  }

  const totalPages = Math.ceil(totalCount / limit);

  return (
    <div className="w-full bg-[#121212] min-h-screen text-[#F4EBD9] analog-noise">
      {/* ── Shop Editorial Header ── */}
      <section className="relative border-b border-[#D97706]/20 bg-[#0d0d0d] pt-14 pb-12 overflow-hidden">
        {/* Ambient Glows */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#D97706]/10 rounded-full blur-[140px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2.5 px-3 py-1 border border-[#D97706]/40 bg-[#D97706]/10 text-[#D97706] text-xs font-mono uppercase tracking-[0.25em]">
                <Disc3 className="w-3.5 h-3.5 animate-spin-slow" />
                <span>Archive Vault // Catalog 01</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#F4EBD9] tracking-tight">
                BROWSE THE CRATE.
              </h1>
              <p className="text-sm sm:text-base text-[#F4EBD9]/70 max-w-2xl font-sans">
                Curated band merchandise, heavyweight vintage-washed tour tees, and audiophile first-pressing vinyl records cataloged from the golden era of rock, metal, punk & grunge.
              </p>
            </div>

            {/* Quick Stats Pill */}
            <div className="hidden lg:flex items-center gap-6 bg-zinc-900/80 border border-[#F4EBD9]/15 px-5 py-3 backdrop-blur-md">
              <div>
                <span className="block text-xs font-mono text-[#D97706]">AUTHENTICITY</span>
                <span className="text-sm font-bold font-mono">100% CERTIFIED</span>
              </div>
              <div className="h-6 w-px bg-white/10" />
              <div>
                <span className="block text-xs font-mono text-[#D97706]">FABRIC SPEC</span>
                <span className="text-sm font-bold font-mono">240 GSM COTTON</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Main Catalog Workspace ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        {/* Interactive Filter & Search Bar */}
        <Suspense fallback={<div className="h-24 bg-zinc-900/50 animate-pulse mb-8" />}>
          <ShopFilterBar
            currentGenre={params?.genre}
            currentOrigin={params?.origin}
            currentSearch={params?.search}
            currentSort={params?.sort}
            totalResults={totalCount}
          />
        </Suspense>

        {/* ── Product Grid or Empty State ── */}
        {displayProducts.length > 0 ? (
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {displayProducts.map((p: any, idx: number) => (
                <ShopProductCard
                  key={p.id}
                  id={p.id}
                  slug={p.slug}
                  title={p.title || p.name}
                  name={p.name}
                  base_price={p.base_price || p.price}
                  price={p.price}
                  origin_type={p.origin_type}
                  genre={p.genre}
                  product_images={p.product_images}
                  images={p.images}
                  description={p.description}
                  index={idx}
                />
              ))}
            </div>

            {/* ── Pagination ── */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-16 pt-8 border-t border-[#F4EBD9]/10">
                {page > 1 && (
                  <Link
                    href={`/shop?${new URLSearchParams({ ...(params as any), page: String(page - 1) }).toString()}`}
                    className="h-10 px-4 flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider border border-[#F4EBD9]/20 text-[#F4EBD9] hover:border-[#D97706] hover:text-[#D97706] transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Prev</span>
                  </Link>
                )}

                {Array.from({ length: totalPages }).map((_, i) => {
                  const pageNum = i + 1;
                  const isCurrent = pageNum === page;
                  return (
                    <Link
                      key={pageNum}
                      href={`/shop?${new URLSearchParams({ ...(params as any), page: String(pageNum) }).toString()}`}
                      className={`w-10 h-10 flex items-center justify-center text-xs font-mono font-bold border transition-colors ${
                        isCurrent
                          ? 'bg-[#D97706] text-[#121212] border-[#D97706]'
                          : 'border-[#F4EBD9]/20 text-[#F4EBD9] hover:border-[#D97706] hover:text-[#D97706]'
                      }`}
                    >
                      {pageNum}
                    </Link>
                  );
                })}

                {page < totalPages && (
                  <Link
                    href={`/shop?${new URLSearchParams({ ...(params as any), page: String(page + 1) }).toString()}`}
                    className="h-10 px-4 flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider border border-[#F4EBD9]/20 text-[#F4EBD9] hover:border-[#D97706] hover:text-[#D97706] transition-colors"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            )}
          </div>
        ) : (
          /* Empty Search / Filter State (NO EMOJIS) */
          <div className="py-24 px-6 text-center bg-[#141414] border border-[#F4EBD9]/15 max-w-2xl mx-auto shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-zinc-900 border border-[#D97706]/40 flex items-center justify-center text-[#D97706] mx-auto mb-6">
              <Disc3 className="w-8 h-8 animate-spin-slow" />
            </div>
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#D97706] block mb-2">
              CATALOG NO FREQUENCY MATCH
            </span>
            <h3 className="text-2xl font-black text-[#F4EBD9] mb-3">
              No Wax or Garments Found.
            </h3>
            <p className="text-sm text-[#F4EBD9]/60 mb-8 max-w-md mx-auto font-sans leading-relaxed">
              We couldn&apos;t find any pieces matching your specific filter criteria or search query. Try broadening your terms or clear all active filters.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-[#D97706] hover:bg-[#F4EBD9] text-[#121212] font-black text-xs font-mono uppercase tracking-[0.2em] px-8 py-3.5 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Crate Filters</span>
            </Link>
          </div>
        )}

        {/* ── Crate Quality Assurance Banner ── */}
        <section className="mt-20 pt-12 border-t border-[#F4EBD9]/10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-[#141414] border border-[#F4EBD9]/10 flex items-start gap-4">
            <div className="w-10 h-10 rounded-sm bg-zinc-900 border border-[#F4EBD9]/20 flex items-center justify-center text-[#D97706] shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-black text-[#F4EBD9] uppercase font-mono mb-1">
                240 GSM Pre-Shrunk
              </h4>
              <p className="text-xs text-[#F4EBD9]/60 leading-relaxed">
                Artisanal enzyme wash, single-stitch vintage hems, custom street boxy cut.
              </p>
            </div>
          </div>

          <div className="p-6 bg-[#141414] border border-[#F4EBD9]/10 flex items-start gap-4">
            <div className="w-10 h-10 rounded-sm bg-zinc-900 border border-[#F4EBD9]/20 flex items-center justify-center text-[#D97706] shrink-0">
              <Disc3 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-black text-[#F4EBD9] uppercase font-mono mb-1">
                180g Master Wax
              </h4>
              <p className="text-xs text-[#F4EBD9]/60 leading-relaxed">
                Pure heavyweight vinyl pressings preserved in antistatic inner jackets.
              </p>
            </div>
          </div>

          <div className="p-6 bg-[#141414] border border-[#F4EBD9]/10 flex items-start gap-4">
            <div className="w-10 h-10 rounded-sm bg-zinc-900 border border-[#F4EBD9]/20 flex items-center justify-center text-[#D97706] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-black text-[#F4EBD9] uppercase font-mono mb-1">
                Rigid Crate Dispatch
              </h4>
              <p className="text-xs text-[#F4EBD9]/60 leading-relaxed">
                Double-walled reinforced packaging to prevent bent jacket corners during transit.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}