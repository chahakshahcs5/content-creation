import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { BUILTIN_TEMPLATES } from '@/lib/studio/catalog';
import type { TemplateRecord } from '@/types/studio';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const kind = searchParams.get('kind');
  const keyword = searchParams.get('keyword');
  const category = searchParams.get('category');
  const search = (searchParams.get('search') || '').trim().toLowerCase();

  let items: TemplateRecord[] = [];
  try {
    const supabase = getServiceSupabase();
    let query = supabase
      .from('templates')
      .select(
        'id, slug, keyword_slug, keyword_name, category_slug, category_name, kind, variant_key, name, description, default_slide_count, min_slides, max_slides, supported_aspects, recommended_themes, tags, schema_spec, pptx_storage_path, preview_urls, is_builtin, usage_count'
      )
      .order('keyword_slug', { ascending: true });

    if (kind && kind !== 'all') query = query.eq('kind', kind);
    if (keyword && keyword !== 'all') query = query.eq('keyword_slug', keyword);
    if (category && category !== 'all') query = query.eq('category_slug', category);

    const { data, error } = await query;
    if (!error && data && data.length > 0) {
      items = data as TemplateRecord[];
    }
  } catch {
    // Graceful fallback to built-in canonical catalog
  }

  if (items.length === 0) {
    items = BUILTIN_TEMPLATES.filter((t) => {
      if (kind && kind !== 'all' && t.kind !== kind) return false;
      if (keyword && keyword !== 'all' && t.keyword_slug !== keyword) return false;
      if (category && category !== 'all' && t.category_slug !== category) return false;
      return true;
    });
  }

  if (search) {
    items = items.filter(
      (t) =>
        t.name.toLowerCase().includes(search) ||
        t.keyword_name.toLowerCase().includes(search) ||
        t.category_name.toLowerCase().includes(search) ||
        t.description.toLowerCase().includes(search) ||
        (t.tags || []).some((tag) => tag.toLowerCase().includes(search))
    );
  }

  return NextResponse.json({ items, total: items.length });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = getServiceSupabase();

    if (body.action === 'increment_usage' && body.slug) {
      const { data: existing } = await supabase
        .from('templates')
        .select('id, usage_count')
        .eq('slug', body.slug)
        .single();
      if (existing) {
        await supabase
          .from('templates')
          .update({ usage_count: (existing.usage_count || 0) + 1 })
          .eq('id', existing.id);
      }
      return NextResponse.json({ success: true });
    }

    const slug =
      body.slug ||
      `${body.keyword_slug || 'explainer'}--${body.kind || 'ppt'}--custom-${Date.now()}`;

    const { data, error } = await supabase
      .from('templates')
      .upsert(
        {
          slug,
          keyword_slug: body.keyword_slug || 'explainer',
          keyword_name: body.keyword_name || 'Explainer',
          category_slug: body.category_slug || 'understanding',
          category_name: body.category_name || 'Understanding a topic',
          kind: body.kind === 'infographic' ? 'infographic' : 'ppt',
          variant_key: body.variant_key || 'editorial-signature',
          name: body.name || 'Custom Template',
          description: body.description || '',
          default_slide_count: body.default_slide_count ?? 10,
          min_slides: body.kind === 'infographic' ? 1 : 10,
          max_slides: body.kind === 'infographic' ? 1 : 20,
          default_data: body.default_data || {},
          tags: Array.isArray(body.tags) ? body.tags : [],
          is_builtin: false,
        },
        { onConflict: 'slug' }
      )
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ item: data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed saving template';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
