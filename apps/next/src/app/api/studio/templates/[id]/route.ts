import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { validateBlockTemplateDoc } from '@/lib/studio/blocks/validation';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = getServiceSupabase();
    const { data, error } = await supabase
      .from('templates')
      .select('*')
      .eq('id', params.id)
      .single();
    if (error || !data) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }
    return NextResponse.json({ item: data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed loading template';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const supabase = getServiceSupabase();

    const { data: existing, error: fetchErr } = await supabase
      .from('templates')
      .select('id, is_builtin')
      .eq('id', params.id)
      .single();
    if (fetchErr || !existing) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }
    if (existing.is_builtin) {
      return NextResponse.json({ error: 'Built-in templates cannot be modified' }, { status: 403 });
    }

    const updates: Record<string, unknown> = {};
    if ('name' in body) updates.name = String(body.name || '').trim();
    if ('description' in body) updates.description = String(body.description || '');
    if ('keyword_slug' in body) updates.keyword_slug = String(body.keyword_slug);
    if ('keyword_name' in body) updates.keyword_name = String(body.keyword_name);
    if ('category_slug' in body) updates.category_slug = String(body.category_slug);
    if ('category_name' in body) updates.category_name = String(body.category_name);
    if ('tags' in body && Array.isArray(body.tags)) updates.tags = body.tags;
    if ('recommended_themes' in body && Array.isArray(body.recommended_themes)) {
      updates.recommended_themes = body.recommended_themes;
    }
    if ('block_schema' in body) {
      const validation = validateBlockTemplateDoc(body.block_schema);
      if (!validation.ok) {
        return NextResponse.json(
          { error: `Invalid block_schema: ${validation.error}` },
          { status: 400 }
        );
      }
      updates.block_schema = validation.data;
      updates.kind = validation.data.kind;
      updates.default_slide_count =
        validation.data.kind === 'infographic'
          ? 1
          : Math.max(1, Math.min(20, validation.data.slides.length));
      updates.max_slides = validation.data.kind === 'infographic' ? 1 : 20;
    }

    const { data, error } = await supabase
      .from('templates')
      .update(updates)
      .eq('id', params.id)
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ item: data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed updating template';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = getServiceSupabase();
    const { data: existing } = await supabase
      .from('templates')
      .select('id, is_builtin')
      .eq('id', params.id)
      .single();
    if (!existing) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }
    if (existing.is_builtin) {
      return NextResponse.json({ error: 'Built-in templates cannot be deleted' }, { status: 403 });
    }
    const { error } = await supabase.from('templates').delete().eq('id', params.id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed deleting template';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
