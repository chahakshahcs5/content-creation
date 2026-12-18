import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET(req: NextRequest) {
  try {
    const supabase = getServiceSupabase();
    const { searchParams } = new URL(req.url);
    const kind = searchParams.get('kind');
    const keyword = searchParams.get('keyword');
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '30', 10) || 30, 1), 100);

    let query = supabase
      .from('generated_projects')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(limit);

    if (kind && kind !== 'all') query = query.eq('kind', kind);
    if (keyword && keyword !== 'all') query = query.eq('keyword_slug', keyword);

    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json({ items: data || [] });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed loading generated projects';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = getServiceSupabase();

    const kind = ['ppt', 'infographic', 'cover'].includes(body.kind) ? body.kind : 'ppt';
    const slideCount =
      kind === 'ppt'
        ? Math.max(10, Math.min(20, Number(body.slide_count || 10)))
        : 1;

    const record = {
      title: String(body.title || body.topic || 'Untitled Project').trim(),
      topic: String(body.topic || body.title || 'Untitled Topic').trim(),
      kind,
      keyword_slug: String(body.keyword_slug || 'explainer'),
      template_id: body.template_id || null,
      template_slug: body.template_slug || null,
      variant_key: String(body.variant_key || 'editorial-signature'),
      theme_id: body.theme_id || null,
      theme_key: body.theme_key || null,
      cover_id: body.cover_id || null,
      cover_mode: ['dynamic', 'custom', 'none'].includes(body.cover_mode) ? body.cover_mode : 'dynamic',
      aspect_ratio: String(body.aspect_ratio || '4:5'),
      canvas_width: Math.max(200, Math.min(4096, Number(body.canvas_width || 1080))),
      canvas_height: Math.max(200, Math.min(4096, Number(body.canvas_height || 1350))),
      slide_count: slideCount,
      branding_enabled: body.branding_enabled !== false,
      background_enabled: body.background_enabled !== false,
      brand_config: body.brand_config || {},
      input_data: body.input_data || {},
      exports: Array.isArray(body.exports) ? body.exports : [],
      post_id: body.post_id || null,
    };

    const { data, error } = await supabase
      .from('generated_projects')
      .insert(record)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ item: data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed saving project';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
