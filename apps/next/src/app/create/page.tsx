'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileDropzone } from '../../components/FileDropzone';
import { HashtagInput } from '../../components/HashtagInput';
import { SourcesInput } from '../../components/SourcesInput';
import { createPost } from '../../lib/api-client';
import type { SourceItem } from '../../types';
import { supabase, BUCKET_NAME } from '../../lib/supabase';
import {
  Send,
  Sparkles,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Instagram,
  ExternalLink,
} from 'lucide-react';

export default function CreatePostPage() {
  const router = useRouter();

  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [sources, setSources] = useState<SourceItem[]>([]);
  const [altText, setAltText] = useState('');
  const [actionType, setActionType] = useState<'publish' | 'process' | 'draft'>('process');

  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<{
    id: string;
    status?: string;
    instagramUrl?: string;
  } | null>(null);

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

      const { error: uploadErr } = await supabase.storage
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
      // Step 2: Send lightweight JSON payload to Vercel (filePath only)
      // -------------------------------------------------------------
      if (actionType === 'publish') {
        setStatusMessage('Rendering slides and publishing to Instagram...');
      } else if (actionType === 'process') {
        setStatusMessage('Extracting 4:5 slides and preparing draft...');
      } else {
        setStatusMessage('Saving post draft to Supabase...');
      }

      const result = await createPost({
        storagePath,
        filePath: storagePath,
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        caption,
        hashtags,
        sources,
        altText: altText.trim() || null,
        action: actionType,
      });

      setSuccessResult({
        id: result.id,
        status: result.status,
        instagramUrl: result.instagramUrl,
      });

      setStatusMessage(
        actionType === 'publish'
          ? 'Successfully published to Instagram!'
          : 'Successfully saved and processed!'
      );
    } catch (err: unknown) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An error occurred while creating the post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Create & Process Post
        </h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
          Upload a portrait infographic or PPTX deck, write your caption and hashtags, and render 4:5 slides ready for review or publishing.
        </p>
      </div>

      {/* Success Notification Banner */}
      {successResult && (
        <div className="p-6 rounded-3xl border border-emerald-200 bg-emerald-50/90 dark:border-emerald-500/30 dark:bg-emerald-950/20 space-y-3 shadow-sm">
          <div className="flex items-center gap-3 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
            <h3 className="font-bold text-lg">Post Created Successfully!</h3>
          </div>
          <p className="text-sm text-emerald-900/80 dark:text-zinc-300">
            {successResult.instagramUrl
              ? 'Your content has been processed and published to Instagram.'
              : 'Your media has been uploaded, processed, and stored in Supabase.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {successResult.instagramUrl && (
              <a
                href={successResult.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-700 hover:to-orange-600 transition-all shadow-sm"
              >
                <Instagram className="w-4 h-4" />
                <span>Open in Instagram</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}

            <button
              type="button"
              onClick={() =>
                router.push(successResult.instagramUrl ? '/posts?status=PUBLISHED' : '/posts?status=DRAFT')
              }
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-800 bg-white border border-stone-200 hover:bg-stone-50 dark:text-zinc-200 dark:bg-zinc-800 dark:border-white/10 dark:hover:bg-zinc-700 transition-colors"
            >
              View in Drafts & Posts
            </button>

            <button
              type="button"
              onClick={() => {
                setFile(null);
                setCaption('');
                setHashtags([]);
                setSources([]);
                setAltText('');
                setSuccessResult(null);
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-emerald-800 hover:text-emerald-950 dark:text-zinc-400 dark:hover:text-white transition-colors"
            >
              Create Another Post
            </button>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-500/30 flex items-center gap-3 text-rose-800 dark:text-rose-300 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600 dark:text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Upload Media */}
        <div className="glass-card p-4 sm:p-6 rounded-3xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300">
              1. Upload Media File
            </label>
            <span className="text-xs text-slate-500 dark:text-zinc-400">
              Single 4:5 Image or PPTX / PDF Presentation
            </span>
          </div>

          <FileDropzone file={file} onFileSelect={setFile} disabled={loading} />
        </div>

        {/* Step 2: Post Caption, Hashtags, Sources & Alt Text */}
        <div className="glass-card p-4 sm:p-6 rounded-3xl space-y-5">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300 block">
            2. Caption, Hashtags, Sources & Accessibility
          </label>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-500 dark:text-zinc-400">
              <span className="font-medium">Post Caption</span>
              <span>{caption.length} / 2200</span>
            </div>
            <textarea
              rows={5}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              disabled={loading}
              placeholder="Write an engaging hook, analysis summary, and CTA for your Instagram post..."
              className="w-full p-4 rounded-2xl bg-stone-50/70 border border-stone-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-rose-400 dark:bg-zinc-900/60 dark:border-white/10 dark:text-white dark:placeholder-zinc-500 dark:focus:border-pink-500/50 text-sm leading-relaxed transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 dark:text-zinc-400 block">
              Hashtags
            </label>
            <HashtagInput hashtags={hashtags} onChange={setHashtags} disabled={loading} />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap justify-between gap-1 text-xs text-slate-500 dark:text-zinc-400">
              <span className="font-medium text-slate-600 dark:text-zinc-300">
                Sources &amp; Data References (Recommended for PPTs)
              </span>
              <span>Saved to DB alongside this deck</span>
            </div>
            <SourcesInput sources={sources} onChange={setSources} disabled={loading} />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap justify-between gap-1 text-xs text-slate-500 dark:text-zinc-400">
              <label htmlFor="alt-text-input" className="font-medium">
                Alt Text (Optional)
              </label>
              <span>Helpful for accessibility &amp; topic context</span>
            </div>
            <input
              id="alt-text-input"
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              disabled={loading}
              placeholder="Concise description of the cover slide or infographic..."
              className="w-full px-4 py-3 rounded-xl bg-stone-50/70 border border-stone-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-rose-400 dark:bg-zinc-900/60 dark:border-white/10 dark:text-white dark:placeholder-zinc-500 dark:focus:border-pink-500/50 text-sm transition-colors"
            />
          </div>
        </div>

        {/* Step 3: Action Selection & Submission */}
        <div className="glass-card p-4 sm:p-6 rounded-3xl space-y-6">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300 block">
            3. Choose Action Pipeline
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setActionType('process')}
              className={`p-4 rounded-2xl border text-left flex flex-col justify-between space-y-2 transition-all ${
                actionType === 'process'
                  ? 'border-purple-400 bg-purple-50/90 shadow-sm dark:border-purple-500 dark:bg-purple-500/10'
                  : 'border-stone-200 bg-stone-50/60 hover:bg-stone-100/80 dark:border-white/5 dark:bg-zinc-900/40 dark:hover:bg-zinc-900/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <Sparkles
                  className={`w-5 h-5 ${
                    actionType === 'process'
                      ? 'text-purple-600 dark:text-purple-400'
                      : 'text-slate-400 dark:text-zinc-500'
                  }`}
                />
                {actionType === 'process' && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-500/20 px-2 py-0.5 rounded-full">
                    Recommended
                  </span>
                )}
              </div>
              <div>
                <p
                  className={`font-bold text-sm ${
                    actionType === 'process'
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-700 dark:text-zinc-300'
                  }`}
                >
                  Process & Review Draft
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                  Render 4:5 slides and save as a ready draft to inspect before publishing.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActionType('draft')}
              className={`p-4 rounded-2xl border text-left flex flex-col justify-between space-y-2 transition-all ${
                actionType === 'draft'
                  ? 'border-blue-400 bg-blue-50/90 shadow-sm dark:border-blue-500 dark:bg-blue-500/10'
                  : 'border-stone-200 bg-stone-50/60 hover:bg-stone-100/80 dark:border-white/5 dark:bg-zinc-900/40 dark:hover:bg-zinc-900/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <FileText
                  className={`w-5 h-5 ${
                    actionType === 'draft'
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-slate-400 dark:text-zinc-500'
                  }`}
                />
                {actionType === 'draft' && <div className="w-2 h-2 rounded-full bg-blue-500" />}
              </div>
              <div>
                <p
                  className={`font-bold text-sm ${
                    actionType === 'draft'
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-700 dark:text-zinc-300'
                  }`}
                >
                  Save Raw Draft
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                  Store original file metadata in Supabase without triggering processing.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActionType('publish')}
              className={`p-4 rounded-2xl border text-left flex flex-col justify-between space-y-2 transition-all ${
                actionType === 'publish'
                  ? 'border-rose-400 bg-rose-50/90 shadow-sm dark:border-pink-500 dark:bg-pink-500/10'
                  : 'border-stone-200 bg-stone-50/60 hover:bg-stone-100/80 dark:border-white/5 dark:bg-zinc-900/40 dark:hover:bg-zinc-900/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <Send
                  className={`w-5 h-5 ${
                    actionType === 'publish'
                      ? 'text-rose-600 dark:text-pink-400'
                      : 'text-slate-400 dark:text-zinc-500'
                  }`}
                />
                {actionType === 'publish' && (
                  <div className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                )}
              </div>
              <div>
                <p
                  className={`font-bold text-sm ${
                    actionType === 'publish'
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-700 dark:text-zinc-300'
                  }`}
                >
                  Publish Immediately
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                  Render slides and publish directly to Instagram in one flow.
                </p>
              </div>
            </button>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || !file}
              className={`w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                loading || !file
                  ? 'bg-stone-200 text-slate-400 dark:bg-zinc-800 dark:text-zinc-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-700 hover:to-orange-600 text-white shadow-md shadow-rose-500/20 hover:shadow-lg hover:shadow-rose-500/25'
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
                      <span>Process Slides & Save Draft</span>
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
