import type { BlockNode, ComputedBlockBox } from '@/types/blocks';
import type { ResolvedThemeTokens } from '@/lib/studio/themes';
import type { ResolvedBlockPalette } from '../looks';
import { mixColor } from '../looks';
import { esc, fontFamilyFor, renderStyledCard, tspans, wrapLines } from '@/lib/studio/svg/primitives';

export interface BlockRenderCtx {
  box: ComputedBlockBox;
  block: BlockNode;
  tokens: ResolvedThemeTokens;
  bpal: ResolvedBlockPalette;
  s: number;
  clipId: string;
}

export interface ItemRow {
  code: string;
  title: string;
  body: string;
  tag?: string;
}

export interface BarRow {
  label: string;
  pct: number;
  display: string;
}

export interface ColData {
  heading: string;
  points: string[];
}

export function asItems(val: unknown, fallback: ItemRow[] = []): ItemRow[] {
  if (!Array.isArray(val) || val.length === 0) return fallback;
  return val.map((item, idx) => {
    const o = (item || {}) as Record<string, unknown>;
    return {
      code: String(o.code ?? `0${idx + 1}`),
      title: String(o.title ?? ''),
      body: String(o.body ?? ''),
      tag: o.tag ? String(o.tag) : undefined,
    };
  });
}

export function asBars(val: unknown, fallback: BarRow[] = []): BarRow[] {
  if (!Array.isArray(val) || val.length === 0) return fallback;
  return val.map((item) => {
    const o = (item || {}) as Record<string, unknown>;
    const pctNum = Number(o.pct);
    return {
      label: String(o.label ?? ''),
      pct: Number.isFinite(pctNum) ? Math.max(0, Math.min(100, pctNum)) : 50,
      display: String(o.display ?? `${Number.isFinite(pctNum) ? pctNum : 50}%`),
    };
  });
}

export function asStrings(val: unknown, fallback: string[] = []): string[] {
  if (!Array.isArray(val) || val.length === 0) return fallback;
  return val.map((v) => String(v ?? '')).filter(Boolean);
}

export function asCol(val: unknown, fallback: ColData): ColData {
  if (!val || typeof val !== 'object') return fallback;
  const o = val as Record<string, unknown>;
  return {
    heading: String(o.heading ?? fallback.heading),
    points: asStrings(o.points, fallback.points),
  };
}

export function str(val: unknown, fallback = ''): string {
  return val === undefined || val === null ? fallback : String(val);
}

export function num(val: unknown, fallback = 0): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

export function renderSurfaceShell(ctx: BlockRenderCtx): {
  svg: string;
  ix: number;
  iy: number;
  iw: number;
  ih: number;
  defs: string;
} {
  const { box, tokens, bpal, s, clipId } = ctx;
  const { x, y, w, h } = box;
  const rx = Math.min(bpal.radius * s, Math.min(w, h) * 0.45);
  const pad = bpal.bg === null && bpal.border === null
    ? Math.max(2, 6 * s * bpal.padScale)
    : Math.max(14, Math.min(34, 28 * s * bpal.padScale, w * 0.085, h * 0.14));

  let defs = '';
  let shell = '';

  if (bpal.useThemeCard && bpal.bg !== null) {
    shell += renderStyledCard({
      x,
      y,
      w,
      h,
      rx: Math.max(6, rx),
      strokeColor: bpal.border || tokens.palette.surfaceBorder,
      strokeWidth: bpal.borderWidth,
      accentBarColor: bpal.accent,
      topBar: bpal.accentBar === 'top',
      pal: {
        ...tokens.palette,
        surfaceBg: bpal.bg,
        surfaceBorder: bpal.border || tokens.palette.surfaceBorder,
      },
      tokens,
      s,
    });
  } else if (bpal.bg !== null || bpal.border !== null) {
    if (bpal.shadowOffset > 0) {
      const off = bpal.shadowOffset * s;
      shell += `<rect x="${(x + off).toFixed(1)}" y="${(y + off).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${rx.toFixed(1)}" fill="${esc(bpal.shadowColor)}"/>`;
    } else if (!tokens.isDark && bpal.bg !== null && bpal.fillOpacity >= 1) {
      shell += `<rect x="${x.toFixed(1)}" y="${(y + 6 * s).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${rx.toFixed(1)}" fill="#0F172A" fill-opacity="0.06"/>`;
      shell += `<rect x="${x.toFixed(1)}" y="${(y + 2.5 * s).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${rx.toFixed(1)}" fill="#0F172A" fill-opacity="0.04"/>`;
    }
    let fillAttr = 'none';
    if (bpal.bg !== null) {
      if (bpal.useGradient && bpal.bgAlt) {
        const gid = `${clipId}-grad`;
        defs += `<linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${esc(bpal.bg)}"/><stop offset="100%" stop-color="${esc(bpal.bgAlt)}"/></linearGradient>`;
        fillAttr = `url(#${gid})`;
      } else {
        fillAttr = esc(bpal.bg);
      }
    }
    const opAttr = bpal.fillOpacity < 1 ? ` fill-opacity="${bpal.fillOpacity.toFixed(2)}"` : '';
    const stAttr =
      bpal.border && bpal.borderWidth > 0
        ? ` stroke="${esc(bpal.border)}" stroke-width="${(bpal.borderWidth * Math.max(0.7, s)).toFixed(1)}"`
        : '';
    shell += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${rx.toFixed(1)}" fill="${fillAttr}"${opAttr}${stAttr}/>`;
    if (bpal.fillOpacity < 1 && bpal.bg !== null) {
      shell += `<line x1="${(x + rx).toFixed(1)}" y1="${(y + 1.5).toFixed(1)}" x2="${(x + w - rx).toFixed(1)}" y2="${(y + 1.5).toFixed(1)}" stroke="#FFFFFF" stroke-opacity="${bpal.isDarkSurface ? '0.28' : '0.85'}" stroke-width="2"/>`;
    }
  }

  let headerOffset = 0;
  if (bpal.headerBandBg && h > 56 * s) {
    const bh = Math.min(34 * s, h * 0.22);
    shell += `<path d="M ${x.toFixed(1)} ${(y + rx).toFixed(1)} Q ${x.toFixed(1)} ${y.toFixed(1)} ${(x + rx).toFixed(1)} ${y.toFixed(1)} L ${(x + w - rx).toFixed(1)} ${y.toFixed(1)} Q ${(x + w).toFixed(1)} ${y.toFixed(1)} ${(x + w).toFixed(1)} ${(y + rx).toFixed(1)} L ${(x + w).toFixed(1)} ${(y + bh).toFixed(1)} L ${x.toFixed(1)} ${(y + bh).toFixed(1)} Z" fill="${esc(bpal.headerBandBg)}"/>`;
    headerOffset = bh * 0.65;
  }

  if (bpal.accentBar === 'top' && !bpal.useThemeCard) {
    shell += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(4, 6 * s).toFixed(1)}" rx="2" fill="${esc(bpal.accent)}"/>`;
  } else if (bpal.accentBar === 'left') {
    const bw = Math.max(7, 10 * s);
    shell += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="${(bw * 0.5).toFixed(1)}" fill="${esc(bpal.accent)}"/>`;
  } else if (bpal.accentBar === 'bottom') {
    shell += `<rect x="${x.toFixed(1)}" y="${(y + h - Math.max(4, 6 * s)).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(4, 6 * s).toFixed(1)}" rx="2" fill="${esc(bpal.accent)}"/>`;
  }

  defs += `<clipPath id="${clipId}"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.max(0, rx).toFixed(1)}"/></clipPath>`;

  return {
    defs,
    svg: shell,
    ix: x + pad + (bpal.accentBar === 'left' ? 12 * s : 0),
    iy: y + pad + headerOffset,
    iw: Math.max(24, w - 2 * pad - (bpal.accentBar === 'left' ? 12 * s : 0)),
    ih: Math.max(24, h - 2 * pad - headerOffset),
  };
}

export function renderBlockHeading(
  heading: string,
  ix: number,
  iy: number,
  iw: number,
  tokens: ResolvedThemeTokens,
  bpal: ResolvedBlockPalette,
  s: number,
  subtitle?: string
): { svg: string; nextY: number } {
  if (!heading && !subtitle) return { svg: '', nextY: iy };
  const tFont = fontFamilyFor('title', tokens);
  const lFont = fontFamilyFor('label', tokens);
  const parts: string[] = [];
  let y = iy;
  if (heading) {
    const fz = Math.max(19, Math.min(28 * s, iw * 0.068));
    y += fz * 0.88;
    const lines = wrapLines(heading, Math.max(14, iw / (fz * 0.55)), 1);
    parts.push(tspans(lines, ix, y, fz * 1.15, fz, bpal.fg, 800, 'start', `font-family="${tFont}"`));
    y += fz * 0.36;
  }
  if (subtitle) {
    const sfz = Math.max(14, Math.min(20 * s, iw * 0.048));
    y += sfz * 0.92;
    const slines = wrapLines(subtitle, Math.max(18, iw / (sfz * 0.52)), 1);
    parts.push(tspans(slines, ix, y, sfz * 1.2, sfz, bpal.muted, 500, 'start', `font-family="${lFont}"`));
    y += sfz * 0.45;
  }
  return { svg: parts.join(''), nextY: y + Math.max(8, 14 * s) };
}

export function renderMiniIcon(name: string, cx: number, cy: number, r: number, stroke: string): string {
  const k = name.toLowerCase();
  const sw = Math.max(1.8, r * 0.16).toFixed(1);
  if (k.includes('bolt') || k.includes('fast') || k.includes('speed')) {
    return `<polygon points="${(cx + r * 0.1).toFixed(1)},${(cy - r * 0.55).toFixed(1)} ${(cx - r * 0.35).toFixed(1)},${(cy + r * 0.05).toFixed(1)} ${(cx + r * 0.02).toFixed(1)},${(cy + r * 0.05).toFixed(1)} ${(cx - r * 0.1).toFixed(1)},${(cy + r * 0.55).toFixed(1)} ${(cx + r * 0.38).toFixed(1)},${(cy - r * 0.08).toFixed(1)} ${(cx - r * 0.02).toFixed(1)},${(cy - r * 0.08).toFixed(1)}" fill="none" stroke="${esc(stroke)}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }
  if (k.includes('shield') || k.includes('lock') || k.includes('safe')) {
    return `<path d="M ${cx.toFixed(1)} ${(cy - r * 0.52).toFixed(1)} L ${(cx + r * 0.45).toFixed(1)} ${(cy - r * 0.32).toFixed(1)} L ${(cx + r * 0.4).toFixed(1)} ${(cy + r * 0.12).toFixed(1)} Q ${cx.toFixed(1)} ${(cy + r * 0.58).toFixed(1)} ${cx.toFixed(1)} ${(cy + r * 0.58).toFixed(1)} Q ${cx.toFixed(1)} ${(cy + r * 0.58).toFixed(1)} ${(cx - r * 0.4).toFixed(1)} ${(cy + r * 0.12).toFixed(1)} L ${(cx - r * 0.45).toFixed(1)} ${(cy - r * 0.32).toFixed(1)} Z" fill="none" stroke="${esc(stroke)}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }
  if (k.includes('globe') || k.includes('world') || k.includes('open')) {
    return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 0.5).toFixed(1)}" fill="none" stroke="${esc(stroke)}" stroke-width="${sw}"/><ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(r * 0.23).toFixed(1)}" ry="${(r * 0.5).toFixed(1)}" fill="none" stroke="${esc(stroke)}" stroke-width="${sw}"/><line x1="${(cx - r * 0.5).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + r * 0.5).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${esc(stroke)}" stroke-width="${sw}"/>`;
  }
  if (k.includes('chart') || k.includes('data') || k.includes('stat')) {
    return `<rect x="${(cx - r * 0.42).toFixed(1)}" y="${(cy - r * 0.05).toFixed(1)}" width="${(r * 0.2).toFixed(1)}" height="${(r * 0.48).toFixed(1)}" fill="${esc(stroke)}" rx="1.5"/><rect x="${(cx - r * 0.1).toFixed(1)}" y="${(cy - r * 0.35).toFixed(1)}" width="${(r * 0.2).toFixed(1)}" height="${(r * 0.78).toFixed(1)}" fill="${esc(stroke)}" rx="1.5"/><rect x="${(cx + r * 0.22).toFixed(1)}" y="${(cy - r * 0.52).toFixed(1)}" width="${(r * 0.2).toFixed(1)}" height="${(r * 0.95).toFixed(1)}" fill="${esc(stroke)}" rx="1.5"/>`;
  }
  if (k.includes('check') || k.includes('ok') || k.includes('yes')) {
    return `<path d="M ${(cx - r * 0.38).toFixed(1)} ${cy.toFixed(1)} L ${(cx - r * 0.1).toFixed(1)} ${(cy + r * 0.3).toFixed(1)} L ${(cx + r * 0.42).toFixed(1)} ${(cy - r * 0.28).toFixed(1)}" fill="none" stroke="${esc(stroke)}" stroke-width="${(r * 0.2).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return `<polygon points="${cx.toFixed(1)},${(cy - r * 0.48).toFixed(1)} ${(cx + r * 0.42).toFixed(1)},${cy.toFixed(1)} ${cx.toFixed(1)},${(cy + r * 0.48).toFixed(1)} ${(cx - r * 0.42).toFixed(1)},${cy.toFixed(1)}" fill="none" stroke="${esc(stroke)}" stroke-width="${sw}"/>`;
}

export function arcPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const rad = (d: number) => ((d - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad(startDeg));
  const y1 = cy + r * Math.sin(rad(startDeg));
  const x2 = cx + r * Math.cos(rad(endDeg));
  const y2 = cy + r * Math.sin(rad(endDeg));
  const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

export function softTrackColor(bpal: ResolvedBlockPalette, tokens: ResolvedThemeTokens): string {
  return bpal.isDarkSurface
    ? mixColor(bpal.bg || tokens.palette.canvasBg, '#FFFFFF', 0.16)
    : mixColor(bpal.bg || tokens.palette.canvasBg, '#0F172A', 0.11);
}

export function renderSparkline(
  x: number,
  y: number,
  w: number,
  h: number,
  values: number[],
  stroke: string,
  fillArea = false
): string {
  if (values.length < 2) return '';
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  const pts = values.map((v, i) => {
    const px = x + (w * i) / (values.length - 1);
    const py = y + h - ((v - min) / span) * h;
    return [px, py] as const;
  });
  const d = pts.map(([px, py], i) => `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`).join(' ');
  const area = fillArea
    ? `<path d="${d} L ${(x + w).toFixed(1)} ${(y + h).toFixed(1)} L ${x.toFixed(1)} ${(y + h).toFixed(1)} Z" fill="${esc(stroke)}" fill-opacity="0.16"/>`
    : '';
  const last = pts[pts.length - 1];
  return `${area}<path d="${d}" fill="none" stroke="${esc(stroke)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="4.5" fill="${esc(stroke)}"/>`;
}
