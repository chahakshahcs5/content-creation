import { NextRequest, NextResponse } from 'next/server';
import { BUCKET_NAME, getServiceSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = getServiceSupabase();
    const { id } = params;
    const { data: existing } = await supabase
      .from('cover_templates')
      .select('id, is_custom, image_path')
      .eq('id', id)
      .single();

    if (!existing) {
      return NextResponse.json({ error: 'Cover not found' }, { status: 404 });
    }
    if (!existing.is_custom) {
      return NextResponse.json({ error: 'Built-in covers cannot be deleted' }, { status: 400 });
    }

    if (existing.image_path) {
      await supabase.storage.from(BUCKET_NAME).remove([existing.image_path]);
    }

    const { error } = await supabase.from('cover_templates').delete().eq('id', id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed deleting cover';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
