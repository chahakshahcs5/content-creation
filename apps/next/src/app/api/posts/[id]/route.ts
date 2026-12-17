import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase, BUCKET_NAME, getStoragePublicUrl } from '../../../../lib/supabase';
import { normalizeSourceItems, composeSourceString } from '../../../../lib/normalize-sources';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

function formatEnrichedPost(post: any) {
  return {
    ...post,
    sources: Array.isArray(post.sources) ? post.sources : [],
    source_items: normalizeSourceItems(
      Array.isArray(post.source_items) && post.source_items.length > 0 ? post.source_items : post.sources
    ),
    media: (post.media || [])
      .map((m: any) => ({
        ...m,
        original_url: m.original_url || getStoragePublicUrl(m.original_path),
        processed_url: m.processed_url || (m.processed_path ? getStoragePublicUrl(m.processed_path) : null),
      }))
      .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0)),
  };
}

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

    return NextResponse.json(formatEnrichedPost(post));
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = getServiceSupabase();
    const { id } = params;
    const body = await req.json();

    const updates: Record<string, any> = {};
    if ('source_items' in body || 'sources' in body) {
      const items = normalizeSourceItems(body.source_items ?? body.sources);
      updates.source_items = items;
      // Keep the legacy flat column in sync for older consumers.
      updates.sources = items.map(composeSourceString);
    }
    if ('caption' in body && typeof body.caption === 'string') {
      updates.caption = body.caption;
    }
    if ('hashtags' in body) {
      updates.hashtags = Array.isArray(body.hashtags)
        ? body.hashtags.map((t: string) => String(t).trim().replace(/^#+/, '')).filter(Boolean)
        : [];
    }
    if ('altText' in body || 'alt_text' in body) {
      updates.alt_text = body.altText ?? body.alt_text ?? null;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No updatable fields provided' }, { status: 400 });
    }

    const hasCaptionFieldUpdate =
      'caption' in updates ||
      'hashtags' in updates ||
      'sources' in updates ||
      'source_items' in updates;

    if (hasCaptionFieldUpdate) {
      const { data: current } = await supabase
        .from('posts')
        .select('version')
        .eq('id', id)
        .single();
      updates.version = (current?.version ?? 1) + 1;
    }

    const { error: updateErr } = await supabase.from('posts').update(updates).eq('id', id);
    if (updateErr) throw updateErr;

    const { data: post, error: fetchErr } = await supabase
      .from('posts')
      .select('*, media(*), processing_jobs(*)')
      .eq('id', id)
      .single();

    if (fetchErr || !post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json(formatEnrichedPost(post));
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
