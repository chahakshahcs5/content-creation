import { NextResponse } from 'next/server';
import { getServiceSupabase, getStoragePublicUrl } from '../../../lib/supabase';
import { normalizeSourceItems } from '../../../lib/normalize-sources';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const maxDuration = 120; // 2 minutes

export async function GET() {
  try {
    const supabase = getServiceSupabase();

    // Fetch all posts with their media in a single robust query
    const { data: posts, error } = await supabase
      .from('posts')
      .select('*, media(*)')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Dashboard posts query error:', error);
      throw error;
    }

    const allPosts = posts || [];

    // Calculate live counts directly from the dataset
    const stats = {
      total: allPosts.length,
      published: allPosts.filter((p: any) => p.status === 'PUBLISHED').length,
      failed: allPosts.filter((p: any) => p.status === 'FAILED').length,
      drafts: allPosts.filter((p: any) => p.status === 'DRAFT').length,
      processing: allPosts.filter((p: any) => p.status === 'PROCESSING' || p.status === 'PUBLISHING').length,
    };

    // Format recent activity (up to 10 most recent posts) with sorted media
    const recentActivity = allPosts.slice(0, 10).map((p: any) => ({
      ...p,
      sources: Array.isArray(p.sources) ? p.sources : [],
      source_items: normalizeSourceItems(
        Array.isArray(p.source_items) && p.source_items.length > 0 ? p.source_items : p.sources
      ),
      media: (p.media || [])
        .map((m: any) => ({
          ...m,
          original_url: m.original_url || getStoragePublicUrl(m.original_path),
          processed_url: m.processed_url || (m.processed_path ? getStoragePublicUrl(m.processed_path) : null),
        }))
        .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0)),
    }));

    return NextResponse.json(
      {
        stats,
        recentActivity,
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        },
      }
    );
  } catch (error: any) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
