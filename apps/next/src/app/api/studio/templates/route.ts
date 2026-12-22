import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { validateBlockTemplateDoc } from '@/lib/studio/blocks/validation';
import type { BlockTemplateRecord } from '@/types/blocks';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const kind = searchParams.get('kind');
  const keyword = searchParams.get('keyword');
  const category = searchParams.get('category');
  const search = (searchParams.get('search') || '').trim().toLowerCase();

  let items: BlockTemplateRecord[] = [];
  try {
    const supabase = getServiceSupabase();
    let query = supabase
      .from('templates')
      .select(
        'id, slug, keyword_slug, keyword_name, category_slug, category_name, kind, variant_key, name, description, default_slide_count, min_slides, max_slides, supported_aspects, recommended_themes, tags, block_schema, is_builtin, usage_count, created_at, updated_at'
      )
      .order('updated_at', { ascending: false });

    if (kind && kind !== 'all') query = query.eq('kind', kind);
    if (keyword && keyword !== 'all') query = query.eq('keyword_slug', keyword);
    if (category && category !== 'all') query = query.eq('category_slug', category);

    const { data, error } = await query;
    if (!error && data) {
      items = (data as BlockTemplateRecord[]).filter(
        (row) => row.block_schema && row.block_schema.schemaVersion === 2
      );
    }
  } catch {
    items = [];
  }

  if (search) {
    items = items.filter(
      (t) =>
        t.name.toLowerCase().includes(search) ||
        (t.keyword_name || '').toLowerCase().includes(search) ||
        (t.category_name || '').toLowerCase().includes(search) ||
        (t.description || '').toLowerCase().includes(search) ||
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

    const validation = validateBlockTemplateDoc(body.block_schema);
    if (!validation.ok) {
      return NextResponse.json(
        { error: `Invalid block_schema: ${validation.error}` },
        { status: 400 }
      );
    }

    const doc = validation.data;
    const kind = doc.kind;
    const slideCount = kind === 'infographic' ? 1 : Math.max(1, Math.min(20, doc.slides.length));
    const name = String(body.name || doc.title || 'Untitled Block Template').trim();
    const baseSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48) || 'template';
    const slug = body.slug || `${baseSlug}-${Date.now().toString(36)}`;

    const { data, error } = await supabase
      .from('templates')
      .upsert(
        {
          slug,
          keyword_slug: body.keyword_slug || 'explainer',
          keyword_name: body.keyword_name || 'Explainer',
          category_slug: body.category_slug || 'understanding',
          category_name: body.category_name || 'Understanding a topic',
          kind,
          variant_key: 'blocks-v2',
          name,
          description: String(body.description || doc.description || ''),
          default_slide_count: slideCount,
          min_slides: 1,
          max_slides: kind === 'infographic' ? 1 : 20,
          supported_aspects: ['4:5', '1:1', '9:16', '16:9', '4:3', 'a4', 'custom'],
          recommended_themes: Array.isArray(body.recommended_themes)
            ? body.recommended_themes
            : doc.recommendedThemes || [],
          tags: Array.isArray(body.tags) ? body.tags : [],
          block_schema: doc,
          default_data: {},
          schema_spec: { format: 'blocks-v2' },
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
