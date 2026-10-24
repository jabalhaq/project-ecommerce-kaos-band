// src/app/actions/products.ts

'use server';

import { createClient } from '@/lib/supabase/server';
import type { ProductWithRelations, GenreRow, CategoryRow } from '@/types/database';

export async function getProducts({ genre, origin, search, page = 1, limit = 20 }: {
  genre?: string;
  origin?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  try {
    const supabase = await createClient();
    let query = supabase.from('products').select(
      `*, category:categories(*), genre:genres(*), product_variants(*), product_images(*)`,
      { count: 'exact' }
    );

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

    const from = (page - 1) * limit;
    const { data, error, count } = await (query as any).range(from, from + limit - 1);
    if (error) throw error;
    return { data: (data as ProductWithRelations[]) ?? [], total: count ?? 0 };
  } catch (e: any) {
    const errorMsg = e?.message || (typeof e === 'object' ? JSON.stringify(e) : String(e));
    console.error('getProducts error:', errorMsg);
    return { data: [], total: 0, error: errorMsg };
  }
}

export async function getProductBySlug(slug: string) {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('products')
      .select(`*, category:categories(*), genre:genres(*), product_variants(*), product_images(*)`)
      .eq('slug', slug)
      .single();
    if (error) throw error;
    return { product: data as ProductWithRelations };
  } catch (e: any) {
    const errorMsg = e?.message || (typeof e === 'object' ? JSON.stringify(e) : String(e));
    console.error('getProductBySlug error:', errorMsg);
    return { error: errorMsg };
  }
}

export async function getCategories() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from('categories').select('*').order('name');
    if (error) throw error;
    return { categories: data as CategoryRow[] };
  } catch (e: any) {
    const errorMsg = e?.message || (typeof e === 'object' ? JSON.stringify(e) : String(e));
    console.error('getCategories error:', errorMsg);
    return { error: errorMsg };
  }
}

export async function getGenres() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from('genres').select('*').order('name');
    if (error) throw error;
    return { genres: data as GenreRow[] };
  } catch (e: any) {
    const errorMsg = e?.message || (typeof e === 'object' ? JSON.stringify(e) : String(e));
    console.error('getGenres error:', errorMsg);
    return { error: errorMsg };
  }
}
