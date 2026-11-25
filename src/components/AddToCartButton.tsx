'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ShoppingBag, Info, Ruler, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { useCartStore } from '@/stores/cart-store';
import {
  ACCESSORIES_SIZE_CHART,
  SIZE_ORDER,
  TSHIRT_SIZE_CHART,
  detectProductSizeCategory,
  type SizeChartCategory,
} from '@/lib/size-charts';

interface VariantOption {
  id: string;
  size: string;
  stock_quantity: number;
}

interface AddToCartButtonProps {
  product: {
    id: string;
    title?: string;
    name?: string;
    base_price: number;
    images?: string[] | null;
    variants?: VariantOption[];
    category?: { name?: string | null; slug?: string | null } | null;
    categories?: { name?: string | null; slug?: string | null } | null;
  };
  inventory?: VariantOption[];
  category?: { name?: string | null; slug?: string | null } | null;
}

export default function AddToCartButton({
  product,
  inventory,
  category,
}: AddToCartButtonProps) {
  const title = product.title || product.name || 'Untitled Drop';
  const resolvedCategory = category || product.categories || product.category;

  const productSizeCategory = useMemo(
    () =>
      detectProductSizeCategory({
        categoryName: resolvedCategory?.name,
        categorySlug: resolvedCategory?.slug,
        title,
      }),
    [resolvedCategory?.name, resolvedCategory?.slug, title]
  );

  const isAccessory = productSizeCategory === 'ACCESSORIES';

  const displayVariants = useMemo<VariantOption[]>(() => {
    const raw =
      inventory ||
      product.variants ||
      (product as { product_variants?: VariantOption[] }).product_variants ||
      [];

    const sorted = [...raw].sort((a, b) => {
      const idxA = SIZE_ORDER.indexOf(a.size.toUpperCase());
      const idxB = SIZE_ORDER.indexOf(b.size.toUpperCase());
      return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    });

    if (sorted.length === 0) {
      return isAccessory
        ? [
            { id: 's', size: 'S', stock_quantity: 10 },
            { id: 'm', size: 'M', stock_quantity: 10 },
            { id: 'l', size: 'L', stock_quantity: 10 },
          ]
        : [
            { id: 's', size: 'S', stock_quantity: 10 },
            { id: 'm', size: 'M', stock_quantity: 10 },
            { id: 'l', size: 'L', stock_quantity: 10 },
            { id: 'xl', size: 'XL', stock_quantity: 10 },
            { id: 'xxl', size: 'XXL', stock_quantity: 10 },
          ];
    }

    if (isAccessory) {
      const accessorySizes = sorted.filter((v) =>
        ['S', 'M', 'L'].includes(v.size.toUpperCase())
      );
      if (accessorySizes.length > 0) {
        return accessorySizes;
      }
    }

    return sorted;
  }, [inventory, isAccessory, product]);

  const defaultSelectedSize = useMemo(() => {
    const inStock = displayVariants.find((v) => v.stock_quantity > 0);
    return inStock?.size || displayVariants[0]?.size || (isAccessory ? 'M' : 'L');
  }, [displayVariants, isAccessory]);

  const [selectedSizeState, setSelectedSize] = useState<string>(defaultSelectedSize);
  const selectedSize = displayVariants.some((v) => v.size === selectedSizeState)
    ? selectedSizeState
    : defaultSelectedSize;

  const [quantity, setQuantity] = useState<number>(1);
  const [added, setAdded] = useState(false);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [chartTab, setChartTab] = useState<SizeChartCategory>(productSizeCategory);

  useEffect(() => {
    if (!sizeChartOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSizeChartOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sizeChartOpen]);

  const addItem = useCartStore((state) => state.addItem);
  const imageUrl = product.images?.[0] || '';

  const selectedVariant =
    displayVariants.find((v) => v.size === selectedSize) || displayVariants[0];
  const isOutOfStock =
    Boolean(selectedVariant) && selectedVariant.stock_quantity <= 0;

  const selectedMeasurementHint = useMemo(() => {
    const upper = selectedSize.toUpperCase();
    if (isAccessory) {
      const match = ACCESSORIES_SIZE_CHART.find((r) => r.size === upper);
      if (!match) return null;
      return `Head ${match.headCircumference} • Flat Width ${match.flatWidth} • Total Length ${match.totalLength}`;
    }
    const match = TSHIRT_SIZE_CHART.find((r) => r.size === upper);
    if (!match) return null;
    return `Width ${match.width} × Length ${match.length}`;
  }, [isAccessory, selectedSize]);

  const handleOpenSizeChart = () => {
    setChartTab(productSizeCategory);
    setSizeChartOpen(true);
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem({
      productId: product.id,
      variantId: selectedVariant?.id || product.id,
      title,
      size: selectedSize,
      price: product.base_price,
      imageUrl,
      quantity,
      weight: isAccessory ? 150 : 250,
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <>
      <div className="space-y-6">
        {/* Size Selector */}
        <div>
          <label className="block text-xs font-mono uppercase text-[#F4EBD9]/60 mb-3">
            Select Size <span className="text-[#D97706]">*</span>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            {displayVariants.map((inv) => (
              <button
                key={inv.id || inv.size}
                type="button"
                onClick={() => setSelectedSize(inv.size)}
                disabled={inv.stock_quantity === 0}
                className={`w-12 h-12 flex items-center justify-center font-mono text-xs uppercase border transition-colors ${
                  selectedSize === inv.size
                    ? 'border-[#D97706] bg-[#D97706] text-[#121212] font-bold'
                    : 'border-[#F4EBD9]/20 bg-zinc-900 text-[#F4EBD9] hover:border-[#D97706]'
                } ${
                  inv.stock_quantity === 0
                    ? 'opacity-30 cursor-not-allowed line-through'
                    : 'cursor-pointer'
                }`}
              >
                {inv.size}
              </button>
            ))}

            {/* Compact Size Chart Info Button */}
            <button
              type="button"
              onClick={handleOpenSizeChart}
              title="Size Chart"
              aria-label="Open Size Chart Information"
              className="w-7 h-7 rounded-full inline-flex items-center justify-center border border-[#F4EBD9]/20 hover:border-[#D97706] bg-zinc-900/80 hover:bg-[#D97706]/15 text-[#F4EBD9]/60 hover:text-[#D97706] transition-colors cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </div>

          {selectedMeasurementHint && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#F4EBD9]/60">
              <Ruler className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
              <span>
                <strong className="text-[#D97706]">Size {selectedSize}:</strong>{' '}
                {selectedMeasurementHint}
              </span>
            </div>
          )}
        </div>

        {/* Quantity Selector */}
        <div>
          <label className="block text-xs font-mono uppercase text-[#F4EBD9]/60 mb-3">
            Quantity
          </label>
          <div className="flex items-center border border-[#F4EBD9]/20 bg-zinc-900 w-32">
            <button
              type="button"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="px-3 py-2 text-[#F4EBD9] hover:text-[#D97706] cursor-pointer"
              aria-label="Decrease quantity"
            >
              -
            </button>
            <span className="flex-1 text-center font-mono text-sm text-[#F4EBD9]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity(quantity + 1)}
              className="px-3 py-2 text-[#F4EBD9] hover:text-[#D97706] cursor-pointer"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        </div>

        {/* Add Button */}
        <Button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="w-full bg-[#D97706] text-[#121212] py-4 font-bold uppercase tracking-widest text-xs hover:bg-[#F4EBD9] transition-colors flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ShoppingBag className="h-4 w-4" />
          {isOutOfStock
            ? 'Out of Stock'
            : added
            ? 'Added to Crate!'
            : 'Add to Crate'}
        </Button>
      </div>

      {/* ── Size Chart Information Modal ── */}
      <AnimatePresence>
        {sizeChartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSizeChartOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="size-chart-modal-title"
              className="w-full max-w-lg bg-[#0e0e0e] border border-[#D97706]/40 rounded-2xl p-6 sm:p-7 shadow-[0_25px_65px_rgba(0,0,0,0.95),0_0_30px_rgba(217,119,6,0.18)] relative overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setSizeChartOpen(false)}
                aria-label="Close Size Chart"
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/[0.04] border border-white/10 hover:border-[#D97706] flex items-center justify-center text-[#F4EBD9]/60 hover:text-[#D97706] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Header */}
              <div className="mb-5">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-[#D97706] font-bold mb-1">
                  <Ruler className="w-3.5 h-3.5" />
                  <span>SPECIFICATION GUIDE // CM</span>
                </div>
                <h3
                  id="size-chart-modal-title"
                  className="font-[family-name:var(--font-playfair)] text-2xl font-black text-[#F4EBD9]"
                >
                  Official Size Chart
                </h3>
                <p className="text-xs font-mono text-[#F4EBD9]/60 mt-1">
                  Measurements may have a 1–2 cm tolerance from garment washing.
                </p>
              </div>

              {/* Category Tabs */}
              <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3 mb-5">
                <button
                  type="button"
                  onClick={() => setChartTab('TSHIRT')}
                  className={`px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    chartTab === 'TSHIRT'
                      ? 'bg-[#D97706] text-[#121212] shadow-md'
                      : 'bg-white/[0.03] text-[#F4EBD9]/70 hover:text-[#F4EBD9] hover:bg-white/[0.06]'
                  }`}
                >
                  T-Shirt
                </button>
                <button
                  type="button"
                  onClick={() => setChartTab('ACCESSORIES')}
                  className={`px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    chartTab === 'ACCESSORIES'
                      ? 'bg-[#D97706] text-[#121212] shadow-md'
                      : 'bg-white/[0.03] text-[#F4EBD9]/70 hover:text-[#F4EBD9] hover:bg-white/[0.06]'
                  }`}
                >
                  Accessories
                </button>
              </div>

              {/* Size Chart Table */}
              {chartTab === 'TSHIRT' ? (
                <div className="space-y-3">
                  <div className="rounded-xl border border-white/10 overflow-hidden bg-black/50">
                    <table className="w-full text-xs font-mono">
                      <thead className="bg-white/[0.05] text-[#D97706] uppercase tracking-wider border-b border-white/10">
                        <tr>
                          <th className="py-3 px-4 text-left">Size</th>
                          <th className="py-3 px-4 text-left">Width</th>
                          <th className="py-3 px-4 text-left">Length</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {TSHIRT_SIZE_CHART.map((row) => {
                          const isCurrent =
                            !isAccessory && selectedSize.toUpperCase() === row.size;
                          return (
                            <tr
                              key={row.size}
                              className={
                                isCurrent
                                  ? 'bg-[#D97706]/15 text-[#F4EBD9]'
                                  : 'text-[#F4EBD9]/80 hover:bg-white/[0.02]'
                              }
                            >
                              <td className="py-3 px-4 font-black text-[#D97706]">
                                {row.size}
                              </td>
                              <td className="py-3 px-4">{row.width}</td>
                              <td className="py-3 px-4">{row.length}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-[11px] font-mono text-[#F4EBD9]/50">
                    Measured flat across chest width (armpit to armpit) and shoulder-to-hem length.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-xl border border-white/10 overflow-hidden bg-black/50">
                    <table className="w-full text-xs font-mono">
                      <thead className="bg-white/[0.05] text-[#D97706] uppercase tracking-wider border-b border-white/10">
                        <tr>
                          <th className="py-3 px-3.5 text-left">Size</th>
                          <th className="py-3 px-3.5 text-left">Head Circumference</th>
                          <th className="py-3 px-3.5 text-left">Flat Width</th>
                          <th className="py-3 px-3.5 text-left">Total Length (Top - Neck)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {ACCESSORIES_SIZE_CHART.map((row) => {
                          const isCurrent =
                            isAccessory && selectedSize.toUpperCase() === row.size;
                          return (
                            <tr
                              key={row.size}
                              className={
                                isCurrent
                                  ? 'bg-[#D97706]/15 text-[#F4EBD9]'
                                  : 'text-[#F4EBD9]/80 hover:bg-white/[0.02]'
                              }
                            >
                              <td className="py-3 px-3.5 font-black text-[#D97706]">
                                {row.size}
                              </td>
                              <td className="py-3 px-3.5">{row.headCircumference}</td>
                              <td className="py-3 px-3.5">{row.flatWidth}</td>
                              <td className="py-3 px-3.5">{row.totalLength}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-[11px] font-mono text-[#F4EBD9]/50">
                    Available in S, M, and L headwear/accessory fit specifications.
                  </p>
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSizeChartOpen(false)}
                  className="px-5 py-2 rounded-lg bg-[#D97706] hover:bg-[#F4EBD9] text-[#121212] font-mono font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Close Guide
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
