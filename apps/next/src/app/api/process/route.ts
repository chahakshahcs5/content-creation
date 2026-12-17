import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase, getStoragePublicUrl } from '../../../lib/supabase';
import { getPythonApiUrl } from '@/lib/python-url';
import { normalizeSourceItems } from '../../../lib/normalize-sources';

export const dynamic = 'force-dynamic';
export const maxDuration = 120; // 2 minutes for processing

export async function POST(req: NextRequest) {
  try {
    const supabase = getServiceSupabase();
    const body = await req.json();

    const filePath = body.filePath || body.storagePath;
    const fileName = body.fileName || filePath.split('/').pop() || 'file';
    const mimeType = body.mimeType || 'image/jpeg';
    const caption = body.caption || '';
    const hashtags = Array.isArray(body.hashtags)
      ? body.hashtags
      : (body.hashtags || '').split(',').map((t: string) => t.trim().replace(/^#+/, '')).filter(Boolean);
    const sourceItems = normalizeSourceItems(body.source_items ?? body.sources);
    const altText = body.altText || null;
    const action = body.action || 'publish'; // 'publish' | 'process' | 'draft'

    if (!filePath) {
      return NextResponse.json({ error: 'filePath is required' }, { status: 400 });
    }

    const ext = fileName.substring(fileName.lastIndexOf('.')).toLowerCase();
    const isCarousel = ext === '.pptx' || ext === '.pdf';
    const postType = isCarousel ? 'CAROUSEL' : 'IMAGE';
    const originalUrl = getStoragePublicUrl(filePath);

    // 1. Create Post Record in Supabase DB
    const initialStatus = action === 'draft' ? 'DRAFT' : 'PROCESSING';
    const { data: post, error: postError } = await supabase
      .from('posts')
      .insert({
        type: postType,
        status: initialStatus,
        caption,
        hashtags,
        sources: sourceItems.map((s) => (s.url ? `${s.title} - ${s.url}` : s.title)),
        source_items: sourceItems,
        alt_text: altText,
      })
      .select()
      .single();

    if (postError) {
      console.error('Database post insert error:', postError);
      throw new Error(`Database insert failed: ${postError.message}`);
    }

    // 2. Create Media Record
    const { error: mediaError } = await supabase.from('media').insert({
      post_id: post.id,
      original_path: filePath,
      original_url: originalUrl,
      order: 1,
      mime_type: mimeType,
    });

    if (mediaError) {
      console.error('Database media insert error:', mediaError);
    }

    // 3. Synchronously forward to Python Web API if not a draft
    if (action === 'draft') {
      return NextResponse.json({
        success: true,
        id: post.id,
        status: 'DRAFT',
      });
    }

    const endpoint = action === 'publish' ? '/api/process-and-publish' : '/api/process';
    const targetUrl = getPythonApiUrl(endpoint);
    const pythonBase = getPythonApiUrl();

    if (pythonBase.includes('localhost') && process.env.VERCEL) {
      const configErr = `PYTHON_API_URL is pointing to localhost on Vercel: "${pythonBase}". Please set PYTHON_API_URL in your Vercel Project Settings to your deployed Python API URL (e.g. https://content-creation-api.vercel.app).`;
      console.error(configErr);
      await supabase.from('posts').update({ status: 'FAILED' }).eq('id', post.id);
      return NextResponse.json({ error: configErr }, { status: 502 });
    }

    try {
      const pyRes = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId: post.id, filePath }),
      });

      if (!pyRes.ok) {
        const errDetail = await pyRes.text();
        console.error(`Python API ${endpoint} failed (${pyRes.status}):`, errDetail);
        await supabase.from('posts').update({ status: 'FAILED' }).eq('id', post.id);
        return NextResponse.json(
          { error: `Python processing failed (${pyRes.status}): ${errDetail}` },
          { status: 500 }
        );
      }

      const pipelineResult = await pyRes.json();

      return NextResponse.json({
        success: true,
        id: post.id,
        status: pipelineResult.status || (action === 'publish' ? 'PUBLISHED' : 'PROCESSED'),
        instagramUrl: pipelineResult.media_url,
        pipelineResult,
      });
    } catch (pyErr: any) {
      console.error('Python API connection error:', pyErr.message);
      await supabase.from('posts').update({ status: 'FAILED' }).eq('id', post.id);
      return NextResponse.json(
        {
          error: `Could not connect to Python API at ${targetUrl}: ${pyErr.message}. Ensure PYTHON_API_URL is configured in your Vercel Project Settings.`,
        },
        { status: 502 }
      );
    }
  } catch (error: any) {
    console.error('Process route error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
