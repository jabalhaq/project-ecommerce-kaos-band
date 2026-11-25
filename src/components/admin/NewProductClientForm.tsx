'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Sparkles, Image as ImageIcon, Check } from 'lucide-react';
import { createProduct } from '@/app/actions/admin';
import ProductImageUploader from './ProductImageUploader';

interface NewProductClientFormProps {
  categories: { id: string; name: string }[];
  genres: { id: string; name: string }[];
}

export default function NewProductClientForm({
  categories,
  genres,
}: NewProductClientFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [originType, setOriginType] = useState<'IN_HOUSE' | 'IMPORT'>('IN_HOUSE');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [genreId, setGenreId] = useState(genres[0]?.id || '');
  const [basePrice, setBasePrice] = useState(385000);
  const [weight, setWeight] = useState(220);
  const [imageUrl, setImageUrl] = useState('/images/merch/midnight-ravens-tee.jpg');

  // Stock per size
  const [stockS, setStockS] = useState(10);
  const [stockM, setStockM] = useState(15);
  const [stockL, setStockL] = useState(20);
  const [stockXL, setStockXL] = useState(10);
  const [stockXXL, setStockXXL] = useState(5);

  const selectedCategoryObj = categories.find((c) => c.id === categoryId);
  const isAccessoryCategory = Boolean(
    selectedCategoryObj?.name?.toLowerCase().includes('accessor')
  );

  const handleCategoryChange = (nextCategoryId: string) => {
    setCategoryId(nextCategoryId);
    const nextCat = categories.find((c) => c.id === nextCategoryId);
    if (nextCat?.name?.toLowerCase().includes('accessor')) {
      setStockXL(0);
      setStockXXL(0);
    } else if (stockXL === 0 && stockXXL === 0) {
      setStockXL(10);
      setStockXXL(5);
    }
  };

  const presets = [
    { label: 'Midnight Ravens Tee', url: '/images/merch/midnight-ravens-tee.jpg' },
    { label: 'Black Velvet Vinyl', url: '/images/merch/black-velvet-vinyl.jpg' },
    { label: 'Static Wraith Tee', url: '/images/merch/static-wraith-tee.jpg' },
    { label: 'Prism Mystic Tour', url: '/images/merch/prism-tour-tee.jpg' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const finalSlug = slug.trim()
        ? slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
        : title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

      // Generate a unique SKU code with random salt to prevent collisions
      const prefix = finalSlug.replace(/[^a-z0-9]/gi, '').slice(0, 6).toUpperCase() || 'PROD';
      const salt = Math.random().toString(36).substring(2, 6).toUpperCase();

      const rawVariants = [
        { size: 'S' as const, sku: `${prefix}-${salt}-S`, stock_quantity: Number(stockS) || 0 },
        { size: 'M' as const, sku: `${prefix}-${salt}-M`, stock_quantity: Number(stockM) || 0 },
        { size: 'L' as const, sku: `${prefix}-${salt}-L`, stock_quantity: Number(stockL) || 0 },
        { size: 'XL' as const, sku: `${prefix}-${salt}-XL`, stock_quantity: Number(stockXL) || 0 },
        { size: 'XXL' as const, sku: `${prefix}-${salt}-XXL`, stock_quantity: Number(stockXXL) || 0 },
      ];

      const variants = rawVariants.filter((v) => v.stock_quantity > 0);

      const res = await createProduct({
        title,
        slug: finalSlug,
        description,
        origin_type: originType,
        category_id: categoryId || undefined,
        genre_id: genreId || undefined,
        base_price: Number(basePrice),
        weight_grams: Number(weight),
        is_active: true,
        variants: variants.length > 0 ? variants : [{ size: 'L', sku: `${prefix}-${salt}-L`, stock_quantity: 10 }],
        images: [{ url: imageUrl, is_primary: true }],
      });

      if (res.error) throw new Error(res.error);

      router.push('/admin/products');
      router.refresh();
    } catch (err: any) {
      alert(err.message || 'Failed to publish new product');
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 bg-[#0e0e0e] p-6 sm:p-8 rounded-2xl border border-[#F4EBD9]/15 shadow-2xl"
    >
      <div className="border-b border-[#F4EBD9]/10 pb-4 mb-6">
        <h2 className="text-xl font-bold text-[#F4EBD9] font-[family-name:var(--font-playfair)]">
          Merchandise Metadata
        </h2>
        <p className="text-xs font-mono text-[#D97706] uppercase tracking-wider mt-0.5">
          CATALOG SPEC // HEAVYWEIGHT COTTON & ANALOG VINYL
        </p>
      </div>

      {/* Title */}
      <div>
        <label className="block text-xs font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
          Drop Title <span className="text-[#D97706]">*</span>
        </label>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Midnight Ravens '94 World Tour Heavyweight Tee"
          className="w-full bg-black/50 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 text-[#F4EBD9] p-3 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/25"
        />
      </div>

      {/* Slug */}
      <div>
        <label className="block text-xs font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
          URL Slug (Auto-generated if blank)
        </label>
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="e.g. midnight-ravens-94-tour-tee"
          className="w-full bg-black/50 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 text-[#F4EBD9] p-3 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/25"
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
          Product Description
        </label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Crafted from heavyweight 240 GSM vintage-washed combed cotton with distressed print..."
          className="w-full bg-black/50 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 text-[#F4EBD9] p-3 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/25"
        />
      </div>

      {/* Origin Type */}
      <div>
        <label className="block text-xs font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
          Production Origin
        </label>
        <select
          value={originType}
          onChange={(e) => setOriginType(e.target.value as any)}
          className="w-full bg-black/50 border border-white/10 text-[#F4EBD9] p-3 text-xs font-mono rounded-lg outline-none focus:border-[#D97706]"
        >
          <option value="IN_HOUSE">In-House Custom (Bandung/Tokyo Atelier)</option>
          <option value="IMPORT">Official Import Vintage Archive</option>
        </select>
      </div>

      {/* Category & Genre */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
            Category
          </label>
          <select
            value={categoryId}
            onChange={(e) => handleCategoryChange(e.target.value)}
            required
            className="w-full bg-black/50 border border-white/10 text-[#F4EBD9] p-3 text-xs font-mono rounded-lg outline-none focus:border-[#D97706]"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
            Music Genre
          </label>
          <select
            value={genreId}
            onChange={(e) => setGenreId(e.target.value)}
            required
            className="w-full bg-black/50 border border-white/10 text-[#F4EBD9] p-3 text-xs font-mono rounded-lg outline-none focus:border-[#D97706]"
          >
            {genres.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Price & Weight */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
            Crate Price (IDR) <span className="text-[#D97706]">*</span>
          </label>
          <input
            type="number"
            required
            min={0}
            value={basePrice}
            onChange={(e) => setBasePrice(Number(e.target.value))}
            className="w-full bg-black/50 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 text-[#F4EBD9] p-3 text-xs font-mono rounded-lg outline-none transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
        </div>
        <div>
          <label className="block text-xs font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
            Shipping Weight (Grams)
          </label>
          <input
            type="number"
            required
            min={0}
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
            className="w-full bg-black/50 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 text-[#F4EBD9] p-3 text-xs font-mono rounded-lg outline-none transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
        </div>
      </div>

      {/* Image Uploader & Presets with Live Preview */}
      <ProductImageUploader
        value={imageUrl}
        onChange={setImageUrl}
        presets={presets}
        label="Merchandise Product Image"
      />

      {/* Stock Matrix per Size */}
      <fieldset className="border border-white/10 rounded-xl p-4 bg-black/30 space-y-3">
        <legend className="text-xs font-mono uppercase tracking-widest text-[#D97706] px-2 font-bold">
          Physical Stock per Size (Pcs)
        </legend>
        <p className="text-[11px] font-mono text-[#F4EBD9]/55">
          {isAccessoryCategory
            ? 'Accessories size chart covers S (53–55 cm), M (56–58 cm), and L (59–61 cm). XL & XXL default to 0.'
            : 'T-Shirt size chart covers S (46–48×66–68 cm) through XXL (58–60×76–79 cm).'}
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono">
          <div className="p-2.5 rounded-lg bg-zinc-950 border border-white/05 text-center">
            <label className="block text-xs font-bold text-[#F4EBD9] mb-1">Size S</label>
            <input
              type="number"
              min={0}
              value={stockS}
              onChange={(e) => setStockS(Number(e.target.value))}
              className="w-full text-center bg-black border border-white/15 focus:border-[#D97706] p-1.5 text-xs text-[#F4EBD9] font-bold rounded outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-950 border border-white/05 text-center">
            <label className="block text-xs font-bold text-[#F4EBD9] mb-1">Size M</label>
            <input
              type="number"
              min={0}
              value={stockM}
              onChange={(e) => setStockM(Number(e.target.value))}
              className="w-full text-center bg-black border border-white/15 focus:border-[#D97706] p-1.5 text-xs text-[#F4EBD9] font-bold rounded outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-950 border border-white/05 text-center">
            <label className="block text-xs font-bold text-[#F4EBD9] mb-1">Size L</label>
            <input
              type="number"
              min={0}
              value={stockL}
              onChange={(e) => setStockL(Number(e.target.value))}
              className="w-full text-center bg-black border border-white/15 focus:border-[#D97706] p-1.5 text-xs text-[#F4EBD9] font-bold rounded outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-950 border border-white/05 text-center">
            <label className="block text-xs font-bold text-[#F4EBD9] mb-1">Size XL</label>
            <input
              type="number"
              min={0}
              value={stockXL}
              onChange={(e) => setStockXL(Number(e.target.value))}
              className="w-full text-center bg-black border border-white/15 focus:border-[#D97706] p-1.5 text-xs text-[#F4EBD9] font-bold rounded outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-950 border border-white/05 text-center">
            <label className="block text-xs font-bold text-[#F4EBD9] mb-1">Size XXL</label>
            <input
              type="number"
              min={0}
              value={stockXXL}
              onChange={(e) => setStockXXL(Number(e.target.value))}
              className="w-full text-center bg-black border border-white/15 focus:border-[#D97706] p-1.5 text-xs text-[#F4EBD9] font-bold rounded outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
        </div>

        <div className="text-[11px] text-[#F4EBD9]/50 text-right pt-1 font-mono">
          Total Drop Stock:{' '}
          <span className="text-[#D97706] font-bold">
            {Number(stockS) + Number(stockM) + Number(stockL) + Number(stockXL) + Number(stockXXL)} pcs
          </span>
        </div>
      </fieldset>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-[#D97706] hover:bg-[#F4EBD9] text-[#121212] font-black text-xs font-mono uppercase tracking-widest py-3.5 rounded-xl transition-all duration-300 shadow-[0_0_20px_rgba(217,119,6,0.3)] hover:shadow-[0_0_30px_rgba(244,235,217,0.4)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
      >
        <Plus className="w-4 h-4 stroke-[2.5]" />
        <span>{loading ? 'Publishing Drop to Vault...' : 'Publish Product Drop to Vault'}</span>
      </button>
    </form>
  );
}
