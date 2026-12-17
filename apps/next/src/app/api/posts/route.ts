import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase, BUCKET_NAME, getStoragePublicUrl } from '../../../lib/supabase';
import { getPythonApiUrl } from '@/lib/python-url';
import { normalizeSourceItems, composeSourceString } from '../../../lib/normalize-sources';
import type { SourceItem } from '../../../types';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const maxDuration = 120; // 2 minutes for processing and publishing

export async function GET(req: NextRequest) {
  try {
    const supabase = getServiceSupabase();
    const { searchParams } = new URL(req.url);

    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const search = searchParams.get('search');
    const from = searchParams.get('from');
    const to = searchParams.get('to');
    const sort = searchParams.get('sort') || 'newest';
    const page = Math.max(parseInt(searchParams.get('page') || '1', 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '50', 10) || 50, 1), 100);
    const offset = (page - 1) * limit;

    const SORT_MAP: Record<string, { column: string; ascending: boolean; nullsFirst?: boolean }> = {
      newest: { column: 'created_at', ascending: false },
      oldest: { column: 'created_at', ascending: true },
      updated: { column: 'updated_at', ascending: false },
      published: { column: 'published_at', ascending: false, nullsFirst: false },
    };
    const sortSpec = SORT_MAP[sort] || SORT_MAP.newest;

    let query = supabase
      .from('posts')
      .select('*, media(*)', { count: 'exact' })
      .order(sortSpec.column, { ascending: sortSpec.ascending, nullsFirst: sortSpec.nullsFirst })
      .range(offset, offset + limit - 1);

    if (status && status !== 'ALL') {
      query = query.eq('status', status);
    }
    if (type && type !== 'ALL') {
      query = query.eq('type', type);
    }
    if (from) {
      query = query.gte('published_at', from);
    }
    if (to) {
      // Date-only values mean "through the end of that day".
      query = query.lte('published_at', /^\d{4}-\d{2}-\d{2}$/.test(to) ? `${to}T23:59:59.999Z` : to);
    }
    if (search) {
      // PostgREST filter syntax is comma-delimited, so strip reserved characters.
      const term = search.replace(/[%_,()]/g, ' ').trim();
      if (term) {
        query = query.or(`caption.ilike.%${term}%,alt_text.ilike.%${term}%`);
      }
    }

    const { data: posts, count, error } = await query;
    if (error) throw error;

    // Attach public URLs to media if missing and sort strictly by slide order
    const enriched = (posts || []).map((p: any) => ({
      ...p,
      sources: Array.isArray(p.sources) ? p.sources : [],
      source_items: normalizeSourceItems(
        Array.isArray(p.source_items) && p.source_items.length > 0 ? p.source_items : p.sources
      ),
      media: (p.media || [])
        .map((m: any) => ({
          ...m,
          original_url: m.original_url || getStoragePublicUrl(m.original_path),
          processed_url: m.processed_url || (m.processed_path ? getStoragePublicUrl(m.processed_path) : null),
        }))
        .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0)),
    }));

    return NextResponse.json({
      items: enriched,
      meta: {
        total: count || 0,
        page,
        limit,
        totalPages: Math.ceil((count || 0) / limit),
        sort,
      },
    });
  } catch (error: any) {
    console.error('Error fetching posts:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = getServiceSupabase();
    const contentType = req.headers.get('content-type') || '';

    let storagePath = '';
    let fileName = '';
    let mimeType = 'image/jpeg';
    let caption = '';
    let hashtags: string[] = [];
    let sourceItems: SourceItem[] = [];
    let altText: string | null = null;
    let action = 'publish'; // 'publish' | 'process' | 'draft'

    if (contentType.includes('application/json')) {
      // 1. Direct-to-Supabase Architecture: Browser uploaded file directly to Supabase Storage
      const body = await req.json();
      storagePath = body.storagePath || '';
      fileName = body.fileName || '';
      mimeType = body.mimeType || 'image/jpeg';
      caption = body.caption || '';
      hashtags = Array.isArray(body.hashtags)
        ? body.hashtags
        : (body.hashtags || '').split(',').map((t: string) => t.trim().replace(/^#+/, '')).filter(Boolean);
      sourceItems = normalizeSourceItems(body.source_items ?? body.sources);
      altText = body.altText || null;
      action = body.action || 'publish';

      if (!storagePath) {
        return NextResponse.json({ error: 'storagePath is required' }, { status: 400 });
      }
    } else {
      // Fallback for form-data (small files)
      const formData = await req.formData();
      const file = formData.get('file') as File | null;
      caption = (formData.get('caption') as string) || '';
      const hashtagsRaw = (formData.get('hashtags') as string) || '';
      sourceItems = normalizeSourceItems(formData.get('source_items') ?? formData.get('sources'));
      altText = (formData.get('altText') as string) || null;
      action = (formData.get('action') as string) || 'publish';

      if (!file) {
        return NextResponse.json({ error: 'No file provided' }, { status: 400 });
      }

      fileName = file.name;
      mimeType = file.type || 'application/octet-stream';
      hashtags = hashtagsRaw
        ? hashtagsRaw.split(',').map((t) => t.trim().replace(/^#+/, '')).filter(Boolean)
        : [];

      const timestamp = Date.now();
      const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      storagePath = `originals/${timestamp}_${safeName}`;

      const buffer = Buffer.from(await file.arrayBuffer());
      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(storagePath, buffer, {
          contentType: file.type || 'application/octet-stream',
          upsert: true,
        });

      if (uploadError) {
        console.error('Storage upload error:', uploadError);
        throw new Error(`Storage upload failed: ${uploadError.message}`);
      }
    }

    const ext = fileName.substring(fileName.lastIndexOf('.')).toLowerCase();
    const isCarouselCandidate = ext === '.pptx' || ext === '.pdf';
    const postType = isCarouselCandidate ? 'CAROUSEL' : 'IMAGE';
    const originalUrl = getStoragePublicUrl(storagePath);

    // 2. Insert Post record in Supabase DB
    const initialStatus = action === 'draft' ? 'DRAFT' : 'PROCESSING';
    const { data: post, error: postError } = await supabase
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

    if (postError) {
      console.error('Database post insert error:', postError);
      throw new Error(`Database insert failed: ${postError.message}`);
    }

    // 3. Insert initial media record
    const { error: mediaError } = await supabase.from('media').insert({
      post_id: post.id,
      original_path: storagePath,
      original_url: originalUrl,
      order: 1,
      mime_type: mimeType,
    });

    if (mediaError) {
      console.error('Database media insert error:', mediaError);
    }

    // 4. Synchronously process via Python API if not a draft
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
        body: JSON.stringify({ postId: post.id, filePath: storagePath }),
      });

      if (!pyRes.ok) {
        const errDetail = await pyRes.text();
        console.error(`Python API ${endpoint} returned error (${pyRes.status}):`, errDetail);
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
    console.error('Create post error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
