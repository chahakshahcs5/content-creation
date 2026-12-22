'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, X, CheckCircle2 } from 'lucide-react';

interface Props {
  file: File | null;
  onFileSelect: (file: File | null) => void;
  disabled?: boolean;
}

export const FileDropzone: React.FC<Props> = ({ file, onFileSelect, disabled }) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const selected = acceptedFiles[0];
        onFileSelect(selected);
        if (selected.type.startsWith('image/')) {
          const url = URL.createObjectURL(selected);
          setPreviewUrl(url);
        } else {
          setPreviewUrl(null);
        }
      }
    },
    [onFileSelect]
  );

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    onFileSelect(null);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    disabled,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
      'application/pdf': ['.pdf'],
    },
  });

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const isPptx = file?.name.toLowerCase().endsWith('.pptx');
  const isPdf = file?.name.toLowerCase().endsWith('.pdf');

  return (
    <div
      {...getRootProps()}
      className={`relative cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-200 p-6 flex flex-col items-center justify-center min-h-[210px] ${
        isDragActive
          ? 'border-rose-500 bg-rose-50/70 dark:bg-pink-500/10 scale-[1.01]'
          : file
          ? 'border-emerald-400 dark:border-emerald-500/40 bg-emerald-50/30 dark:bg-zinc-900/60'
          : 'border-stone-300 dark:border-white/15 hover:border-rose-400 dark:hover:border-pink-500/40 bg-stone-50/70 dark:bg-zinc-900/40 hover:bg-stone-100/70 dark:hover:bg-zinc-900/60'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <input {...getInputProps()} />

      {file ? (
        <div className="w-full flex items-center justify-between gap-4 p-2">
          <div className="flex items-center gap-4">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Upload preview"
                className="w-20 h-20 object-cover rounded-xl border border-stone-200 dark:border-white/10 shadow-sm"
              />
            ) : (
              <div className="w-20 h-20 rounded-xl bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center">
                <FileText className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
              </div>
            )}

            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 dark:text-white text-sm truncate max-w-[240px] sm:max-w-md">
                  {file.name}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-100 dark:bg-pink-500/20 text-rose-700 dark:text-pink-300 border border-rose-200 dark:border-pink-500/30">
                  {isPptx ? 'PPTX Carousel' : isPdf ? 'PDF Carousel' : 'Image'}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">{formatSize(file.size)}</p>
              <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1 mt-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Ready for upload & optimization
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRemove}
            className="p-2 rounded-xl bg-white dark:bg-zinc-800 border border-stone-200 dark:border-white/10 text-slate-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-white hover:bg-rose-50 dark:hover:bg-rose-500/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <div className="text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 dark:bg-pink-500/20 border border-rose-200 dark:border-pink-500/30 flex items-center justify-center">
            <UploadCloud className="w-7 h-7 text-rose-600 dark:text-pink-400" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {isDragActive ? 'Drop your file here...' : 'Click to upload or drag & drop'}
            </p>
            <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1">
              Supports 1080×1350 PNG/JPG/WEBP singles or multi-slide PPTX / PDF carousels
            </p>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-zinc-500">
            Direct browser-to-Supabase upload handles large multi-slide decks smoothly
          </p>
        </div>
      )}
    </div>
  );
};
