'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { UploadCloud, X, Loader2, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import { KEYWORDS } from '@/lib/studio/catalog';
import { createCustomCover, uploadStudioAsset } from '@/lib/studio/api';
import { ModernSelect } from '@/components/ui/ModernSelect';
import type { CoverTemplateRecord, KeywordSlug } from '@/types/studio';

interface CoverUploadModalProps {
  open: boolean;
  defaultKeyword?: KeywordSlug;
  onClose: () => void;
  onCreated: (cover: CoverTemplateRecord) => void;
}

export const CoverUploadModal: React.FC<CoverUploadModalProps> = ({
  open,
  defaultKeyword = 'explainer',
  onClose,
  onCreated,
}) => {
  const [name, setName] = useState('');
  const [keywordSlug, setKeywordSlug] = useState<KeywordSlug>(defaultKeyword);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a cover image file first.');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      const uploaded = await uploadStudioAsset(file, file.name, 'covers/custom');
      const kw = KEYWORDS.find((k) => k.slug === keywordSlug) || KEYWORDS[0];
      const created = await createCustomCover({
        name: name.trim() || `${kw.name} Custom Cover`,
        keyword_slug: kw.slug,
        keyword_name: kw.name,
        category_slug: kw.categorySlug,
        image_path: uploaded.storagePath,
        image_url: uploaded.publicUrl,
        default_cover_data: kw.sampleData.cover,
        is_custom: true,
      });
      onCreated(created);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed uploading cover');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm"
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="w-full max-w-lg max-h-[92dvh] overflow-y-auto bg-white dark:bg-zinc-900 rounded-3xl border border-stone-200 dark:border-white/10 shadow-2xl p-4 sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-rose-600 dark:text-pink-400" />
            <span>Upload Custom Cover Page</span>
          </h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full bg-stone-100 dark:bg-zinc-800">
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium border border-rose-200">
            {error}
          </div>
        )}

        <div>
          <label className="text-xs font-bold text-slate-600 dark:text-zinc-300 block mb-1">
            Cover Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Executive Blue Cover"
            className="w-full px-3 py-2 rounded-xl text-sm bg-stone-50 dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-600 dark:text-zinc-300 block mb-1">
            Tag Keyword
          </label>
          <ModernSelect
            value={keywordSlug}
            ariaLabel="Tag Keyword"
            fullWidth
            searchable
            searchPlaceholder="Search 37 keywords..."
            onChange={(val) => setKeywordSlug(val as KeywordSlug)}
            options={KEYWORDS.map((kw) => ({
              value: kw.slug,
              label: kw.name,
              badge: kw.categoryName,
            }))}
          />
        </div>

        <label className="block p-5 rounded-2xl border-2 border-dashed border-stone-300 dark:border-white/15 hover:border-rose-400 cursor-pointer text-center bg-stone-50/70 dark:bg-zinc-950/50">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Custom cover preview"
              className="mx-auto max-h-48 rounded-xl object-contain"
            />
          ) : (
            <div className="space-y-2">
              <UploadCloud className="w-8 h-8 mx-auto text-rose-600" />
              <div className="text-xs font-bold text-slate-800 dark:text-white">
                Click to select custom cover image
              </div>
              <div className="text-[11px] text-slate-500">PNG, JPG, WEBP, or SVG</div>
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0] || null;
              setFile(f);
              setPreviewUrl(f ? URL.createObjectURL(f) : '');
            }}
          />
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || !file}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-rose-600 to-orange-500 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            <span>{saving ? 'Uploading...' : 'Save Custom Cover'}</span>
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
};
