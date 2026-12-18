'use client';

import React, { useState } from 'react';
import { Download, Loader2, FileText, FileSpreadsheet, Image as ImageIcon, Code2, Archive } from 'lucide-react';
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
  highlight?: boolean;
}> = [
  { format: 'pptx', label: 'PPTX Deck', sub: 'PowerPoint (.pptx)', icon: FileSpreadsheet, highlight: true },
  { format: 'pdf', label: 'PDF Document', sub: 'Vector/Print (.pdf)', icon: FileText, highlight: true },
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
    } catch (err) {
      setError(err instanceof Error ? err.message : `Export to ${format.toUpperCase()} failed`);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className={`grid gap-2 ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 2xl:grid-cols-4'}`}>
        {formats.map((item) => {
          const Icon = item.icon;
          const busy = exporting === item.format;
          return (
            <button
              key={item.format}
              type="button"
              disabled={Boolean(exporting)}
              onClick={() => handleExport(item.format)}
              className={`flex items-center gap-2 px-2.5 sm:px-3 py-2.5 rounded-xl border text-left transition-all disabled:opacity-60 ${
                item.highlight
                  ? 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800 dark:bg-gradient-to-r dark:from-pink-600 dark:to-purple-600 dark:border-pink-500/40'
                  : 'bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-200 border-stone-200 dark:border-white/10 hover:bg-stone-50 dark:hover:bg-zinc-800'
              }`}
            >
              {busy ? (
                <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
              ) : (
                <Icon className="w-4 h-4 shrink-0 opacity-85" />
              )}
              <div className="min-w-0 flex-1">
                <div className="text-[11px] sm:text-xs font-bold truncate">{item.label}</div>
                {!compact && <div className="text-[10px] opacity-75 truncate">{item.sub}</div>}
              </div>
              <Download className="w-3.5 h-3.5 opacity-60 shrink-0 hidden sm:block" />
            </button>
          );
        })}
      </div>
      {error && (
        <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{error}</p>
      )}
    </div>
  );
};
