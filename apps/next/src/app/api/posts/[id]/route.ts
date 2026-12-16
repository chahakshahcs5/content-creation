import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase, BUCKET_NAME, getStoragePublicUrl } from '../../../../lib/supabase';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = getServiceSupabase();
    const { id } = params;

    const { data: post, error } = await supabase
      .from('posts')
      .select('*, media(*), processing_jobs(*)')
      .eq('id', id)
      .single();

    if (error || !post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const enriched = {
      ...post,
      media: (post.media || []).map((m: any) => ({
        ...m,
        original_url: m.original_url || getStoragePublicUrl(m.original_path),
        processed_url: m.processed_url || (m.processed_path ? getStoragePublicUrl(m.processed_path) : null),
      })),
    };

    return NextResponse.json(enriched);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = getServiceSupabase();
    const { id } = params;

    // 1. Fetch media paths to delete files from Supabase Storage
    const { data: mediaItems } = await supabase
      .from('media')
      .select('original_path, processed_path')
      .eq('post_id', id);

    if (mediaItems && mediaItems.length > 0) {
      const pathsToDelete: string[] = [];
      mediaItems.forEach((m) => {
        if (m.original_path) pathsToDelete.push(m.original_path);
        if (m.processed_path) pathsToDelete.push(m.processed_path);
      });

      if (pathsToDelete.length > 0) {
        await supabase.storage.from(BUCKET_NAME).remove(pathsToDelete);
      }
    }

    // 2. Delete post row (cascade will delete media & jobs)
    const { error } = await supabase.from('posts').delete().eq('id', id);
    if (error) throw error;

    return NextResponse.json({ success: true, message: 'Post deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
