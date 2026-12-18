import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { BUILTIN_THEMES } from '@/lib/studio/catalog';
import type { BrandThemeRecord } from '@/types/studio';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const polarity = searchParams.get('polarity');
  const styleFamily = searchParams.get('style');
  const keyword = searchParams.get('keyword');
  const customOnly = searchParams.get('custom') === 'true';

  let items: BrandThemeRecord[] = [];
  try {
    const supabase = getServiceSupabase();
    const { data, error } = await supabase
      .from('brand_themes')
      .select('*')
      .order('is_custom', { ascending: false })
      .order('is_default', { ascending: false })
      .order('name', { ascending: true });

    if (!error && data && data.length > 0) {
      items = data as BrandThemeRecord[];
    }
  } catch {
    // Fallback below
  }

  if (items.length === 0) {
    items = [...BUILTIN_THEMES];
  }

  const filtered = items.filter((t) => {
    if (customOnly && !t.is_custom) return false;
    if (polarity && polarity !== 'all' && t.polarity !== polarity) return false;
    if (styleFamily && styleFamily !== 'all' && t.style_family !== styleFamily) return false;
    if (keyword && keyword !== 'all' && !(t.recommended_keywords || []).includes(keyword)) {
      return false;
    }
    return true;
  });

  return NextResponse.json({ items: filtered, total: filtered.length });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = getServiceSupabase();

    const brandKey =
      body.brand_key ||
      `custom-${String(body.name || 'theme')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')}-${Date.now()}`;

    if (body.is_default) {
      await supabase.from('brand_themes').update({ is_default: false }).neq('brand_key', brandKey);
    }

    const row = {
      brand_key: brandKey,
      name: String(body.name || 'Custom Brand Theme').trim(),
      description: String(body.description || 'User-uploaded custom background & brand theme'),
      style_family: String(body.style_family || 'custom'),
      handle: String(body.handle || '@my.brand'),
      brand_name: String(body.brand_name || body.name || 'My Brand'),
      polarity: ['auto', 'light', 'dark'].includes(body.polarity) ? body.polarity : 'auto',
      active_cover_style: body.active_cover_style || 'hero',
      cover_bg_path: String(body.cover_bg_path || body.slide_bg_path || ''),
      cover_bg_url: String(body.cover_bg_url || body.slide_bg_url || ''),
      slide_bg_path: String(body.slide_bg_path || ''),
      slide_bg_url: String(body.slide_bg_url || ''),
      logo_path: body.logo_path || null,
      logo_url: body.logo_url || null,
      palette: body.palette || BUILTIN_THEMES[0].palette,
      theme_config: body.theme_config || { pattern: 'none', scrimOpacity: 0.25 },
      recommended_keywords: Array.isArray(body.recommended_keywords) ? body.recommended_keywords : [],
      is_builtin: false,
      is_custom: true,
      is_default: Boolean(body.is_default),
    };

    const { data, error } = await supabase
      .from('brand_themes')
      .upsert(row, { onConflict: 'brand_key' })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ item: data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed saving custom theme';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
