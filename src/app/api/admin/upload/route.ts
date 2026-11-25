import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'Please select an image file to upload' }, { status: 400 });
    }

    // Validate mime type
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'Selected file must be an image (JPG, PNG, WEBP, AVIF, GIF)' },
        { status: 400 }
      );
    }

    // Validate size (max 10MB)
    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: 'Image file size exceeds the 10MB maximum limit' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Sanitize file name
    const ext = path.extname(file.name).toLowerCase() || '.jpg';
    const cleanBase = path
      .basename(file.name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/(^-|-$)+/g, '')
      .slice(0, 50) || 'merch';
    const uniqueFileName = `${Date.now()}-${cleanBase}${ext}`;

    // 1. Attempt upload to Supabase Storage (product-media bucket)
    let uploadedUrl: string | null = null;
    try {
      const supabase = createAdminClient();
      const storagePath = `products/${uniqueFileName}`;
      
      const { data: uploadData, error: uploadErr } = await supabase.storage
        .from('product-media')
        .upload(storagePath, buffer, {
          contentType: file.type,
          upsert: true,
        });

      if (!uploadErr && uploadData?.path) {
        const { data: { publicUrl } } = supabase.storage
          .from('product-media')
          .getPublicUrl(uploadData.path);

        if (publicUrl) {
          uploadedUrl = publicUrl;
        }
      }
    } catch (supabaseError) {
      console.warn('Supabase Storage upload unavailable, falling back to local storage:', supabaseError);
    }

    // 2. If Supabase storage is unavailable (paused/offline/bucket unconfigured), fallback to local /public/uploads/
    if (!uploadedUrl) {
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const filePath = path.join(uploadsDir, uniqueFileName);
      await fs.promises.writeFile(filePath, buffer);
      uploadedUrl = `/uploads/${uniqueFileName}`;
    }

    return NextResponse.json({
      success: true,
      url: uploadedUrl,
      fileName: uniqueFileName,
      size: file.size,
      mimeType: file.type,
    });
  } catch (error: any) {
    console.error('API /admin/upload error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to upload product image' },
      { status: 500 }
    );
  }
}
