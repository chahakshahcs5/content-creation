'use client';

import React, { useState } from 'react';
import {
  Archive,
  ChevronDown,
  Code2,
  Download,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';
import { generateExportBlob, triggerBlobDownload } from '@/lib/studio/exporter';
import type { AspectSpec, ExportFormat, StudioPayload } from '@/types/studio';

interface ExportMenuProps {
  svgs: string[];
  payload: StudioPayload;
  aspect: AspectSpec;
  fileBaseName: string;
  compact?: boolean;
  allowedFormats?: ExportFormat[];
}

const FORMAT_META: Array<{
  format: ExportFormat;
  label: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { format: 'pptx', label: 'PPTX Deck', sub: 'PowerPoint (.pptx)', icon: FileSpreadsheet },
  { format: 'pdf', label: 'PDF Document', sub: 'Vector / print (.pdf)', icon: FileText },
  { format: 'png', label: 'PNG Image(s)', sub: 'Lossless raster', icon: ImageIcon },
  { format: 'jpg', label: 'JPG Image(s)', sub: 'Compact photo', icon: ImageIcon },
  { format: 'svg', label: 'SVG Vector', sub: 'Editable vector', icon: Code2 },
  { format: 'html', label: 'HTML Viewer', sub: 'Interactive webpage', icon: Code2 },
  { format: 'json', label: 'JSON Schema', sub: 'Input data template', icon: Code2 },
  { format: 'zip', label: 'Full Bundle', sub: 'PNG + SVG + JSON (.zip)', icon: Archive },
];

export const ExportMenu: React.FC<ExportMenuProps> = ({
  svgs,
  payload,
  aspect,
  fileBaseName,
  compact = false,
  allowedFormats,
}) => {
  const [exporting, setExporting] = useState<ExportFormat | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const formats = allowedFormats
    ? FORMAT_META.filter((f) => allowedFormats.includes(f.format))
    : FORMAT_META;

  const handleExport = async (format: ExportFormat) => {
    try {
      setExporting(format);
      setError(null);
      const { blob, fileName } = await generateExportBlob({
        svgs,
        payload,
        aspect,
        format,
        fileBaseName,
      });
      triggerBlobDownload(blob, fileName);
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Export to ${format.toUpperCase()} failed`);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={Boolean(exporting)}
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900 text-white border border-slate-900 hover:bg-slate-800 dark:bg-gradient-to-r dark:from-pink-600 dark:to-purple-600 dark:border-pink-500/40 transition-colors disabled:opacity-70 ${
          compact ? 'text-xs' : 'text-sm'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {exporting ? (
            <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
          ) : (
            <Download className="w-4 h-4 shrink-0" />
          )}
          <span className="font-bold truncate">
            {exporting ? `Exporting ${exporting.toUpperCase()}…` : 'Export'}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 opacity-80 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="rounded-2xl border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-sm p-1.5 space-y-0.5"
        >
          {formats.map((item) => {
            const Icon = item.icon;
            const busy = exporting === item.format;
            return (
              <button
                key={item.format}
                type="button"
                role="menuitem"
                disabled={Boolean(exporting)}
                onClick={() => handleExport(item.format)}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-60 transition-colors"
              >
                {busy ? (
                  <Loader2 className="w-4 h-4 shrink-0 animate-spin text-rose-600 dark:text-pink-400" />
                ) : (
                  <Icon className="w-4 h-4 shrink-0 text-slate-500 dark:text-zinc-400" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-slate-800 dark:text-zinc-100 truncate">
                    {item.label}
                  </span>
                  {!compact && (
                    <span className="block text-[10px] text-slate-500 dark:text-zinc-500 truncate">
                      {item.sub}
                    </span>
                  )}
                </span>
                <Download className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-zinc-600" />
              </button>
            );
          })}
        </div>
      )}

      {error && (
        <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{error}</p>
      )}
    </div>
  );
};
