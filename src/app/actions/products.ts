// src/app/actions/products.ts

'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import type { ProductWithRelations, GenreRow, CategoryRow } from '@/types/database';

function handleActionError(actionName: string, e: any): string {
  const cause = e?.cause;
  const isDnsOrNetwork =
    cause?.code === 'ENOTFOUND' ||
    cause?.message?.includes('ENOTFOUND') ||
    e?.message === 'fetch failed';

  if (isDnsOrNetwork) {
    const host = cause?.hostname || 'Supabase host';
    const warningMsg = `Supabase unreachable (${host}). If your free-tier Supabase project is paused, please restore it in your Supabase dashboard or verify your NEXT_PUBLIC_SUPABASE_URL in .env.local.`;
    console.warn(`[${actionName}] Notice:`, warningMsg);
    return warningMsg;
  }

  const errorMsg = e?.message || (typeof e === 'object' ? JSON.stringify(e) : String(e));
  console.error(`[${actionName}] error:`, errorMsg);
  return errorMsg;
}

export async function getProducts({ genre, origin, search, sort, page = 1, limit = 20 }: {
  genre?: string;
  origin?: string;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
}) {
  try {
    const supabase = createAdminClient();
    let query = supabase.from('products').select(
      `*, category:categories(*), genre:genres(*), product_variants(*), product_images(*)`,
      { count: 'exact' }
    );

    // Only display active products on the storefront
    query = query.eq('is_active', true);

    if (genre) {
      const normalizedGenre = genre.toLowerCase().trim();
      query = query.ilike('genre.slug', normalizedGenre);
    }
    if (origin) {
      const normalizedOrigin = origin.toUpperCase().trim();
      if (normalizedOrigin === 'IMPORT' || normalizedOrigin === 'IN_HOUSE') {
        query = query.eq('origin_type', normalizedOrigin);
      }
    }
    if (search) query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);

    if (sort === 'price-asc') {
      query = query.order('base_price', { ascending: true });
    } else if (sort === 'price-desc') {
      query = query.order('base_price', { ascending: false });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const from = (page - 1) * limit;
    const { data, error, count } = await (query as any).range(from, from + limit - 1);
    if (error) throw error;
    return { data: (data as ProductWithRelations[]) ?? [], total: count ?? 0 };
  } catch (e: any) {
    const errorMsg = handleActionError('getProducts', e);
    return { data: [], total: 0, error: errorMsg };
  }
}

export async function getProductBySlug(slug: string) {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('products')
      .select(`*, category:categories(*), genre:genres(*), product_variants(*), product_images(*)`)
      .eq('slug', slug)
      .single();
    if (error) throw error;
    return { product: data as ProductWithRelations };
  } catch (e: any) {
    const errorMsg = handleActionError('getProductBySlug', e);
    return { error: errorMsg };
  }
}

export async function getCategories() {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase.from('categories').select('*').order('name');
    if (error) throw error;
    return { categories: data as CategoryRow[] };
  } catch (e: any) {
    const errorMsg = handleActionError('getCategories', e);
    return { error: errorMsg };
  }
}

export async function getGenres() {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase.from('genres').select('*').order('name');
    if (error) throw error;
    return { genres: data as GenreRow[] };
  } catch (e: any) {
    const errorMsg = handleActionError('getGenres', e);
    return { error: errorMsg };
  }
}
