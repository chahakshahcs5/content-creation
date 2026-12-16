'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileDropzone } from '../../components/FileDropzone';
import { HashtagInput } from '../../components/HashtagInput';
import { createPost } from '../../lib/api-client';
import { supabase, BUCKET_NAME } from '../../lib/supabase';
import { Send, Sparkles, FileText, CheckCircle2, AlertCircle, Loader2, Instagram, ExternalLink, CloudUpload } from 'lucide-react';

export default function CreatePostPage() {
  const router = useRouter();

  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [actionType, setActionType] = useState<'publish' | 'process' | 'draft'>('publish');

  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<{ id: string; instagramUrl?: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please upload an image, PPTX, or PDF file to proceed.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessResult(null);

    try {
      // -------------------------------------------------------------
      // Step 1: Direct-to-Supabase Storage Upload (Bypasses Vercel limits)
      // -------------------------------------------------------------
      setStatusMessage('Uploading file directly to Supabase Storage...');
      const timestamp = Date.now();
      const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      let storagePath = `originals/${timestamp}_${safeName}`;

      // Upload directly from browser to Supabase Storage
      const { data: uploadData, error: uploadErr } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(storagePath, file, {
          contentType: file.type || 'application/octet-stream',
          upsert: true,
        });

      if (uploadErr) {
        console.warn('Standard direct upload failed, requesting signed ticket:', uploadErr.message);
        setStatusMessage('Requesting signed direct upload ticket...');
        const ticketRes = await fetch('/api/upload-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileName: file.name, contentType: file.type }),
        });

        if (!ticketRes.ok) {
          throw new Error(`Direct upload failed: ${uploadErr.message}`);
        }

        const ticket = await ticketRes.json();
        storagePath = ticket.storagePath;

        // Perform direct PUT to Supabase Storage
        const putRes = await fetch(ticket.signedUrl, {
          method: 'PUT',
          headers: { 'Content-Type': file.type || 'application/octet-stream' },
          body: file,
        });

        if (!putRes.ok) {
          throw new Error('Signed upload to Supabase Storage failed');
        }
      }

      // -------------------------------------------------------------
      // Step 2: Send lightweight JSON payload to Vercel (filePath only!)
      // -------------------------------------------------------------
      if (actionType === 'publish') {
        setStatusMessage('Processing watermark and publishing to Instagram on Vercel...');
      } else if (actionType === 'process') {
        setStatusMessage('Removing watermark & extracting slides on Vercel...');
      } else {
        setStatusMessage('Saving post metadata to Supabase...');
      }

      const result = await createPost({
        storagePath,
        filePath: storagePath,
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        caption,
        hashtags,
        action: actionType,
      });

      setSuccessResult({
        id: result.id,
        instagramUrl: result.instagramUrl,
      });

      setStatusMessage(
        actionType === 'publish'
          ? 'Successfully published to Instagram!'
          : 'Successfully saved and processed!'
      );
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred while creating the post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Create & Publish Post</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Upload media, refine captions and hashtags, and let our pipeline erase watermarks and publish.
        </p>
      </div>

      {/* Success Notification Banner */}
      {successResult && (
        <div className="p-6 rounded-3xl glass-panel border border-emerald-500/30 bg-emerald-950/20 space-y-3">
          <div className="flex items-center gap-3 text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
            <h3 className="font-bold text-lg">Post Created Successfully!</h3>
          </div>
          <p className="text-sm text-zinc-300">
            {successResult.instagramUrl
              ? 'Your content has been optimized and published to Instagram.'
              : 'Your media has been uploaded and stored in Supabase.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {successResult.instagramUrl && (
              <a
                href={successResult.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-purple-600 hover:scale-105 transition-transform"
              >
                <Instagram className="w-4 h-4" />
                <span>Open in Instagram</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}

            <button
              type="button"
              onClick={() => router.push('/posts')}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-300 bg-zinc-800 hover:bg-zinc-700 transition-colors"
            >
              View in Post History
            </button>

            <button
              type="button"
              onClick={() => {
                setFile(null);
                setCaption('');
                setHashtags([]);
                setSuccessResult(null);
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
            >
              Create Another Post
            </button>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 flex items-center gap-3 text-rose-300 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Upload Media */}
        <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold uppercase tracking-wider text-zinc-300">
              1. Upload Media File
            </label>
            <span className="text-xs text-zinc-500">Single Image or PPTX/PDF Presentation</span>
          </div>

          <FileDropzone file={file} onFileSelect={setFile} disabled={loading} />
        </div>

        {/* Step 2: Post Caption & Hashtags */}
        <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-5">
          <label className="text-sm font-bold uppercase tracking-wider text-zinc-300 block">
            2. Caption & Hashtags
          </label>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-zinc-400">
              <span>Post Caption</span>
              <span>{caption.length} / 2200</span>
            </div>
            <textarea
              rows={4}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              disabled={loading}
              placeholder="Write an engaging caption for your Instagram post..."
              className="w-full p-4 rounded-2xl bg-zinc-900/60 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-pink-500/50 text-sm leading-relaxed"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-zinc-400">Hashtags</label>
            <HashtagInput hashtags={hashtags} onChange={setHashtags} disabled={loading} />
          </div>
        </div>

        {/* Step 3: Action Selection & Submission */}
        <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-6">
          <label className="text-sm font-bold uppercase tracking-wider text-zinc-300 block">
            3. Choose Action Pipeline
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setActionType('publish')}
              className={`p-4 rounded-2xl border text-left flex flex-col justify-between space-y-2 transition-all ${
                actionType === 'publish'
                  ? 'border-pink-500 bg-pink-500/10 shadow-lg shadow-pink-500/10'
                  : 'border-white/5 bg-zinc-900/40 hover:bg-zinc-900/60 text-zinc-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <Send className={`w-5 h-5 ${actionType === 'publish' ? 'text-pink-400' : 'text-zinc-500'}`} />
                {actionType === 'publish' && <div className="w-2 h-2 rounded-full bg-pink-400 animate-ping" />}
              </div>
              <div>
                <p className={`font-bold text-sm ${actionType === 'publish' ? 'text-white' : 'text-zinc-300'}`}>
                  Publish Immediately
                </p>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Process watermark and publish directly to Instagram in 1 request.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActionType('process')}
              className={`p-4 rounded-2xl border text-left flex flex-col justify-between space-y-2 transition-all ${
                actionType === 'process'
                  ? 'border-purple-500 bg-purple-500/10 shadow-lg shadow-purple-500/10'
                  : 'border-white/5 bg-zinc-900/40 hover:bg-zinc-900/60 text-zinc-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <Sparkles className={`w-5 h-5 ${actionType === 'process' ? 'text-purple-400' : 'text-zinc-500'}`} />
                {actionType === 'process' && <div className="w-2 h-2 rounded-full bg-purple-400" />}
              </div>
              <div>
                <p className={`font-bold text-sm ${actionType === 'process' ? 'text-white' : 'text-zinc-300'}`}>
                  Process Only
                </p>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Erase watermarks & extract slides; publish later manually.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActionType('draft')}
              className={`p-4 rounded-2xl border text-left flex flex-col justify-between space-y-2 transition-all ${
                actionType === 'draft'
                  ? 'border-blue-500 bg-blue-500/10 shadow-lg shadow-blue-500/10'
                  : 'border-white/5 bg-zinc-900/40 hover:bg-zinc-900/60 text-zinc-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <FileText className={`w-5 h-5 ${actionType === 'draft' ? 'text-blue-400' : 'text-zinc-500'}`} />
                {actionType === 'draft' && <div className="w-2 h-2 rounded-full bg-blue-400" />}
              </div>
              <div>
                <p className={`font-bold text-sm ${actionType === 'draft' ? 'text-white' : 'text-zinc-300'}`}>
                  Save as Draft
                </p>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Save file in Supabase without triggering processing.
                </p>
              </div>
            </button>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || !file}
              className={`w-full py-4 rounded-2xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all shadow-xl ${
                loading || !file
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 shadow-pink-500/25 hover:shadow-pink-500/40 hover:scale-[1.01] active:scale-[0.99]'
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{statusMessage || 'Processing pipeline...'}</span>
                </>
              ) : (
                <>
                  {actionType === 'publish' ? (
                    <>
                      <Send className="w-5 h-5" />
                      <span>Start Pipeline & Publish to Instagram</span>
                    </>
                  ) : actionType === 'process' ? (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>Erase Watermarks & Process Media</span>
                    </>
                  ) : (
                    <>
                      <FileText className="w-5 h-5" />
                      <span>Save Post Draft to Supabase</span>
                    </>
                  )}
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
