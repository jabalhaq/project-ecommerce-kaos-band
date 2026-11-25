export type SizeChartCategory = 'TSHIRT' | 'ACCESSORIES';

export interface TShirtSizeRow {
  size: 'S' | 'M' | 'L' | 'XL' | 'XXL';
  width: string;
  length: string;
}

export interface AccessorySizeRow {
  size: 'S' | 'M' | 'L';
  headCircumference: string;
  flatWidth: string;
  totalLength: string;
}

export const SIZE_ORDER: readonly string[] = ['S', 'M', 'L', 'XL', 'XXL'];

export const TSHIRT_SIZE_CHART: TShirtSizeRow[] = [
  { size: 'S', width: '46–48 cm', length: '66–68 cm' },
  { size: 'M', width: '50–52 cm', length: '68–70 cm' },
  { size: 'L', width: '53–55 cm', length: '70–73 cm' },
  { size: 'XL', width: '56–58 cm', length: '73–75 cm' },
  { size: 'XXL', width: '58–60 cm', length: '76–79 cm' },
];

export const ACCESSORIES_SIZE_CHART: AccessorySizeRow[] = [
  {
    size: 'S',
    headCircumference: '53 – 55 cm',
    flatWidth: '21 cm',
    totalLength: '33 cm',
  },
  {
    size: 'M',
    headCircumference: '56 – 58 cm',
    flatWidth: '23 cm',
    totalLength: '36 cm',
  },
  {
    size: 'L',
    headCircumference: '59 – 61 cm',
    flatWidth: '25 cm',
    totalLength: '39 cm',
  },
];

export function detectProductSizeCategory(input?: {
  categoryName?: string | null;
  categorySlug?: string | null;
  title?: string | null;
}): SizeChartCategory {
  const name = (input?.categoryName || '').toLowerCase();
  const slug = (input?.categorySlug || '').toLowerCase();
  const title = (input?.title || '').toLowerCase();

  if (
    name.includes('accessor') ||
    slug.includes('accessor') ||
    /\b(balaclava|beanie|cap|hat|sock|socks|tote|bag|mask|headwear|aksesoris)\b/i.test(title)
  ) {
    return 'ACCESSORIES';
  }

  return 'TSHIRT';
}
