'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type {
  ProductInsert,
  ProductUpdate,
  ProductImageInsert,
  ProductVariantInsert,
  ShirtSize,
} from '@/types/database';

// ── Guard helper ─────────────────────────────────────────────────────────────

import { createAdminClient } from '@/lib/supabase/admin';
import { isAdminUser } from '@/lib/auth-roles';

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) throw new Error('Not authenticated');

  const adminClient = createAdminClient();
  let profile: any = null;
  try {
    const { data } = await (adminClient.from('profiles') as any)
      .select('role')
      .eq('id', user.id)
      .single();
    profile = data;
  } catch {}

  const isAdmin = isAdminUser({
    role: profile?.role,
    email: user.email,
    app_metadata: (user as any)?.app_metadata,
    user_metadata: (user as any)?.user_metadata,
  });

  if (!isAdmin) throw new Error('Forbidden: admins only');
  return adminClient;
}

function formatAdminError(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === 'object' && e !== null) {
    const obj = e as any;
    if (obj.message) {
      if (obj.code === '23505') {
        if (obj.details?.includes('sku') || obj.message?.includes('sku')) {
          return 'Product SKU code is already in use. Please use a different SKU.';
        }
        if (obj.details?.includes('slug') || obj.message?.includes('slug')) {
          return 'Product slug or title already exists in the catalog. Please use a different title.';
        }
      }
      if (obj.code === '23503') {
        return 'This record is still referenced by another transaction and cannot be deleted directly.';
      }
      return obj.details ? `${obj.message} (${obj.details})` : obj.message;
    }
    return JSON.stringify(e);
  }
  return String(e) || 'An unexpected error occurred in the admin system';
}

// ── Products ──────────────────────────────────────────────────────────────────

export interface CreateProductInput {
  title: string;
  slug: string;
  description?: string;
  category_id?: string;
  genre_id?: string;
  origin_type: 'IMPORT' | 'IN_HOUSE';
  base_price: number;
  weight_grams?: number;
  is_active?: boolean;
  variants?: { size: ShirtSize; sku?: string; stock_quantity: number }[];
  images?: { url: string; is_primary?: boolean; display_order?: number }[];
}

export async function createProduct(input: CreateProductInput) {
  try {
    const supabase = await requireAdmin();

    const { variants, images, ...productFields } = input;

    const payload: ProductInsert = {
      ...productFields,
      description: productFields.description || null,
      category_id: productFields.category_id || null,
      genre_id: productFields.genre_id || null,
      weight_grams: productFields.weight_grams ?? 220,
      is_active: productFields.is_active ?? true,
    };

    const { data: product, error: productErr } = await (supabase
      .from('products') as any)
      .insert(payload)
      .select('*')
      .single();
    if (productErr) throw productErr;

    // Insert variants
    if (variants?.length) {
      const variantRows: ProductVariantInsert[] = variants.map((v) => ({
        product_id: product.id,
        size: v.size,
        sku: v.sku || null,
        stock_quantity: v.stock_quantity,
      }));
      const { error: varErr } = await (supabase.from('product_variants') as any).insert(variantRows);
      if (varErr) {
        // Rollback inserted product row so an empty broken product isn't left in DB
        await (supabase.from('products') as any).delete().eq('id', product.id);
        throw varErr;
      }
    }

    // Insert images
    if (images?.length) {
      const imageRows: ProductImageInsert[] = images.map((img, i) => ({
        product_id: product.id,
        image_url: img.url,
        is_primary: img.is_primary ?? i === 0,
        display_order: img.display_order ?? i,
      }));
      const { error: imgErr } = await (supabase.from('product_images') as any).insert(imageRows);
      if (imgErr) {
        // Rollback inserted product row
        await (supabase.from('products') as any).delete().eq('id', product.id);
        throw imgErr;
      }
    }

    revalidatePath('/');
    revalidatePath('/admin');
    revalidatePath('/admin/products');
    revalidatePath('/shop');
    return { product };
  } catch (e: unknown) {
    const msg = formatAdminError(e);
    console.error('createProduct error:', msg);
    return { error: msg };
  }
}

export async function updateProduct(productId: string, update: ProductUpdate) {
  try {
    const supabase = await requireAdmin();
    const { data, error } = await (supabase
      .from('products') as any)
      .update(update)
      .eq('id', productId)
      .select('*')
      .single();
    if (error) throw error;
    revalidatePath('/');
    revalidatePath('/admin');
    revalidatePath('/admin/products');
    revalidatePath('/shop');
    return { product: data };
  } catch (e: unknown) {
    const msg = formatAdminError(e);
    console.error('updateProduct error:', msg);
    return { error: msg };
  }
}

export async function toggleProductActive(productId: string, currentStatus: boolean) {
  try {
    const supabase = await requireAdmin();
    const { data, error } = await (supabase
      .from('products') as any)
      .update({ is_active: !currentStatus })
      .eq('id', productId)
      .select('*')
      .single();
    if (error) throw error;
    revalidatePath('/');
    revalidatePath('/admin');
    revalidatePath('/admin/products');
    revalidatePath('/shop');
    return { success: true, is_active: data.is_active };
  } catch (e: unknown) {
    const msg = formatAdminError(e);
    console.error('toggleProductActive error:', msg);
    return { error: msg };
  }
}

export interface UpdateProductFullInput {
  title: string;
  slug: string;
  description?: string;
  category_id?: string;
  genre_id?: string;
  origin_type: 'IMPORT' | 'IN_HOUSE';
  base_price: number;
  weight_grams?: number;
  is_active?: boolean;
  image_url?: string;
  variants?: { size: ShirtSize; sku?: string; stock_quantity: number }[];
}

async function syncProductVariantStocks(
  supabase: any,
  productId: string,
  variants: { size: ShirtSize; sku?: string; stock_quantity: number }[],
  slugHint?: string
) {
  const { data: existingVariants, error: fetchErr } = await (supabase.from('product_variants') as any)
    .select('id, size, sku')
    .eq('product_id', productId);
  if (fetchErr) throw fetchErr;

  let resolvedSlug = slugHint;
  if (!resolvedSlug) {
    const { data: prodRow } = await (supabase.from('products') as any)
      .select('slug')
      .eq('id', productId)
      .maybeSingle();
    resolvedSlug = prodRow?.slug || productId;
  }

  const existingBySize = new Map<string, { id: string; sku: string | null }>();
  for (const row of existingVariants ?? []) {
    if (row?.size) {
      existingBySize.set(String(row.size).toUpperCase(), {
        id: row.id,
        sku: row.sku,
      });
    }
  }

  const prefix =
    (resolvedSlug || 'PROD')
      .replace(/[^a-z0-9]/gi, '')
      .slice(0, 6)
      .toUpperCase() || 'PROD';

  for (const v of variants) {
    const normalizedSize = String(v.size).toUpperCase() as ShirtSize;
    const stockQty = Math.max(0, Math.floor(Number(v.stock_quantity) || 0));
    const existing = existingBySize.get(normalizedSize);

    if (existing) {
      // Update by primary key ID so existing SKU is preserved and never collides on UNIQUE(sku)
      const { error: updErr } = await (supabase.from('product_variants') as any)
        .update({ stock_quantity: stockQty })
        .eq('id', existing.id);
      if (updErr) throw updErr;
    } else if (stockQty > 0) {
      // Insert new size variant only when stock > 0, using collision-safe salted SKU
      const salt = Math.random().toString(36).substring(2, 6).toUpperCase();
      const generatedSku = v.sku || `${prefix}-${salt}-${normalizedSize}`;
      const { error: insErr } = await (supabase.from('product_variants') as any).insert({
        product_id: productId,
        size: normalizedSize,
        sku: generatedSku,
        stock_quantity: stockQty,
      });
      if (insErr) throw insErr;
    }
  }

  const { data: freshVariants, error: freshErr } = await (supabase.from('product_variants') as any)
    .select('id, size, sku, stock_quantity')
    .eq('product_id', productId);
  if (freshErr) throw freshErr;
  return freshVariants ?? [];
}

export async function updateProductFull(productId: string, input: UpdateProductFullInput) {
  try {
    const supabase = await requireAdmin();

    const { variants, image_url, ...productFields } = input;

    // 1. Update product base info
    const { data: product, error: productErr } = await (supabase
      .from('products') as any)
      .update({
        ...productFields,
        description: productFields.description || null,
        category_id: productFields.category_id || null,
        genre_id: productFields.genre_id || null,
        weight_grams: productFields.weight_grams ?? 220,
        is_active: productFields.is_active ?? true,
      })
      .eq('id', productId)
      .select('*')
      .single();
    if (productErr) throw productErr;

    // 2. Update/upsert primary image if provided
    if (image_url) {
      const { data: existingImgs, error: imgFetchErr } = await (supabase.from('product_images') as any)
        .select('id')
        .eq('product_id', productId);
      if (imgFetchErr) throw imgFetchErr;

      if (existingImgs && existingImgs.length > 0) {
        const { error: imgUpdErr } = await (supabase.from('product_images') as any)
          .update({ image_url, is_primary: true })
          .eq('id', existingImgs[0].id);
        if (imgUpdErr) throw imgUpdErr;
      } else {
        const { error: imgInsErr } = await (supabase.from('product_images') as any).insert({
          product_id: productId,
          image_url,
          is_primary: true,
        });
        if (imgInsErr) throw imgInsErr;
      }
    }

    // 3. Sync variants stock cleanly without overwriting existing SKUs
    let updatedVariants: any[] = [];
    if (variants && variants.length > 0) {
      updatedVariants = await syncProductVariantStocks(supabase, productId, variants, input.slug);
    }

    revalidatePath('/');
    revalidatePath('/admin');
    revalidatePath('/admin/products');
    revalidatePath('/shop');
    return { product, variants: updatedVariants };
  } catch (e: unknown) {
    const msg = formatAdminError(e);
    console.error('updateProductFull error:', msg);
    return { error: msg };
  }
}

export async function updateProductVariantsStock(
  productId: string,
  variantStocks: { size: ShirtSize; stock_quantity: number }[]
) {
  try {
    const supabase = await requireAdmin();

    const updatedVariants = await syncProductVariantStocks(supabase, productId, variantStocks);

    revalidatePath('/');
    revalidatePath('/admin');
    revalidatePath('/admin/products');
    revalidatePath('/shop');
    return { success: true, variants: updatedVariants };
  } catch (e: unknown) {
    const msg = formatAdminError(e);
    console.error('updateProductVariantsStock error:', msg);
    return { error: msg };
  }
}

export async function deleteProduct(productId: string) {
  try {
    const supabase = await requireAdmin();

    // 1. Collect variant IDs so we can preserve order history before removing catalog variants
    const { data: variants, error: varFetchErr } = await (supabase.from('product_variants') as any)
      .select('id')
      .eq('product_id', productId);
    if (varFetchErr) throw varFetchErr;

    const variantIds = (variants ?? []).map((v: { id: string }) => v.id).filter(Boolean);

    // 2. Detach order_items.variant_id (set null) so historical orders remain intact (title/size/price snapshots stay)
    if (variantIds.length > 0) {
      const { error: unlinkErr } = await (supabase.from('order_items') as any)
        .update({ variant_id: null })
        .in('variant_id', variantIds);
      if (unlinkErr) throw unlinkErr;
    }

    // 3. Delete dependent variants and images before removing the product record
    const { error: varDelErr } = await (supabase.from('product_variants') as any)
      .delete()
      .eq('product_id', productId);
    if (varDelErr) throw varDelErr;

    const { error: imgDelErr } = await (supabase.from('product_images') as any)
      .delete()
      .eq('product_id', productId);
    if (imgDelErr) throw imgDelErr;

    const { error } = await (supabase.from('products') as any).delete().eq('id', productId);
    if (error) throw error;

    revalidatePath('/');
    revalidatePath('/admin');
    revalidatePath('/admin/products');
    revalidatePath('/shop');
    revalidatePath('/account/orders');
    return { success: true };
  } catch (e: unknown) {
    const msg = formatAdminError(e);
    console.error('deleteProduct error:', msg);
    return { error: msg };
  }
}

// ── Variants ──────────────────────────────────────────────────────────────────

export async function updateVariantStock(variantId: string, stock_quantity: number) {
  try {
    const supabase = await requireAdmin();
    const { data, error } = await (supabase
      .from('product_variants') as any)
      .update({ stock_quantity })
      .eq('id', variantId)
      .select('*')
      .single();
    if (error) throw error;
    revalidatePath('/admin');
    revalidatePath('/admin/products');
    return { variant: data };
  } catch (e: unknown) {
    const msg = formatAdminError(e);
    console.error('updateVariantStock error:', msg);
    return { error: msg };
  }
}

// ── Orders ────────────────────────────────────────────────────────────────────

export async function updateOrderStatusAdmin(orderId: string, status: string) {
  try {
    const supabase = await requireAdmin();
    const { data, error } = await (supabase
      .from('orders') as any)
      .update({ status })
      .eq('id', orderId)
      .select('*')
      .single();
    if (error) throw error;
    revalidatePath('/admin');
    revalidatePath('/admin/orders');
    return { order: data };
  } catch (e: unknown) {
    const msg = formatAdminError(e);
    console.error('updateOrderStatusAdmin error:', msg);
    return { error: msg };
  }
}

export async function updateOrderTracking(
  orderId: string,
  trackingNumber: string,
  courierName?: string
) {
  try {
    const supabase = await requireAdmin();
    const { data, error } = await (supabase
      .from('orders') as any)
      .update({
        tracking_number: trackingNumber,
        status: 'SHIPPED',
        ...(courierName ? { shipping_courier: courierName } : {}),
      })
      .eq('id', orderId)
      .select('*')
      .single();
    if (error) throw error;
    revalidatePath('/admin');
    revalidatePath('/admin/orders');
    return { order: data };
  } catch (e: unknown) {
    const msg = formatAdminError(e);
    console.error('updateOrderTracking error:', msg);
    return { error: msg };
  }
}

export async function deleteOrder(orderId: string) {
  try {
    const supabase = await requireAdmin();
    await (supabase.from('order_items') as any).delete().eq('order_id', orderId);
    const { error } = await (supabase.from('orders') as any).delete().eq('id', orderId);
    if (error) throw error;
    revalidatePath('/admin');
    revalidatePath('/admin/orders');
    return { success: true };
  } catch (e: unknown) {
    const msg = formatAdminError(e);
    console.error('deleteOrder error:', msg);
    return { error: msg };
  }
}

// ── Image Upload to Supabase Storage ─────────────────────────────────────────

export async function uploadProductImage(
  productId: string,
  fileBase64: string,
  fileName: string,
  mimeType: string
) {
  try {
    const supabase = await requireAdmin();

    const buffer = Buffer.from(fileBase64, 'base64');
    const storagePath = `${productId}/${Date.now()}-${fileName}`;

    const { data: uploadData, error: uploadErr } = await supabase.storage
      .from('product-media')
      .upload(storagePath, buffer, { contentType: mimeType, upsert: false });
    if (uploadErr) throw uploadErr;

    const { data: { publicUrl } } = supabase.storage
      .from('product-media')
      .getPublicUrl(uploadData.path);

    return { url: publicUrl, path: uploadData.path };
  } catch (e: unknown) {
    const msg = formatAdminError(e);
    console.error('uploadProductImage error:', msg);
    return { error: msg };
  }
}

export async function deleteProductImage(storagePath: string, imageId: string) {
  try {
    const supabase = await requireAdmin();

    const { error: storageErr } = await supabase.storage
      .from('product-media')
      .remove([storagePath]);
    if (storageErr) throw storageErr;

    const { error: dbErr } = await supabase
      .from('product_images')
      .delete()
      .eq('id', imageId);
    if (dbErr) throw dbErr;

    return { success: true };
  } catch (e: unknown) {
    const msg = formatAdminError(e);
    console.error('deleteProductImage error:', msg);
    return { error: msg };
  }
}
