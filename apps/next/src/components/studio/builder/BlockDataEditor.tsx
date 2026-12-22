'use client';

import React, { useState } from 'react';
import { Loader2, Plus, Trash2, UploadCloud } from 'lucide-react';
import type { BlockFieldSchema, BlockNode } from '@/types/blocks';
import { uploadStudioAsset } from '@/lib/studio/api';

interface BlockDataEditorProps {
  block: BlockNode;
  fields: BlockFieldSchema[];
  onChange: (nextData: Record<string, unknown>) => void;
}

export const BlockDataEditor: React.FC<BlockDataEditorProps> = ({
  block,
  fields,
  onChange,
}) => {
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const d = block.data || {};

  const setKey = (key: string, value: unknown) => {
    onChange({ ...d, [key]: value });
  };

  const handleUpload = async (fieldKey: string, file: File | null, index?: number) => {
    if (!file) return;
    try {
      setUploadingKey(index !== undefined ? `${fieldKey}-${index}` : fieldKey);
      const uploaded = await uploadStudioAsset(file, file.name, 'studio/blocks');
      if (index !== undefined) {
        const list = Array.isArray(d[fieldKey]) ? [...(d[fieldKey] as string[])] : [];
        list[index] = uploaded.publicUrl;
        setKey(fieldKey, list);
      } else {
        setKey(fieldKey, uploaded.publicUrl);
      }
    } catch {
      // Keep existing value if upload fails
    } finally {
      setUploadingKey(null);
    }
  };

  if (fields.length === 0) {
    return (
      <p className="text-xs text-slate-500 dark:text-zinc-400 italic py-3">
        This block has no editable text fields — customize its look &amp; variant instead.
      </p>
    );
  }

  return (
    <div className="space-y-3.5">
      {fields.map((field) => {
        const val = d[field.key];

        if (field.type === 'text') {
          return (
            <div key={field.key} className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block">
                {field.label}
              </label>
              <input
                type="text"
                value={String(val ?? '')}
                placeholder={field.placeholder}
                onChange={(e) => setKey(field.key, e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
              />
            </div>
          );
        }

        if (field.type === 'textarea') {
          return (
            <div key={field.key} className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block">
                {field.label}
              </label>
              <textarea
                rows={3}
                value={String(val ?? '')}
                placeholder={field.placeholder}
                onChange={(e) => setKey(field.key, e.target.value)}
                className="w-full p-2.5 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10 leading-relaxed"
              />
            </div>
          );
        }

        if (field.type === 'number') {
          const numVal = Number.isFinite(Number(val)) ? Number(val) : field.min ?? 0;
          return (
            <div key={field.key} className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300">
                  {field.label}
                </label>
                <span className="text-[11px] font-mono font-bold text-rose-600 dark:text-pink-400">
                  {numVal}
                </span>
              </div>
              <input
                type="range"
                min={field.min ?? 0}
                max={field.max ?? 100}
                value={numVal}
                onChange={(e) => setKey(field.key, Number(e.target.value))}
                className="w-full accent-rose-600"
              />
            </div>
          );
        }

        if (field.type === 'select') {
          return (
            <div key={field.key} className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block">
                {field.label}
              </label>
              <select
                value={String(val ?? field.options?.[0]?.value ?? '')}
                onChange={(e) => setKey(field.key, e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
              >
                {(field.options || []).map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          );
        }

        if (field.type === 'image') {
          const url = String(val ?? '');
          const busy = uploadingKey === field.key;
          return (
            <div key={field.key} className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block">
                {field.label}
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={url}
                  placeholder="Paste https:// image URL or upload..."
                  onChange={(e) => setKey(field.key, e.target.value)}
                  className="flex-1 min-w-0 px-2.5 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                />
                <label className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white dark:bg-pink-600 cursor-pointer shrink-0">
                  {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UploadCloud className="w-3.5 h-3.5" />}
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUpload(field.key, e.target.files?.[0] || null)}
                  />
                </label>
              </div>
              {url && (
                <div className="relative h-20 rounded-xl overflow-hidden border border-stone-200 dark:border-white/10 bg-stone-100 dark:bg-zinc-900">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setKey(field.key, '')}
                    className="absolute top-1 right-1 p-1 rounded-md bg-black/60 text-white"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          );
        }

        if (field.type === 'image_list') {
          const imgs = Array.isArray(val) ? (val as string[]) : ['', '', ''];
          return (
            <div key={field.key} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300">
                  {field.label}
                </label>
                {imgs.length < 4 && (
                  <button
                    type="button"
                    onClick={() => setKey(field.key, [...imgs, ''])}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400"
                  >
                    <Plus className="w-3 h-3" /> Add Slot
                  </button>
                )}
              </div>
              <div className="space-y-1.5">
                {imgs.map((u, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={u || ''}
                      placeholder={`Image ${idx + 1} URL`}
                      onChange={(e) => {
                        const next = [...imgs];
                        next[idx] = e.target.value;
                        setKey(field.key, next);
                      }}
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg text-[11px] bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                    />
                    <label className="p-1.5 rounded-lg bg-slate-900 text-white dark:bg-pink-600 cursor-pointer shrink-0">
                      {uploadingKey === `${field.key}-${idx}` ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <UploadCloud className="w-3 h-3" />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleUpload(field.key, e.target.files?.[0] || null, idx)}
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        if (field.type === 'string_list') {
          const arr = Array.isArray(val) ? (val as string[]) : [];
          return (
            <div key={field.key} className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block">
                {field.label}
              </label>
              <textarea
                rows={3}
                value={arr.join('\n')}
                onChange={(e) =>
                  setKey(
                    field.key,
                    e.target.value.split('\n').filter((line) => line.trim().length > 0)
                  )
                }
                placeholder="One item per line..."
                className="w-full p-2.5 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
              />
            </div>
          );
        }

        if (field.type === 'item_list') {
          const items = Array.isArray(val)
            ? (val as Array<{ code?: string; title?: string; body?: string }>)
            : [];
          return (
            <div key={field.key} className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300">
                  {field.label} ({items.length})
                </label>
                {items.length < 6 && (
                  <button
                    type="button"
                    onClick={() =>
                      setKey(field.key, [
                        ...items,
                        { code: `0${items.length + 1}`, title: 'New Item', body: 'Add detail' },
                      ])
                    }
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/25"
                  >
                    <Plus className="w-3 h-3" /> Add
                  </button>
                )}
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-0.5">
                {items.map((it, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10 space-y-1.5"
                  >
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={it.code ?? ''}
                        placeholder="#"
                        onChange={(e) => {
                          const next = [...items];
                          next[idx] = { ...next[idx], code: e.target.value };
                          setKey(field.key, next);
                        }}
                        className="w-14 px-2 py-1 rounded-lg text-[11px] font-mono bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/10"
                      />
                      <input
                        type="text"
                        value={it.title ?? ''}
                        placeholder="Title"
                        onChange={(e) => {
                          const next = [...items];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setKey(field.key, next);
                        }}
                        className="flex-1 min-w-0 px-2 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/10"
                      />
                      <button
                        type="button"
                        onClick={() => setKey(field.key, items.filter((_, i) => i !== idx))}
                        className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={it.body ?? ''}
                      placeholder="Short detail"
                      onChange={(e) => {
                        const next = [...items];
                        next[idx] = { ...next[idx], body: e.target.value };
                        setKey(field.key, next);
                      }}
                      className="w-full px-2 py-1 rounded-lg text-[11px] bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/10"
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        }

        if (field.type === 'bar_list') {
          const bars = Array.isArray(val)
            ? (val as Array<{ label?: string; pct?: number; display?: string }>)
            : [];
          return (
            <div key={field.key} className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300">
                  {field.label} ({bars.length})
                </label>
                {bars.length < 8 && (
                  <button
                    type="button"
                    onClick={() =>
                      setKey(field.key, [
                        ...bars,
                        { label: `Series ${bars.length + 1}`, pct: 50, display: '50%' },
                      ])
                    }
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"
                  >
                    <Plus className="w-3 h-3" /> Add
                  </button>
                )}
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-0.5">
                {bars.map((b, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10 space-y-1.5"
                  >
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={b.label ?? ''}
                        placeholder="Label"
                        onChange={(e) => {
                          const next = [...bars];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setKey(field.key, next);
                        }}
                        className="flex-1 min-w-0 px-2 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/10"
                      />
                      <input
                        type="text"
                        value={b.display ?? ''}
                        placeholder="Val"
                        onChange={(e) => {
                          const next = [...bars];
                          next[idx] = { ...next[idx], display: e.target.value };
                          setKey(field.key, next);
                        }}
                        className="w-16 px-2 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/10"
                      />
                      <button
                        type="button"
                        onClick={() => setKey(field.key, bars.filter((_, i) => i !== idx))}
                        className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Number(b.pct ?? 50)}
                      onChange={(e) => {
                        const next = [...bars];
                        next[idx] = { ...next[idx], pct: Number(e.target.value) };
                        setKey(field.key, next);
                      }}
                      className="w-full accent-rose-600"
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        }

        if (field.type === 'pair_columns') {
          const left = (d.leftColumn as { heading?: string; points?: string[] }) || { heading: 'Side A', points: [] };
          const right = (d.rightColumn as { heading?: string; points?: string[] }) || { heading: 'Side B', points: [] };
          return (
            <div key={field.key} className="space-y-2.5">
              {([
                { k: 'leftColumn', title: 'Left / First Side', data: left },
                { k: 'rightColumn', title: 'Right / Second Side', data: right },
              ] as const).map((side) => (
                <div
                  key={side.k}
                  className="p-2.5 rounded-xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10 space-y-1.5"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {side.title}
                  </span>
                  <input
                    type="text"
                    value={side.data.heading || ''}
                    onChange={(e) =>
                      onChange({
                        ...d,
                        [side.k]: { ...side.data, heading: e.target.value },
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/10"
                  />
                  <textarea
                    rows={3}
                    value={(side.data.points || []).join('\n')}
                    onChange={(e) =>
                      onChange({
                        ...d,
                        [side.k]: {
                          ...side.data,
                          points: e.target.value.split('\n').filter((x) => x.trim()),
                        },
                      })
                    }
                    placeholder="One point per line..."
                    className="w-full p-2 rounded-lg text-[11px] bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/10"
                  />
                </div>
              ))}
            </div>
          );
        }

        return null;
      })}
    </div>
  );
};
