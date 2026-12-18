import { NextRequest, NextResponse } from 'next/server';
import { BUCKET_NAME, getServiceSupabase, getStoragePublicUrl } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const supabase = getServiceSupabase();
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const folderRaw = String(formData.get('folder') || 'studio/assets');
    const folder = folderRaw.replace(/[^a-zA-Z0-9/_-]/g, '').replace(/^\/+|\/+$/g, '') || 'studio/assets';

    if (!file) {
      return NextResponse.json({ error: 'file field is required' }, { status: 400 });
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${folder}/${Date.now()}_${safeName}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error } = await supabase.storage.from(BUCKET_NAME).upload(storagePath, buffer, {
      contentType: file.type || 'application/octet-stream',
      upsert: true,
    });

    if (error) {
      throw new Error(`Storage upload failed: ${error.message}`);
    }

    const publicUrl = getStoragePublicUrl(storagePath);
    return NextResponse.json({
      success: true,
      storagePath,
      publicUrl,
      sizeBytes: buffer.length,
      mimeType: file.type || 'application/octet-stream',
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Asset upload failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
