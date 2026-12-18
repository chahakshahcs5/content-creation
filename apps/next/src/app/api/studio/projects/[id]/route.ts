import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = getServiceSupabase();
    const { data, error } = await supabase
      .from('generated_projects')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }
    return NextResponse.json({ item: data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed loading project';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = getServiceSupabase();
    const body = await req.json();

    const allowed = [
      'title',
      'topic',
      'kind',
      'keyword_slug',
      'template_slug',
      'variant_key',
      'theme_id',
      'theme_key',
      'cover_id',
      'cover_mode',
      'aspect_ratio',
      'canvas_width',
      'canvas_height',
      'slide_count',
      'branding_enabled',
      'background_enabled',
      'brand_config',
      'input_data',
      'exports',
      'post_id',
    ];
    const updates: Record<string, unknown> = {};
    for (const k of allowed) {
      if (k in body) updates[k] = body[k];
    }

    const { data, error } = await supabase
      .from('generated_projects')
      .update(updates)
      .eq('id', params.id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ item: data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed updating project';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = getServiceSupabase();
    const { error } = await supabase
      .from('generated_projects')
      .delete()
      .eq('id', params.id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed deleting project';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
