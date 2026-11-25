import HeroKalcer from '@/components/home/HeroKalcer';
import MarqueeKalcer from '@/components/home/MarqueeKalcer';
import GenresKalcer from '@/components/home/GenresKalcer';
import FeaturedKalcer from '@/components/home/FeaturedKalcer';
import ManifestoKalcer from '@/components/home/ManifestoKalcer';
import { getProducts } from '@/app/actions/products';

export const revalidate = 60; // Revalidate every minute

export default async function HomePage() {
  let products: Awaited<ReturnType<typeof getProducts>>['data'] = [];
  try {
    const { data } = await getProducts({ limit: 12 });
    products = data ?? [];
  } catch (error) {
    console.error('Failed to load homepage products:', error);
  }

  return (
    <div className="flex flex-col w-full bg-[#121212] min-h-screen text-[#F4EBD9]">
      {/* ── 1. Parallax Cinematic Hero with Rotating Vinyl & Swipeable Merch Sleeve ── */}
      <HeroKalcer products={products} />

      {/* ── 2. Infinite Rolling Ticker / Marquee ── */}
      <MarqueeKalcer />

      {/* ── 3. Movement / Genre Archive Digging (No Emojis, Sleek Badges) ── */}
      <GenresKalcer />

      {/* ── 4. Featured Drops & Archival Vault Spotlight ── */}
      <FeaturedKalcer products={products.slice(0, 8)} />

      {/* ── 5. Analog Manifesto, Craftsmanship Pillars & Secret Drop Club ── */}
      <ManifestoKalcer />
    </div>
  );
}
