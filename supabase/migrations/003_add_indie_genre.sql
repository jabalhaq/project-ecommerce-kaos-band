-- 003_add_indie_genre.sql
-- Migration to add Indie genre to the catalog

INSERT INTO public.genres (name, slug)
SELECT 'Indie', 'indie'
WHERE NOT EXISTS (
  SELECT 1 FROM public.genres WHERE slug = 'indie'
);
