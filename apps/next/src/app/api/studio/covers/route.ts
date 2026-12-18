import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { BUILTIN_COVERS } from '@/lib/studio/catalog';
import type { CoverTemplateRecord } from '@/types/studio';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const keyword = searchParams.get('keyword');
  const style = searchParams.get('style');
  const category = searchParams.get('category');
  const customOnly = searchParams.get('custom') === 'true';

  let items: CoverTemplateRecord[] = [];
  try {
    const supabase = getServiceSupabase();
    let query = supabase
      .from('cover_templates')
      .select('*')
      .order('is_custom', { ascending: false })
      .order('keyword_slug', { ascending: true });

    if (keyword && keyword !== 'all') query = query.eq('keyword_slug', keyword);
    if (style && style !== 'all') query = query.eq('style_key', style);
    if (category && category !== 'all') query = query.eq('category_slug', category);
    if (customOnly) query = query.eq('is_custom', true);

    const { data, error } = await query;
    if (!error && data && data.length > 0) {
      items = data as CoverTemplateRecord[];
    }
  } catch {
    // Fallback below
  }

  const matchingBuiltins = BUILTIN_COVERS.filter((c) => {
    if (customOnly && !c.is_custom) return false;
    if (keyword && keyword !== 'all' && c.keyword_slug !== keyword) return false;
    if (style && style !== 'all' && c.style_key !== style) return false;
    if (category && category !== 'all' && c.category_slug !== category) return false;
    return true;
  });

  if (items.length === 0) {
    items = matchingBuiltins;
  } else {
    // Merge any newer built-in editions that haven't been synced into DB yet
    const bySlug = new Map(items.map((item) => [item.slug, item]));
    const customItems = items.filter((item) => item.is_custom);
    const orderedBuiltins = matchingBuiltins.map((b) => bySlug.get(b.slug) || b);
    items = [...customItems, ...orderedBuiltins];
  }

  return NextResponse.json({ items, total: items.length });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = getServiceSupabase();

    const slug =
      body.slug ||
      `custom-cover-${String(body.keyword_slug || 'explainer')}-${Date.now()}`;

    const row = {
      slug,
      keyword_slug: String(body.keyword_slug || 'explainer'),
      keyword_name: String(body.keyword_name || 'Explainer'),
      category_slug: String(body.category_slug || 'understanding'),
      name: String(body.name || 'Custom Cover'),
      style_key: 'custom',
      description: String(body.description || 'User-uploaded custom cover design'),
      image_path: body.image_path || null,
      image_url: body.image_url || null,
      default_cover_data: body.default_cover_data || {},
      is_builtin: false,
      is_custom: true,
    };

    const { data, error } = await supabase
      .from('cover_templates')
      .upsert(row, { onConflict: 'slug' })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ item: data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed saving custom cover';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
