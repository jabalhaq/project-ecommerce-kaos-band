'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Package,
  Edit,
  Trash2,
  ExternalLink,
  Eye,
  Search,
  Filter,
  Check,
  X,
  AlertTriangle,
  Layers,
  ArrowUpDown,
  Tag,
  Boxes,
} from 'lucide-react';
import {
  toggleProductActive,
  deleteProduct,
  updateProductFull,
  updateProductVariantsStock,
} from '@/app/actions/admin';
import ProductImageUploader from './ProductImageUploader';

interface ProductVariant {
  id: string;
  size: 'S' | 'M' | 'L' | 'XL' | 'XXL';
  sku: string | null;
  stock_quantity: number;
}

interface ProductImage {
  id: string;
  image_url: string;
  is_primary: boolean;
}

export interface AdminProductItem {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  base_price: number;
  weight_grams: number;
  is_active: boolean;
  origin_type: 'IMPORT' | 'IN_HOUSE';
  category_id: string | null;
  genre_id: string | null;
  product_variants: ProductVariant[];
  product_images: ProductImage[];
}

interface ProductManagerProps {
  initialProducts: AdminProductItem[];
  categories: { id: string; name: string }[];
  genres: { id: string; name: string }[];
}

export default function ProductManager({
  initialProducts,
  categories,
  genres,
}: ProductManagerProps) {
  const router = useRouter();
  const [optimisticState, setOptimisticState] = useState<{
    source: AdminProductItem[];
    overrides: Record<string, Partial<AdminProductItem>>;
    deletedIds: string[];
  }>({
    source: initialProducts,
    overrides: {},
    deletedIds: [],
  });

  const activeOverrides = useMemo(
    () => (optimisticState.source === initialProducts ? optimisticState.overrides : {}),
    [optimisticState, initialProducts]
  );
  const activeDeletedIds = useMemo(
    () => (optimisticState.source === initialProducts ? optimisticState.deletedIds : []),
    [optimisticState, initialProducts]
  );

  const products = useMemo(
    () =>
      initialProducts
        .filter((item) => !activeDeletedIds.includes(item.id))
        .map((item) =>
          activeOverrides[item.id] ? { ...item, ...activeOverrides[item.id] } : item
        ),
    [initialProducts, activeOverrides, activeDeletedIds]
  );

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | 'ACTIVE' | 'DRAFT'>('ALL');

  // Modals state
  const [detailProduct, setDetailProduct] = useState<AdminProductItem | null>(null);
  const [editProduct, setEditProduct] = useState<AdminProductItem | null>(null);
  const [stockProduct, setStockProduct] = useState<AdminProductItem | null>(null);
  const [deleteProductTarget, setDeleteProductTarget] = useState<AdminProductItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Loading states
  const [actionLoading, setActionLoading] = useState(false);
  const [statusTogglingId, setStatusTogglingId] = useState<string | null>(null);

  // Edit form state
  const [editTitle, setEditTitle] = useState('');
  const [editSlug, setEditSlug] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editWeight, setEditWeight] = useState<number>(220);
  const [editOrigin, setEditOrigin] = useState<'IMPORT' | 'IN_HOUSE'>('IN_HOUSE');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editGenreId, setEditGenreId] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editVariants, setEditVariants] = useState<
    { size: 'S' | 'M' | 'L' | 'XL' | 'XXL'; stock_quantity: string }[]
  >([]);
  const [editError, setEditError] = useState<string | null>(null);

  // Quick Stock form state
  const [stockInputs, setStockInputs] = useState<{ [size: string]: string }>({});
  const [stockError, setStockError] = useState<string | null>(null);

  // Open Edit Modal
  const handleOpenEdit = (p: AdminProductItem) => {
    setEditError(null);
    setEditProduct(p);
    setEditTitle(p.title);
    setEditSlug(p.slug);
    setEditDesc(p.description || '');
    setEditPrice(p.base_price);
    setEditWeight(p.weight_grams || 220);
    setEditOrigin(p.origin_type || 'IN_HOUSE');
    setEditCategoryId(p.category_id || (categories[0]?.id ?? ''));
    setEditGenreId(p.genre_id || (genres[0]?.id ?? ''));
    setEditImageUrl(p.product_images?.[0]?.image_url || '');

    const standardSizes: ('S' | 'M' | 'L' | 'XL' | 'XXL')[] = ['S', 'M', 'L', 'XL', 'XXL'];
    const varList = standardSizes.map((sz) => {
      const found = p.product_variants?.find((v) => v.size === sz);
      return {
        size: sz,
        stock_quantity: String(found ? found.stock_quantity : 0),
      };
    });
    setEditVariants(varList);
  };

  // Open Quick Stock Modal
  const handleOpenStock = (p: AdminProductItem) => {
    setStockError(null);
    setStockProduct(p);
    const map: { [size: string]: string } = {};
    const standardSizes: ('S' | 'M' | 'L' | 'XL' | 'XXL')[] = ['S', 'M', 'L', 'XL', 'XXL'];
    standardSizes.forEach((sz) => {
      const found = p.product_variants?.find((v) => v.size === sz);
      map[sz] = String(found ? found.stock_quantity : 0);
    });
    setStockInputs(map);
  };

  // Toggle active status
  const handleToggleActive = async (p: AdminProductItem) => {
    setStatusTogglingId(p.id);
    try {
      const res = await toggleProductActive(p.id, p.is_active);
      if (res.error) throw new Error(res.error);
      setOptimisticState({
        source: initialProducts,
        overrides: {
          ...activeOverrides,
          [p.id]: { ...activeOverrides[p.id], is_active: Boolean(res.is_active) },
        },
        deletedIds: activeDeletedIds,
      });
      router.refresh();
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    } finally {
      setStatusTogglingId(null);
    }
  };

  // Submit Edit Product
  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProduct) return;
    setActionLoading(true);
    setEditError(null);

    try {
      const res = await updateProductFull(editProduct.id, {
        title: editTitle,
        slug: editSlug,
        description: editDesc,
        base_price: Number(editPrice),
        weight_grams: Number(editWeight),
        origin_type: editOrigin,
        category_id: editCategoryId || undefined,
        genre_id: editGenreId || undefined,
        image_url: editImageUrl,
        is_active: editProduct.is_active,
        variants: editVariants.map((v) => ({
          size: v.size,
          stock_quantity: Math.max(0, Math.floor(Number(v.stock_quantity) || 0)),
        })),
      });

      if (res.error) throw new Error(res.error);

      const targetId = editProduct.id;
      const existingItem = products.find((it) => it.id === targetId);
      setOptimisticState({
        source: initialProducts,
        overrides: {
          ...activeOverrides,
          [targetId]: {
            title: editTitle,
            slug: editSlug,
            description: editDesc || null,
            base_price: Number(editPrice),
            weight_grams: Number(editWeight),
            origin_type: editOrigin,
            category_id: editCategoryId || null,
            genre_id: editGenreId || null,
            product_images: editImageUrl
              ? [
                  {
                    id: existingItem?.product_images?.[0]?.id || 'primary',
                    image_url: editImageUrl,
                    is_primary: true,
                  },
                ]
              : existingItem?.product_images,
            product_variants:
              res.variants && res.variants.length > 0
                ? res.variants
                : existingItem?.product_variants,
          },
        },
        deletedIds: activeDeletedIds,
      });
      setEditProduct(null);
      router.refresh();
    } catch (err: unknown) {
      setEditError(err instanceof Error ? err.message : 'Failed to save changes');
    } finally {
      setActionLoading(false);
    }
  };

  // Submit Quick Stock
  const handleSubmitStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockProduct) return;
    setActionLoading(true);
    setStockError(null);

    try {
      const items = (['S', 'M', 'L', 'XL', 'XXL'] as const).map((sz) => ({
        size: sz,
        stock_quantity: Math.max(0, Math.floor(Number(stockInputs[sz]) || 0)),
      }));

      const res = await updateProductVariantsStock(stockProduct.id, items);
      if (res.error) throw new Error(res.error);

      const targetId = stockProduct.id;
      if (res.variants) {
        setOptimisticState({
          source: initialProducts,
          overrides: {
            ...activeOverrides,
            [targetId]: { ...activeOverrides[targetId], product_variants: res.variants },
          },
          deletedIds: activeDeletedIds,
        });
      }
      setStockProduct(null);
      router.refresh();
    } catch (err: unknown) {
      setStockError(err instanceof Error ? err.message : 'Failed to update stock');
    } finally {
      setActionLoading(false);
    }
  };

  // Confirm Delete Product
  const handleConfirmDelete = async () => {
    if (!deleteProductTarget) return;
    setActionLoading(true);
    setDeleteError(null);

    try {
      const res = await deleteProduct(deleteProductTarget.id);
      if (res.error) throw new Error(res.error);
      const deletedId = deleteProductTarget.id;
      setOptimisticState({
        source: initialProducts,
        overrides: activeOverrides,
        deletedIds: [...activeDeletedIds, deletedId],
      });
      setDeleteProductTarget(null);
      router.refresh();
    } catch (err: unknown) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete product');
    } finally {
      setActionLoading(false);
    }
  };

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesGenre = selectedGenre === 'ALL' || p.genre_id === selectedGenre;

    const matchesStatus =
      selectedStatus === 'ALL' ||
      (selectedStatus === 'ACTIVE' && p.is_active) ||
      (selectedStatus === 'DRAFT' && !p.is_active);

    return matchesSearch && matchesGenre && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* ── Toolbar: Search, Filters & Add Drop Button ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0e0e0e]/80 border border-[#F4EBD9]/10 p-4 rounded-2xl backdrop-blur-md">
        <div className="flex flex-1 flex-col sm:flex-row items-center gap-3">
          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#F4EBD9]/40" />
            <input
              type="text"
              placeholder="Search title, slug, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-black/60 border border-white/10 hover:border-white/20 focus:border-[#D97706] rounded-xl text-xs font-mono text-[#F4EBD9] outline-none transition-all placeholder:text-[#F4EBD9]/30"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#F4EBD9]/40 hover:text-[#F4EBD9]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Genre Filter */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="w-full sm:w-auto bg-black/60 border border-white/10 text-[#F4EBD9] px-3 py-2 rounded-xl text-xs font-mono outline-none focus:border-[#D97706]"
            >
              <option value="ALL">All Genres</option>
              {genres.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as any)}
              className="w-full sm:w-auto bg-black/60 border border-white/10 text-[#F4EBD9] px-3 py-2 rounded-xl text-xs font-mono outline-none focus:border-[#D97706]"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active (Live)</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>
        </div>

        {/* Counter & Add New Drop Button */}
        <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-white/[0.06]">
          <span className="text-[11px] font-mono text-[#F4EBD9]/50">
            Showing <span className="text-[#D97706] font-bold">{filteredProducts.length}</span> of {products.length} drops
          </span>

          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 bg-[#D97706] hover:bg-[#F4EBD9] text-[#121212] font-black text-xs font-mono uppercase tracking-wider px-4 py-2 rounded-full transition-all duration-300 shadow-[0_0_15px_rgba(217,119,6,0.3)] hover:shadow-[0_0_25px_rgba(244,235,217,0.4)]"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>New Drop</span>
          </Link>
        </div>
      </div>

      {/* ── Main Product Table ── */}
      {filteredProducts.length === 0 ? (
        <div className="p-16 text-center rounded-2xl bg-[#0e0e0e] border border-[#F4EBD9]/10 shadow-xl">
          <Package className="w-12 h-12 text-[#D97706]/40 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-[#F4EBD9]">No matching products found</h3>
          <p className="text-xs text-[#F4EBD9]/60 font-mono mt-1 mb-5">
            Try adjusting your search keywords or reset filters.
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedGenre('ALL');
              setSelectedStatus('ALL');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-[#F4EBD9] text-xs font-mono transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#F4EBD9]/15 bg-[#0e0e0e] shadow-2xl">
          <table className="min-w-full divide-y divide-[#F4EBD9]/10">
            <thead className="bg-zinc-950/90 text-[#F4EBD9]/70 text-[11px] font-mono uppercase tracking-wider">
              <tr>
                <th className="py-4 px-4 text-left">Product &amp; Visual</th>
                <th className="py-4 px-4 text-left">SKU ID</th>
                <th className="py-4 px-4 text-left">Crate Price</th>
                <th className="py-4 px-4 text-left">Physical Stock</th>
                <th className="py-4 px-4 text-left">Status</th>
                <th className="py-4 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EBD9]/08 text-xs font-mono">
              {filteredProducts.map((p) => {
                const totalStock = p.product_variants?.reduce(
                  (acc, v) => acc + (v.stock_quantity || 0),
                  0
                ) ?? 0;
                const primaryImg = p.product_images?.[0]?.image_url;
                const isToggling = statusTogglingId === p.id;

                return (
                  <tr key={p.id} className="hover:bg-white/[0.02] transition-colors group">
                    {/* Title + Thumbnail */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-lg bg-zinc-900 border border-white/10 overflow-hidden shrink-0 flex items-center justify-center relative">
                          {primaryImg ? (
                            <img
                              src={primaryImg}
                              alt={p.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          ) : (
                            <Package className="w-5 h-5 text-[#D97706]/40" />
                          )}
                        </div>
                        <div>
                          <div className="font-sans font-bold text-sm text-[#F4EBD9] group-hover:text-[#D97706] transition-colors flex items-center gap-1.5">
                            <span>{p.title}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 text-[10px] text-[#F4EBD9]/50">
                            <span className="uppercase tracking-wider px-1.5 py-0.2 rounded bg-white/[0.04] border border-white/10">
                              {p.origin_type || 'IN_HOUSE'}
                            </span>
                            <span className="truncate max-w-[150px]">/{p.slug}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Short ID */}
                    <td className="py-3.5 px-4 text-[#F4EBD9]/50 font-mono text-[11px]">
                      #{p.id.slice(0, 8)}
                    </td>

                    {/* Price */}
                    <td className="py-3.5 px-4 text-[#D97706] font-bold font-mono">
                      {new Intl.NumberFormat('id-ID', {
                        style: 'currency',
                        currency: 'IDR',
                        minimumFractionDigits: 0,
                      }).format(p.base_price)}
                    </td>

                    {/* Stock + Quick Edit Trigger */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-bold ${
                            totalStock > 0 ? 'text-[#F4EBD9]' : 'text-red-400'
                          }`}
                        >
                          {totalStock > 0 ? `${totalStock} pcs` : 'Out of Stock'}
                        </span>
                        <button
                          onClick={() => handleOpenStock(p)}
                          title="Edit stock per size"
                          className="px-2 py-0.5 rounded bg-white/[0.04] hover:bg-[#D97706]/20 hover:text-[#D97706] border border-white/10 text-[10px] transition-colors"
                        >
                          Edit Stock
                        </button>
                      </div>
                      <div className="text-[10px] text-[#F4EBD9]/40 mt-0.5">
                        {p.product_variants?.length || 0} size variants
                      </div>
                    </td>

                    {/* Status Toggle Switch */}
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleActive(p)}
                        disabled={isToggling}
                        title="Click to toggle Active / Draft status"
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${
                          p.is_active
                            ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                            : 'bg-zinc-800 border border-zinc-700 text-[#F4EBD9]/50 hover:bg-zinc-700'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            p.is_active ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-500'
                          }`}
                        />
                        <span>{p.is_active ? 'Active' : 'Draft'}</span>
                      </button>
                    </td>

                    {/* Full Actions: Detail, Edit, Preview, Delete */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* 1. Detail View */}
                        <button
                          onClick={() => setDetailProduct(p)}
                          title="View Full Details"
                          className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-[#F4EBD9]/70 hover:text-[#F4EBD9] transition-colors border border-white/05"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        {/* 2. Edit Modal */}
                        <button
                          onClick={() => handleOpenEdit(p)}
                          title="Edit Product Metadata"
                          className="p-1.5 rounded-lg bg-[#D97706]/10 hover:bg-[#D97706]/20 text-[#D97706] transition-colors border border-[#D97706]/20"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>

                        {/* 3. Live Preview */}
                        <Link
                          href={`/shop/${p.slug}`}
                          target="_blank"
                          title="View in Storefront"
                          className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-[#F4EBD9]/70 hover:text-[#D97706] transition-colors border border-white/05"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>

                        {/* 4. Delete Button */}
                        <button
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteProductTarget(p);
                          }}
                          title="Delete Product Permanently"
                          className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors border border-red-500/20"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* ── MODAL 1: VIEW DETAIL MODAL ── */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {detailProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0e0e0e] border border-[#F4EBD9]/20 rounded-2xl w-full max-w-2xl p-6 sm:p-7 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setDetailProduct(null)}
              className="absolute top-5 right-5 text-[#F4EBD9]/60 hover:text-[#F4EBD9]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs font-mono text-[#D97706] uppercase tracking-wider mb-1">
              <Package className="w-4 h-4" />
              <span>Drop Metadata Details</span>
            </div>
            <h2 className="text-xl font-black text-[#F4EBD9] font-[family-name:var(--font-playfair)] mb-4">
              {detailProduct.title}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {detailProduct.product_images?.[0]?.image_url && (
                <div className="sm:col-span-1 rounded-xl overflow-hidden border border-white/10 bg-zinc-900 aspect-square">
                  <img
                    src={detailProduct.product_images[0].image_url}
                    alt={detailProduct.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className={`${detailProduct.product_images?.[0] ? 'sm:col-span-2' : 'sm:col-span-3'} space-y-3 text-xs font-mono`}>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10 space-y-1">
                  <span className="text-[#F4EBD9]/50 block">Product Description:</span>
                  <p className="font-sans text-[#F4EBD9]/85 text-xs leading-relaxed">
                    {detailProduct.description || 'No description provided.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-lg bg-black/40 border border-white/05">
                    <span className="text-[10px] text-[#F4EBD9]/50">Crate Price</span>
                    <p className="font-bold text-[#D97706]">
                      {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(detailProduct.base_price)}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-black/40 border border-white/05">
                    <span className="text-[10px] text-[#F4EBD9]/50">Shipping Weight</span>
                    <p className="font-bold text-[#F4EBD9]">{detailProduct.weight_grams || 220} grams</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-black/40 border border-white/05">
                    <span className="text-[10px] text-[#F4EBD9]/50">Origin</span>
                    <p className="font-bold text-[#F4EBD9] uppercase">{detailProduct.origin_type}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-black/40 border border-white/05">
                    <span className="text-[10px] text-[#F4EBD9]/50">Publish Status</span>
                    <p className={`font-bold ${detailProduct.is_active ? 'text-emerald-400' : 'text-zinc-400'}`}>
                      {detailProduct.is_active ? 'Live in Store' : 'Draft'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sizes & SKU table */}
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#D97706] mb-2 font-bold">
              Size Variants &amp; Stock Breakdown
            </h4>
            <div className="rounded-xl border border-white/10 overflow-hidden bg-black/40">
              <table className="w-full text-xs font-mono">
                <thead className="bg-white/[0.04] text-[#F4EBD9]/60 border-b border-white/05">
                  <tr>
                    <th className="py-2 px-3 text-left">Size</th>
                    <th className="py-2 px-3 text-left">SKU Code</th>
                    <th className="py-2 px-3 text-right">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/05">
                  {detailProduct.product_variants?.map((v) => (
                    <tr key={v.id}>
                      <td className="py-2 px-3 font-bold text-[#F4EBD9]">{v.size}</td>
                      <td className="py-2 px-3 text-[#F4EBD9]/50">{v.sku || '-'}</td>
                      <td className="py-2 px-3 text-right font-bold text-[#D97706]">{v.stock_quantity} pcs</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  const p = detailProduct;
                  setDetailProduct(null);
                  handleOpenEdit(p);
                }}
                className="px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#F4EBD9] text-[#121212] font-mono font-bold text-xs uppercase transition-colors"
              >
                Edit This Drop
              </button>
              <button
                onClick={() => setDetailProduct(null)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#F4EBD9] font-mono text-xs transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* ── MODAL 2: EDIT FULL PRODUCT MODAL ── */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {editProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0e0e0e] border border-[#D97706]/40 rounded-2xl w-full max-w-3xl p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setEditProduct(null)}
              className="absolute top-5 right-5 text-[#F4EBD9]/60 hover:text-[#F4EBD9]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-[#F4EBD9]/10 pb-4 mb-6">
              <h2 className="text-xl font-bold text-[#F4EBD9] font-[family-name:var(--font-playfair)]">
                Edit Product Drop
              </h2>
              <p className="text-xs font-mono text-[#D97706] uppercase tracking-wider mt-0.5">
                ID: #{editProduct.id}
              </p>
            </div>

            <form onSubmit={handleSubmitEdit} className="space-y-5 text-xs font-mono">
              {/* Title & Slug */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
                    Drop Title <span className="text-[#D97706]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 focus:border-[#D97706] p-2.5 rounded-lg text-[#F4EBD9] outline-none"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    required
                    value={editSlug}
                    onChange={(e) => setEditSlug(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 focus:border-[#D97706] p-2.5 rounded-lg text-[#F4EBD9] outline-none"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
                  Merchandise Description
                </label>
                <textarea
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 focus:border-[#D97706] p-2.5 rounded-lg text-[#F4EBD9] outline-none"
                />
              </div>

              {/* Price, Weight, Origin */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
                    Crate Price (IDR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editPrice}
                    onChange={(e) => setEditPrice(Number(e.target.value))}
                    className="w-full bg-black/50 border border-white/10 focus:border-[#D97706] p-2.5 rounded-lg text-[#F4EBD9] outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
                    Weight (Grams)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editWeight}
                    onChange={(e) => setEditWeight(Number(e.target.value))}
                    className="w-full bg-black/50 border border-white/10 focus:border-[#D97706] p-2.5 rounded-lg text-[#F4EBD9] outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
                    Origin
                  </label>
                  <select
                    value={editOrigin}
                    onChange={(e) => setEditOrigin(e.target.value as any)}
                    className="w-full bg-black/50 border border-white/10 focus:border-[#D97706] p-2.5 rounded-lg text-[#F4EBD9] outline-none"
                  >
                    <option value="IN_HOUSE">In-House Custom</option>
                    <option value="IMPORT">Official Import</option>
                  </select>
                </div>
              </div>

              {/* Category & Genre */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
                    Category
                  </label>
                  <select
                    value={editCategoryId}
                    onChange={(e) => setEditCategoryId(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 focus:border-[#D97706] p-2.5 rounded-lg text-[#F4EBD9] outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
                    Music Genre
                  </label>
                  <select
                    value={editGenreId}
                    onChange={(e) => setEditGenreId(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 focus:border-[#D97706] p-2.5 rounded-lg text-[#F4EBD9] outline-none"
                  >
                    {genres.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Product Image Uploader */}
              <div className="p-4 rounded-xl border border-white/10 bg-black/30">
                <ProductImageUploader
                  value={editImageUrl}
                  onChange={setEditImageUrl}
                  label="Merchandise Product Image"
                />
              </div>

              {/* Stock per Size Matrix */}
              <div className="p-4 rounded-xl border border-white/10 bg-black/30">
                <span className="block text-xs uppercase tracking-wider text-[#D97706] font-bold mb-1">
                  Manage Physical Stock per Size
                </span>
                <p className="text-[11px] font-mono text-[#F4EBD9]/50 mb-3">
                  {categories.find((c) => c.id === editCategoryId)?.name.toLowerCase().includes('accessor')
                    ? 'Accessories size chart uses S (53–55 cm), M (56–58 cm), and L (59–61 cm).'
                    : 'T-Shirt size chart covers S through XXL.'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {editVariants.map((v, idx) => (
                    <div key={v.size} className="p-2 rounded-lg bg-zinc-950 border border-white/05">
                      <label className="block text-[11px] text-[#F4EBD9]/70 mb-1 font-bold">
                        Size {v.size}
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={v.stock_quantity}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/[^0-9]/g, '');
                          setEditVariants((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, stock_quantity: raw } : item
                            )
                          );
                        }}
                        className="w-full bg-black border border-white/15 focus:border-[#D97706] p-1.5 text-xs text-[#F4EBD9] font-bold rounded outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {editError && (
                <div className="p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-red-300 text-xs font-mono">
                  {editError}
                </div>
              )}

              {/* Submit / Cancel Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditProduct(null)}
                  className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#F4EBD9] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-6 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#F4EBD9] text-[#121212] font-black uppercase tracking-wider transition-all shadow-md disabled:opacity-50"
                >
                  {actionLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* ── MODAL 3: QUICK STOCK EDITOR ── */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {stockProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0e0e0e] border border-[#D97706]/40 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <button
              onClick={() => setStockProduct(null)}
              className="absolute top-4 right-4 text-[#F4EBD9]/60 hover:text-[#F4EBD9]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs font-mono text-[#D97706] uppercase tracking-wider mb-1 font-bold">
              <Boxes className="w-4 h-4" />
              <span>Quick Stock Update</span>
            </div>
            <h3 className="text-base font-bold text-[#F4EBD9] mb-4 truncate">
              {stockProduct.title}
            </h3>

            <form onSubmit={handleSubmitStock} className="space-y-4 text-xs font-mono">
              <div className="grid grid-cols-5 gap-2">
                {(['S', 'M', 'L', 'XL', 'XXL'] as const).map((sz) => (
                  <div key={sz} className="text-center p-2 rounded-lg bg-zinc-950 border border-white/10">
                    <span className="block text-[11px] text-[#F4EBD9]/60 mb-1 font-bold">
                      {sz}
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={stockInputs[sz] ?? '0'}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^0-9]/g, '');
                        setStockInputs((prev) => ({ ...prev, [sz]: raw }));
                      }}
                      className="w-full text-center bg-black border border-white/20 focus:border-[#D97706] p-1.5 text-xs text-[#F4EBD9] font-bold rounded outline-none"
                    />
                  </div>
                ))}
              </div>

              {stockError && (
                <div className="p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-red-300 text-xs font-mono">
                  {stockError}
                </div>
              )}

              <div className="text-[11px] text-[#F4EBD9]/50 text-center pt-2">
                New Total Stock:{' '}
                <span className="text-[#D97706] font-bold">
                  {Object.values(stockInputs).reduce((a, b) => a + (Number(b) || 0), 0)} pcs
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setStockProduct(null)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-[#F4EBD9] hover:bg-white/20"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 rounded-xl bg-[#D97706] hover:bg-[#F4EBD9] text-[#121212] font-black uppercase tracking-wider disabled:opacity-50"
                >
                  {actionLoading ? 'Saving...' : 'Save Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* ── MODAL 4: DELETE CONFIRMATION MODAL ── */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {deleteProductTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-[#0e0e0e] border border-red-500/40 rounded-2xl w-full max-w-md p-6 sm:p-7 shadow-2xl relative text-center">
            <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-bold text-[#F4EBD9] mb-2 font-[family-name:var(--font-playfair)]">
              Delete This Merchandise Drop?
            </h3>
            <p className="text-xs font-mono text-[#F4EBD9]/60 leading-relaxed mb-5">
              Product <span className="text-[#D97706] font-bold">&ldquo;{deleteProductTarget.title}&rdquo;</span> along with all sizes, SKUs, and images will be permanently removed from the catalog. Past customer order records will remain safely intact.
            </p>

            {deleteError && (
              <div className="mb-5 p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-red-300 text-xs font-mono text-left">
                {deleteError}
              </div>
            )}

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setDeleteError(null);
                  setDeleteProductTarget(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#F4EBD9] text-xs font-mono transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleConfirmDelete}
                className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-mono font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50"
              >
                {actionLoading ? 'Deleting...' : 'Yes, Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
