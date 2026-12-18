import type {
  AspectSpec,
  BrandingConfig,
  CoverMode,
  CoverStyleKey,
  InfographicVariantKey,
  PptVariantKey,
  SlideData,
  StudioPayload,
} from '@/types/studio';
import type { ResolvedThemeTokens } from './themes';
import {
  getKeywordEditionBadge,
  getKeywordVibe,
  renderCoverAbstractArt,
  renderCoverDecor,
} from './cover-art';

function esc(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapLines(text: string, maxChars: number, maxLines = 3): string[] {
  const clean = String(text || '').trim().replace(/\s+/g, ' ');
  if (!clean) return [];
  const limit = Math.max(12, Math.floor(maxChars));
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word.length > limit ? word.slice(0, limit) : word;
    } else if (current.length + 1 + word.length <= limit) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word.length > limit ? word.slice(0, limit) : word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    const last = lines[lines.length - 1];
    lines[lines.length - 1] = last.length > 3 ? `${last.slice(0, -1).trimEnd()}…` : last;
  }
  return lines;
}

function fontFamilyFor(role: 'title' | 'label' | 'body', tokens: ResolvedThemeTokens): string {
  const fs = tokens.fontStyle || 'modern-sans';
  if (fs === 'editorial-serif' && role === 'title') {
    return "Georgia, 'Liberation Serif', 'DejaVu Serif', serif";
  }
  if (fs === 'tech-mono' && (role === 'title' || role === 'label')) {
    return "Consolas, 'Liberation Mono', 'DejaVu Sans Mono', monospace";
  }
  return "Segoe UI, Plus Jakarta Sans, system-ui, sans-serif";
}

function titleCharFactor(tokens: ResolvedThemeTokens): number {
  if (tokens.fontStyle === 'tech-mono') return 0.62;
  if (tokens.fontStyle === 'editorial-serif') return 0.57;
  return 0.56;
}

function renderStyledCard(opts: {
  x: number;
  y: number;
  w: number;
  h: number;
  rx?: number;
  strokeColor: string;
  strokeWidth?: number;
  accentBarColor?: string;
  topBar?: boolean;
  pal: ResolvedThemeTokens['palette'];
  tokens: ResolvedThemeTokens;
  s: number;
}): string {
  const {
    x,
    y,
    w,
    h,
    rx = 18,
    strokeColor,
    strokeWidth = 2,
    accentBarColor,
    topBar = false,
    pal,
    tokens,
    s,
  } = opts;
  const barCol = accentBarColor || pal.accent;
  const cs = tokens.cardStyle || 'rounded';

  if (cs === 'brutalist-shadow') {
    const off = 6.5 * s;
    const inkStroke = tokens.isDark ? barCol : pal.inkStrong;
    return (
      `<rect x="${(x + off).toFixed(1)}" y="${(y + off).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${esc(inkStroke)}"/>` +
      `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${esc(pal.surfaceBg)}" stroke="${esc(inkStroke)}" stroke-width="2.4"/>` +
      (topBar ? `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${(8 * s).toFixed(1)}" fill="${esc(barCol)}"/>` : '')
    );
  }

  if (cs === 'glass-frost') {
    const rr = Math.max(rx, 20);
    const specCol = tokens.isDark ? '#FFFFFF' : '#FFFFFF';
    const specOp = tokens.isDark ? '0.26' : '0.88';
    return (
      `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${rr}" fill="${esc(pal.surfaceBg)}" fill-opacity="0.78" stroke="${esc(strokeColor)}" stroke-width="1.8"/>` +
      `<line x1="${(x + rr).toFixed(1)}" y1="${(y + 1.5).toFixed(1)}" x2="${(x + w - rr).toFixed(1)}" y2="${(y + 1.5).toFixed(1)}" stroke="${specCol}" stroke-opacity="${specOp}" stroke-width="2.2"/>` +
      (topBar ? `<rect x="${(x + 14 * s).toFixed(1)}" y="${(y + 1.5).toFixed(1)}" width="${(w * 0.36).toFixed(1)}" height="5" rx="2.5" fill="${esc(barCol)}"/>` : '')
    );
  }

  if (cs === 'editorial-flat') {
    return (
      `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${esc(pal.surfaceBg)}" fill-opacity="0.56"/>` +
      `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(3, 4 * s).toFixed(1)}" fill="${esc(barCol)}"/>` +
      `<line x1="${x.toFixed(1)}" y1="${(y + h).toFixed(1)}" x2="${(x + w).toFixed(1)}" y2="${(y + h).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`
    );
  }

  if (cs === 'left-accent-bar') {
    const bw = Math.max(6, 8.5 * s);
    return (
      `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="12" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.4"/>` +
      `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${esc(barCol)}"/>`
    );
  }

  if (cs === 'notebook-ruled') {
    const step = Math.max(22, 28 * s);
    const rules: string[] = [];
    for (let ly = y + step; ly < y + h - 8 * s; ly += step) {
      rules.push(`<line x1="${(x + 8 * s).toFixed(1)}" y1="${ly.toFixed(1)}" x2="${(x + w - 8 * s).toFixed(1)}" y2="${ly.toFixed(1)}"/>`);
    }
    return (
      `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="8" fill="${esc(pal.surfaceBg)}" stroke="${esc(strokeColor)}" stroke-width="1.6"/>` +
      `<g stroke="${esc(pal.hairline)}" stroke-opacity="0.32" stroke-width="1">${rules.join('')}</g>` +
      `<line x1="${(x + 12 * s).toFixed(1)}" y1="${(y + 6 * s).toFixed(1)}" x2="${(x + 12 * s).toFixed(1)}" y2="${(y + h - 6 * s).toFixed(1)}" stroke="${esc(barCol)}" stroke-opacity="0.42" stroke-width="1.8"/>`
    );
  }

  if (cs === 'ticket-notch') {
    const inset = 8 * s;
    const nr = Math.max(6, 8 * s);
    const midY = y + h * 0.5;
    return (
      `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="12" fill="${esc(pal.surfaceBg)}" stroke="${esc(strokeColor)}" stroke-width="1.6"/>` +
      `<rect x="${(x + inset).toFixed(1)}" y="${(y + inset).toFixed(1)}" width="${(w - 2 * inset).toFixed(1)}" height="${(h - 2 * inset).toFixed(1)}" rx="8" fill="none" stroke="${esc(barCol)}" stroke-opacity="0.45" stroke-width="1.3" stroke-dasharray="7 5"/>` +
      `<circle cx="${x.toFixed(1)}" cy="${midY.toFixed(1)}" r="${nr.toFixed(1)}" fill="${esc(pal.canvasBg)}"/>` +
      `<circle cx="${(x + w).toFixed(1)}" cy="${midY.toFixed(1)}" r="${nr.toFixed(1)}" fill="${esc(pal.canvasBg)}"/>`
    );
  }

  if (cs === 'double-frame') {
    const inset = 7 * s;
    const frameGold = pal.gold || barCol;
    return (
      `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${esc(pal.surfaceBg)}" stroke="${esc(strokeColor)}" stroke-width="1.9"/>` +
      `<rect x="${(x + inset).toFixed(1)}" y="${(y + inset).toFixed(1)}" width="${(w - 2 * inset).toFixed(1)}" height="${(h - 2 * inset).toFixed(1)}" rx="2" fill="none" stroke="${esc(frameGold)}" stroke-opacity="0.72" stroke-width="1.2"/>` +
      (topBar ? `<rect x="${(x + inset).toFixed(1)}" y="${y.toFixed(1)}" width="${(w - 2 * inset).toFixed(1)}" height="${(5 * s).toFixed(1)}" fill="${esc(barCol)}"/>` : '')
    );
  }

  return (
    `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${rx}" fill="${esc(pal.surfaceBg)}" stroke="${esc(strokeColor)}" stroke-width="${strokeWidth}"/>` +
    (topBar ? `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="8" rx="4" fill="${esc(barCol)}"/>` : '')
  );
}

function tspans(
  lines: string[],
  x: number,
  y: number,
  lineH: number,
  fontSize: number,
  fill: string,
  weight = 600,
  anchor: 'start' | 'middle' | 'end' = 'start',
  extraAttrs = ''
): string {
  if (!lines.length) return '';
  const body = lines
    .map((ln, idx) => `<tspan x="${x.toFixed(1)}" dy="${idx === 0 ? '0' : lineH.toFixed(1)}">${esc(ln)}</tspan>`)
    .join('');
  const fontAttr = /font-family\s*=/.test(extraAttrs)
    ? ''
    : ' font-family="Segoe UI, Plus Jakarta Sans, system-ui, sans-serif"';
  return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fontSize.toFixed(1)}" font-weight="${weight}" fill="${esc(fill)}" text-anchor="${anchor}"${fontAttr}${extraAttrs ? ` ${extraAttrs}` : ''}>${body}</text>`;
}

function shortSvgId(seed: string): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = String(hex || '').trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return null;
}

function hexLuma255(hex: string): number {
  const rgb = parseHexRgb(hex);
  if (!rgb) return 240;
  return 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2];
}

function contrastTextOn(hex: string): '#0F172A' | '#FFFFFF' {
  const rgb = parseHexRgb(hex);
  if (!rgb) return '#FFFFFF';
  const luma = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  return luma > 0.56 ? '#0F172A' : '#FFFFFF';
}

function mixHex(hexA: string, hexB: string, t: number): string {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  if (!a || !b) return hexA;
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${clamp(a[0] + (b[0] - a[0]) * t)}${clamp(a[1] + (b[1] - a[1]) * t)}${clamp(a[2] + (b[2] - a[2]) * t)}`;
}

function sanitizeSvgForRaster(svg: string): string {
  if (!svg.includes('rgba(')) return svg;
  return svg.replace(/<([a-zA-Z0-9]+)\b([^>]*)>/g, (full, tag, attrs: string) => {
    if (!attrs.includes('rgba(')) return full;
    let nextAttrs = attrs;
    for (const kind of ['fill', 'stroke'] as const) {
      const re = new RegExp(`${kind}="rgba\\(\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*([0-9.]+)\\s*\\)"`, 'i');
      const m = nextAttrs.match(re);
      if (m) {
        const toHex = (v: string) => Math.max(0, Math.min(255, parseInt(v, 10))).toString(16).padStart(2, '0');
        const hexCol = `#${toHex(m[1])}${toHex(m[2])}${toHex(m[3])}`;
        const alpha = Math.max(0, Math.min(1, parseFloat(m[4])));
        nextAttrs = nextAttrs.replace(re, `${kind}="${hexCol}"`);
        const opRe = new RegExp(`(${kind}-opacity=")([0-9.]+)"`, 'i');
        const opM = nextAttrs.match(opRe);
        if (opM) {
          const combined = Math.max(0, Math.min(1, alpha * parseFloat(opM[2])));
          nextAttrs = nextAttrs.replace(opRe, `${kind}-opacity="${combined.toFixed(3)}"`);
        } else {
          nextAttrs = nextAttrs.replace(`${kind}="${hexCol}"`, `${kind}="${hexCol}" ${kind}-opacity="${alpha.toFixed(3)}"`);
        }
      }
    }
    return `<${tag}${nextAttrs}>`;
  });
}

function renderSoftRadialGlow(cx: number, cy: number, maxR: number, colHex: string, peakOpacity: number): string {
  const count = 22;
  const stepOp = (peakOpacity / count).toFixed(4);
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const f = 1.0 - i * (0.88 / count);
    out.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(maxR * f).toFixed(1)}" fill="${esc(colHex)}" fill-opacity="${stepOp}"/>`);
  }
  return out.join('');
}

function renderLinearBandRect(
  x: number,
  y: number,
  rw: number,
  rh: number,
  rx: number,
  stop1: string,
  stop2: string,
  _clipId?: string,
  mirrorMid = false
): string {
  if (rx <= 0) {
    // Organic zero-banding atmospheric gradient backdrop using soft layered radial clouds
    const maxDim = Math.max(rw, rh);
    return (
      renderSoftRadialGlow(x + rw * 0.5, y + rh * (mirrorMid ? 0.38 : 0.68), maxDim * 0.68, stop2, 0.58) +
      renderSoftRadialGlow(x + rw * 0.18, y + rh * 0.85, maxDim * 0.48, stop2, 0.32)
    );
  }
  const glowR = Math.min(rw, rh) * 0.38;
  const cx = x + rw - glowR * 0.95;
  const cy = y + rh - glowR * 0.95;
  return (
    `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" rx="${rx}" fill="${esc(stop1)}"/>` +
    renderSoftRadialGlow(cx, cy, glowR, stop2, 0.45)
  );
}

function fitCoverHeadline(
  text: string,
  textW: number,
  baseSize: number,
  minSize: number,
  maxLines: number
): { lines: string[]; fontSize: number } {
  let fontSize = baseSize;
  let maxChars = Math.max(12, Math.floor(textW / (fontSize * 0.54)));
  let lines = wrapLines(text, maxChars, maxLines);
  const clipped = lines.length >= maxLines && lines[lines.length - 1].endsWith('…');
  if (lines.length > 3 || clipped) {
    fontSize = Math.max(minSize, baseSize * 0.82);
    maxChars = Math.max(14, Math.floor(textW / (fontSize * 0.54)));
    lines = wrapLines(text, maxChars, maxLines);
  }
  return { lines, fontSize };
}

function renderCoverTypographyStack(opts: {
  x: number;
  width: number;
  zoneTop: number;
  zoneH: number;
  vBias?: number;
  align: 'start' | 'middle';
  kickerText: string;
  titleLines: string[];
  titleSize: number;
  titleFontAttr: string;
  subLines: string[];
  subSize: number;
  isCentered: boolean;
  isTrack: boolean;
  s: number;
  inks: {
    kicker: string;
    pillBg: string;
    pillBorder: string;
    title: string;
    sub: string;
    rule: string;
  };
}): string {
  const {
    x,
    width,
    zoneTop,
    zoneH,
    vBias = 0.46,
    align,
    kickerText,
    titleLines,
    titleSize,
    titleFontAttr,
    subLines,
    subSize,
    isCentered,
    isTrack,
    s,
    inks,
  } = opts;

  const isMid = align === 'middle';
  const showTrack = isTrack && !isMid;
  const tx = showTrack ? x + 22 * s : isMid ? x + width / 2 : x;
  const kickerH = kickerText ? 34 * s : 0;
  const titleLineH = titleSize * 1.1;
  const titleH = Math.max(1, titleLines.length) * titleLineH;
  const divGapTop = 18 * s;
  const divH = 26 * s;
  const subLineH = subSize * 1.38;
  const subH = subLines.length > 0 ? subLines.length * subLineH : 0;
  const stackH = kickerH + (kickerH ? 22 * s : 0) + titleH + divGapTop + divH + (subH ? 12 * s + subH : 0);
  const startY = zoneTop + Math.max(10 * s, (zoneH - stackH) * vBias);

  const out: string[] = [];
  let curY = startY;

  if (kickerText) {
    const kSz = Math.max(14, 18 * s);
    if (isCentered) {
      out.push(
        `<text x="${tx.toFixed(1)}" y="${(curY + 22 * s).toFixed(1)}" font-size="${kSz.toFixed(1)}" font-weight="800" fill="${esc(inks.kicker)}" text-anchor="middle" letter-spacing="1.6" font-family="Segoe UI, sans-serif">${esc(kickerText.toUpperCase())}</text>`
      );
    } else {
      const kw = Math.min(width - (showTrack ? 24 * s : 0), Math.max(150 * s, kickerText.length * kSz * 0.62 + 34 * s));
      out.push(
        `<rect x="${tx.toFixed(1)}" y="${curY.toFixed(1)}" width="${kw.toFixed(1)}" height="${(32 * s).toFixed(1)}" rx="16" fill="${esc(inks.pillBg)}" stroke="${esc(inks.pillBorder)}" stroke-width="1.2"/>`
      );
      out.push(
        `<text x="${(tx + kw / 2).toFixed(1)}" y="${(curY + 22 * s).toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="800" fill="${esc(inks.kicker)}" text-anchor="middle" letter-spacing="1.1" font-family="Segoe UI, sans-serif">${esc(kickerText.toUpperCase())}</text>`
      );
    }
    curY += kickerH + 24 * s;
  }

  const titleBaselineY = curY + titleSize * 0.86;
  out.push(
    tspans(titleLines, tx, titleBaselineY, titleLineH, titleSize, inks.title, 900, align, titleFontAttr)
  );
  const titleBottomY = titleBaselineY + Math.max(0, titleLines.length - 1) * titleLineH + titleSize * 0.22;
  const divY = titleBottomY + divGapTop;

  if (isCentered) {
    out.push(
      `<line x1="${(tx - 110 * s).toFixed(1)}" y1="${divY.toFixed(1)}" x2="${(tx + 110 * s).toFixed(1)}" y2="${divY.toFixed(1)}" stroke="${esc(inks.rule)}" stroke-opacity="0.35" stroke-width="1.5"/>`
    );
    out.push(
      `<rect x="${(tx - 44 * s).toFixed(1)}" y="${(divY - 2.5 * s).toFixed(1)}" width="${(88 * s).toFixed(1)}" height="${(5 * s).toFixed(1)}" rx="2.5" fill="${esc(inks.rule)}"/>`
    );
  } else {
    out.push(
      `<rect x="${tx.toFixed(1)}" y="${divY.toFixed(1)}" width="${(78 * s).toFixed(1)}" height="${(5 * s).toFixed(1)}" rx="2.5" fill="${esc(inks.rule)}"/>`
    );
  }

  if (subLines.length > 0) {
    const subY = divY + divH + subSize * 0.52;
    out.push(
      tspans(
        subLines,
        tx,
        subY,
        subLineH,
        subSize,
        inks.sub,
        500,
        align
      )
    );
  }

  if (showTrack) {
    const barH = Math.max(120 * s, stackH);
    out.push(
      `<rect x="${x.toFixed(1)}" y="${startY.toFixed(1)}" width="${(7 * s).toFixed(1)}" height="${barH.toFixed(1)}" rx="3.5" fill="${esc(inks.rule)}"/>`
    );
  }

  return out.join('');
}

function renderBackdrop(
  w: number,
  h: number,
  tokens: ResolvedThemeTokens,
  bgUri?: string | null,
  backgroundEnabled = true,
  scrimOverride?: number
): string {
  const pal = tokens.palette;
  const pattern = tokens.pattern;
  const scrimOp = scrimOverride ?? tokens.scrimOpacity ?? 0.2;
  const altBg = pal.canvasBgAlt || pal.canvasBg;
  const parts: string[] = [];

  if (backgroundEnabled && !bgUri && (pattern === 'aurora-mesh' || pattern === 'warm-gradient-wash')) {
    parts.push(`<rect width="${w}" height="${h}" fill="${esc(pal.canvasBg)}"/>`);
    parts.push(renderLinearBandRect(0, 0, w, h, 0, pal.canvasBg, altBg, undefined, pattern === 'aurora-mesh'));
  } else if (
    !backgroundEnabled ||
    [
      'notebook-grid',
      'risograph-grain',
      'newspaper-columns',
      'split-duotone',
      'architect-draft',
      'ticket-stub',
      'mosaic-checker',
      'comic-halftone',
      'terminal-scan',
      'kinetic-stripe',
      'memphis-play',
      'zen-waves',
      'gradient-mesh-aura',
      'none',
    ].includes(pattern)
  ) {
    parts.push(`<rect width="${w}" height="${h}" fill="${esc(pal.canvasBg)}"/>`);
  } else {
    parts.push(`<rect width="${w}" height="${h}" fill="${esc(pal.canvasBg)}"/>`);
    parts.push(`<ellipse cx="${Math.round(w * 0.5)}" cy="${Math.round(h * 0.24)}" rx="${Math.round(w * 0.58)}" ry="${Math.round(h * 0.42)}" fill="${esc(altBg)}" fill-opacity="0.52"/>`);
  }

  if (backgroundEnabled) {
    if (bgUri) {
      parts.push(`<image href="${esc(bgUri)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`);
      if (scrimOp > 0) {
        const scrimCol = tokens.isDark ? '#090D16' : '#FFFFFF';
        parts.push(`<rect width="${w}" height="${h}" fill="${scrimCol}" fill-opacity="${scrimOp.toFixed(2)}"/>`);
      }
    } else if (pattern === 'aurora-mesh') {
      const m = Math.min(w, h);
      parts.push(renderSoftRadialGlow(w * 0.18, h * 0.14, m * 0.55, pal.accent, 0.34));
      parts.push(renderSoftRadialGlow(w * 0.86, h * 0.84, m * 0.58, pal.secondary, 0.3));
      parts.push(`<circle cx="${Math.round(w * 0.88)}" cy="${Math.round(h * 0.16)}" r="${Math.round(m * 0.26)}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.18" stroke-width="1.5"/>`);
    } else if (pattern === 'warm-gradient-wash') {
      parts.push(renderSoftRadialGlow(w * 0.82, h * 0.12, Math.min(w, h) * 0.6, pal.accent, 0.25));
      parts.push(`<path d="M0 ${Math.round(h * 0.72)} Q${Math.round(w * 0.48)} ${Math.round(h * 0.62)} ${w} ${Math.round(h * 0.78)} L${w} ${h} L0 ${h} Z" fill="${esc(altBg)}" fill-opacity="0.45"/>`);
    } else if (pattern === 'bauhaus-blocks') {
      const m = Math.min(w, h);
      parts.push(`<circle cx="${w}" cy="0" r="${Math.round(m * 0.24)}" fill="${esc(pal.accent)}" fill-opacity="0.16"/>`);
      parts.push(`<path d="M0 ${Math.round(h * 0.74)} A${Math.round(m * 0.22)} ${Math.round(m * 0.22)} 0 0 1 ${Math.round(m * 0.22)} ${h} L0 ${h} Z" fill="${esc(pal.secondary)}" fill-opacity="0.18"/>`);
      parts.push(`<rect x="0" y="0" width="${Math.round(w * 0.035)}" height="${Math.round(h * 0.22)}" fill="${esc(pal.accent)}" fill-opacity="0.72"/>`);
      parts.push(`<circle cx="${Math.round(w * 0.08)}" cy="${Math.round(h * 0.88)}" r="${Math.round(m * 0.035)}" fill="${esc(pal.gold || pal.accent)}" fill-opacity="0.48"/>`);
    } else if (pattern === 'topographic') {
      const rBase = Math.min(w, h);
      [0.18, 0.28, 0.38, 0.48].forEach((m, idx) => {
        parts.push(`<circle cx="${Math.round(w * 0.92)}" cy="${Math.round(h * 0.1)}" r="${Math.round(rBase * m)}" fill="none" stroke="${esc(idx % 2 === 0 ? pal.accent : pal.secondary)}" stroke-opacity="0.14" stroke-width="1.6"/>`);
        parts.push(`<circle cx="${Math.round(w * 0.08)}" cy="${Math.round(h * 0.88)}" r="${Math.round(rBase * m * 0.82)}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.11" stroke-width="1.4"/>`);
      });
    } else if (pattern === 'cyber-grid') {
      const step = Math.max(44, Math.round(Math.min(w, h) / 15));
      const lines: string[] = [];
      for (let gx = 0; gx < w; gx += step) lines.push(`<line x1="${gx}" y1="0" x2="${gx}" y2="${h}"/>`);
      for (let gy = 0; gy < h; gy += step) lines.push(`<line x1="0" y1="${gy}" x2="${w}" y2="${gy}"/>`);
      parts.push(`<g stroke="${esc(pal.secondary)}" stroke-opacity="0.12" stroke-width="1">${lines.join('')}</g>`);
      parts.push(renderSoftRadialGlow(w * 0.15, h * 0.15, Math.min(w, h) * 0.55, pal.accent, 0.28));
    } else if (pattern === 'editorial-frame') {
      const m = Math.round(Math.min(w, h) * 0.022);
      parts.push(`<rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.28" stroke-width="2"/>`);
      parts.push(`<rect x="${m + 8}" y="${m + 8}" width="${w - 2 * (m + 8)}" height="${h - 2 * (m + 8)}" fill="none" stroke="${esc(pal.gold || pal.hairline)}" stroke-opacity="0.32" stroke-width="1"/>`);
    } else if (pattern === 'halftone-wave') {
      const cols = 12;
      const rows = 5;
      const dx = w / (cols + 1);
      const dy = (h * 0.22) / rows;
      const dots: string[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const rad = Math.max(1.2, (5.2 - r * 0.85) * (Math.min(w, h) / 1080));
          dots.push(`<circle cx="${((c + 1) * dx).toFixed(1)}" cy="${(24 + r * dy).toFixed(1)}" r="${rad.toFixed(1)}"/>`);
        }
      }
      parts.push(`<g fill="${esc(pal.accent)}" fill-opacity="0.13">${dots.join('')}</g>`);
    } else if (pattern === 'iso-diamonds') {
      const step = Math.max(80, Math.round(Math.min(w, h) / 9));
      const dLines: string[] = [];
      for (let x = -h; x < w + h; x += step) {
        dLines.push(`<line x1="${x}" y1="0" x2="${x + h}" y2="${h}"/>`);
        dLines.push(`<line x1="${x}" y1="${h}" x2="${x + h}" y2="0"/>`);
      }
      parts.push(`<g stroke="${esc(pal.gold || pal.accent)}" stroke-opacity="0.09" stroke-width="1">${dLines.join('')}</g>`);
    } else if (pattern === 'radial-swoosh') {
      parts.push(`<path d="M0 0 L${Math.round(w * 0.42)} 0 C${Math.round(w * 0.3)} ${Math.round(h * 0.07)} ${Math.round(w * 0.18)} ${Math.round(h * 0.11)} 0 ${Math.round(h * 0.15)} Z" fill="${esc(pal.accent)}" fill-opacity="0.13"/>`);
      parts.push(`<path d="M0 ${Math.round(h * 0.08)} C${Math.round(w * 0.16)} ${Math.round(h * 0.05)} ${Math.round(w * 0.28)} ${Math.round(h * 0.03)} ${Math.round(w * 0.38)} 0 L${Math.round(w * 0.46)} 0 C${Math.round(w * 0.33)} ${Math.round(h * 0.08)} ${Math.round(w * 0.18)} ${Math.round(h * 0.13)} 0 ${Math.round(h * 0.18)} Z" fill="${esc(pal.secondary)}" fill-opacity="0.11"/>`);
    } else if (pattern === 'blueprint-grid') {
      const step = Math.max(36, Math.round(Math.min(w, h) / 18));
      const lines: string[] = [];
      for (let gx = 0; gx < w; gx += step) lines.push(`<line x1="${gx}" y1="0" x2="${gx}" y2="${h}"/>`);
      for (let gy = 0; gy < h; gy += step) lines.push(`<line x1="0" y1="${gy}" x2="${w}" y2="${gy}"/>`);
      parts.push(`<g stroke="${esc(pal.accent)}" stroke-opacity="0.12" stroke-width="1">${lines.join('')}</g>`);
    } else if (pattern === 'orb-glow') {
      parts.push(`<circle cx="${Math.round(w * 0.86)}" cy="${Math.round(h * 0.14)}" r="${Math.round(Math.min(w, h) * 0.28)}" fill="${esc(pal.accent)}" fill-opacity="0.15"/>`);
      parts.push(`<circle cx="${Math.round(w * 0.12)}" cy="${Math.round(h * 0.84)}" r="${Math.round(Math.min(w, h) * 0.24)}" fill="${esc(pal.secondary)}" fill-opacity="0.12"/>`);
    } else if (pattern === 'swiss-dots') {
      const step = Math.max(38, Math.round(Math.min(w, h) / 18));
      const dots: string[] = [];
      for (let gx = step; gx < w; gx += step) {
        for (let gy = step; gy < h; gy += step) {
          dots.push(`<circle cx="${gx}" cy="${gy}" r="1.8"/>`);
        }
      }
      parts.push(`<g fill="${esc(pal.ink)}" fill-opacity="0.11">${dots.join('')}</g>`);
    } else if (pattern === 'soft-arcs') {
      parts.push(`<circle cx="${w}" cy="0" r="${Math.round(Math.min(w, h) * 0.45)}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.16" stroke-width="2.5"/>`);
      parts.push(`<circle cx="0" cy="${h}" r="${Math.round(Math.min(w, h) * 0.38)}" fill="none" stroke="${esc(pal.secondary)}" stroke-opacity="0.14" stroke-width="2.5"/>`);
    } else if (pattern === 'masthead-lines') {
      parts.push(`<rect x="0" y="0" width="${w}" height="10" fill="${esc(pal.accent)}"/>`);
    } else if (pattern === 'diagonal-mesh') {
      parts.push(`<polygon points="0,0 ${Math.round(w * 0.5)},0 0,${Math.round(h * 0.35)}" fill="${esc(pal.accent)}" fill-opacity="0.12"/>`);
      parts.push(`<polygon points="${w},${h} ${Math.round(w * 0.55)},${h} ${w},${Math.round(h * 0.65)}" fill="${esc(pal.secondary)}" fill-opacity="0.12"/>`);
    } else if (pattern === 'split-duotone') {
      const bandH = Math.round(h * 0.27);
      parts.push(`<rect x="0" y="0" width="${w}" height="${bandH}" fill="${esc(pal.accent)}" fill-opacity="0.14"/>`);
      parts.push(`<rect x="0" y="${bandH}" width="${w}" height="4" fill="${esc(pal.accent)}" fill-opacity="0.75"/>`);
      parts.push(`<rect x="0" y="${Math.round(h * 0.82)}" width="${Math.round(w * 0.35)}" height="${h}" fill="${esc(pal.secondary)}" fill-opacity="0.12"/>`);
    } else if (pattern === 'notebook-grid') {
      const step = Math.max(32, Math.round(Math.min(w, h) / 22));
      const lines: string[] = [];
      for (let gy = step; gy < h; gy += step) lines.push(`<line x1="0" y1="${gy}" x2="${w}" y2="${gy}"/>`);
      parts.push(`<g stroke="${esc(pal.surfaceBorder)}" stroke-opacity="0.45" stroke-width="1">${lines.join('')}</g>`);
      const marginX = Math.max(24, Math.round(w * 0.03));
      parts.push(`<line x1="${marginX}" y1="0" x2="${marginX}" y2="${h}" stroke="${esc(pal.accent)}" stroke-opacity="0.42" stroke-width="2"/>`);
      [0.2, 0.5, 0.8].forEach((f) => {
        parts.push(`<circle cx="${Math.round(marginX * 0.48)}" cy="${Math.round(h * f)}" r="${Math.max(4.5, Math.round(Math.min(w, h) * 0.008))}" fill="${esc(pal.canvasBg)}" stroke="${esc(pal.hairline)}" stroke-width="1.4"/>`);
      });
    } else if (pattern === 'retro-sunburst') {
      const m = Math.min(w, h);
      const sx = Math.round(w * 0.82);
      const sy = Math.round(h * 0.19);
      const sr = Math.round(m * 0.19);
      parts.push(`<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${esc(pal.accent)}" fill-opacity="0.22"/>`);
      [0.25, 0.45, 0.65, 0.82].forEach((f, idx) => {
        const yCut = Math.round(sy - sr + sr * 2 * f);
        parts.push(`<rect x="${sx - sr - 4}" y="${yCut}" width="${sr * 2 + 8}" height="${Math.max(3, idx * 2 + 2)}" fill="${esc(pal.canvasBg)}" fill-opacity="0.9"/>`);
      });
      parts.push(`<path d="M0 ${Math.round(h * 0.84)} Q${Math.round(w * 0.5)} ${Math.round(h * 0.77)} ${w} ${Math.round(h * 0.86)} L${w} ${h} L0 ${h} Z" fill="${esc(pal.secondary)}" fill-opacity="0.14"/>`);
    } else if (pattern === 'memphis-play') {
      const m = Math.min(w, h);
      parts.push(`<circle cx="${Math.round(w * 0.9)}" cy="${Math.round(h * 0.12)}" r="${Math.round(m * 0.06)}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.35" stroke-width="5"/>`);
      parts.push(`<polygon points="${Math.round(w * 0.06)},${Math.round(h * 0.16)} ${Math.round(w * 0.13)},${Math.round(h * 0.13)} ${Math.round(w * 0.1)},${Math.round(h * 0.21)}" fill="${esc(pal.gold || pal.accent)}" fill-opacity="0.45"/>`);
      parts.push(`<circle cx="${Math.round(w * 0.11)}" cy="${Math.round(h * 0.82)}" r="${Math.round(m * 0.045)}" fill="${esc(pal.secondary)}" fill-opacity="0.24"/>`);
      parts.push(`<rect x="${Math.round(w * 0.84)}" y="${Math.round(h * 0.81)}" width="${Math.round(m * 0.08)}" height="${Math.round(m * 0.022)}" rx="8" fill="${esc(pal.accent)}" fill-opacity="0.36" transform="rotate(-22 ${Math.round(w * 0.88)} ${Math.round(h * 0.82)})"/>`);
      parts.push(`<path d="M${Math.round(w * 0.72)} ${Math.round(h * 0.07)} l16 14 l16 -14 l16 14 l16 -14" fill="none" stroke="${esc(pal.secondary)}" stroke-opacity="0.38" stroke-width="3.5" stroke-linecap="round"/>`);
    } else if (pattern === 'botanical-arches') {
      const m = Math.min(w, h);
      parts.push(`<path d="M0 0 C${Math.round(w * 0.26)} ${Math.round(h * 0.04)} ${Math.round(w * 0.34)} ${Math.round(h * 0.16)} ${Math.round(w * 0.12)} ${Math.round(h * 0.28)} C${Math.round(w * 0.02)} ${Math.round(h * 0.18)} 0 ${Math.round(h * 0.1)} 0 0 Z" fill="${esc(pal.accent)}" fill-opacity="0.16"/>`);
      parts.push(`<path d="M${w} ${h} C${Math.round(w * 0.74)} ${Math.round(h * 0.94)} ${Math.round(w * 0.68)} ${Math.round(h * 0.82)} ${Math.round(w * 0.88)} ${Math.round(h * 0.7)} C${Math.round(w * 0.97)} ${Math.round(h * 0.8)} ${w} ${Math.round(h * 0.9)} ${w} ${h} Z" fill="${esc(pal.secondary)}" fill-opacity="0.16"/>`);
      parts.push(`<circle cx="${Math.round(w * 0.92)}" cy="${Math.round(h * 0.14)}" r="${Math.round(m * 0.14)}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.18" stroke-width="1.6"/>`);
    } else if (pattern === 'newspaper-columns') {
      parts.push(`<rect x="0" y="0" width="${w}" height="8" fill="${esc(pal.ink)}"/>`);
      parts.push(`<rect x="0" y="13" width="${w}" height="2" fill="${esc(pal.ink)}" fill-opacity="0.5"/>`);
      [0.34, 0.66].forEach((f) => {
        parts.push(`<line x1="${Math.round(w * f)}" y1="24" x2="${Math.round(w * f)}" y2="${h - 24}" stroke="${esc(pal.hairline)}" stroke-opacity="0.32" stroke-width="1"/>`);
      });
    } else if (pattern === 'terminal-scan') {
      const lines: string[] = [];
      for (let gy = 8; gy < h; gy += 10) lines.push(`<line x1="0" y1="${gy}" x2="${w}" y2="${gy}"/>`);
      parts.push(`<g stroke="${esc(pal.accent)}" stroke-opacity="0.065" stroke-width="1">${lines.join('')}</g>`);
      const m = Math.round(Math.min(w, h) * 0.025);
      const tLen = Math.round(Math.min(w, h) * 0.035);
      parts.push(`<path d="M${m} ${m + tLen} L${m} ${m} L${m + tLen} ${m} M${w - m - tLen} ${m} L${w - m} ${m} L${w - m} ${m + tLen} M${m} ${h - m - tLen} L${m} ${h - m} L${m + tLen} ${h - m} M${w - m - tLen} ${h - m} L${w - m} ${h - m} L${w - m} ${h - m - tLen}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.35" stroke-width="2"/>`);
    } else if (pattern === 'gradient-mesh-aura') {
      const m = Math.min(w, h);
      parts.push(renderSoftRadialGlow(w * 0.14, h * 0.12, m * 0.62, pal.accent, 0.42));
      parts.push(renderSoftRadialGlow(w * 0.88, h * 0.22, m * 0.52, pal.secondary, 0.34));
      parts.push(renderSoftRadialGlow(w * 0.72, h * 0.88, m * 0.65, pal.gold || pal.accent, 0.30));
    } else if (pattern === 'mosaic-checker') {
      const sz = Math.max(18, Math.round(Math.min(w, h) / 36));
      const tiles: string[] = [];
      for (let i = 0; i < Math.ceil(w / sz); i++) {
        if (i % 2 === 0) tiles.push(`<rect x="${i * sz}" y="0" width="${sz}" height="${sz}" fill="${esc(pal.accent)}" fill-opacity="0.22"/>`);
        else tiles.push(`<rect x="${i * sz}" y="${sz}" width="${sz}" height="${sz}" fill="${esc(pal.secondary)}" fill-opacity="0.16"/>`);
      }
      parts.push(tiles.join(''));
    } else if (pattern === 'kinetic-stripe') {
      parts.push(`<polygon points="${Math.round(w * 0.68)},0 ${Math.round(w * 0.8)},0 ${Math.round(w * 0.52)},${h} ${Math.round(w * 0.4)},${h}" fill="${esc(pal.accent)}" fill-opacity="0.09"/>`);
      parts.push(`<polygon points="${Math.round(w * 0.84)},0 ${Math.round(w * 0.91)},0 ${Math.round(w * 0.63)},${h} ${Math.round(w * 0.56)},${h}" fill="${esc(pal.secondary)}" fill-opacity="0.09"/>`);
    } else if (pattern === 'ticket-stub') {
      const m = Math.round(Math.min(w, h) * 0.025);
      parts.push(`<rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" rx="14" fill="none" stroke="${esc(pal.hairline)}" stroke-opacity="0.45" stroke-width="1.6" stroke-dasharray="8 6"/>`);
    } else if (pattern === 'zen-waves') {
      const m = Math.min(w, h);
      [0.24, 0.34, 0.44].forEach((f, idx) => {
        parts.push(`<circle cx="${Math.round(w * 0.86)}" cy="${Math.round(h * 0.9)}" r="${Math.round(m * f)}" fill="none" stroke="${esc(idx % 2 === 0 ? pal.accent : pal.secondary)}" stroke-opacity="0.14" stroke-width="1.6"/>`);
      });
      parts.push(`<circle cx="${Math.round(w * 0.14)}" cy="${Math.round(h * 0.12)}" r="${Math.round(m * 0.12)}" fill="${esc(pal.accent)}" fill-opacity="0.10"/>`);
    } else if (pattern === 'architect-draft') {
      const step = Math.max(40, Math.round(Math.min(w, h) / 16));
      const lines: string[] = [];
      for (let gx = 0; gx < w; gx += step) lines.push(`<line x1="${gx}" y1="0" x2="${gx}" y2="${h}"/>`);
      for (let gy = 0; gy < h; gy += step) lines.push(`<line x1="0" y1="${gy}" x2="${w}" y2="${gy}"/>`);
      parts.push(`<g stroke="${esc(pal.accent)}" stroke-opacity="0.08" stroke-width="1">${lines.join('')}</g>`);
      const ticks: string[] = [];
      for (let tx = 20; tx < w - 20; tx += 14) {
        const len = tx % 70 === 0 ? 12 : 6;
        ticks.push(`<line x1="${tx}" y1="0" x2="${tx}" y2="${len}"/>`);
      }
      parts.push(`<g stroke="${esc(pal.accent)}" stroke-opacity="0.45" stroke-width="1.2">${ticks.join('')}</g>`);
    } else if (pattern === 'risograph-grain') {
      const m = Math.min(w, h);
      parts.push(`<rect x="${Math.round(w * 0.74)}" y="0" width="${Math.round(w * 0.26)}" height="${Math.round(h * 0.2)}" fill="${esc(pal.accent)}" fill-opacity="0.16"/>`);
      parts.push(`<circle cx="${Math.round(w * 0.85)}" cy="${Math.round(h * 0.16)}" r="${Math.round(m * 0.1)}" fill="${esc(pal.secondary)}" fill-opacity="0.18"/>`);
      parts.push(`<rect x="0" y="${Math.round(h * 0.78)}" width="${Math.round(w * 0.22)}" height="${Math.round(h * 0.22)}" fill="${esc(pal.gold || pal.accent)}" fill-opacity="0.18"/>`);
    } else if (pattern === 'comic-halftone') {
      const m = Math.min(w, h);
      const dots: string[] = [];
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 7; c++) {
          const rad = Math.max(1.5, (6.5 - r * 0.8) * (m / 1080));
          dots.push(`<circle cx="${w - 28 - c * 22}" cy="${24 + r * 22}" r="${rad.toFixed(1)}"/>`);
          dots.push(`<circle cx="${28 + c * 22}" cy="${h - 24 - r * 22}" r="${rad.toFixed(1)}"/>`);
        }
      }
      parts.push(`<g fill="${esc(pal.accent)}" fill-opacity="0.24">${dots.join('')}</g>`);
      parts.push(`<rect x="14" y="14" width="${w - 28}" height="${h - 28}" fill="none" stroke="${esc(pal.ink)}" stroke-opacity="0.35" stroke-width="2.5"/>`);
    } else if (pattern === 'celestial-orbit') {
      const m = Math.min(w, h);
      const cx = Math.round(w * 0.5);
      const cy = Math.round(h * 0.45);
      [0.36, 0.52].forEach((f, idx) => {
        parts.push(`<ellipse cx="${cx}" cy="${cy}" rx="${Math.round(m * f)}" ry="${Math.round(m * f * 0.65)}" fill="none" stroke="${esc(pal.gold || pal.accent)}" stroke-opacity="${idx === 0 ? '0.22' : '0.14'}" stroke-width="1.4" transform="rotate(-18 ${cx} ${cy})"/>`);
      });
      [[0.14, 0.14], [0.88, 0.18], [0.82, 0.84], [0.16, 0.82]].forEach(([fx, fy]) => {
        const sx = Math.round(w * fx);
        const sy = Math.round(h * fy);
        parts.push(`<path d="M${sx} ${sy - 9} L${sx + 2.5} ${sy - 2.5} L${sx + 9} ${sy} L${sx + 2.5} ${sy + 2.5} L${sx} ${sy + 9} L${sx - 2.5} ${sy + 2.5} L${sx - 9} ${sy} L${sx - 2.5} ${sy - 2.5} Z" fill="${esc(pal.gold || pal.accent)}" fill-opacity="0.52"/>`);
      });
    }
  }
  return parts.join('');
}

function renderChrome(options: {
  w: number;
  h: number;
  tokens: ResolvedThemeTokens;
  branding: BrandingConfig;
  sectionLabel: string;
  counterText: string;
  footerText: string;
  hideTop?: boolean;
}): { svg: string; topY: number; botY: number } {
  const { w, h, tokens, branding, sectionLabel, counterText, footerText, hideTop = false } = options;
  const pal = tokens.palette;
  const s = Math.min(w, h) / 1080;
  const padX = Math.max(36, 54 * s);

  if (!branding.brandingEnabled) {
    return { svg: '', topY: padX, botY: h - padX };
  }

  const parts: string[] = [];
  const topY = padX * 0.65;
  let contentTop = padX * 0.9;
  const cs = tokens.chromeStyle || 'classic';
  const lblFont = fontFamilyFor('label', tokens);

  if (!hideTop) {
    const headerH = Math.max(40, 46 * s);
    let leftX = padX;
    if (branding.brandLogoUrl) {
      const logoSz = Math.max(24, 30 * s);
      parts.push(`<image href="${esc(branding.brandLogoUrl)}" x="${leftX.toFixed(1)}" y="${(topY - 4).toFixed(1)}" width="${logoSz.toFixed(1)}" height="${logoSz.toFixed(1)}" preserveAspectRatio="xMidYMid meet"/>`);
      leftX += logoSz + 12 * s;
    }
    const labelStr = [sectionLabel, branding.brandHandle || branding.brandName].filter(Boolean).join(' · ');

    if (cs === 'pill-float') {
      const pillW = Math.min(w * 0.62, Math.max(180 * s, labelStr.length * 11.5 * s + 34 * s));
      parts.push(`<rect x="${leftX.toFixed(1)}" y="${(topY - 4 * s).toFixed(1)}" width="${pillW.toFixed(1)}" height="${(32 * s).toFixed(1)}" rx="16" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.4"/>`);
      parts.push(`<text x="${(leftX + 16 * s).toFixed(1)}" y="${(topY + 17 * s).toFixed(1)}" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" letter-spacing="0.9" font-family="${lblFont}">${esc(labelStr)}</text>`);
      if (counterText) {
        const cw = Math.max(76 * s, counterText.length * 12 * s + 24 * s);
        parts.push(`<rect x="${(w - padX - cw).toFixed(1)}" y="${(topY - 4 * s).toFixed(1)}" width="${cw.toFixed(1)}" height="${(32 * s).toFixed(1)}" rx="16" fill="${esc(pal.accent)}"/>`);
        parts.push(`<text x="${(w - padX - cw / 2).toFixed(1)}" y="${(topY + 17 * s).toFixed(1)}" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="800" fill="${esc(contrastTextOn(pal.accent))}" text-anchor="middle" font-family="${lblFont}">${esc(counterText)}</text>`);
      }
      contentTop = topY + headerH + 8 * s;
    } else if (cs === 'brutalist-box') {
      const bxW = Math.min(w * 0.64, Math.max(180 * s, labelStr.length * 11.5 * s + 26 * s));
      const strokeCol = tokens.isDark ? pal.accent : pal.inkStrong;
      parts.push(`<rect x="${(leftX + 4 * s).toFixed(1)}" y="${(topY - 2 * s).toFixed(1)}" width="${bxW.toFixed(1)}" height="${(30 * s).toFixed(1)}" rx="2" fill="${esc(strokeCol)}"/>`);
      parts.push(`<rect x="${leftX.toFixed(1)}" y="${(topY - 6 * s).toFixed(1)}" width="${bxW.toFixed(1)}" height="${(30 * s).toFixed(1)}" rx="2" fill="${esc(pal.surfaceBg)}" stroke="${esc(strokeCol)}" stroke-width="2"/>`);
      parts.push(`<text x="${(leftX + 12 * s).toFixed(1)}" y="${(topY + 15 * s).toFixed(1)}" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.inkStrong)}" letter-spacing="0.8" font-family="${lblFont}">${esc(labelStr)}</text>`);
      if (counterText) {
        parts.push(`<rect x="${(w - padX - 88 * s).toFixed(1)}" y="${(topY - 6 * s).toFixed(1)}" width="${(88 * s).toFixed(1)}" height="${(30 * s).toFixed(1)}" rx="2" fill="${esc(pal.accent)}" stroke="${esc(strokeCol)}" stroke-width="2"/>`);
        parts.push(`<text x="${(w - padX - 44 * s).toFixed(1)}" y="${(topY + 15 * s).toFixed(1)}" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="900" fill="${esc(contrastTextOn(pal.accent))}" text-anchor="middle" font-family="${lblFont}">${esc(counterText)}</text>`);
      }
      const lineY = topY + headerH - 4 * s;
      parts.push(`<line x1="${padX.toFixed(1)}" y1="${lineY.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${lineY.toFixed(1)}" stroke="${esc(strokeCol)}" stroke-width="2.5"/>`);
      contentTop = lineY + Math.max(18, 22 * s);
    } else if (cs === 'terminal-hud') {
      const dotR = Math.max(4, 5.5 * s);
      [pal.accent, pal.gold || pal.secondary, pal.secondary].forEach((c, di) => {
        parts.push(`<circle cx="${(leftX + dotR + di * dotR * 3).toFixed(1)}" cy="${(topY + 12 * s).toFixed(1)}" r="${dotR.toFixed(1)}" fill="${esc(c)}"/>`);
      });
      const txLeft = leftX + dotR * 10;
      parts.push(`<text x="${txLeft.toFixed(1)}" y="${(topY + 18 * s).toFixed(1)}" font-size="${Math.max(14, 18 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.accent)}" font-family="${lblFont}">// ${esc(labelStr)}</text>`);
      if (counterText) {
        parts.push(`<text x="${(w - padX).toFixed(1)}" y="${(topY + 18 * s).toFixed(1)}" font-size="${Math.max(14, 18 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.ink)}" text-anchor="end" font-family="${lblFont}">[${esc(counterText)}]</text>`);
      }
      const lineY = topY + headerH - 6 * s;
      parts.push(`<line x1="${padX.toFixed(1)}" y1="${lineY.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${lineY.toFixed(1)}" stroke="${esc(pal.accent)}" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="6 4"/>`);
      contentTop = lineY + Math.max(18, 22 * s);
    } else if (cs === 'magazine-masthead') {
      const lineTop = topY - 8 * s;
      parts.push(`<line x1="${padX.toFixed(1)}" y1="${lineTop.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${lineTop.toFixed(1)}" stroke="${esc(pal.ink)}" stroke-width="2.6"/>`);
      parts.push(`<text x="${leftX.toFixed(1)}" y="${(topY + 20 * s).toFixed(1)}" font-size="${Math.max(15, 20 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" letter-spacing="1.4" font-family="Georgia, 'Liberation Serif', serif">${esc(labelStr)}</text>`);
      if (counterText) {
        parts.push(`<text x="${(w - padX).toFixed(1)}" y="${(topY + 20 * s).toFixed(1)}" font-size="${Math.max(15, 20 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.ink)}" text-anchor="end" font-family="Georgia, 'Liberation Serif', serif">No. ${esc(counterText)}</text>`);
      }
      const lineY = topY + headerH - 6 * s;
      parts.push(`<line x1="${padX.toFixed(1)}" y1="${lineY.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${lineY.toFixed(1)}" stroke="${esc(pal.ink)}" stroke-width="1.2"/>`);
      parts.push(`<line x1="${padX.toFixed(1)}" y1="${(lineY + 4).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(lineY + 4).toFixed(1)}" stroke="${esc(pal.gold || pal.hairline)}" stroke-width="1"/>`);
      contentTop = lineY + Math.max(20, 24 * s);
    } else if (cs === 'ribbon-split') {
      const rw = Math.min(w * 0.56, Math.max(170 * s, sectionLabel.length * 12.5 * s + 34 * s));
      parts.push(`<rect x="${leftX.toFixed(1)}" y="${(topY - 6 * s).toFixed(1)}" width="${rw.toFixed(1)}" height="${(32 * s).toFixed(1)}" rx="6" fill="${esc(pal.accent)}"/>`);
      parts.push(`<text x="${(leftX + 14 * s).toFixed(1)}" y="${(topY + 16 * s).toFixed(1)}" font-size="${Math.max(14, 18 * s).toFixed(1)}" font-weight="900" fill="${esc(contrastTextOn(pal.accent))}" letter-spacing="1.2" font-family="${lblFont}">${esc(sectionLabel)}</text>`);
      if (branding.brandHandle) {
        parts.push(`<text x="${(leftX + rw + 14 * s).toFixed(1)}" y="${(topY + 16 * s).toFixed(1)}" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" font-family="${lblFont}">${esc(branding.brandHandle)}</text>`);
      }
      if (counterText) {
        parts.push(`<text x="${(w - padX).toFixed(1)}" y="${(topY + 16 * s).toFixed(1)}" font-size="${Math.max(16, 22 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.ink)}" text-anchor="end" font-family="${lblFont}">${esc(counterText)}</text>`);
      }
      const lineY = topY + headerH - 4 * s;
      parts.push(`<line x1="${padX.toFixed(1)}" y1="${lineY.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${lineY.toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
      contentTop = lineY + Math.max(18, 22 * s);
    } else if (cs === 'minimal-clean') {
      parts.push(`<text x="${leftX.toFixed(1)}" y="${(topY + 18 * s).toFixed(1)}" font-size="${Math.max(14, 18 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" letter-spacing="1.6" font-family="${lblFont}">${esc(labelStr)}</text>`);
      if (counterText) {
        parts.push(`<text x="${(w - padX).toFixed(1)}" y="${(topY + 18 * s).toFixed(1)}" font-size="${Math.max(14, 18 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" text-anchor="end" font-family="${lblFont}">${esc(counterText)}</text>`);
      }
      const lineY = topY + headerH - 10 * s;
      parts.push(`<line x1="${padX.toFixed(1)}" y1="${lineY.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${lineY.toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-opacity="0.55" stroke-width="1"/>`);
      contentTop = lineY + Math.max(18, 22 * s);
    } else {
      parts.push(`<text x="${leftX.toFixed(1)}" y="${(topY + 20 * s).toFixed(1)}" font-size="${Math.max(16, 22 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" letter-spacing="1.1" font-family="${lblFont}">${esc(labelStr)}</text>`);
      if (counterText) {
        parts.push(`<text x="${(w - padX).toFixed(1)}" y="${(topY + 20 * s).toFixed(1)}" font-size="${Math.max(16, 22 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.ink)}" text-anchor="end" font-family="${lblFont}">${esc(counterText)}</text>`);
      }
      const lineY = topY + headerH - 6 * s;
      parts.push(`<line x1="${padX.toFixed(1)}" y1="${lineY.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${lineY.toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
      contentTop = lineY + Math.max(18, 22 * s);
    }
  }

  const footerH = Math.max(50, 60 * s);
  const footerY = h - footerH;
  const fLabel = footerText || branding.brandName || branding.brandHandle;

  if (cs === 'pill-float') {
    const capW = Math.min(w - padX * 2, Math.max(280 * s, fLabel.length * 12.5 * s + 56 * s));
    const capH = Math.max(38, 44 * s);
    const capX = (w - capW) / 2;
    const capY = h - capH - 12 * s;
    parts.push(`<rect x="${capX.toFixed(1)}" y="${capY.toFixed(1)}" width="${capW.toFixed(1)}" height="${capH.toFixed(1)}" rx="${(capH / 2).toFixed(1)}" fill="${esc(pal.footerBg)}" stroke="${esc(pal.accent)}" stroke-opacity="0.55" stroke-width="1.5"/>`);
    parts.push(`<text x="${(w / 2).toFixed(1)}" y="${(capY + capH * 0.64).toFixed(1)}" font-size="${Math.max(14, 18 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.footerInk)}" text-anchor="middle" letter-spacing="1.6" font-family="${lblFont}">${esc(fLabel)}</text>`);
    return { svg: parts.join(''), topY: contentTop, botY: capY - Math.max(14, 18 * s) };
  }

  if (cs === 'minimal-clean') {
    const barY = h - Math.max(42, 48 * s);
    parts.push(`<line x1="${padX.toFixed(1)}" y1="${barY.toFixed(1)}" x2="${(padX + (w - 2 * padX) * 0.5).toFixed(1)}" y2="${barY.toFixed(1)}" stroke="${esc(pal.accent)}" stroke-width="2"/>`);
    parts.push(`<line x1="${(padX + (w - 2 * padX) * 0.5).toFixed(1)}" y1="${barY.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${barY.toFixed(1)}" stroke="${esc(pal.secondary)}" stroke-width="2"/>`);
    parts.push(`<text x="${(w / 2).toFixed(1)}" y="${(barY + 26 * s).toFixed(1)}" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.ink)}" fill-opacity="0.72" text-anchor="middle" letter-spacing="2.2" font-family="${lblFont}">${esc(fLabel)}</text>`);
    return { svg: parts.join(''), topY: contentTop, botY: barY - Math.max(14, 18 * s) };
  }

  if (cs === 'brutalist-box') {
    const strokeCol = tokens.isDark ? pal.accent : pal.inkStrong;
    parts.push(`<rect x="${padX.toFixed(1)}" y="${(footerY + 4 * s).toFixed(1)}" width="${(w - 2 * padX).toFixed(1)}" height="${(footerH - 12 * s).toFixed(1)}" rx="3" fill="${esc(pal.footerBg)}" stroke="${esc(strokeCol)}" stroke-width="2.5"/>`);
    parts.push(`<rect x="${padX.toFixed(1)}" y="${(footerY + 4 * s).toFixed(1)}" width="${(14 * s).toFixed(1)}" height="${(footerH - 12 * s).toFixed(1)}" fill="${esc(pal.accent)}"/>`);
    parts.push(`<text x="${(w / 2).toFixed(1)}" y="${(footerY + footerH * 0.6).toFixed(1)}" font-size="${Math.max(15, 20 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.footerInk)}" text-anchor="middle" letter-spacing="1.8" font-family="${lblFont}">${esc(fLabel)}</text>`);
    return { svg: parts.join(''), topY: contentTop, botY: footerY - Math.max(16, 20 * s) };
  }

  if (cs === 'terminal-hud') {
    parts.push(`<rect x="0" y="${footerY.toFixed(1)}" width="${w}" height="${footerH.toFixed(1)}" fill="${esc(pal.footerBg)}"/>`);
    parts.push(`<line x1="0" y1="${footerY.toFixed(1)}" x2="${w}" y2="${footerY.toFixed(1)}" stroke="${esc(pal.accent)}" stroke-width="2"/>`);
    parts.push(`<text x="${padX.toFixed(1)}" y="${(footerY + footerH * 0.64).toFixed(1)}" font-size="${Math.max(14, 18 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.footerInk)}" letter-spacing="1.2" font-family="${lblFont}">$ ${esc(fLabel)}</text>`);
    parts.push(`<text x="${(w - padX).toFixed(1)}" y="${(footerY + footerH * 0.64).toFixed(1)}" font-size="${Math.max(13, 16 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.secondary)}" text-anchor="end" font-family="${lblFont}">READY</text>`);
    return { svg: parts.join(''), topY: contentTop, botY: footerY - Math.max(18, 22 * s) };
  }

  parts.push(`<rect x="0" y="${footerY.toFixed(1)}" width="${w}" height="${footerH.toFixed(1)}" fill="${esc(pal.footerBg)}"/>`);
  parts.push(`<rect x="0" y="${footerY.toFixed(1)}" width="${(w * 0.5).toFixed(1)}" height="4" fill="${esc(pal.accent)}"/>`);
  parts.push(`<rect x="${(w * 0.5).toFixed(1)}" y="${footerY.toFixed(1)}" width="${(w * 0.5).toFixed(1)}" height="4" fill="${esc(pal.secondary)}"/>`);
  parts.push(`<text x="${(w / 2).toFixed(1)}" y="${(footerY + footerH * 0.65).toFixed(1)}" font-size="${Math.max(15, 20 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.footerInk)}" text-anchor="middle" letter-spacing="1.8" font-family="${lblFont}">${esc(fLabel)}</text>`);

  return { svg: parts.join(''), topY: contentTop, botY: footerY - Math.max(18, 22 * s) };
}

function renderMotifDiagram(motif: string, x: number, y: number, mw: number, mh: number, pal: ResolvedThemeTokens['palette']): string {
  const cx = x + mw / 2;
  const cy = y + mh / 2;

  if (motif === 'flow' || motif === 'split') {
    const bw = Math.min(mw * 0.27, 220);
    const bh = Math.min(mh * 0.56, 130);
    const by = cy - bh / 2;
    const xs = [x + mw * 0.04, x + mw * 0.5 - bw / 2, x + mw * 0.96 - bw];
    const items: Array<[string, string, string, string]> = [
      ['01', 'SOURCE', pal.surfaceBg, pal.ink],
      ['02', 'ENGINE', pal.accent, '#FFFFFF'],
      ['03', 'OUTCOME', pal.surfaceBg, pal.secondary],
    ];
    return [
      `<line x1="${(xs[0] + bw).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${xs[1].toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${esc(pal.accent)}" stroke-width="3.5"/>`,
      `<line x1="${(xs[1] + bw).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${xs[2].toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${esc(pal.secondary)}" stroke-width="3.5"/>`,
      ...items.map(([code, lbl, fc, tc], i) => {
        const bx = xs[i];
        return (
          `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="16" fill="${esc(fc)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="2"/>` +
          `<text x="${(bx + bw / 2).toFixed(1)}" y="${(cy - 6).toFixed(1)}" font-size="16" font-weight="900" fill="${esc(tc)}" text-anchor="middle" font-family="Segoe UI, sans-serif">${code}</text>` +
          `<text x="${(bx + bw / 2).toFixed(1)}" y="${(cy + 18).toFixed(1)}" font-size="15" font-weight="800" fill="${esc(tc)}" text-anchor="middle" font-family="Segoe UI, sans-serif">${lbl}</text>`
        );
      }),
    ].join('');
  }

  if (motif === 'bars' || motif === 'paradox') {
    const vals = motif === 'bars' ? [0.32, 0.54, 0.76, 1.0] : [0.92, 0.18];
    const barW = Math.min(68, (mw * 0.72) / Math.max(1, vals.length * 1.4));
    const gap = (mw * 0.8 - vals.length * barW) / Math.max(1, vals.length + 1);
    const baseY = y + mh * 0.84;
    const maxH = mh * 0.66;
    const rects = vals.map((v, i) => {
      const bx = x + mw * 0.1 + gap * (i + 1) + i * barW;
      const bh = maxH * v;
      const col = i === vals.length - 1 ? pal.accent : i === 0 && motif === 'paradox' ? pal.secondary : pal.ink;
      return `<rect x="${bx.toFixed(1)}" y="${(baseY - bh).toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="8" fill="${esc(col)}"/>`;
    });
    rects.push(`<line x1="${(x + mw * 0.08).toFixed(1)}" y1="${baseY.toFixed(1)}" x2="${(x + mw * 0.92).toFixed(1)}" y2="${baseY.toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="2"/>`);
    return rects.join('');
  }

  if (motif === 'donut') {
    const r = Math.min(mw, mh) * 0.34;
    const circ = 2 * Math.PI * r;
    return (
      `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${esc(pal.surfaceBorder)}" stroke-width="${(r * 0.38).toFixed(1)}"/>` +
      `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="${(r * 0.38).toFixed(1)}" stroke-dasharray="${(circ * 0.42).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${cx.toFixed(1)} ${cy.toFixed(1)})"/>` +
      `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-width="${(r * 0.38).toFixed(1)}" stroke-dasharray="${(circ * 0.32).toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="-${(circ * 0.42).toFixed(1)}" transform="rotate(-90 ${cx.toFixed(1)} ${cy.toFixed(1)})"/>` +
      `<text x="${cx.toFixed(1)}" y="${(cy + 7).toFixed(1)}" font-size="22" font-weight="900" fill="${esc(pal.ink)}" text-anchor="middle" font-family="Segoe UI, sans-serif">100%</text>`
    );
  }

  if (motif === 'timeline' || motif === 'before_after') {
    const x1 = x + mw * 0.1;
    const x2 = x + mw * 0.9;
    const pts = motif === 'timeline' ? 4 : 2;
    const nodes = Array.from({ length: pts }, (_, i) => {
      const px = x1 + (x2 - x1) * (i / Math.max(1, pts - 1));
      const col = i === pts - 1 ? pal.secondary : pal.accent;
      return `<circle cx="${px.toFixed(1)}" cy="${cy.toFixed(1)}" r="16" fill="${esc(col)}" stroke="${esc(pal.canvasBg)}" stroke-width="4"/>`;
    }).join('');
    return `<line x1="${x1.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${esc(pal.accent)}" stroke-width="4" stroke-dasharray="8 6"/>${nodes}`;
  }

  if (motif === 'map') {
    return (
      `<polygon points="${cx - 90},${cy - 70} ${cx + 30},${cy - 90} ${cx + 110},${cy - 20} ${cx + 70},${cy + 60} ${cx - 10},${cy + 95} ${cx - 85},${cy + 35}" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.accent)}" stroke-width="3"/>` +
      `<line x1="${cx - 50}" y1="${cy - 45}" x2="${cx + 55}" y2="${cy + 15}" stroke="${esc(pal.secondary)}" stroke-width="4"/>` +
      `<circle cx="${cx - 50}" cy="${cy - 45}" r="9" fill="${esc(pal.accent)}"/>` +
      `<circle cx="${cx + 55}" cy="${cy + 15}" r="9" fill="${esc(pal.secondary)}"/>`
    );
  }

  const r = Math.min(mw, mh) * 0.34;
  return (
    `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.accent)}" stroke-width="3"/>` +
    `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 0.62).toFixed(1)}" fill="${esc(pal.accent)}" fill-opacity="0.14"/>` +
    `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 0.24).toFixed(1)}" fill="${esc(pal.secondary)}"/>`
  );
}

export interface RenderOptions {
  payload: StudioPayload;
  aspect: AspectSpec;
  tokens: ResolvedThemeTokens;
  coverTokens?: ResolvedThemeTokens;
  variantKey?: string;
  coverMode?: CoverMode;
  coverStyle?: CoverStyleKey;
  branding: BrandingConfig;
  bgDataUri?: string | null;
  coverBgDataUri?: string | null;
  customCoverUri?: string | null;
  customCoverOverlay?: boolean;
}

export function renderCoverSvg(opts: RenderOptions & { slideNum?: number; totalSlides?: number }): string {
  const {
    payload,
    aspect,
    coverTokens,
    tokens,
    coverStyle = 'hero',
    branding,
    coverBgDataUri,
    bgDataUri,
    customCoverUri,
    customCoverOverlay = true,
    totalSlides = 10,
  } = opts;

  const tk = coverTokens || tokens;
  const { width: w, height: h } = aspect;
  const s = Math.min(w, h) / 1080;
  const pal = tk.palette;
  const padX = Math.max(36, 54 * s);
  const vibe = getKeywordVibe(payload.keywordSlug);
  const comp = vibe.composition || 'hero-editorial';
  const badgeTag = getKeywordEditionBadge(payload.keywordSlug, coverStyle);
  const titleFontAttr =
    tk.fontStyle && tk.fontStyle !== 'modern-sans'
      ? `font-family="${fontFamilyFor('title', tk)}"`
      : vibe.serifTitle
      ? `font-family="Georgia, 'Times New Roman', serif"`
      : '';

  if (customCoverUri && !customCoverOverlay) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><image href="${esc(customCoverUri)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/></svg>`;
  }

  const effectiveBg = customCoverUri || coverBgDataUri || bgDataUri;
  const backdrop =
    renderBackdrop(
      w,
      h,
      tk,
      effectiveBg,
      branding.backgroundEnabled || Boolean(customCoverUri),
      customCoverUri ? 0.42 : undefined
    ) + (!customCoverUri ? renderCoverDecor(payload.keywordSlug, w, h, pal, s) : '');
  const chrome = renderChrome({
    w,
    h,
    tokens: tk,
    branding,
    sectionLabel: payload.meta.modeLabel,
    counterText: totalSlides > 1 ? `01 / ${String(totalSlides).padStart(2, '0')}` : '',
    footerText: payload.meta.footerText,
    hideTop: true,
  });

  const cov = payload.cover || {
    kicker: payload.keywordName.toUpperCase(),
    title: payload.topic,
    subtitle: '',
    metrics: [],
  };

  const usableW = w - 2 * padX;
  const isLand = aspect.orientation === 'landscape';
  const isCentered = comp === 'centered-serif' && !isLand;
  const isTrack = comp === 'kinetic-track';
  const isClash = comp === 'color-clash';

  const parts: string[] = [];

  if (branding.brandingEnabled) {
    let lx = padX;
    if (branding.brandLogoUrl) {
      const lsz = Math.max(22, 28 * s);
      parts.push(`<image href="${esc(branding.brandLogoUrl)}" x="${lx.toFixed(1)}" y="${(chrome.topY - 4 * s).toFixed(1)}" width="${lsz.toFixed(1)}" height="${lsz.toFixed(1)}" preserveAspectRatio="xMidYMid meet"/>`);
      lx += lsz + 10 * s;
    }
    parts.push(`<text x="${lx.toFixed(1)}" y="${(chrome.topY + 18 * s).toFixed(1)}" font-size="${Math.max(16, 20 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.ink)}" fill-opacity="0.86" font-family="Segoe UI, sans-serif">${esc(branding.brandHandle || branding.brandName)}</text>`);
    const pillW = Math.min(324 * s, Math.max(166 * s, badgeTag.length * 11.4 * s + 44 * s));
    parts.push(`<rect x="${(w - padX - pillW).toFixed(1)}" y="${(chrome.topY - 4 * s).toFixed(1)}" width="${pillW.toFixed(1)}" height="${(28 * s).toFixed(1)}" rx="${isCentered ? 5 : 14}" fill="${esc(pal.surfaceBg)}" fill-opacity="0.88" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.2"/>`);
    parts.push(`<circle cx="${(w - padX - pillW + 15 * s).toFixed(1)}" cy="${(chrome.topY + 10 * s).toFixed(1)}" r="${(4.5 * s).toFixed(1)}" fill="${esc(pal.gold || pal.secondary)}"/>`);
    parts.push(`<text x="${(w - padX - pillW / 2 + 6 * s).toFixed(1)}" y="${(chrome.topY + 15 * s).toFixed(1)}" font-size="${Math.max(12, 14.5 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" text-anchor="middle" letter-spacing="1.1" font-family="Segoe UI, sans-serif">${esc(badgeTag)}</text>`);
  }

  const contentStartY = chrome.topY + (branding.brandingEnabled ? 54 * s : 22 * s);
  const availH = Math.max(240, chrome.botY - contentStartY - 14 * s);
  const kickerText = String(cov.kicker || payload.keywordName).trim();
  const titleText = String(cov.title || payload.topic).trim();
  const subText = String(cov.subtitle || '').trim();
  const subSize = Math.max(18, (isLand ? 23 : 26) * s);

  if (coverStyle === 'split') {
    const baseStop = isClash ? pal.secondary : pal.accent;
    const altBase = isClash ? pal.accent : pal.secondary;
    let endStop = mixHex(baseStop, altBase, 0.28);
    const onSlabInk = contrastTextOn(baseStop);
    if (contrastTextOn(endStop) !== onSlabInk) {
      endStop = mixHex(baseStop, onSlabInk === '#FFFFFF' ? '#090D16' : '#FFFFFF', 0.18);
    }
    const gId = `covclip_${shortSvgId(`${baseStop}:${endStop}:${w}x${h}`)}`;
    const useCustomSplitInk =
      Boolean(tk.hasInkOverride) && Math.abs(hexLuma255(pal.inkStrong) - hexLuma255(baseStop)) >= 42;
    const splitTitleInk = useCustomSplitInk ? pal.inkStrong : onSlabInk;
    const onSubInk = useCustomSplitInk ? mixHex(pal.inkStrong, baseStop, 0.14) : onSlabInk;
    const slabPillBg = onSlabInk === '#FFFFFF' ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.12)';
    const slabPillBorder = onSlabInk === '#FFFFFF' ? 'rgba(255,255,255,0.42)' : 'rgba(15,23,42,0.28)';

    if (isLand) {
      const slabW = usableW * 0.56;
      const slabH = availH - 8 * s;
      const rightX = padX + slabW + 26 * s;
      const rightW = usableW - slabW - 26 * s;
      parts.push(renderLinearBandRect(padX, contentStartY, slabW, slabH, 26, baseStop, endStop, gId));
      parts.push(`<circle cx="${(padX + slabW - 44 * s).toFixed(1)}" cy="${(contentStartY + 56 * s).toFixed(1)}" r="${(76 * s).toFixed(1)}" fill="${esc(onSlabInk)}" fill-opacity="0.06"/>`);

      const inPad = 38 * s;
      const textW = slabW - 2 * inPad;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 58 * s, 38 * s, 4);
      const sLines = wrapLines(subText, Math.max(18, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX + inPad,
        width: textW,
        zoneTop: contentStartY + 20 * s,
        zoneH: slabH - 40 * s,
        vBias: 0.48,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: splitTitleInk,
          pillBg: slabPillBg,
          pillBorder: slabPillBorder,
          title: splitTitleInk,
          sub: onSubInk,
          rule: splitTitleInk,
        },
      }));

      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: rightX,
        y: contentStartY + 18 * s,
        w: rightW,
        h: slabH - 80 * s,
        pal,
        s,
        opacity: 0.96,
      }));
      parts.push(`<line x1="${rightX.toFixed(1)}" y1="${(contentStartY + slabH - 50 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(contentStartY + slabH - 50 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
      parts.push(`<text x="${rightX.toFixed(1)}" y="${(contentStartY + slabH - 20 * s).toFixed(1)}" font-size="${Math.max(14, 17 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.muted)}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">${esc(payload.keywordName.toUpperCase())} DECK</text>`);
    } else {
      const slabH = availH * 0.68;
      const inPad = 40 * s;
      const textW = usableW - 2 * inPad;
      parts.push(renderLinearBandRect(padX, contentStartY, usableW, slabH, 28, baseStop, endStop, gId));
      parts.push(`<circle cx="${(padX + usableW - 54 * s).toFixed(1)}" cy="${(contentStartY + 64 * s).toFixed(1)}" r="${(88 * s).toFixed(1)}" fill="${esc(onSlabInk)}" fill-opacity="0.06"/>`);

      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 64 * s, 40 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX + inPad,
        width: textW,
        zoneTop: contentStartY + 24 * s,
        zoneH: slabH - 48 * s,
        vBias: 0.48,
        align: isCentered ? 'middle' : 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered,
        isTrack,
        s,
        inks: {
          kicker: splitTitleInk,
          pillBg: slabPillBg,
          pillBorder: slabPillBorder,
          title: splitTitleInk,
          sub: onSubInk,
          rule: splitTitleInk,
        },
      }));

      const belowY = contentStartY + slabH + 18 * s;
      const belowH = Math.max(80 * s, chrome.botY - belowY - 8 * s);
      const belowMid = belowY + belowH * 0.48;
      parts.push(`<text x="${padX.toFixed(1)}" y="${(belowMid - 8 * s).toFixed(1)}" font-size="${Math.max(13, 16 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" letter-spacing="1.4" font-family="Segoe UI, sans-serif">${esc(payload.categoryName.toUpperCase())}</text>`);
      parts.push(`<text x="${padX.toFixed(1)}" y="${(belowMid + 22 * s).toFixed(1)}" font-size="${Math.max(18, 24 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.inkStrong)}" font-family="Segoe UI, sans-serif">${esc(payload.keywordName)} Presentation</text>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: w - padX - usableW * 0.34,
        y: belowY + 4 * s,
        w: usableW * 0.34,
        h: belowH - 8 * s,
        pal,
        s,
        opacity: 0.94,
      }));
    }
  } else if (coverStyle === 'spotlight') {
    const cardH = availH - 10 * s;
    const inPad = 42 * s;
    parts.push(`<rect x="${padX.toFixed(1)}" y="${contentStartY.toFixed(1)}" width="${usableW.toFixed(1)}" height="${cardH.toFixed(1)}" rx="26" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="2"/>`);
    parts.push(`<rect x="${(padX + 14 * s).toFixed(1)}" y="${(contentStartY + 14 * s).toFixed(1)}" width="${(usableW - 28 * s).toFixed(1)}" height="${(cardH - 28 * s).toFixed(1)}" rx="18" fill="none" stroke="${esc(pal.hairline)}" stroke-width="1"/>`);
    const barX = isCentered && !isLand ? padX + (usableW - 78 * s) / 2 : padX + inPad;
    parts.push(`<rect x="${barX.toFixed(1)}" y="${(contentStartY + 28 * s).toFixed(1)}" width="${(78 * s).toFixed(1)}" height="${(6 * s).toFixed(1)}" rx="3" fill="${esc(pal.accent)}"/>`);

    if (isLand) {
      const textW = usableW * 0.52;
      const rightX = padX + textW + inPad + 20 * s;
      const rightW = usableW - textW - inPad * 2 - 20 * s;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 56 * s, 36 * s, 4);
      const sLines = wrapLines(subText, Math.max(18, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX + inPad,
        width: textW,
        zoneTop: contentStartY + 46 * s,
        zoneH: cardH - 96 * s,
        vBias: 0.48,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.canvasBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: pal.accent,
        },
      }));
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: rightX,
        y: contentStartY + 44 * s,
        w: rightW,
        h: cardH - 88 * s,
        pal,
        s,
        opacity: 0.94,
      }));
    } else {
      const textW = usableW - 2 * inPad;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 62 * s, 38 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX + inPad,
        width: textW,
        zoneTop: contentStartY + 46 * s,
        zoneH: cardH * 0.52,
        vBias: 0.44,
        align: isCentered ? 'middle' : 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.canvasBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: pal.gold || pal.accent,
        },
      }));
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: padX + inPad,
        y: contentStartY + cardH * 0.57,
        w: textW,
        h: cardH * 0.3,
        pal,
        s,
        opacity: 0.85,
      }));
      const botMetaY = contentStartY + cardH - 36 * s;
      parts.push(`<line x1="${(padX + inPad).toFixed(1)}" y1="${(botMetaY - 26 * s).toFixed(1)}" x2="${(w - padX - inPad).toFixed(1)}" y2="${(botMetaY - 26 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);
      parts.push(`<text x="${(padX + inPad).toFixed(1)}" y="${botMetaY.toFixed(1)}" font-size="${Math.max(13, 16 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" letter-spacing="1.1" font-family="Segoe UI, sans-serif">${esc(payload.categoryName.toUpperCase())}</text>`);
      parts.push(`<text x="${(w - padX - inPad).toFixed(1)}" y="${botMetaY.toFixed(1)}" font-size="${Math.max(13, 16 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" text-anchor="end" font-family="Segoe UI, sans-serif">${esc(payload.keywordName)}</text>`);
    }
  } else if (coverStyle === 'dashboard') {
    const inPad = 38 * s;
    const cardX = padX;
    const cardW = usableW;
    const cardY = contentStartY;
    const cardH = availH - 8 * s;
    const goldCol = pal.gold || pal.secondary;
    parts.push(`<rect x="${cardX.toFixed(1)}" y="${cardY.toFixed(1)}" width="${cardW.toFixed(1)}" height="${cardH.toFixed(1)}" rx="22" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="2"/>`);
    [pal.accent, goldCol, pal.secondary].forEach((dot, i) => {
      parts.push(`<circle cx="${(cardX + inPad + i * 16 * s).toFixed(1)}" cy="${(cardY + 26 * s).toFixed(1)}" r="${(5 * s).toFixed(1)}" fill="${esc(dot)}"/>`);
    });
    parts.push(`<text x="${(cardX + cardW - inPad).toFixed(1)}" y="${(cardY + 30 * s).toFixed(1)}" text-anchor="end" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" letter-spacing="1.3" font-family="Segoe UI, sans-serif">DATA SHEET · ${esc(badgeTag)}</text>`);
    parts.push(`<line x1="${(cardX + inPad).toFixed(1)}" y1="${(cardY + 44 * s).toFixed(1)}" x2="${(cardX + cardW - inPad).toFixed(1)}" y2="${(cardY + 44 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);

    const innerTop = cardY + 58 * s;
    const innerW = cardW - 2 * inPad;
    const textW = isLand ? innerW * 0.5 : innerW;
    const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, isLand ? 50 * s : 60 * s, 34 * s, 4);
    const sLines = wrapLines(subText, Math.max(18, Math.floor(textW / (subSize * 0.53))), 2);
    const stackZoneH = isLand ? cardH * 0.5 : cardH * 0.36;
    parts.push(renderCoverTypographyStack({
      x: cardX + inPad,
      width: textW,
      zoneTop: innerTop,
      zoneH: stackZoneH,
      vBias: 0.42,
      align: isCentered && !isLand ? 'middle' : 'start',
      kickerText,
      titleLines: tLines,
      titleSize: tSz,
      titleFontAttr,
      subLines: sLines,
      subSize,
      isCentered: isCentered && !isLand,
      isTrack,
      s,
      inks: {
        kicker: pal.accent,
        pillBg: pal.canvasBg,
        pillBorder: pal.surfaceBorder,
        title: pal.inkStrong,
        sub: pal.body,
        rule: goldCol,
      },
    }));

    const chips = (cov.metrics || []).slice(0, 3);
    while (chips.length < 3) {
      chips.push({ value: `${chips.length + 1}0${chips.length + 1}`, label: payload.keywordName });
    }
    const chipY = innerTop + stackZoneH + 18 * s;
    const chipH = Math.max(58 * s, Math.min(96 * s, cardH * 0.18));
    const chipGap = 12 * s;
    const chipW = (innerW - chipGap * 2) / 3;
    chips.forEach((m, i) => {
      const cx = cardX + inPad + i * (chipW + chipGap);
      parts.push(`<rect x="${cx.toFixed(1)}" y="${chipY.toFixed(1)}" width="${chipW.toFixed(1)}" height="${chipH.toFixed(1)}" rx="14" fill="${esc(pal.canvasBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.2"/>`);
      parts.push(`<text x="${(cx + 14 * s).toFixed(1)}" y="${(chipY + chipH * 0.48).toFixed(1)}" font-size="${Math.max(18, 26 * s).toFixed(1)}" font-weight="900" fill="${esc(i === 0 ? pal.accent : i === 1 ? pal.secondary : goldCol)}" font-family="${fontFamilyFor('title', tk)}">${esc(m.value)}</text>`);
      const label = m.label.length > 22 ? `${m.label.slice(0, 21)}…` : m.label;
      parts.push(`<text x="${(cx + 14 * s).toFixed(1)}" y="${(chipY + chipH * 0.78).toFixed(1)}" font-size="${Math.max(10, 12 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" font-family="Segoe UI, sans-serif">${esc(label)}</text>`);
    });

    const chartY = chipY + chipH + 18 * s;
    const chartH = Math.max(40 * s, cardY + cardH - chartY - 52 * s);
    if (chartH > 30 * s) {
      const barN = 7;
      const barGap = 10 * s;
      const barW = (innerW - barGap * (barN - 1)) / barN;
      const heights = [0.36, 0.52, 0.44, 0.7, 0.58, 0.86, 0.96];
      heights.forEach((f, i) => {
        const bh = chartH * f;
        const bx = cardX + inPad + i * (barW + barGap);
        parts.push(`<rect x="${bx.toFixed(1)}" y="${(chartY + chartH - bh).toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="${Math.min(6, barW / 3).toFixed(1)}" fill="${esc(i >= 5 ? pal.accent : i % 2 === 0 ? pal.secondary : goldCol)}" fill-opacity="${i >= 5 ? 0.95 : 0.55}"/>`);
      });
      parts.push(`<line x1="${(cardX + inPad).toFixed(1)}" y1="${(chartY + chartH).toFixed(1)}" x2="${(cardX + inPad + innerW).toFixed(1)}" y2="${(chartY + chartH).toFixed(1)}" stroke="${esc(pal.ink)}" stroke-opacity="0.35" stroke-width="1.5"/>`);
    }

    const footY = cardY + cardH - 18 * s;
    parts.push(`<text x="${(cardX + inPad).toFixed(1)}" y="${footY.toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" letter-spacing="1.1" font-family="Segoe UI, sans-serif">${esc(payload.categoryName.toUpperCase())}</text>`);
    parts.push(`<text x="${(cardX + cardW - inPad).toFixed(1)}" y="${footY.toFixed(1)}" text-anchor="end" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" font-family="Segoe UI, sans-serif">${esc(payload.keywordName)} · ${esc(aspect.ratioText)}</text>`);
  } else if (coverStyle === 'masthead') {
    // Broadsheet Masthead Edition: Newspaper banner + double rules + keyword-bespoke Masthead artwork
    const barCol = isClash ? pal.secondary : pal.accent;
    const onBarInk = contrastTextOn(barCol);
    const barH = 42 * s;
    parts.push(`<rect x="${padX.toFixed(1)}" y="${contentStartY.toFixed(1)}" width="${usableW.toFixed(1)}" height="${barH.toFixed(1)}" rx="8" fill="${esc(barCol)}"/>`);
    parts.push(`<text x="${(padX + 18 * s).toFixed(1)}" y="${(contentStartY + barH * 0.66).toFixed(1)}" font-size="${Math.max(13, 16 * s).toFixed(1)}" font-weight="900" fill="${esc(onBarInk)}" letter-spacing="1.6" font-family="Segoe UI, sans-serif">${esc(payload.keywordName.toUpperCase())} EDITION</text>`);
    parts.push(`<text x="${(w - padX - 18 * s).toFixed(1)}" y="${(contentStartY + barH * 0.66).toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(onBarInk)}" fill-opacity="0.9" text-anchor="end" letter-spacing="1.2" font-family="Segoe UI, sans-serif">${esc(payload.meta.issueCode)}</text>`);
    parts.push(`<line x1="${padX.toFixed(1)}" y1="${(contentStartY + barH + 8 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(contentStartY + barH + 8 * s).toFixed(1)}" stroke="${esc(pal.inkStrong)}" stroke-width="2.2"/>`);
    parts.push(`<line x1="${padX.toFixed(1)}" y1="${(contentStartY + barH + 14 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(contentStartY + barH + 14 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1"/>`);

    const bodyTop = contentStartY + barH + 26 * s;
    const bodyH = Math.max(180 * s, chrome.botY - bodyTop - 16 * s);
    if (isLand) {
      const textW = usableW * 0.52;
      const rightX = padX + textW + 28 * s;
      const rightW = usableW - textW - 28 * s;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 56 * s, 36 * s, 4);
      const sLines = wrapLines(subText, Math.max(18, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX,
        width: textW,
        zoneTop: bodyTop,
        zoneH: bodyH - 12 * s,
        vBias: 0.44,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: pal.accent,
        },
      }));
      parts.push(`<rect x="${rightX.toFixed(1)}" y="${bodyTop.toFixed(1)}" width="${rightW.toFixed(1)}" height="${(bodyH - 18 * s).toFixed(1)}" rx="18" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="2"/>`);
      parts.push(`<rect x="${rightX.toFixed(1)}" y="${bodyTop.toFixed(1)}" width="${rightW.toFixed(1)}" height="${(8 * s).toFixed(1)}" rx="4" fill="${esc(pal.secondary)}"/>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        variant: 'masthead',
        x: rightX + 16 * s,
        y: bodyTop + 22 * s,
        w: rightW - 32 * s,
        h: bodyH - 54 * s,
        pal,
        s,
        opacity: 0.96,
      }));
    } else {
      const textW = usableW * 0.96;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 62 * s, 38 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX,
        width: textW,
        zoneTop: bodyTop,
        zoneH: bodyH * 0.48,
        vBias: 0.36,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: pal.accent,
        },
      }));
      const plateY = bodyTop + bodyH * 0.51;
      const plateH = bodyH * 0.39;
      parts.push(`<rect x="${padX.toFixed(1)}" y="${plateY.toFixed(1)}" width="${usableW.toFixed(1)}" height="${plateH.toFixed(1)}" rx="18" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.8"/>`);
      parts.push(`<rect x="${padX.toFixed(1)}" y="${plateY.toFixed(1)}" width="${(10 * s).toFixed(1)}" height="${plateH.toFixed(1)}" rx="5" fill="${esc(barCol)}"/>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        variant: 'masthead',
        x: padX + 26 * s,
        y: plateY + 14 * s,
        w: usableW - 44 * s,
        h: plateH - 28 * s,
        pal,
        s,
        opacity: 0.96,
      }));
      const sigY = chrome.botY - 14 * s;
      parts.push(`<line x1="${padX.toFixed(1)}" y1="${(sigY - 24 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(sigY - 24 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);
      parts.push(`<text x="${padX.toFixed(1)}" y="${sigY.toFixed(1)}" font-size="${Math.max(13, 15 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">${esc(payload.categoryName.toUpperCase())}</text>`);
      parts.push(`<text x="${(w - padX).toFixed(1)}" y="${sigY.toFixed(1)}" font-size="${Math.max(13, 15 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" text-anchor="end" font-family="Segoe UI, sans-serif">${esc(badgeTag)}</text>`);
    }
  } else if (coverStyle === 'monograph') {
    // High-Contrast Statement Monograph Edition
    const slabBg = tk.isDark
      ? mixHex(pal.accent, '#090D16', 0.56)
      : mixHex(pal.inkStrong, pal.accent, 0.24);
    const onMono = contrastTextOn(slabBg);
    const useCustomMonoInk =
      Boolean(tk.hasInkOverride) && Math.abs(hexLuma255(pal.inkStrong) - hexLuma255(slabBg)) >= 42;
    const monoTextInk = useCustomMonoInk ? pal.inkStrong : onMono;
    const monoSubInk = useCustomMonoInk ? mixHex(pal.inkStrong, slabBg, 0.14) : mixHex(onMono, slabBg, 0.16);
    const bump = (col: string) =>
      onMono === '#FFFFFF'
        ? mixHex(col, '#FFFFFF', contrastTextOn(col) === '#0F172A' ? 0.14 : 0.44)
        : mixHex(col, '#0F172A', 0.25);
    const monoGold = bump(pal.gold || pal.accent);
    const monoPal: typeof pal = {
      ...pal,
      canvasBg: slabBg,
      canvasBgAlt: mixHex(slabBg, onMono, 0.08),
      surfaceBg: mixHex(slabBg, onMono, 0.1),
      surfaceBorder: mixHex(slabBg, onMono, 0.26),
      ink: monoTextInk,
      inkStrong: monoTextInk,
      body: monoSubInk,
      muted: mixHex(onMono, slabBg, 0.34),
      accent: bump(pal.accent),
      secondary: bump(pal.secondary),
      gold: monoGold,
      hairline: mixHex(slabBg, onMono, 0.22),
    };
    const cardH = availH - 8 * s;
    const inPad = 42 * s;
    parts.push(`<rect x="${padX.toFixed(1)}" y="${contentStartY.toFixed(1)}" width="${usableW.toFixed(1)}" height="${cardH.toFixed(1)}" rx="24" fill="${esc(slabBg)}"/>`);
    parts.push(`<rect x="${(padX + 16 * s).toFixed(1)}" y="${(contentStartY + 16 * s).toFixed(1)}" width="${(usableW - 32 * s).toFixed(1)}" height="${(cardH - 32 * s).toFixed(1)}" rx="16" fill="none" stroke="${esc(monoGold)}" stroke-opacity="0.45" stroke-width="1.5"/>`);
    const pillBgM = mixHex(slabBg, onMono, 0.14);
    const pillBdM = mixHex(slabBg, onMono, 0.34);

    if (isLand) {
      const textW = usableW * 0.52;
      const rightX = padX + textW + inPad + 14 * s;
      const rightW = usableW - textW - inPad * 2 - 14 * s;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 56 * s, 36 * s, 4);
      const sLines = wrapLines(subText, Math.max(18, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX + inPad,
        width: textW,
        zoneTop: contentStartY + 26 * s,
        zoneH: cardH - 52 * s,
        vBias: 0.48,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: monoTextInk,
          pillBg: pillBgM,
          pillBorder: pillBdM,
          title: monoTextInk,
          sub: monoPal.body,
          rule: monoGold,
        },
      }));
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        variant: 'monograph',
        x: rightX,
        y: contentStartY + 38 * s,
        w: rightW,
        h: cardH - 76 * s,
        pal: monoPal,
        s,
        opacity: 0.98,
      }));
    } else {
      const textW = usableW - 2 * inPad;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 60 * s, 36 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX + inPad,
        width: textW,
        zoneTop: contentStartY + 34 * s,
        zoneH: cardH * 0.48,
        vBias: 0.4,
        align: 'middle',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: true,
        isTrack: false,
        s,
        inks: {
          kicker: monoGold,
          pillBg: pillBgM,
          pillBorder: pillBdM,
          title: monoTextInk,
          sub: monoPal.body,
          rule: monoGold,
        },
      }));
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        variant: 'monograph',
        x: padX + inPad,
        y: contentStartY + cardH * 0.52,
        w: textW,
        h: cardH * 0.34,
        pal: monoPal,
        s,
        opacity: 0.98,
      }));
      const footY = contentStartY + cardH - 34 * s;
      parts.push(`<text x="${(w * 0.5).toFixed(1)}" y="${footY.toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="800" fill="${esc(monoGold)}" text-anchor="middle" letter-spacing="1.8" font-family="Segoe UI, sans-serif">${esc(payload.keywordName.toUpperCase())} MONOGRAPH · ${esc(badgeTag)}</text>`);
    }
  } else if (coverStyle === 'blueprint') {
    // Architectural Keyword Plate with corner registration brackets & vertical left spine
    const arm = 24 * s;
    const bx0 = padX;
    const by0 = contentStartY;
    const bx1 = w - padX;
    const by1 = chrome.botY - 10 * s;
    const bhFull = Math.max(200 * s, by1 - by0);
    const bkAttr = `fill="none" stroke="${esc(pal.accent)}" stroke-width="${(3 * s).toFixed(1)}" stroke-linecap="square"`;
    parts.push(`<polyline points="${(bx0 + arm).toFixed(1)},${by0.toFixed(1)} ${bx0.toFixed(1)},${by0.toFixed(1)} ${bx0.toFixed(1)},${(by0 + arm).toFixed(1)}" ${bkAttr}/>`);
    parts.push(`<polyline points="${(bx1 - arm).toFixed(1)},${by0.toFixed(1)} ${bx1.toFixed(1)},${by0.toFixed(1)} ${bx1.toFixed(1)},${(by0 + arm).toFixed(1)}" ${bkAttr}/>`);
    parts.push(`<polyline points="${(bx0 + arm).toFixed(1)},${by1.toFixed(1)} ${bx0.toFixed(1)},${by1.toFixed(1)} ${bx0.toFixed(1)},${(by1 - arm).toFixed(1)}" ${bkAttr}/>`);
    parts.push(`<polyline points="${(bx1 - arm).toFixed(1)},${by1.toFixed(1)} ${bx1.toFixed(1)},${by1.toFixed(1)} ${bx1.toFixed(1)},${(by1 - arm).toFixed(1)}" ${bkAttr}/>`);

    const spineW = 44 * s;
    const spineMidX = bx0 + 20 * s;
    const spineMidY = by0 + bhFull * 0.5;
    parts.push(`<line x1="${(bx0 + spineW).toFixed(1)}" y1="${(by0 + 14 * s).toFixed(1)}" x2="${(bx0 + spineW).toFixed(1)}" y2="${(by1 - 14 * s).toFixed(1)}" stroke="${esc(pal.accent)}" stroke-width="2.2"/>`);
    parts.push(`<text x="${spineMidX.toFixed(1)}" y="${spineMidY.toFixed(1)}" transform="rotate(-90 ${spineMidX.toFixed(1)} ${spineMidY.toFixed(1)})" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.muted)}" text-anchor="middle" letter-spacing="2" font-family="Segoe UI, sans-serif">PLATE · ${esc(payload.meta.issueCode)} · ${esc(badgeTag)}</text>`);

    const mainX = bx0 + spineW + 24 * s;
    const mainW = Math.max(180 * s, usableW - spineW - 36 * s);

    if (isLand) {
      const textW = mainW * 0.5;
      const plateX = mainX + textW + 24 * s;
      const plateW = mainW - textW - 24 * s;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 54 * s, 34 * s, 4);
      const sLines = wrapLines(subText, Math.max(18, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: mainX,
        width: textW,
        zoneTop: by0 + 16 * s,
        zoneH: bhFull - 32 * s,
        vBias: 0.46,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack: false,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: pal.secondary,
        },
      }));
      parts.push(`<rect x="${plateX.toFixed(1)}" y="${(by0 + 18 * s).toFixed(1)}" width="${plateW.toFixed(1)}" height="${(bhFull - 36 * s).toFixed(1)}" rx="14" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.accent)}" stroke-width="1.8" stroke-dasharray="7 4"/>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        variant: 'blueprint',
        x: plateX + 14 * s,
        y: by0 + 30 * s,
        w: plateW - 28 * s,
        h: bhFull - 86 * s,
        pal,
        s,
        opacity: 0.96,
      }));
      parts.push(`<text x="${(plateX + 18 * s).toFixed(1)}" y="${(by1 - 30 * s).toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">${esc(badgeTag)}</text>`);
    } else {
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, mainW, 60 * s, 36 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(mainW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: mainX,
        width: mainW,
        zoneTop: by0 + 16 * s,
        zoneH: bhFull * 0.48,
        vBias: 0.42,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack: false,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: pal.secondary,
        },
      }));
      const specY = by0 + bhFull * 0.52;
      const specH = bhFull * 0.4;
      parts.push(`<rect x="${mainX.toFixed(1)}" y="${specY.toFixed(1)}" width="${mainW.toFixed(1)}" height="${specH.toFixed(1)}" rx="14" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.accent)}" stroke-width="1.8" stroke-dasharray="8 5"/>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        variant: 'blueprint',
        x: mainX + 18 * s,
        y: specY + 14 * s,
        w: mainW - 36 * s,
        h: specH - 52 * s,
        pal,
        s,
        opacity: 0.96,
      }));
      parts.push(`<line x1="${(mainX + 18 * s).toFixed(1)}" y1="${(specY + specH - 36 * s).toFixed(1)}" x2="${(mainX + mainW - 18 * s).toFixed(1)}" y2="${(specY + specH - 36 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);
      parts.push(`<text x="${(mainX + 18 * s).toFixed(1)}" y="${(specY + specH - 14 * s).toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">SPECIMEN · ${esc(badgeTag)}</text>`);
      parts.push(`<text x="${(mainX + mainW - 18 * s).toFixed(1)}" y="${(specY + specH - 14 * s).toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" text-anchor="end" font-family="Segoe UI, sans-serif">${esc(payload.keywordName.toUpperCase())}</text>`);
    }
  } else if (coverStyle === 'diagonal') {
    const sashFill = mixHex(pal.accent, pal.secondary, 0.25);
    const goldBar = pal.gold || pal.secondary;
    if (isLand) {
      const xTop = w * 0.56;
      const xBot = w * 0.44;
      parts.unshift(
        `<polygon points="${xTop.toFixed(1)},0 ${w},0 ${w},${chrome.botY.toFixed(1)} ${xBot.toFixed(1)},${chrome.botY.toFixed(1)}" fill="${esc(sashFill)}" fill-opacity="0.93"/>`,
        `<line x1="${(xTop - 10 * s).toFixed(1)}" y1="0" x2="${(xBot - 10 * s).toFixed(1)}" y2="${chrome.botY.toFixed(1)}" stroke="${esc(goldBar)}" stroke-width="${(5 * s).toFixed(1)}"/>`
      );
      const textW = usableW * 0.46;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 56 * s, 36 * s, 4);
      const sLines = wrapLines(subText, Math.max(18, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX,
        width: textW,
        zoneTop: contentStartY,
        zoneH: availH - 20 * s,
        vBias: 0.46,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: goldBar,
        },
      }));
      const cardX = w * 0.58;
      const cardW = w - padX - cardX;
      const cardY = contentStartY + 26 * s;
      const cardH = availH - 52 * s;
      parts.push(`<rect x="${cardX.toFixed(1)}" y="${cardY.toFixed(1)}" width="${cardW.toFixed(1)}" height="${cardH.toFixed(1)}" rx="24" fill="${esc(pal.surfaceBg)}" stroke="${esc(goldBar)}" stroke-width="2.2" fill-opacity="0.96"/>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: cardX + 20 * s,
        y: cardY + 20 * s,
        w: cardW - 40 * s,
        h: cardH - 40 * s,
        pal,
        s,
        opacity: 0.96,
      }));
    } else {
      const yLeft = contentStartY + availH * 0.54;
      const yRight = contentStartY + availH * 0.42;
      parts.push(`<polygon points="0,${yLeft.toFixed(1)} ${w},${yRight.toFixed(1)} ${w},${chrome.botY.toFixed(1)} 0,${chrome.botY.toFixed(1)}" fill="${esc(sashFill)}" fill-opacity="0.93"/>`);
      parts.push(`<line x1="0" y1="${(yLeft - 10 * s).toFixed(1)}" x2="${w}" y2="${(yRight - 10 * s).toFixed(1)}" stroke="${esc(goldBar)}" stroke-width="${(5 * s).toFixed(1)}"/>`);
      const textW = usableW * 0.94;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 62 * s, 38 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX,
        width: textW,
        zoneTop: contentStartY + 4 * s,
        zoneH: availH * 0.46,
        vBias: 0.36,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: goldBar,
        },
      }));
      const cardY = contentStartY + availH * 0.53;
      const cardH = availH * 0.41;
      parts.push(`<rect x="${padX.toFixed(1)}" y="${cardY.toFixed(1)}" width="${usableW.toFixed(1)}" height="${cardH.toFixed(1)}" rx="24" fill="${esc(pal.surfaceBg)}" stroke="${esc(goldBar)}" stroke-width="2.2" fill-opacity="0.97"/>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: padX + 24 * s,
        y: cardY + 18 * s,
        w: usableW - 48 * s,
        h: cardH - 48 * s,
        pal,
        s,
        opacity: 0.95,
      }));
      parts.push(`<text x="${(padX + 24 * s).toFixed(1)}" y="${(cardY + cardH - 16 * s).toFixed(1)}" font-size="${Math.max(12, 14.5 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">${esc(badgeTag)}</text>`);
      parts.push(`<text x="${(w - padX - 24 * s).toFixed(1)}" y="${(cardY + cardH - 16 * s).toFixed(1)}" font-size="${Math.max(12, 14.5 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" text-anchor="end" font-family="Segoe UI, sans-serif">${esc(payload.keywordName)}</text>`);
    }
  } else if (coverStyle === 'sidebar') {
    const railBg = tk.isDark ? mixHex(pal.accent, '#090D16', 0.42) : mixHex(pal.inkStrong, pal.accent, 0.22);
    const onRail = contrastTextOn(railBg);
    const railGold = pal.gold || pal.secondary;
    const railW = Math.max(96 * s, usableW * (isLand ? 0.17 : 0.21));
    const railH = availH - 8 * s;
    parts.push(`<rect x="${padX.toFixed(1)}" y="${contentStartY.toFixed(1)}" width="${railW.toFixed(1)}" height="${railH.toFixed(1)}" rx="18" fill="${esc(railBg)}"/>`);
    parts.push(`<rect x="${(padX + railW - 6 * s).toFixed(1)}" y="${(contentStartY + 18 * s).toFixed(1)}" width="${(6 * s).toFixed(1)}" height="${(railH - 36 * s).toFixed(1)}" rx="3" fill="${esc(railGold)}"/>`);
    const railCx = padX + (railW - 6 * s) / 2;
    const railCy = contentStartY + railH * 0.5;
    parts.push(`<text x="${railCx.toFixed(1)}" y="${(contentStartY + 38 * s).toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="900" fill="${esc(railGold)}" text-anchor="middle" letter-spacing="1.4" font-family="Segoe UI, sans-serif">${esc(payload.meta.issueCode)}</text>`);
    parts.push(`<text x="${railCx.toFixed(1)}" y="${railCy.toFixed(1)}" transform="rotate(-90 ${railCx.toFixed(1)} ${railCy.toFixed(1)})" font-size="${Math.max(14, 18 * s).toFixed(1)}" font-weight="900" fill="${esc(onRail)}" text-anchor="middle" letter-spacing="2.2" font-family="Segoe UI, sans-serif">${esc(payload.keywordName.toUpperCase())} · ${esc(badgeTag)}</text>`);
    parts.push(`<text x="${railCx.toFixed(1)}" y="${(contentStartY + railH - 22 * s).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="800" fill="${esc(onRail)}" fill-opacity="0.78" text-anchor="middle" font-family="Segoe UI, sans-serif">${esc(totalSlides)} SLIDES</text>`);

    const mainX = padX + railW + 24 * s;
    const mainW = usableW - railW - 24 * s;
    if (isLand) {
      const colW = mainW * 0.54;
      const artX = mainX + colW + 20 * s;
      const artW = mainW - colW - 20 * s;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, colW, 54 * s, 34 * s, 4);
      const sLines = wrapLines(subText, Math.max(16, Math.floor(colW / (subSize * 0.54))), 3);
      parts.push(renderCoverTypographyStack({
        x: mainX,
        width: colW,
        zoneTop: contentStartY,
        zoneH: railH,
        vBias: 0.48,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: railGold,
        },
      }));
      parts.push(`<rect x="${artX.toFixed(1)}" y="${contentStartY.toFixed(1)}" width="${artW.toFixed(1)}" height="${railH.toFixed(1)}" rx="20" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.8"/>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: artX + 14 * s,
        y: contentStartY + 18 * s,
        w: artW - 28 * s,
        h: railH - 36 * s,
        pal,
        s,
        opacity: 0.96,
      }));
    } else {
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, mainW, 58 * s, 36 * s, 4);
      const sLines = wrapLines(subText, Math.max(18, Math.floor(mainW / (subSize * 0.54))), 3);
      parts.push(renderCoverTypographyStack({
        x: mainX,
        width: mainW,
        zoneTop: contentStartY,
        zoneH: railH * 0.53,
        vBias: 0.4,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: railGold,
        },
      }));
      const boxY = contentStartY + railH * 0.57;
      const boxH = railH * 0.43;
      parts.push(`<rect x="${mainX.toFixed(1)}" y="${boxY.toFixed(1)}" width="${mainW.toFixed(1)}" height="${boxH.toFixed(1)}" rx="20" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.8"/>`);
      parts.push(`<rect x="${mainX.toFixed(1)}" y="${boxY.toFixed(1)}" width="${mainW.toFixed(1)}" height="${(6 * s).toFixed(1)}" rx="3" fill="${esc(pal.accent)}"/>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: mainX + 16 * s,
        y: boxY + 20 * s,
        w: mainW - 32 * s,
        h: boxH - 36 * s,
        pal,
        s,
        opacity: 0.95,
      }));
    }
  } else if (coverStyle === 'journal') {
    const jSerif = `font-family="Georgia, 'Times New Roman', serif"`;
    const goldCol = pal.gold || pal.secondary;
    parts.push(`<line x1="${padX.toFixed(1)}" y1="${contentStartY.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${contentStartY.toFixed(1)}" stroke="${esc(pal.inkStrong)}" stroke-width="3"/>`);
    parts.push(`<line x1="${padX.toFixed(1)}" y1="${(contentStartY + 6 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(contentStartY + 6 * s).toFixed(1)}" stroke="${esc(pal.accent)}" stroke-width="1.2"/>`);
    const metaY = contentStartY + 30 * s;
    parts.push(`<text x="${padX.toFixed(1)}" y="${metaY.toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" letter-spacing="1.4" font-family="Segoe UI, sans-serif">${esc(payload.categoryName.toUpperCase())}</text>`);
    parts.push(`<text x="${(w * 0.5).toFixed(1)}" y="${metaY.toFixed(1)}" font-size="${Math.max(12, 14.5 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.inkStrong)}" text-anchor="middle" letter-spacing="1.8" font-family="Segoe UI, sans-serif">${esc(payload.keywordName.toUpperCase())} REPORT</text>`);
    parts.push(`<text x="${(w - padX).toFixed(1)}" y="${metaY.toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" text-anchor="end" font-family="Segoe UI, sans-serif">${esc(payload.meta.issueCode)}</text>`);
    parts.push(`<line x1="${padX.toFixed(1)}" y1="${(metaY + 12 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(metaY + 12 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);

    const headY = metaY + 26 * s;
    const headMaxH = availH * (isLand ? 0.34 : 0.38);
    const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, usableW, (isLand ? 54 : 62) * s, 34 * s, 3);
    const lh = tSz * 1.12;
    parts.push(tspans(tLines, padX, headY + tSz * 0.9, lh, tSz, pal.inkStrong, 900, 'start', jSerif));
    const divY = Math.min(headY + headMaxH, headY + tLines.length * lh + 18 * s);
    parts.push(`<rect x="${padX.toFixed(1)}" y="${divY.toFixed(1)}" width="${(96 * s).toFixed(1)}" height="${(5 * s).toFixed(1)}" rx="2.5" fill="${esc(pal.accent)}"/>`);
    parts.push(`<rect x="${(padX + 104 * s).toFixed(1)}" y="${divY.toFixed(1)}" width="${(48 * s).toFixed(1)}" height="${(5 * s).toFixed(1)}" rx="2.5" fill="${esc(goldCol)}"/>`);
    parts.push(`<line x1="${padX.toFixed(1)}" y1="${(divY + 14 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(divY + 14 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.4"/>`);

    const colsY = divY + 28 * s;
    const colsH = Math.max(160 * s, chrome.botY - colsY - 18 * s);
    const leftW = usableW * 0.44;
    const rightX = padX + leftW + 24 * s;
    const rightW = usableW - leftW - 24 * s;
    parts.push(`<line x1="${(padX + leftW + 12 * s).toFixed(1)}" y1="${colsY.toFixed(1)}" x2="${(padX + leftW + 12 * s).toFixed(1)}" y2="${(colsY + colsH).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);

    // Left column abstract brief + kicker tag
    parts.push(`<text x="${padX.toFixed(1)}" y="${(colsY + 18 * s).toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.secondary)}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">${esc(kickerText.toUpperCase())}</text>`);
    const absLines = wrapLines(subText, Math.max(16, Math.floor(leftW / (subSize * 0.54))), 6);
    parts.push(tspans(absLines, padX, colsY + 52 * s, subSize * 1.32, subSize, pal.body, 500));
    const metric0 = cov.metrics?.[0];
    if (metric0 && colsH > 220 * s) {
      const mY = colsY + colsH - 72 * s;
      parts.push(`<rect x="${padX.toFixed(1)}" y="${mY.toFixed(1)}" width="${leftW.toFixed(1)}" height="${(68 * s).toFixed(1)}" rx="12" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.5"/>`);
      parts.push(`<text x="${(padX + 16 * s).toFixed(1)}" y="${(mY + 32 * s).toFixed(1)}" font-size="${Math.max(20, 26 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="Segoe UI, sans-serif">${esc(metric0.value)}</text>`);
      parts.push(`<text x="${(padX + 16 * s).toFixed(1)}" y="${(mY + 54 * s).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="600" fill="${esc(pal.muted)}" font-family="Segoe UI, sans-serif">${esc(metric0.label.slice(0, 32))}</text>`);
    }

    // Right column figure box
    parts.push(`<rect x="${rightX.toFixed(1)}" y="${colsY.toFixed(1)}" width="${rightW.toFixed(1)}" height="${colsH.toFixed(1)}" rx="14" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.6"/>`);
    parts.push(`<rect x="${rightX.toFixed(1)}" y="${colsY.toFixed(1)}" width="${rightW.toFixed(1)}" height="${(30 * s).toFixed(1)}" rx="6" fill="${esc(pal.secondary)}" fill-opacity="0.14"/>`);
    parts.push(`<text x="${(rightX + 14 * s).toFixed(1)}" y="${(colsY + 20 * s).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.secondary)}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">FIGURE 01 · ${esc(badgeTag)}</text>`);
    parts.push(renderCoverAbstractArt({
      slug: payload.keywordSlug,
      composition: comp,
      variant: 'masthead',
      x: rightX + 14 * s,
      y: colsY + 42 * s,
      w: rightW - 28 * s,
      h: colsH - 56 * s,
      pal,
      s,
      opacity: 0.96,
    }));
  } else if (coverStyle === 'badge') {
    const goldCol = pal.gold || pal.secondary;
    if (isLand) {
      const textW = usableW * 0.48;
      const rightX = padX + textW + 26 * s;
      const rightW = usableW - textW - 26 * s;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 56 * s, 36 * s, 4);
      const sLines = wrapLines(subText, Math.max(18, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX,
        width: textW,
        zoneTop: contentStartY,
        zoneH: availH - 18 * s,
        vBias: 0.48,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack: false,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: mixHex(pal.accent, pal.canvasBg, 0.86),
          pillBorder: pal.accent,
          title: pal.inkStrong,
          sub: pal.body,
          rule: goldCol,
        },
      }));
      parts.push(`<rect x="${(rightX + 8 * s).toFixed(1)}" y="${(contentStartY + 18 * s).toFixed(1)}" width="${rightW.toFixed(1)}" height="${(availH - 28 * s).toFixed(1)}" rx="28" fill="${esc(pal.secondary)}" fill-opacity="0.14"/>`);
      parts.push(`<rect x="${rightX.toFixed(1)}" y="${(contentStartY + 10 * s).toFixed(1)}" width="${rightW.toFixed(1)}" height="${(availH - 28 * s).toFixed(1)}" rx="28" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="2"/>`);
      [pal.accent, goldCol, pal.secondary].forEach((dotC, di) => {
        parts.push(`<circle cx="${(rightX + 24 * s + di * 16 * s).toFixed(1)}" cy="${(contentStartY + 32 * s).toFixed(1)}" r="${(5 * s).toFixed(1)}" fill="${esc(dotC)}"/>`);
      });
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: rightX + 20 * s,
        y: contentStartY + 48 * s,
        w: rightW - 40 * s,
        h: availH - 80 * s,
        pal,
        s,
        opacity: 0.96,
      }));
    } else {
      const textW = usableW * 0.92;
      const blockX = padX + (usableW - textW) / 2;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 64 * s, 38 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: blockX,
        width: textW,
        zoneTop: contentStartY + 4 * s,
        zoneH: availH * 0.48,
        vBias: 0.44,
        align: 'middle',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: true,
        isTrack: false,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: mixHex(pal.accent, pal.canvasBg, 0.86),
          pillBorder: pal.accent,
          title: pal.inkStrong,
          sub: pal.body,
          rule: goldCol,
        },
      }));
      const boxW = usableW * 0.86;
      const boxX = padX + (usableW - boxW) / 2;
      const boxY = contentStartY + availH * 0.52;
      const boxH = availH * 0.40;
      parts.push(`<rect x="${(boxX + 10 * s).toFixed(1)}" y="${(boxY + 10 * s).toFixed(1)}" width="${boxW.toFixed(1)}" height="${boxH.toFixed(1)}" rx="28" fill="${esc(pal.secondary)}" fill-opacity="0.14"/>`);
      parts.push(`<rect x="${boxX.toFixed(1)}" y="${boxY.toFixed(1)}" width="${boxW.toFixed(1)}" height="${boxH.toFixed(1)}" rx="28" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="2"/>`);
      [pal.accent, goldCol, pal.secondary].forEach((dotC, di) => {
        parts.push(`<circle cx="${(boxX + 26 * s + di * 16 * s).toFixed(1)}" cy="${(boxY + 24 * s).toFixed(1)}" r="${(5 * s).toFixed(1)}" fill="${esc(dotC)}"/>`);
      });
      parts.push(`<text x="${(boxX + boxW - 24 * s).toFixed(1)}" y="${(boxY + 28 * s).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" text-anchor="end" letter-spacing="1.2" font-family="Segoe UI, sans-serif">${esc(badgeTag)}</text>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: boxX + 22 * s,
        y: boxY + 42 * s,
        w: boxW - 44 * s,
        h: boxH - 58 * s,
        pal,
        s,
        opacity: 0.96,
      }));
    }
  } else {
    // 'hero': Minimal Architectural Title Cover
    if (isLand) {
      const textW = usableW * 0.54;
      const rightX = padX + usableW * 0.58;
      const rightW = usableW * 0.42;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 60 * s, 40 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX,
        width: textW,
        zoneTop: contentStartY,
        zoneH: availH - 28 * s,
        vBias: 0.46,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: pal.accent,
        },
      }));
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: rightX,
        y: contentStartY + 12 * s,
        w: rightW,
        h: availH - 36 * s,
        pal,
        s,
        opacity: 0.96,
      }));
    } else {
      const textW = usableW * (isCentered ? 0.9 : 0.92);
      const blockX = padX + (usableW - textW) / 2;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 66 * s, 40 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: isCentered ? blockX : padX,
        width: textW,
        zoneTop: contentStartY + 8 * s,
        zoneH: availH * 0.52,
        vBias: 0.42,
        align: isCentered ? 'middle' : 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: pal.gold || pal.accent,
        },
      }));
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: padX + usableW * 0.06,
        y: contentStartY + availH * 0.56,
        w: usableW * 0.88,
        h: availH * 0.34,
        pal,
        s,
        opacity: 0.92,
      }));
      const sigY = chrome.botY - 18 * s;
      parts.push(`<line x1="${padX.toFixed(1)}" y1="${(sigY - 28 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(sigY - 28 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);
      parts.push(`<rect x="${padX.toFixed(1)}" y="${(sigY - 30 * s).toFixed(1)}" width="${(48 * s).toFixed(1)}" height="${(4 * s).toFixed(1)}" rx="2" fill="${esc(pal.secondary)}"/>`);
      parts.push(`<rect x="${(padX + 54 * s).toFixed(1)}" y="${(sigY - 30 * s).toFixed(1)}" width="${(28 * s).toFixed(1)}" height="${(4 * s).toFixed(1)}" rx="2" fill="${esc(pal.gold || pal.accent)}"/>`);
      parts.push(`<text x="${padX.toFixed(1)}" y="${sigY.toFixed(1)}" font-size="${Math.max(13, 16 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">${esc(payload.categoryName.toUpperCase())}</text>`);
      parts.push(`<text x="${(w - padX).toFixed(1)}" y="${sigY.toFixed(1)}" font-size="${Math.max(14, 17 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" text-anchor="end" font-family="Segoe UI, sans-serif">${esc(payload.keywordName)} Presentation</text>`);
    }
  }

  return sanitizeSvgForRaster(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${backdrop}${parts.join('')}${chrome.svg}</svg>`);
}

export function renderInnerSlideSvg(
  opts: RenderOptions & { slide: SlideData; slideNum: number; totalSlides: number }
): string {
  const { slide, payload, aspect, tokens, slideNum, totalSlides, variantKey = 'editorial-signature', branding, bgDataUri } = opts;
  const { width: w, height: h } = aspect;
  const s = Math.min(w, h) / 1080;
  const pal = tokens.palette;
  const padX = Math.max(36, 54 * s);

  const backdrop = renderBackdrop(w, h, tokens, bgDataUri, branding.backgroundEnabled);
  const chrome = renderChrome({
    w,
    h,
    tokens,
    branding,
    sectionLabel: payload.meta.modeLabel,
    counterText: `${String(slideNum).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`,
    footerText: payload.meta.footerText,
  });

  const usableW = w - 2 * padX;
  let curY = chrome.topY + 12 * s;
  const parts: string[] = [];
  const tFont = fontFamilyFor('title', tokens);
  const lFont = fontFamilyFor('label', tokens);
  const tAttr = `font-family="${tFont}"`;
  const cFactor = titleCharFactor(tokens);

  parts.push(`<text x="${padX.toFixed(1)}" y="${curY.toFixed(1)}" font-size="${Math.max(16, 21 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" letter-spacing="1.6" font-family="${lFont}">${esc(slide.eyebrow || payload.keywordName.toUpperCase())}</text>`);
  const tSize = Math.max(30, 48 * s);
  curY += tSize * 0.96 + 10 * s;

  const tLines = wrapLines(slide.title, Math.max(16, usableW / (tSize * cFactor)), 2);
  parts.push(tspans(tLines, padX, curY, tSize * 1.12, tSize, pal.inkStrong, 900, 'start', tAttr));
  curY += Math.max(0, tLines.length - 1) * tSize * 1.12 + 32 * s;

  if (slide.subtitle) {
    const subSz = Math.max(18, 25 * s);
    const sLines = wrapLines(slide.subtitle, Math.max(24, usableW / (subSz * 0.52)), 2);
    parts.push(tspans(sLines, padX, curY, subSz * 1.32, subSz, pal.body, 500));
    curY += Math.max(1, sLines.length) * subSz * 1.32 + 12 * s;
  }

  const remH = Math.max(180, chrome.botY - curY);
  const isLand = aspect.orientation === 'landscape';

  if ((slide.layout === 'bar_compare' || slide.layout === 'donut_share') && slide.bars?.length) {
    const bars = slide.bars.slice(0, 6);
    const rowH = remH / bars.length;
    bars.forEach((b, i) => {
      const ry = curY + i * rowH + 6 * s;
      parts.push(`<text x="${padX.toFixed(1)}" y="${(ry + 22 * s).toFixed(1)}" font-size="${Math.max(17, 23 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.ink)}" font-family="${lFont}">${esc(b.label)}</text>`);
      parts.push(`<text x="${(w - padX).toFixed(1)}" y="${(ry + 22 * s).toFixed(1)}" font-size="${Math.max(17, 23 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" text-anchor="end" font-family="${tFont}">${esc(b.display)}</text>`);
      const barY = ry + 32 * s;
      const barH = Math.max(14, Math.min(22, rowH * 0.28));
      const pct = Math.max(6, Math.min(100, b.pct));
      const col = i % 2 === 0 ? pal.accent : pal.secondary;
      parts.push(`<rect x="${padX.toFixed(1)}" y="${barY.toFixed(1)}" width="${usableW.toFixed(1)}" height="${barH.toFixed(1)}" rx="${(barH / 2).toFixed(1)}" fill="${esc(pal.surfaceBorder)}"/>`);
      parts.push(`<rect x="${padX.toFixed(1)}" y="${barY.toFixed(1)}" width="${(usableW * (pct / 100)).toFixed(1)}" height="${barH.toFixed(1)}" rx="${(barH / 2).toFixed(1)}" fill="${esc(col)}"/>`);
    });
  } else if (
    ['comparison_table', 'before_after', 'myth_fact', 'winners_losers'].includes(slide.layout) &&
    (slide.leftColumn || slide.rightColumn)
  ) {
    const left = slide.leftColumn || { heading: 'Side A', points: [] };
    const right = slide.rightColumn || { heading: 'Side B', points: [] };
    const gap = 20 * s;
    if (isLand || aspect.orientation === 'square') {
      const cw = (usableW - gap) / 2;
      [
        { x: padX, data: left, col: pal.accent },
        { x: padX + cw + gap, data: right, col: pal.secondary },
      ].forEach(({ x: cx, data, col }) => {
        parts.push(renderStyledCard({ x: cx, y: curY, w: cw, h: remH, rx: 18, strokeColor: pal.surfaceBorder, accentBarColor: col, topBar: true, pal, tokens, s }));
        parts.push(`<text x="${(cx + 22 * s).toFixed(1)}" y="${(curY + 46 * s).toFixed(1)}" font-size="${Math.max(20, 27 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" font-family="${tFont}">${esc(data.heading)}</text>`);
        let py = curY + 86 * s;
        data.points.slice(0, 4).forEach((pt) => {
          const lines = wrapLines(`• ${pt}`, (cw - 44 * s) / (22 * s * 0.54), 2);
          parts.push(tspans(lines, cx + 22 * s, py, 27 * s, Math.max(17, 22 * s), pal.body, 600));
          py += lines.length * 28 * s + 16 * s;
        });
      });
    } else {
      const ch = (remH - gap) / 2;
      [
        { data: left, col: pal.accent },
        { data: right, col: pal.secondary },
      ].forEach(({ data, col }, idx) => {
        const ry = curY + idx * (ch + gap);
        parts.push(renderStyledCard({ x: padX, y: ry, w: usableW, h: ch, rx: 18, strokeColor: pal.surfaceBorder, accentBarColor: col, pal, tokens, s }));
        parts.push(`<text x="${(padX + 24 * s).toFixed(1)}" y="${(ry + 42 * s).toFixed(1)}" font-size="${Math.max(20, 27 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" font-family="${tFont}">${esc(data.heading)}</text>`);
        let py = ry + 80 * s;
        data.points.slice(0, 3).forEach((pt) => {
          const lines = wrapLines(`• ${pt}`, (usableW - 48 * s) / (23 * s * 0.54), 2);
          parts.push(tspans(lines, padX + 24 * s, py, 28 * s, Math.max(18, 23 * s), pal.body, 600));
          py += lines.length * 29 * s + 14 * s;
        });
      });
    }
  } else if (slide.layout === 'hero_stat' && slide.heroValue) {
    const boxH = remH * 0.44;
    const goldCol = pal.gold || pal.secondary;
    parts.push(renderStyledCard({ x: padX, y: curY, w: usableW, h: boxH, rx: 20, strokeColor: pal.accent, strokeWidth: 2.5, accentBarColor: pal.accent, pal, tokens, s }));
    parts.push(`<text x="${(w / 2).toFixed(1)}" y="${(curY + boxH * 0.45).toFixed(1)}" font-size="${Math.max(48, 82 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" text-anchor="middle" font-family="${tFont}">${esc(slide.heroValue)}</text>`);
    parts.push(`<rect x="${(w / 2 - 42 * s).toFixed(1)}" y="${(curY + boxH * 0.54).toFixed(1)}" width="${(84 * s).toFixed(1)}" height="${(4.5 * s).toFixed(1)}" rx="2.5" fill="${esc(goldCol)}"/>`);
    const hl = wrapLines(slide.heroLabel || '', 38, 2);
    parts.push(tspans(hl, w / 2, curY + boxH * 0.72, 30 * s, Math.max(19, 25 * s), pal.body, 600, 'middle'));
    const items = (slide.items || []).slice(0, 3);
    if (items.length) {
      const iy = curY + boxH + 26 * s;
      const cw = usableW / items.length;
      const barCols = [pal.accent, pal.secondary, goldCol];
      items.forEach((it, idx) => {
        const ix = padX + idx * cw;
        parts.push(`<rect x="${(ix + 10 * s).toFixed(1)}" y="${(iy - 2 * s).toFixed(1)}" width="${(42 * s).toFixed(1)}" height="${(4.5 * s).toFixed(1)}" rx="2.5" fill="${esc(barCols[idx % barCols.length])}"/>`);
        parts.push(`<text x="${(ix + 10 * s).toFixed(1)}" y="${(iy + 26 * s).toFixed(1)}" font-size="${Math.max(18, 24 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.inkStrong)}" font-family="${tFont}">${esc(it.title)}</text>`);
        const bl = wrapLines(it.body, (cw - 20 * s) / (21 * s * 0.54), 3);
        parts.push(tspans(bl, ix + 10 * s, iy + 58 * s, 26 * s, Math.max(16, 21 * s), pal.body, 500));
      });
    }
  } else {
    const items = (slide.items || []).slice(0, 4);
    if (variantKey === 'data-visual-grid' || (isLand && items.length >= 2)) {
      const cols = 2;
      const rows = Math.max(1, Math.ceil(items.length / cols));
      const gap = 18 * s;
      const cw = (usableW - gap) / cols;
      const ch = (remH - gap * (rows - 1)) / rows;
      items.forEach((it, idx) => {
        const bx = padX + (idx % cols) * (cw + gap);
        const by = curY + Math.floor(idx / cols) * (ch + gap);
        parts.push(renderStyledCard({ x: bx, y: by, w: cw, h: ch, rx: 18, strokeColor: pal.surfaceBorder, accentBarColor: idx % 2 === 0 ? pal.accent : pal.secondary, pal, tokens, s }));
        parts.push(`<text x="${(bx + 22 * s).toFixed(1)}" y="${(by + 44 * s).toFixed(1)}" font-size="${Math.max(24, 34 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="${lFont}">${esc(it.code || `0${idx + 1}`)}</text>`);
        parts.push(`<text x="${(bx + 22 * s).toFixed(1)}" y="${(by + 82 * s).toFixed(1)}" font-size="${Math.max(19, 26 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.inkStrong)}" font-family="${tFont}">${esc(it.title)}</text>`);
        const bl = wrapLines(it.body, (cw - 44 * s) / (22 * s * 0.54), 3);
        parts.push(tspans(bl, bx + 22 * s, by + 116 * s, 28 * s, Math.max(17, 22 * s), pal.body, 500));
      });
    } else {
      const rowH = remH / Math.max(1, items.length);
      items.forEach((it, idx) => {
        const ry = curY + idx * rowH;
        if (idx > 0) {
          parts.push(`<line x1="${padX.toFixed(1)}" y1="${ry.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${ry.toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
        }
        parts.push(`<text x="${padX.toFixed(1)}" y="${(ry + 48 * s).toFixed(1)}" font-size="${Math.max(26, 42 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="${lFont}">${esc(it.code || `0${idx + 1}`)}</text>`);
        const tx = padX + 78 * s;
        parts.push(`<text x="${tx.toFixed(1)}" y="${(ry + 38 * s).toFixed(1)}" font-size="${Math.max(20, 27 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.inkStrong)}" font-family="${tFont}">${esc(it.title)}</text>`);
        const bl = wrapLines(it.body, (usableW - 88 * s) / (23 * s * 0.54), 3);
        parts.push(tspans(bl, tx, ry + 72 * s, 29 * s, Math.max(17, 23 * s), pal.body, 500));
      });
    }
  }

  return sanitizeSvgForRaster(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${backdrop}${parts.join('')}${chrome.svg}</svg>`);
}

export function renderClosingSlideSvg(opts: RenderOptions & { slideNum: number; totalSlides: number }): string {
  const { payload, aspect, tokens, slideNum, totalSlides, branding, bgDataUri } = opts;
  const { width: w, height: h } = aspect;
  const s = Math.min(w, h) / 1080;
  const pal = tokens.palette;
  const padX = Math.max(36, 54 * s);

  const backdrop = renderBackdrop(w, h, tokens, bgDataUri, branding.backgroundEnabled);
  const chrome = renderChrome({
    w,
    h,
    tokens,
    branding,
    sectionLabel: payload.meta.modeLabel,
    counterText: `${String(slideNum).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`,
    footerText: payload.meta.closingFooterText,
  });

  const cl = payload.closing;
  const usableW = w - 2 * padX;
  let curY = chrome.topY + 18 * s;
  const parts: string[] = [];
  const tFont = fontFamilyFor('title', tokens);
  const lFont = fontFamilyFor('label', tokens);

  parts.push(`<text x="${padX.toFixed(1)}" y="${curY.toFixed(1)}" font-size="${Math.max(16, 21 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" letter-spacing="1.6" font-family="${lFont}">${esc(cl.eyebrow)}</text>`);
  const tSz = Math.max(32, 52 * s);
  curY += tSz * 0.98 + 10 * s;

  const tLines = wrapLines(cl.title, usableW / (tSz * titleCharFactor(tokens)), 2);
  parts.push(tspans(tLines, padX, curY, tSz * 1.12, tSz, pal.inkStrong, 900, 'start', `font-family="${tFont}"`));
  curY += Math.max(0, tLines.length - 1) * tSz * 1.12 + 24 * s;

  parts.push(`<line x1="${padX.toFixed(1)}" y1="${curY.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${curY.toFixed(1)}" stroke="${esc(pal.ink)}" stroke-width="2.5"/>`);
  curY += 42 * s;
  const takeSz = Math.max(22, 32 * s);
  const takeLines = wrapLines(`“${cl.takeaway}”`, usableW / (takeSz * 0.54), 4);
  parts.push(tspans(takeLines, padX, curY, takeSz * 1.32, takeSz, pal.ink, 600, 'start', 'font-style="italic"'));
  curY += takeLines.length * takeSz * 1.35 + 24 * s;
  parts.push(`<line x1="${padX.toFixed(1)}" y1="${curY.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${curY.toFixed(1)}" stroke="${esc(pal.ink)}" stroke-width="2.5"/>`);
  curY += 40 * s;

  parts.push(`<text x="${padX.toFixed(1)}" y="${curY.toFixed(1)}" font-size="${Math.max(16, 20 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" letter-spacing="1.4" font-family="Segoe UI, sans-serif">VERIFIED SOURCES</text>`);
  curY += 30 * s;
  cl.sources.slice(0, 4).forEach((src) => {
    const slines = wrapLines(`• ${src}`, usableW / (21 * s * 0.52), 2);
    parts.push(tspans(slines, padX, curY, 27 * s, Math.max(16, 21 * s), pal.body, 600));
    curY += slines.length * 27 * s + 10 * s;
  });

  parts.push(`<text x="${padX.toFixed(1)}" y="${(chrome.botY - 10 * s).toFixed(1)}" font-size="${Math.max(18, 23 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" font-family="Segoe UI, sans-serif">${esc(cl.cta)}</text>`);
  return sanitizeSvgForRaster(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${backdrop}${parts.join('')}${chrome.svg}</svg>`);
}

export function renderDeckSvgs(opts: RenderOptions): string[] {
  const { payload, coverMode = 'dynamic' } = opts;
  const includeCover = coverMode !== 'none' && payload.cover !== null;
  const slides = payload.slides || [];
  const total = (includeCover ? 1 : 0) + slides.length + 1;
  const svgs: string[] = [];

  let idx = 1;
  if (includeCover) {
    svgs.push(renderCoverSvg({ ...opts, slideNum: 1, totalSlides: total }));
    idx += 1;
  }
  for (const sl of slides) {
    svgs.push(renderInnerSlideSvg({ ...opts, slide: sl, slideNum: idx, totalSlides: total }));
    idx += 1;
  }
  svgs.push(renderClosingSlideSvg({ ...opts, slideNum: idx, totalSlides: total }));
  return svgs;
}

export function renderInfographicSvg(opts: RenderOptions & { variantKey?: InfographicVariantKey | string }): string {
  const { payload, aspect, tokens, variantKey = 'broadsheet', branding, bgDataUri } = opts;
  const { width: w, height: h } = aspect;
  const s = Math.min(w, h) / 1080;
  const pal = tokens.palette;
  const padX = Math.max(34, 48 * s);

  const backdrop = renderBackdrop(w, h, tokens, bgDataUri, branding.backgroundEnabled);
  const chrome = renderChrome({
    w,
    h,
    tokens,
    branding,
    sectionLabel: `${payload.keywordName.toUpperCase()} INFOGRAPHIC`,
    counterText: aspect.ratioText,
    footerText: `${branding.brandHandle} · ${payload.keywordName.toUpperCase()}`,
  });

  const info = payload.infographic;
  const usableW = w - 2 * padX;
  let curY = chrome.topY + 6 * s;
  const parts: string[] = [];
  const tFont = fontFamilyFor('title', tokens);
  const lFont = fontFamilyFor('label', tokens);

  const tSz = Math.max(28, 42 * s);
  const subSz = Math.max(16, 21 * s);
  curY += tSz * 0.92;
  const tLines = wrapLines(info.title || payload.topic, usableW / (tSz * titleCharFactor(tokens)), 2);
  parts.push(tspans(tLines, padX, curY, tSz * 1.12, tSz, pal.inkStrong, 900, 'start', `font-family="${tFont}"`));
  curY += Math.max(0, tLines.length - 1) * tSz * 1.12 + subSz * 1.25 + 12 * s;
  const sLines = wrapLines(info.subtitle, usableW / (subSz * 0.52), 2);
  parts.push(tspans(sLines, padX, curY, subSz * 1.28, subSz, pal.body, 500));
  curY += Math.max(0, sLines.length - 1) * subSz * 1.28 + 24 * s;

  const remH = Math.max(220, chrome.botY - curY);
  const srcH = Math.max(52, 62 * s);
  const bodyH = remH - srcH - 12 * s;
  const gap = 16 * s;
  const pillars = info.pillars.slice(0, 4);
  const bars = info.bars.slice(0, 4);
  const isLand = aspect.orientation === 'landscape';

  if (variantKey === 'bento') {
    const topH = bodyH * 0.3;
    const midH = bodyH * 0.46;
    const lowH = bodyH - topH - midH - gap * 2;
    const leftW = usableW * 0.48;
    const rightW = usableW - leftW - gap;

    const bentoInk =
      tokens.hasInkOverride && Math.abs(hexLuma255(pal.inkStrong) - hexLuma255(pal.accent)) >= 42
        ? pal.inkStrong
        : contrastTextOn(pal.accent);
    parts.push(`<rect x="${padX.toFixed(1)}" y="${curY.toFixed(1)}" width="${leftW.toFixed(1)}" height="${topH.toFixed(1)}" rx="16" fill="${esc(pal.accent)}"/>`);
    parts.push(`<text x="${(padX + 20 * s).toFixed(1)}" y="${(curY + topH * 0.48).toFixed(1)}" font-size="${Math.max(30, 46 * s).toFixed(1)}" font-weight="900" fill="${esc(bentoInk)}" font-family="${tFont}">${esc(info.heroMetric.value)}</text>`);
    const hl = wrapLines(info.heroMetric.label, (leftW - 40 * s) / (19 * s * 0.53), 2);
    parts.push(tspans(hl, padX + 20 * s, curY + topH * 0.72, 23 * s, Math.max(15, 19 * s), bentoInk, 600));

    parts.push(renderStyledCard({ x: padX + leftW + gap, y: curY, w: rightW, h: topH, rx: 16, strokeColor: pal.surfaceBorder, accentBarColor: pal.secondary, pal, tokens, s }));
    parts.push(renderMotifDiagram(info.visualType, padX + leftW + gap + 10 * s, curY + 10 * s, rightW - 20 * s, topH - 20 * s, pal));

    const midY = curY + topH + gap;
    const cw = (usableW - gap) / 2;
    const ch = (midH - gap) / 2;
    pillars.forEach((p, idx) => {
      const bx = padX + (idx % 2) * (cw + gap);
      const by = midY + Math.floor(idx / 2) * (ch + gap);
      parts.push(renderStyledCard({ x: bx, y: by, w: cw, h: ch, rx: 14, strokeColor: pal.surfaceBorder, strokeWidth: 1.5, accentBarColor: idx % 2 === 0 ? pal.accent : pal.secondary, pal, tokens, s }));
      parts.push(`<text x="${(bx + 18 * s).toFixed(1)}" y="${(by + 32 * s).toFixed(1)}" font-size="${Math.max(16, 21 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="${tFont}">${esc(p.title)}</text>`);
      const pl = wrapLines(p.body, (cw - 36 * s) / (18 * s * 0.54), 2);
      parts.push(tspans(pl, bx + 18 * s, by + 62 * s, 23 * s, Math.max(15, 18 * s), pal.body, 500));
    });

    const lowY = midY + midH + gap;
    parts.push(renderStyledCard({ x: padX, y: lowY, w: usableW, h: lowH, rx: 14, strokeColor: pal.surfaceBorder, strokeWidth: 1.5, pal, tokens, s }));
    const bw = usableW / Math.max(1, bars.length);
    bars.forEach((b, idx) => {
      const bx = padX + idx * bw + 14 * s;
      parts.push(`<text x="${bx.toFixed(1)}" y="${(lowY + lowH * 0.42).toFixed(1)}" font-size="${Math.max(17, 23 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.inkStrong)}" font-family="${tFont}">${esc(b.display)}</text>`);
      const bl = wrapLines(b.label, (bw - 24 * s) / (16 * s * 0.54), 2);
      parts.push(tspans(bl, bx, lowY + lowH * 0.66, 20 * s, Math.max(13, 16 * s), pal.muted, 600));
    });
  } else if (variantKey === 'dashboard') {
    const topH = bodyH * 0.3;
    const midH = bodyH * 0.42;
    const lowH = bodyH - topH - midH - gap * 2;
    const heroW = usableW * 0.4;
    const tileW = (usableW - heroW - gap * 2) / 2;
    const kpiInk =
      tokens.hasInkOverride && Math.abs(hexLuma255(pal.inkStrong) - hexLuma255(pal.accent)) >= 42
        ? pal.inkStrong
        : contrastTextOn(pal.accent);

    parts.push(`<rect x="${padX.toFixed(1)}" y="${curY.toFixed(1)}" width="${heroW.toFixed(1)}" height="${topH.toFixed(1)}" rx="16" fill="${esc(pal.accent)}"/>`);
    parts.push(`<text x="${(padX + 20 * s).toFixed(1)}" y="${(curY + topH * 0.5).toFixed(1)}" font-size="${Math.max(30, 46 * s).toFixed(1)}" font-weight="900" fill="${esc(kpiInk)}" font-family="${tFont}">${esc(info.heroMetric.value)}</text>`);
    const dashHeroLabel = wrapLines(info.heroMetric.label, (heroW - 40 * s) / (18 * s * 0.53), 2);
    parts.push(tspans(dashHeroLabel, padX + 20 * s, curY + topH * 0.74, 23 * s, Math.max(14, 18 * s), kpiInk, 600));

    [0, 1].forEach((idx) => {
      const tileDisplay = bars[idx]?.display || pillars[idx]?.title || '';
      const tileLabel = bars[idx]?.label || pillars[idx]?.body || '';
      if (!tileDisplay && !tileLabel) return;
      const tx = padX + heroW + gap + idx * (tileW + gap);
      parts.push(renderStyledCard({ x: tx, y: curY, w: tileW, h: topH, rx: 16, strokeColor: pal.surfaceBorder, strokeWidth: 1.5, accentBarColor: idx === 0 ? pal.secondary : pal.gold, pal, tokens, s }));
      parts.push(`<text x="${(tx + 16 * s).toFixed(1)}" y="${(curY + topH * 0.46).toFixed(1)}" font-size="${Math.max(22, 32 * s).toFixed(1)}" font-weight="900" fill="${esc(idx === 0 ? pal.secondary : pal.gold)}" font-family="${tFont}">${esc(tileDisplay)}</text>`);
      const ml = wrapLines(tileLabel, (tileW - 32 * s) / (16 * s * 0.54), 2);
      parts.push(tspans(ml, tx + 16 * s, curY + topH * 0.7, 21 * s, Math.max(13, 16 * s), pal.body, 600));
    });

    const dashMidY = curY + topH + gap;
    const motifW = usableW * 0.52;
    parts.push(renderStyledCard({ x: padX, y: dashMidY, w: motifW, h: midH, rx: 16, strokeColor: pal.surfaceBorder, strokeWidth: 1.5, pal, tokens, s }));
    parts.push(renderMotifDiagram(info.visualType, padX + 12 * s, dashMidY + 12 * s, motifW - 24 * s, midH - 24 * s, pal));

    const dashRx = padX + motifW + gap;
    const dashRightW = usableW - motifW - gap;
    const dashRowH = (midH - gap) / 2;
    pillars.slice(0, 2).forEach((p, idx) => {
      const ry = dashMidY + idx * (dashRowH + gap);
      parts.push(renderStyledCard({ x: dashRx, y: ry, w: dashRightW, h: dashRowH, rx: 14, strokeColor: pal.surfaceBorder, strokeWidth: 1.5, accentBarColor: idx % 2 === 0 ? pal.accent : pal.secondary, pal, tokens, s }));
      parts.push(`<text x="${(dashRx + 16 * s).toFixed(1)}" y="${(ry + 30 * s).toFixed(1)}" font-size="${Math.max(15, 20 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="${tFont}">${esc(p.title)}</text>`);
      const pl = wrapLines(p.body, (dashRightW - 32 * s) / (17 * s * 0.54), 2);
      parts.push(tspans(pl, dashRx + 16 * s, ry + 56 * s, 22 * s, Math.max(13, 17 * s), pal.body, 500));
    });

    const dashLowY = dashMidY + midH + gap;
    parts.push(renderStyledCard({ x: padX, y: dashLowY, w: usableW, h: lowH, rx: 14, strokeColor: pal.surfaceBorder, strokeWidth: 1.5, pal, tokens, s }));
    const dashRows = bars.slice(0, lowH >= 170 * s ? 3 : lowH >= 100 * s ? 2 : 1);
    const dashBarRowH = lowH / Math.max(1, dashRows.length);
    dashRows.forEach((b, idx) => {
      const by = dashLowY + idx * dashBarRowH + 12 * s;
      const pct = Math.max(8, Math.min(100, b.pct));
      parts.push(`<text x="${(padX + 14 * s).toFixed(1)}" y="${(by + 14 * s).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.ink)}" font-family="${lFont}">${esc(b.label)}</text>`);
      parts.push(`<text x="${(padX + usableW - 14 * s).toFixed(1)}" y="${(by + 14 * s).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" text-anchor="end" font-family="${tFont}">${esc(b.display)}</text>`);
      parts.push(`<rect x="${(padX + 14 * s).toFixed(1)}" y="${(by + 21 * s).toFixed(1)}" width="${(usableW - 28 * s).toFixed(1)}" height="${Math.max(8, 10 * s).toFixed(1)}" rx="5" fill="${esc(pal.surfaceBorder)}"/>`);
      parts.push(`<rect x="${(padX + 14 * s).toFixed(1)}" y="${(by + 21 * s).toFixed(1)}" width="${((usableW - 28 * s) * (pct / 100)).toFixed(1)}" height="${Math.max(8, 10 * s).toFixed(1)}" rx="5" fill="${esc(idx % 2 === 0 ? pal.accent : pal.secondary)}"/>`);
    });
  } else if (variantKey === 'matrix') {
    const heroH = bodyH * 0.16;
    parts.push(renderStyledCard({ x: padX, y: curY, w: usableW, h: heroH, rx: 14, strokeColor: pal.accent, strokeWidth: 2, accentBarColor: pal.accent, pal, tokens, s }));
    parts.push(`<text x="${(padX + 20 * s).toFixed(1)}" y="${(curY + heroH * 0.56).toFixed(1)}" font-size="${Math.max(24, 34 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="${tFont}">${esc(info.heroMetric.value)}</text>`);
    const mxHero = wrapLines(info.heroMetric.label, (usableW * 0.6) / (16 * s * 0.55), 1);
    parts.push(tspans(mxHero, padX + 20 * s, curY + heroH * 0.82, 20 * s, Math.max(12, 15 * s), pal.body, 600));
    parts.push(`<text x="${(w - padX - 16 * s).toFixed(1)}" y="${(curY + heroH * 0.56).toFixed(1)}" text-anchor="end" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.muted)}" font-family="${lFont}">INDEX · ${String(pillars.length).padStart(2, '0')} ENTRIES</text>`);

    const tableY = curY + heroH + gap;
    const tableH = bodyH * 0.5;
    const mxCols = Math.max(2, Math.min(4, pillars.length || 2));
    const colW = usableW / mxCols;
    pillars.slice(0, mxCols).forEach((p, idx) => {
      const cx = padX + idx * colW;
      if (idx > 0) {
        parts.push(`<line x1="${cx.toFixed(1)}" y1="${tableY.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(tableY + tableH).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);
      }
      parts.push(`<text x="${(cx + 14 * s).toFixed(1)}" y="${(tableY + 30 * s).toFixed(1)}" font-size="${Math.max(18, 26 * s).toFixed(1)}" font-weight="900" fill="${esc(idx % 2 === 0 ? pal.accent : pal.secondary)}" font-family="${tFont}">${esc(p.code || `0${idx + 1}`)}</text>`);
      const tl = wrapLines(p.title, (colW - 28 * s) / (16 * s * 0.55), 2);
      parts.push(tspans(tl, cx + 14 * s, tableY + 62 * s, 22 * s, Math.max(14, 17 * s), pal.inkStrong, 800));
      const bl = wrapLines(p.body, (colW - 28 * s) / (15 * s * 0.55), 3);
      parts.push(tspans(bl, cx + 14 * s, tableY + 62 * s + tl.length * 22 * s + 12 * s, 21 * s, Math.max(12, 15 * s), pal.body, 500));
    });
    parts.push(`<line x1="${padX.toFixed(1)}" y1="${(tableY + tableH).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(tableY + tableH).toFixed(1)}" stroke="${esc(pal.ink)}" stroke-width="2" stroke-opacity="0.35"/>`);

    const chipY = tableY + tableH + gap;
    const chipH = bodyH - heroH - tableH - gap * 2;
    const chipW = (usableW - gap) / 2;
    const chipHH = (chipH - gap) / 2;
    const mxChips = chipHH >= 56 * s ? bars.slice(0, 4) : bars.slice(0, 2);
    mxChips.forEach((b, idx) => {
      const bx = padX + (idx % 2) * (chipW + gap);
      const by = chipHH >= 56 * s ? chipY + Math.floor(idx / 2) * (chipHH + gap) : chipY;
      const chH = chipHH >= 56 * s ? chipHH : chipH;
      parts.push(renderStyledCard({ x: bx, y: by, w: chipW, h: chH, rx: 12, strokeColor: pal.surfaceBorder, strokeWidth: 1.5, pal, tokens, s }));
      parts.push(`<text x="${(bx + 14 * s).toFixed(1)}" y="${(by + chH * 0.5).toFixed(1)}" font-size="${Math.max(18, 26 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.inkStrong)}" font-family="${tFont}">${esc(b.display)}</text>`);
      const bl = wrapLines(b.label, (chipW - 28 * s) / (14 * s * 0.55), 1);
      parts.push(tspans(bl, bx + 14 * s, by + chH * 0.78, 19 * s, Math.max(11, 14 * s), pal.muted, 600));
    });
  } else if (isLand || variantKey === 'split') {
    const leftW = usableW * (isLand ? 0.44 : 0.46);
    const rightW = usableW - leftW - gap;
    parts.push(renderStyledCard({ x: padX, y: curY, w: leftW, h: bodyH, rx: 18, strokeColor: pal.accent, strokeWidth: 2, accentBarColor: pal.accent, pal, tokens, s }));
    parts.push(`<text x="${(padX + 20 * s).toFixed(1)}" y="${(curY + 54 * s).toFixed(1)}" font-size="${Math.max(32, 50 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="${tFont}">${esc(info.heroMetric.value)}</text>`);
    const hl = wrapLines(info.heroMetric.label, (leftW - 40 * s) / (19 * s * 0.53), 3);
    parts.push(tspans(hl, padX + 20 * s, curY + 88 * s, 25 * s, Math.max(16, 19 * s), pal.body, 600));
    parts.push(renderMotifDiagram(info.visualType, padX + 14 * s, curY + bodyH * 0.44, leftW - 28 * s, bodyH * 0.5, pal));

    const rx = padX + leftW + gap;
    const rowH = bodyH / Math.max(1, pillars.length);
    pillars.forEach((p, idx) => {
      const ry = curY + idx * rowH;
      parts.push(renderStyledCard({ x: rx, y: ry, w: rightW, h: rowH - 10 * s, rx: 14, strokeColor: pal.surfaceBorder, strokeWidth: 1.5, accentBarColor: idx % 2 === 0 ? pal.accent : pal.secondary, pal, tokens, s }));
      parts.push(`<text x="${(rx + 20 * s).toFixed(1)}" y="${(ry + 34 * s).toFixed(1)}" font-size="${Math.max(17, 22 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.inkStrong)}" font-family="${tFont}">${esc(p.code)} · ${esc(p.title)}</text>`);
      const pl = wrapLines(p.body, (rightW - 40 * s) / (18 * s * 0.53), 2);
      parts.push(tspans(pl, rx + 20 * s, ry + 62 * s, 23 * s, Math.max(15, 18 * s), pal.body, 500));
    });
  } else {
    const heroH = bodyH * 0.25;
    parts.push(renderStyledCard({ x: padX, y: curY, w: usableW, h: heroH, rx: 18, strokeColor: pal.accent, strokeWidth: 2, accentBarColor: pal.accent, pal, tokens, s }));
    parts.push(`<text x="${(padX + 24 * s).toFixed(1)}" y="${(curY + heroH * 0.48).toFixed(1)}" font-size="${Math.max(36, 56 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="${tFont}">${esc(info.heroMetric.value)}</text>`);
    const hl = wrapLines(info.heroMetric.label, 38, 2);
    parts.push(tspans(hl, padX + 24 * s, curY + heroH * 0.76, 25 * s, Math.max(17, 21 * s), pal.body, 600));

    const midY = curY + heroH + gap;
    const midH = bodyH * 0.44;
    const rowH = midH / Math.max(1, pillars.length);
    pillars.forEach((p, idx) => {
      const ry = midY + idx * rowH;
      if (idx > 0) parts.push(`<line x1="${padX.toFixed(1)}" y1="${ry.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${ry.toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);
      parts.push(`<text x="${padX.toFixed(1)}" y="${(ry + 34 * s).toFixed(1)}" font-size="${Math.max(20, 26 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="${lFont}">${esc(p.code || `0${idx + 1}`)}</text>`);
      parts.push(`<text x="${(padX + 58 * s).toFixed(1)}" y="${(ry + 30 * s).toFixed(1)}" font-size="${Math.max(18, 23 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.inkStrong)}" font-family="${tFont}">${esc(p.title)}</text>`);
      const pl = wrapLines(p.body, (usableW - 68 * s) / (19 * s * 0.53), 2);
      parts.push(tspans(pl, padX + 58 * s, ry + 58 * s, 23 * s, Math.max(16, 19 * s), pal.body, 500));
    });

    const barY = midY + midH + gap;
    const barZoneH = bodyH - heroH - midH - gap * 2;
    const bhRow = barZoneH / Math.max(1, bars.length);
    bars.forEach((b, idx) => {
      const by = barY + idx * bhRow;
      const pct = Math.max(8, Math.min(100, b.pct));
      const col = idx % 2 === 0 ? pal.accent : pal.secondary;
      parts.push(`<text x="${padX.toFixed(1)}" y="${(by + 18 * s).toFixed(1)}" font-size="${Math.max(15, 19 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.ink)}" font-family="${lFont}">${esc(b.label)}</text>`);
      parts.push(`<text x="${(w - padX).toFixed(1)}" y="${(by + 18 * s).toFixed(1)}" font-size="${Math.max(15, 19 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" text-anchor="end" font-family="${tFont}">${esc(b.display)}</text>`);
      parts.push(`<rect x="${padX.toFixed(1)}" y="${(by + 26 * s).toFixed(1)}" width="${usableW.toFixed(1)}" height="${Math.max(12, 16 * s).toFixed(1)}" rx="7" fill="${esc(pal.surfaceBorder)}"/>`);
      parts.push(`<rect x="${padX.toFixed(1)}" y="${(by + 26 * s).toFixed(1)}" width="${(usableW * (pct / 100)).toFixed(1)}" height="${Math.max(12, 16 * s).toFixed(1)}" rx="7" fill="${esc(col)}"/>`);
    });
  }

  const srcY = chrome.botY - srcH + 12 * s;
  parts.push(`<line x1="${padX.toFixed(1)}" y1="${(srcY - 10 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(srcY - 10 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
  const srcLines = wrapLines(`Sources: ${info.sources.join(' · ')}`, usableW / (17 * s * 0.52), 2);
  parts.push(tspans(srcLines, padX, srcY + 14 * s, 21 * s, Math.max(14, 17 * s), pal.muted, 600));

  return sanitizeSvgForRaster(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${backdrop}${parts.join('')}${chrome.svg}</svg>`);
}
