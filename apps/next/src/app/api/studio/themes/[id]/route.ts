import { NextRequest, NextResponse } from 'next/server';
import { BUCKET_NAME, getServiceSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = getServiceSupabase();
    const { id } = params;
    const body = await req.json();

    if (body.is_default) {
      await supabase.from('brand_themes').update({ is_default: false }).neq('id', id);
    }

    const updates: Record<string, unknown> = {};
    for (const key of [
      'name',
      'description',
      'handle',
      'brand_name',
      'polarity',
      'palette',
      'theme_config',
      'is_default',
      'slide_bg_path',
      'slide_bg_url',
      'cover_bg_path',
      'cover_bg_url',
      'logo_path',
      'logo_url',
    ]) {
      if (key in body) updates[key] = body[key];
    }

    const { data, error } = await supabase
      .from('brand_themes')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ item: data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed updating theme';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = getServiceSupabase();
    const { id } = params;
    const { data: existing } = await supabase
      .from('brand_themes')
      .select('id, is_custom, slide_bg_path, cover_bg_path, logo_path')
      .eq('id', id)
      .single();

    if (!existing) {
      return NextResponse.json({ error: 'Theme not found' }, { status: 404 });
    }
    if (!existing.is_custom) {
      return NextResponse.json({ error: 'Built-in themes cannot be deleted' }, { status: 400 });
    }

    const paths = [existing.slide_bg_path, existing.cover_bg_path, existing.logo_path].filter(
      (p): p is string => Boolean(p)
    );
    if (paths.length) {
      await supabase.storage.from(BUCKET_NAME).remove(paths);
    }

    const { error } = await supabase.from('brand_themes').delete().eq('id', id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed deleting theme';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
