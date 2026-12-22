import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase, getStoragePublicUrl, BUCKET_NAME } from '../../../lib/supabase';

export const dynamic = 'force-dynamic';

const ALLOWED_FOLDER_PREFIXES = ['originals', 'studio/', 'config/brand-theme'];

export async function POST(req: NextRequest) {
  try {
    const supabase = getServiceSupabase();
    const { fileName, folder: rawFolder } = await req.json();

    if (!fileName) {
      return NextResponse.json({ error: 'fileName is required' }, { status: 400 });
    }

    const cleanedFolder = String(rawFolder || 'originals')
      .replace(/[^a-zA-Z0-9/_-]/g, '')
      .replace(/\.\.+/g, '')
      .replace(/^\/+|\/+$/g, '') || 'originals';
    const isAllowed = ALLOWED_FOLDER_PREFIXES.some(
      (p) => cleanedFolder === p.replace(/\/$/, '') || cleanedFolder.startsWith(p)
    );
    const folder = isAllowed ? cleanedFolder : 'originals';

    const timestamp = Date.now();
    const safeName = String(fileName).replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${folder}/${timestamp}_${safeName}`;

    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .createSignedUploadUrl(storagePath);

    if (error) {
      console.error('Error creating signed upload URL:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      storagePath,
      signedUrl: data.signedUrl,
      token: data.token,
      publicUrl: getStoragePublicUrl(storagePath),
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed creating upload URL';
    console.error('Upload URL route error:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
