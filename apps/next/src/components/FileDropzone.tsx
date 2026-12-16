'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, Image as ImageIcon, X, CheckCircle2 } from 'lucide-react';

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
      className={`relative cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-300 p-6 flex flex-col items-center justify-center min-h-[220px] ${
        isDragActive
          ? 'border-pink-500 bg-pink-500/10 scale-[1.01]'
          : file
          ? 'border-emerald-500/40 bg-zinc-900/60'
          : 'border-white/10 hover:border-pink-500/40 bg-zinc-900/40 hover:bg-zinc-900/60'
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
                className="w-20 h-20 object-cover rounded-xl border border-white/10 shadow-md"
              />
            ) : (
              <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center">
                <FileText className="w-10 h-10 text-indigo-400" />
              </div>
            )}

            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-white text-sm truncate max-w-[240px] sm:max-w-md">
                  {file.name}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-pink-500/20 text-pink-400 border border-pink-500/30">
                  {isPptx ? 'PPTX Carousel' : isPdf ? 'PDF Carousel' : 'Image'}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-1">{formatSize(file.size)}</p>
              <p className="text-xs text-emerald-400 flex items-center gap-1 mt-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Ready for processing & upload
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRemove}
            className="p-2 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white hover:bg-rose-500/20 hover:border-rose-500/40 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <div className="text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-pink-500/20 to-purple-500/20 border border-pink-500/30 flex items-center justify-center group-hover:scale-110 transition-transform">
            <UploadCloud className="w-7 h-7 text-pink-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">
              {isDragActive ? 'Drop your file here...' : 'Click to upload or drag & drop'}
            </p>
            <p className="text-xs text-zinc-400 mt-1">
              Supports Single Images (PNG, JPG, WEBP) or Slide Presentations (PPTX, PDF)
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 pt-1 text-[11px] text-zinc-500">
            <span>Watermarks will be automatically detected and removed</span>
          </div>
        </div>
      )}
    </div>
  );
};
