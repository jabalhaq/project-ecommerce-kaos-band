import { Suspense } from 'react';
import HeroKalcer from '@/components/home/HeroKalcer';
import MarqueeKalcer from '@/components/home/MarqueeKalcer';
import GenresKalcer from '@/components/home/GenresKalcer';
import FeaturedKalcer from '@/components/home/FeaturedKalcer';
import ManifestoKalcer from '@/components/home/ManifestoKalcer';
import { getProducts } from '@/app/actions/products';

export const revalidate = 60; // Revalidate every minute

async function FeaturedSection() {
  try {
    const { data } = await getProducts({ limit: 8 });
    return <FeaturedKalcer products={data ?? []} />;
  } catch (error) {
    console.error('Failed to load featured products:', error);
    return <FeaturedKalcer products={[]} />;
  }
}

export default function HomePage() {
  return (
    <div className="flex flex-col w-full bg-[#121212] min-h-screen text-[#F4EBD9]">
      {/* ── 1. Parallax Cinematic Hero with Rotating Vinyl & Turntable Equalizer ── */}
      <HeroKalcer />

      {/* ── 2. Infinite Rolling Ticker / Marquee ── */}
      <MarqueeKalcer />

      {/* ── 3. Movement / Genre Archive Digging (No Emojis, Sleek Badges) ── */}
      <GenresKalcer />

      {/* ── 4. Featured Drops & Archival Vault Spotlight ── */}
      <Suspense
        fallback={
          <div className="py-24 text-center">
            <div className="inline-block w-8 h-8 border-2 border-[#D97706] border-t-transparent rounded-full animate-spin mb-3" />
            <p className="font-mono text-xs uppercase tracking-widest text-[#F4EBD9]/60">
              Uncrating Vault Archives...
            </p>
          </div>
        }
      >
        <FeaturedSection />
      </Suspense>

      {/* ── 5. Analog Manifesto, Craftsmanship Pillars & Secret Drop Club ── */}
      <ManifestoKalcer />
    </div>
  );
}
