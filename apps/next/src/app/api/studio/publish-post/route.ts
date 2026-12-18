import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase, getStoragePublicUrl } from '@/lib/supabase';
import { getPythonApiUrl } from '@/lib/python-url';
import { composeSourceString, normalizeSourceItems } from '@/lib/normalize-sources';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = getServiceSupabase();

    const storagePath = String(body.storagePath || '').trim();
    const fileName = String(body.fileName || 'studio_export.pptx');
    const mimeType = String(
      body.mimeType || 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    );
    const caption = String(body.caption || '');
    const hashtags = Array.isArray(body.hashtags)
      ? body.hashtags.map((t: unknown) => String(t).trim().replace(/^#+/, '')).filter(Boolean)
      : [];
    const sourceItems = normalizeSourceItems(body.sources);
    const altText = body.altText ? String(body.altText) : null;
    const action = ['publish', 'process', 'draft'].includes(body.action) ? body.action : 'process';
    const projectId = body.projectId ? String(body.projectId) : null;

    if (!storagePath) {
      return NextResponse.json({ error: 'storagePath is required' }, { status: 400 });
    }

    const ext = fileName.slice(fileName.lastIndexOf('.')).toLowerCase();
    const postType = ext === '.pptx' || ext === '.pdf' ? 'CAROUSEL' : 'IMAGE';
    const originalUrl = getStoragePublicUrl(storagePath);
    const initialStatus = action === 'draft' ? 'DRAFT' : 'PROCESSING';

    const { data: post, error: postErr } = await supabase
      .from('posts')
      .insert({
        type: postType,
        status: initialStatus,
        caption,
        hashtags,
        sources: sourceItems.map(composeSourceString),
        source_items: sourceItems,
        alt_text: altText,
      })
      .select()
      .single();

    if (postErr || !post) {
      throw new Error(postErr?.message || 'Failed creating post');
    }

    await supabase.from('media').insert({
      post_id: post.id,
      original_path: storagePath,
      original_url: originalUrl,
      order: 1,
      mime_type: mimeType,
    });

    if (projectId) {
      await supabase.from('generated_projects').update({ post_id: post.id }).eq('id', projectId);
    }

    if (action === 'draft') {
      return NextResponse.json({ success: true, id: post.id, status: 'DRAFT' });
    }

    const endpoint = action === 'publish' ? '/api/process-and-publish' : '/api/process';
    const targetUrl = getPythonApiUrl(endpoint);

    try {
      const pyRes = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId: post.id, filePath: storagePath }),
      });

      if (!pyRes.ok) {
        const errDetail = await pyRes.text();
        await supabase.from('posts').update({ status: 'FAILED' }).eq('id', post.id);
        return NextResponse.json({ error: `Python processing failed: ${errDetail}`, id: post.id }, { status: 500 });
      }

      const pyData = await pyRes.json();
      return NextResponse.json({
        success: true,
        id: post.id,
        status: pyData.status || (action === 'publish' ? 'PUBLISHED' : 'PROCESSED'),
        instagramUrl: pyData.media_url,
      });
    } catch (pyErr: unknown) {
      const msg = pyErr instanceof Error ? pyErr.message : 'Python API connection failed';
      await supabase.from('posts').update({ status: 'DRAFT' }).eq('id', post.id);
      return NextResponse.json({
        success: true,
        id: post.id,
        status: 'DRAFT',
        warning: `Saved as draft; Python slide extractor offline (${msg}).`,
      });
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed sending to post pipeline';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
