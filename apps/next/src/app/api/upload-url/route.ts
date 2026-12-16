import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase, BUCKET_NAME } from '../../../lib/supabase';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const supabase = getServiceSupabase();
    const { fileName, contentType } = await req.json();

    if (!fileName) {
      return NextResponse.json({ error: 'fileName is required' }, { status: 400 });
    }

    const timestamp = Date.now();
    const safeName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
    const storagePath = `originals/${timestamp}_${safeName}`;

    // Generate signed upload URL from Supabase Storage using secret service key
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
    });
  } catch (error: any) {
    console.error('Upload URL route error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
