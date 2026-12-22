'use client';

import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { UploadCloud, X, Loader2, CheckCircle2, Palette } from 'lucide-react';
import { createCustomTheme, uploadStudioAsset } from '@/lib/studio/api';
import { analyzeImageColors, resolveThemeTokens } from '@/lib/studio/themes';
import { BUILTIN_THEMES } from '@/lib/studio/catalog';
import { resolveAspectSpec } from '@/lib/studio/aspects';
import { SLIDE_PRESETS, renderBlockSlideSvg } from '@/lib/studio/blocks';
import { SvgCanvas } from '../SvgCanvas';
import { ModernSelect } from '@/components/ui/ModernSelect';
import type {
  BrandThemeRecord,
  ThemeCardStyle,
  ThemeChromeStyle,
  ThemeFontStyle,
  ThemePattern,
  ThemePolarity,
} from '@/types/studio';

interface ThemeUploadModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (theme: BrandThemeRecord) => void;
}

export const ThemeUploadModal: React.FC<ThemeUploadModalProps> = ({
  open,
  onClose,
  onCreated,
}) => {
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('@my.brand');
  const [brandName, setBrandName] = useState('My Brand');
  const [polarity, setPolarity] = useState<ThemePolarity>('auto');
  const [accent, setAccent] = useState('#D9480F');
  const [secondary, setSecondary] = useState('#116924');
  const [gold, setGold] = useState('#D97706');
  const [inkColor, setInkColor] = useState('#0F2342');
  const [canvasBg, setCanvasBg] = useState('#FAF5EB');
  const [scrimOpacity, setScrimOpacity] = useState(0.22);
  const [bgFile, setBgFile] = useState<File | null>(null);
  const [bgPreviewUrl, setBgPreviewUrl] = useState<string>('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string>('');
  const [pattern, setPattern] = useState<ThemePattern>('gradient-mesh-aura');
  const [cardStyle, setCardStyle] = useState<ThemeCardStyle>('rounded');
  const [chromeStyle, setChromeStyle] = useState<ThemeChromeStyle>('pill-float');
  const [fontStyle, setFontStyle] = useState<ThemeFontStyle>('modern-sans');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewSvg = useMemo(() => {
    const base = BUILTIN_THEMES[0];
    const mockTheme: BrandThemeRecord = {
      ...base,
      name: name || 'Custom Brand',
      handle,
      brand_name: brandName,
      polarity: polarity === 'auto' ? 'light' : polarity,
      palette: {
        ...base.palette,
        canvasBg,
        accent,
        secondary,
        gold,
        ink: inkColor,
        inkStrong: inkColor,
      },
      theme_config: {
        pattern: bgPreviewUrl ? 'none' : pattern,
        cardStyle,
        chromeStyle,
        fontStyle,
        scrimOpacity,
      },
    };
    const tokens = resolveThemeTokens({
      theme: mockTheme,
      polarityOverride: polarity,
      bgColorOverride: bgPreviewUrl ? null : canvasBg,
      hasCustomBgImage: Boolean(bgPreviewUrl),
      accentOverride: accent,
      secondaryOverride: secondary,
      goldOverride: gold,
      inkOverride: inkColor,
      scrimOverride: scrimOpacity,
    });
    const previewSlide = (SLIDE_PRESETS.find((p) => p.id === 'hook-stat-donut') || SLIDE_PRESETS[0]).build();
    return renderBlockSlideSvg({
      slide: previewSlide,
      aspect: resolveAspectSpec('4:5'),
      tokens,
      slideNum: 2,
      totalSlides: 10,
      sectionLabel: (name || 'THEME PREVIEW').toUpperCase(),
      branding: {
        brandingEnabled: true,
        backgroundEnabled: true,
        brandHandle: handle,
        brandName,
        brandLogoUrl: logoPreviewUrl || null,
        polarity,
      },
      bgDataUri: bgPreviewUrl || null,
    });
  }, [name, handle, brandName, polarity, accent, secondary, gold, inkColor, canvasBg, scrimOpacity, bgPreviewUrl, logoPreviewUrl, pattern, cardStyle, chromeStyle, fontStyle]);

  if (!open) return null;

  const handleBgChange = async (file: File | null) => {
    setBgFile(file);
    if (!file) {
      setBgPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(file);
    setBgPreviewUrl(url);
    const analysis = await analyzeImageColors(file);
    setPolarity(analysis.polarity);
    setCanvasBg(analysis.dominantHex);
  };

  const handleLogoChange = (file: File | null) => {
    setLogoFile(file);
    setLogoPreviewUrl(file ? URL.createObjectURL(file) : '');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);

      let slideBgPath = '';
      let slideBgUrl = '';
      if (bgFile) {
        const uploaded = await uploadStudioAsset(bgFile, bgFile.name, 'themes/custom');
        slideBgPath = uploaded.storagePath;
        slideBgUrl = uploaded.publicUrl;
      }

      let logoPath: string | null = null;
      let logoUrl: string | null = null;
      if (logoFile) {
        const uploaded = await uploadStudioAsset(logoFile, logoFile.name, 'themes/logos');
        logoPath = uploaded.storagePath;
        logoUrl = uploaded.publicUrl;
      }

      const base = BUILTIN_THEMES[polarity === 'dark' ? 1 : 0];
      const finalPalette = resolveThemeTokens({
        theme: base,
        polarityOverride: polarity,
        bgColorOverride: canvasBg,
        accentOverride: accent,
        secondaryOverride: secondary,
        goldOverride: gold,
        inkOverride: inkColor,
      }).palette;
      const created = await createCustomTheme({
        name: name.trim() || 'Custom Brand Theme',
        handle,
        brand_name: brandName,
        polarity,
        slide_bg_path: slideBgPath,
        slide_bg_url: slideBgUrl,
        cover_bg_path: slideBgPath,
        cover_bg_url: slideBgUrl,
        logo_path: logoPath,
        logo_url: logoUrl,
        palette: finalPalette,
        theme_config: {
          pattern: bgFile ? 'none' : pattern,
          cardStyle,
          chromeStyle,
          fontStyle,
          scrimOpacity,
        },
        is_custom: true,
      });
      onCreated(created);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed uploading theme');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm"
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSave}
        className="w-full max-w-4xl max-h-[92dvh] bg-white dark:bg-zinc-900 rounded-3xl border border-stone-200 dark:border-white/10 shadow-2xl overflow-y-auto md:overflow-hidden flex flex-col md:flex-row"
      >
        <div className="md:hidden sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-white/95 dark:bg-zinc-900/95 backdrop-blur border-b border-stone-200 dark:border-white/10">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Palette className="w-4 h-4 text-rose-600 dark:text-pink-400" />
            <span>Upload Background &amp; Brand Theme</span>
          </h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full bg-stone-100 dark:bg-zinc-800">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="md:w-[44%] bg-stone-100 dark:bg-zinc-950 p-4 sm:p-5 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-stone-200 dark:border-white/10 shrink-0 md:shrink">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-3">
            Live Template Layer Preview
          </div>
          <div className="w-full max-w-[230px] sm:max-w-[290px]">
            <SvgCanvas svg={previewSvg} aspect={resolveAspectSpec('4:5')} />
          </div>
        </div>

        <div className="md:w-[56%] p-4 sm:p-6 md:overflow-y-auto space-y-4">
          <div className="hidden md:flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Palette className="w-5 h-5 text-rose-600 dark:text-pink-400" />
              <span>Upload Background &amp; Brand Theme</span>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-zinc-300 block mb-1">
                Theme Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Acme Corporate Cream"
                className="w-full px-3 py-2 rounded-xl text-sm bg-stone-50 dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-zinc-300 block mb-1">
                Brand Handle
              </label>
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="@yourbrand"
                className="w-full px-3 py-2 rounded-xl text-sm bg-stone-50 dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="p-3.5 rounded-2xl border-2 border-dashed border-stone-300 dark:border-white/15 hover:border-rose-400 cursor-pointer flex items-center gap-3 bg-stone-50/70 dark:bg-zinc-950/60">
              <UploadCloud className="w-5 h-5 text-rose-600 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-800 dark:text-white truncate">
                  {bgFile ? bgFile.name : 'Upload Background Image'}
                </div>
                <div className="text-[11px] text-slate-500">PNG / JPG / WEBP / SVG</div>
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleBgChange(e.target.files?.[0] || null)}
              />
            </label>

            <label className="p-3.5 rounded-2xl border-2 border-dashed border-stone-300 dark:border-white/15 hover:border-indigo-400 cursor-pointer flex items-center gap-3 bg-stone-50/70 dark:bg-zinc-950/60">
              <UploadCloud className="w-5 h-5 text-indigo-600 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-800 dark:text-white truncate">
                  {logoFile ? logoFile.name : 'Upload Brand Logo (Optional)'}
                </div>
                <div className="text-[11px] text-slate-500">Transparent PNG / SVG</div>
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleLogoChange(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-zinc-300 block mb-1">
                Background Color
              </label>
              <input
                type="color"
                value={canvasBg}
                onChange={(e) => setCanvasBg(e.target.value)}
                className="w-full h-9 rounded-lg cursor-pointer border border-stone-200 dark:border-white/10"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-zinc-300 block mb-1">
                Font Color
              </label>
              <input
                type="color"
                value={inkColor}
                onChange={(e) => setInkColor(e.target.value)}
                className="w-full h-9 rounded-lg cursor-pointer border border-stone-200 dark:border-white/10"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-zinc-300 block mb-1">
                Primary Accent
              </label>
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                className="w-full h-9 rounded-lg cursor-pointer border border-stone-200 dark:border-white/10"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-zinc-300 block mb-1">
                Secondary Accent
              </label>
              <input
                type="color"
                value={secondary}
                onChange={(e) => setSecondary(e.target.value)}
                className="w-full h-9 rounded-lg cursor-pointer border border-stone-200 dark:border-white/10"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-zinc-300 block mb-1">
                Highlight / Gold
              </label>
              <input
                type="color"
                value={gold}
                onChange={(e) => setGold(e.target.value)}
                className="w-full h-9 rounded-lg cursor-pointer border border-stone-200 dark:border-white/10"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-zinc-300 block mb-1">
                Text Polarity
              </label>
              <ModernSelect
                value={polarity}
                ariaLabel="Text Polarity"
                fullWidth
                size="sm"
                searchable={false}
                onChange={(val) => {
                  const next = val as ThemePolarity;
                  setPolarity(next);
                  if (next === 'dark') setInkColor('#FFFFFF');
                  if (next === 'light') setInkColor('#0F2342');
                }}
                options={[
                  { value: 'auto', label: 'Auto' },
                  { value: 'light', label: 'Light BG (Dark Text)', dotColor: '#FAF5EB' },
                  { value: 'dark', label: 'Dark BG (Light Text)', dotColor: '#0F172A' },
                ]}
              />
            </div>
          </div>

          <div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              <div>
                <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block mb-1">
                  Card Look
                </label>
                <ModernSelect
                  value={cardStyle}
                  ariaLabel="Card Look"
                  fullWidth
                  size="sm"
                  searchable={false}
                  onChange={(val) => setCardStyle(val as ThemeCardStyle)}
                  options={[
                    { value: 'rounded', label: 'Classic Rounded' },
                    { value: 'brutalist-shadow', label: 'Brutalist Shadow' },
                    { value: 'glass-frost', label: 'Frosted Glass' },
                    { value: 'editorial-flat', label: 'Editorial Flat' },
                    { value: 'left-accent-bar', label: 'Left Accent Bar' },
                    { value: 'notebook-ruled', label: 'Notebook Ruled' },
                    { value: 'ticket-notch', label: 'Ticket Notch' },
                    { value: 'double-frame', label: 'Museum Double' },
                  ]}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block mb-1">
                  Header Chrome
                </label>
                <ModernSelect
                  value={chromeStyle}
                  ariaLabel="Header Chrome"
                  fullWidth
                  size="sm"
                  searchable={false}
                  onChange={(val) => setChromeStyle(val as ThemeChromeStyle)}
                  options={[
                    { value: 'pill-float', label: 'Floating Pills' },
                    { value: 'classic', label: 'Classic Bar' },
                    { value: 'minimal-clean', label: 'Minimal Clean' },
                    { value: 'brutalist-box', label: 'Brutalist Box' },
                    { value: 'magazine-masthead', label: 'Masthead Rules' },
                    { value: 'terminal-hud', label: 'Terminal HUD' },
                    { value: 'ribbon-split', label: 'Ribbon Split' },
                  ]}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block mb-1">
                  Typography
                </label>
                <ModernSelect
                  value={fontStyle}
                  ariaLabel="Typography"
                  fullWidth
                  size="sm"
                  searchable={false}
                  onChange={(val) => setFontStyle(val as ThemeFontStyle)}
                  options={[
                    { value: 'modern-sans', label: 'Modern Sans' },
                    { value: 'editorial-serif', label: 'Editorial Serif' },
                    { value: 'condensed-poster', label: 'Poster Bold' },
                    { value: 'tech-mono', label: 'Tech Mono' },
                  ]}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block mb-1">
                  BG Texture
                </label>
                <ModernSelect
                  value={pattern}
                  ariaLabel="BG Texture"
                  fullWidth
                  size="sm"
                  searchable
                  searchPlaceholder="Search texture..."
                  align="right"
                  onChange={(val) => setPattern(val as ThemePattern)}
                  options={[
                    { value: 'gradient-mesh-aura', label: 'Aurora Aura' },
                    { value: 'split-duotone', label: 'Split Color Block' },
                    { value: 'notebook-grid', label: 'Ruled Notebook' },
                    { value: 'retro-sunburst', label: 'Retro Sunburst' },
                    { value: 'memphis-play', label: 'Memphis Confetti' },
                    { value: 'newspaper-columns', label: 'Newsprint Cols' },
                    { value: 'terminal-scan', label: 'Terminal CRT' },
                    { value: 'risograph-grain', label: 'Risograph Print' },
                    { value: 'comic-halftone', label: 'Comic Halftone' },
                    { value: 'zen-waves', label: 'Zen Waves' },
                    { value: 'celestial-orbit', label: 'Star Orbits' },
                    { value: 'architect-draft', label: 'Drafting Ruler' },
                    { value: 'botanical-arches', label: 'Botanical Arches' },
                    { value: 'mosaic-checker', label: 'Mosaic Tiles' },
                    { value: 'kinetic-stripe', label: 'Kinetic Stripes' },
                    { value: 'ticket-stub', label: 'Ticket Stub' },
                    { value: 'none', label: 'Clean Flat' },
                  ]}
                />
              </div>
            </div>
            <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-zinc-300 mb-1">
              <span>Contrast Scrim Over Image</span>
              <span>{Math.round(scrimOpacity * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={0.75}
              step={0.05}
              value={scrimOpacity}
              onChange={(e) => setScrimOpacity(Number(e.target.value))}
              className="w-full accent-rose-600"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-rose-600 to-orange-500 disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>{saving ? 'Saving to Supabase...' : 'Save Theme'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>,
    document.body
  );
};
