import type { BrandingConfig } from '@/types/studio';
import type { ResolvedThemeTokens } from '@/lib/studio/themes';

export function esc(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function wrapLines(text: string, maxChars: number, maxLines = 3): string[] {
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

export function fontFamilyFor(role: 'title' | 'label' | 'body', tokens: ResolvedThemeTokens): string {
  const fs = tokens.fontStyle || 'modern-sans';
  if (fs === 'editorial-serif' && role === 'title') {
    return "Georgia, 'Liberation Serif', 'DejaVu Serif', serif";
  }
  if (fs === 'tech-mono' && (role === 'title' || role === 'label')) {
    return "Consolas, 'Liberation Mono', 'DejaVu Sans Mono', monospace";
  }
  return "Segoe UI, Plus Jakarta Sans, system-ui, sans-serif";
}

export function titleCharFactor(tokens: ResolvedThemeTokens): number {
  if (tokens.fontStyle === 'tech-mono') return 0.62;
  if (tokens.fontStyle === 'editorial-serif') return 0.57;
  return 0.56;
}

export function renderStyledCard(opts: {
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

  const shadowSvg = !tokens.isDark
    ? `<rect x="${x.toFixed(1)}" y="${(y + 5 * s).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${rx}" fill="#0F172A" fill-opacity="0.045"/>` +
      `<rect x="${x.toFixed(1)}" y="${(y + 2 * s).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${rx}" fill="#0F172A" fill-opacity="0.035"/>`
    : '';
  return (
    shadowSvg +
    `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${rx}" fill="${esc(pal.surfaceBg)}" stroke="${esc(strokeColor)}" stroke-width="${Math.min(strokeWidth, 1.5)}"/>` +
    (topBar ? `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="8" rx="4" fill="${esc(barCol)}"/>` : '')
  );
}

export function tspans(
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

export function shortSvgId(seed: string): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

export function parseHexRgb(hex: string): [number, number, number] | null {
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

export function hexLuma255(hex: string): number {
  const rgb = parseHexRgb(hex);
  if (!rgb) return 240;
  return 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2];
}

export function contrastTextOn(hex: string): '#0F172A' | '#FFFFFF' {
  const rgb = parseHexRgb(hex);
  if (!rgb) return '#FFFFFF';
  const luma = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  return luma > 0.56 ? '#0F172A' : '#FFFFFF';
}

export function mixHex(hexA: string, hexB: string, t: number): string {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  if (!a || !b) return hexA;
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${clamp(a[0] + (b[0] - a[0]) * t)}${clamp(a[1] + (b[1] - a[1]) * t)}${clamp(a[2] + (b[2] - a[2]) * t)}`;
}

export function sanitizeSvgForRaster(svg: string): string {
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

export function renderSoftRadialGlow(cx: number, cy: number, maxR: number, colHex: string, peakOpacity: number): string {
  const count = 22;
  const stepOp = (peakOpacity / count).toFixed(4);
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const f = 1.0 - i * (0.88 / count);
    out.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(maxR * f).toFixed(1)}" fill="${esc(colHex)}" fill-opacity="${stepOp}"/>`);
  }
  return out.join('');
}

export function renderLinearBandRect(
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

export function fitCoverHeadline(
  text: string,
  textW: number,
  baseSize: number,
  minSize: number,
  maxLines: number
): { lines: string[]; fontSize: number } {
  let fontSize = baseSize;
  let maxChars = Math.max(12, Math.floor(textW / (fontSize * 0.60)));
  let lines = wrapLines(text, maxChars, maxLines);
  const clipped = lines.length >= maxLines && lines[lines.length - 1].endsWith('…');
  if (lines.length > 3 || clipped) {
    fontSize = Math.max(minSize, baseSize * 0.82);
    maxChars = Math.max(14, Math.floor(textW / (fontSize * 0.60)));
    lines = wrapLines(text, maxChars, maxLines);
  }
  return { lines, fontSize };
}

export function renderCoverTypographyStack(opts: {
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

function renderThemeAccent(
  w: number,
  h: number,
  pal: ResolvedThemeTokens['palette'],
  seed: number
): string {
  const m = Math.min(w, h);
  const kind = seed % 4;
  const sw = Math.max(1, 1.4 * (m / 1080));
  const out: string[] = [];

  if (kind === 0) {
    const x = w - m * 0.04;
    const y = h - m * 0.09;
    const L = m * 0.055;
    out.push(`<path d="M${x.toFixed(1)} ${(y - L).toFixed(1)} L${x.toFixed(1)} ${y.toFixed(1)} L${(x - L).toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.14" stroke-width="${(sw * 1.4).toFixed(1)}"/>`);
  } else if (kind === 1) {
    const dx = m * 0.09;
    out.push(`<polygon points="0,${(h - dx).toFixed(1)} ${dx.toFixed(1)},${h} 0,${h}" fill="${esc(pal.secondary)}" fill-opacity="0.06"/>`);
  } else if (kind === 2) {
    const r = m * 0.08;
    out.push(`<circle cx="${w}" cy="0" r="${r.toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.1" stroke-width="${sw.toFixed(1)}"/>`);
  } else {
    for (let i = 0; i < 4; i += 1) {
      const ry = h * 0.78 + i * m * 0.028;
      out.push(`<circle cx="${(w * 0.975).toFixed(1)}" cy="${ry.toFixed(1)}" r="${(m * 0.0035).toFixed(1)}" fill="${esc(i % 2 === 0 ? pal.accent : pal.secondary)}" fill-opacity="0.16"/>`);
    }
  }
  return out.join('');
}

export function renderBackdrop(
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

  const patternStart = parts.length;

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
    } else if (pattern === 'data-table') {
      const rows = 8;
      const top = Math.round(h * 0.09);
      const step = Math.round((h * 0.8) / rows);
      const ruleLines: string[] = [];
      for (let i = 1; i <= rows; i++) {
        ruleLines.push(`<line x1="${Math.round(w * 0.06)}" y1="${top + i * step}" x2="${Math.round(w * 0.94)}" y2="${top + i * step}"/>`);
      }
      parts.push(`<g stroke="${esc(pal.surfaceBorder)}" stroke-opacity="0.5" stroke-width="1">${ruleLines.join('')}</g>`);
      parts.push(`<rect x="${Math.round(w * 0.06)}" y="${top}" width="${Math.round(w * 0.88)}" height="${Math.max(3, Math.round(4 * (Math.min(w, h) / 1080)))}" fill="${esc(pal.accent)}" fill-opacity="0.6"/>`);
      [0, 1, 2].forEach((i) => {
        parts.push(`<rect x="${Math.round(w * (0.18 + i * 0.22))}" y="${top + step * 2}" width="${Math.round(w * 0.14)}" height="${Math.round(step * 0.5)}" fill="${esc(i === 1 ? pal.accent : pal.secondary)}" fill-opacity="0.14"/>`);
      });
    } else if (pattern === 'quote-wall') {
      const m = Math.min(w, h);
      parts.push(`<text x="${Math.round(w * 0.05)}" y="${Math.round(h * 0.34)}" font-size="${Math.round(m * 0.34)}" font-weight="900" font-family="Georgia, serif" fill="${esc(pal.accent)}" fill-opacity="0.12">“</text>`);
      parts.push(`<text x="${Math.round(w * 0.84)}" y="${Math.round(h * 0.88)}" font-size="${Math.round(m * 0.22)}" font-weight="900" font-family="Georgia, serif" fill="${esc(pal.secondary)}" fill-opacity="0.1" text-anchor="end">”</text>`);
      parts.push(`<line x1="${Math.round(w * 0.08)}" y1="${Math.round(h * 0.9)}" x2="${Math.round(w * 0.55)}" y2="${Math.round(h * 0.9)}" stroke="${esc(pal.gold || pal.accent)}" stroke-opacity="0.4" stroke-width="3"/>`);
    } else if (pattern === 'circuit-trace') {
      const m = Math.min(w, h);
      const traces = [
        `M${Math.round(w * 0.08)} ${Math.round(h * 0.2)} H${Math.round(w * 0.34)} V${Math.round(h * 0.42)} H${Math.round(w * 0.58)}`,
        `M${Math.round(w * 0.92)} ${Math.round(h * 0.3)} H${Math.round(w * 0.7)} V${Math.round(h * 0.56)} H${Math.round(w * 0.46)}`,
        `M${Math.round(w * 0.12)} ${Math.round(h * 0.78)} H${Math.round(w * 0.4)} V${Math.round(h * 0.62)} H${Math.round(w * 0.66)}`,
      ];
      parts.push(`<g fill="none" stroke="${esc(pal.secondary)}" stroke-opacity="0.22" stroke-width="${Math.max(1.5, 2.5 * (m / 1080)).toFixed(1)}">${traces.map((d) => `<path d="${d}"/>`).join('')}</g>`);
      [[0.34, 0.42], [0.7, 0.56], [0.4, 0.62], [0.58, 0.2], [0.46, 0.56]].forEach(([fx, fy]) => {
        parts.push(`<circle cx="${Math.round(w * fx)}" cy="${Math.round(h * fy)}" r="${Math.max(3, 5 * (m / 1080)).toFixed(1)}" fill="${esc(pal.accent)}" fill-opacity="0.55"/>`);
      });
    } else if (pattern === 'stamp-seal') {
      const m = Math.min(w, h);
      const cx = w * 0.82;
      const cy = h * 0.18;
      const r = m * 0.13;
      parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.3" stroke-width="${Math.max(2, 3 * (m / 1080)).toFixed(1)}"/>`);
      parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 0.72).toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.2" stroke-width="1.5" stroke-dasharray="4 5"/>`);
      const sealTicks: string[] = [];
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        sealTicks.push(`<line x1="${(cx + Math.cos(a) * r * 0.78).toFixed(1)}" y1="${(cy + Math.sin(a) * r * 0.78).toFixed(1)}" x2="${(cx + Math.cos(a) * r * 0.9).toFixed(1)}" y2="${(cy + Math.sin(a) * r * 0.9).toFixed(1)}"/>`);
      }
      parts.push(`<g stroke="${esc(pal.secondary)}" stroke-opacity="0.35" stroke-width="1">${sealTicks.join('')}</g>`);
    } else if (pattern === 'map-contour') {
      const m = Math.min(w, h);
      for (let i = 1; i < 6; i++) {
        parts.push(`<line x1="${Math.round((w * i) / 6)}" y1="0" x2="${Math.round((w * i) / 6)}" y2="${h}" stroke="${esc(pal.secondary)}" stroke-opacity="0.08" stroke-width="1"/>`);
        parts.push(`<line x1="0" y1="${Math.round((h * i) / 6)}" x2="${w}" y2="${Math.round((h * i) / 6)}" stroke="${esc(pal.secondary)}" stroke-opacity="0.08" stroke-width="1"/>`);
      }
      parts.push(`<ellipse cx="${Math.round(w * 0.3)}" cy="${Math.round(h * 0.4)}" rx="${Math.round(m * 0.2)}" ry="${Math.round(m * 0.12)}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.18" stroke-width="1.5" transform="rotate(-20 ${Math.round(w * 0.3)} ${Math.round(h * 0.4)})"/>`);
      parts.push(`<ellipse cx="${Math.round(w * 0.74)}" cy="${Math.round(h * 0.72)}" rx="${Math.round(m * 0.16)}" ry="${Math.round(m * 0.09)}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.14" stroke-width="1.5" transform="rotate(15 ${Math.round(w * 0.74)} ${Math.round(h * 0.72)})"/>`);
      parts.push(`<circle cx="${Math.round(w * 0.62)}" cy="${Math.round(h * 0.3)}" r="${Math.max(4, Math.round(m * 0.012))}" fill="${esc(pal.accent)}" fill-opacity="0.6"/>`);
    } else if (pattern === 'signal-bars') {
      const n = 16;
      const bw = w / n;
      const eqHeights = [0.08, 0.16, 0.1, 0.22, 0.14, 0.3, 0.18, 0.24, 0.12, 0.2, 0.28, 0.16, 0.1, 0.22, 0.13, 0.18];
      eqHeights.forEach((f, i) => {
        parts.push(`<rect x="${Math.round(i * bw + bw * 0.2)}" y="${Math.round(h - h * f)}" width="${Math.round(bw * 0.6)}" height="${Math.round(h * f)}" fill="${esc(i % 3 === 0 ? pal.accent : pal.secondary)}" fill-opacity="0.1"/>`);
      });
      parts.push(`<path d="M0 ${Math.round(h * 0.3)} L${Math.round(w * 0.2)} ${Math.round(h * 0.26)} L${Math.round(w * 0.4)} ${Math.round(h * 0.32)} L${Math.round(w * 0.6)} ${Math.round(h * 0.24)} L${Math.round(w * 0.8)} ${Math.round(h * 0.3)} L${w} ${Math.round(h * 0.22)}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.18" stroke-width="2"/>`);
    }
  }
  // Per-theme variation: same pattern composition renders at a different scale
  // and vertical offset for each theme, so no two themes look like recolors.
  if (backgroundEnabled && !bgUri && patternStart < parts.length) {
    const seed = tokens.patternSeed || 0;
    const sx = 1 + (seed % 3) * 0.07;
    const sy = 1 + ((seed >> 3) % 3) * 0.05;
    const shiftY = (((seed >> 6) % 3) - 1) * h * 0.02;
    const cx = w / 2;
    const cy = h / 2;
    const inner = parts.slice(patternStart).join('') + renderThemeAccent(w, h, pal, seed);
    parts.splice(
      patternStart,
      parts.length - patternStart,
      `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${(-cx).toFixed(1)} ${(-cy + shiftY).toFixed(1)})">${inner}</g>`
    );
  }

  return parts.join('');
}

export function renderChrome(options: {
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

    if (cs === 'editorial-lens') {
      const cleanHandle = (branding.brandHandle || branding.brandName || 'an.indian.lens').replace(/^@/, '');
      const iconSz = Math.max(22, 26 * s);
      const iy = topY + 2 * s;
      const strokeInk = pal.inkStrong;
      parts.push(`<rect x="${leftX.toFixed(1)}" y="${iy.toFixed(1)}" width="${iconSz.toFixed(1)}" height="${iconSz.toFixed(1)}" rx="${(iconSz * 0.28).toFixed(1)}" fill="none" stroke="${esc(strokeInk)}" stroke-width="${Math.max(1.8, 2.2 * s).toFixed(1)}"/>`);
      parts.push(`<circle cx="${(leftX + iconSz / 2).toFixed(1)}" cy="${(iy + iconSz / 2).toFixed(1)}" r="${(iconSz * 0.23).toFixed(1)}" fill="none" stroke="${esc(strokeInk)}" stroke-width="${Math.max(1.6, 2.0 * s).toFixed(1)}"/>`);
      parts.push(`<circle cx="${(leftX + iconSz * 0.76).toFixed(1)}" cy="${(iy + iconSz * 0.24).toFixed(1)}" r="${Math.max(1.4, 1.8 * s).toFixed(1)}" fill="${esc(strokeInk)}"/>`);
      const textX = leftX + iconSz + 10 * s;
      const hFontSz = Math.max(18, 23 * s);
      parts.push(`<text x="${textX.toFixed(1)}" y="${(iy + iconSz * 0.76).toFixed(1)}" font-size="${hFontSz.toFixed(1)}" font-weight="800" fill="${esc(strokeInk)}" font-family="${lblFont}">${esc(cleanHandle)}</text>`);
      const lineW = Math.min(280 * s, iconSz + 12 * s + cleanHandle.length * hFontSz * 0.56);
      const ulY = iy + iconSz + 9 * s;
      parts.push(`<rect x="${leftX.toFixed(1)}" y="${ulY.toFixed(1)}" width="${(lineW * 0.45).toFixed(1)}" height="${Math.max(3, 3.8 * s).toFixed(1)}" rx="2" fill="${esc(pal.accent)}"/>`);
      parts.push(`<rect x="${(leftX + lineW * 0.52).toFixed(1)}" y="${ulY.toFixed(1)}" width="${(lineW * 0.45).toFixed(1)}" height="${Math.max(3, 3.8 * s).toFixed(1)}" rx="2" fill="${esc(pal.secondary)}"/>`);
      if (counterText) {
        const cw = Math.max(96 * s, counterText.length * 11 * s + 34 * s);
        const ch = Math.max(34, 40 * s);
        const cx = w - padX - cw;
        const cy = iy - 4 * s;
        if (!tokens.isDark) {
          parts.push(`<rect x="${cx.toFixed(1)}" y="${(cy + 3 * s).toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="${(ch / 2).toFixed(1)}" fill="#0F172A" fill-opacity="0.05"/>`);
        }
        parts.push(`<rect x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="${(ch / 2).toFixed(1)}" fill="${esc(tokens.isDark ? pal.surfaceBg : '#FFFFFF')}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.3"/>`);
        parts.push(`<text x="${(cx + cw / 2).toFixed(1)}" y="${(cy + ch * 0.53).toFixed(1)}" font-size="${Math.max(15, 19 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.inkStrong)}" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.6" font-family="${lblFont}">${esc(counterText)}</text>`);
      }
      contentTop = ulY + Math.max(24, 30 * s);
    } else if (cs === 'pill-float') {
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

  if (cs === 'editorial-lens') {
    const fH = Math.max(46, 54 * s);
    const fY = h - fH;
    const triH = Math.max(4, 5.5 * s);
    const segW = w / 3;
    parts.push(`<rect x="0" y="${(fY - triH).toFixed(1)}" width="${(segW + 1).toFixed(1)}" height="${triH.toFixed(1)}" fill="${esc(pal.accent)}"/>`);
    parts.push(`<rect x="${segW.toFixed(1)}" y="${(fY - triH).toFixed(1)}" width="${(segW + 1).toFixed(1)}" height="${triH.toFixed(1)}" fill="${tokens.isDark ? '#CBD5E1' : '#ECE8E1'}"/>`);
    parts.push(`<rect x="${(segW * 2).toFixed(1)}" y="${(fY - triH).toFixed(1)}" width="${(segW + 1).toFixed(1)}" height="${triH.toFixed(1)}" fill="${esc(pal.secondary)}"/>`);
    parts.push(`<rect x="0" y="${fY.toFixed(1)}" width="${w}" height="${fH.toFixed(1)}" fill="${esc(pal.footerBg)}"/>`);
    parts.push(`<text x="${(w / 2).toFixed(1)}" y="${(fY + fH * 0.54).toFixed(1)}" font-size="${Math.max(15, 20 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.footerInk)}" text-anchor="middle" dominant-baseline="middle" letter-spacing="2.4" font-family="${lblFont}">${esc(fLabel.toUpperCase())}</text>`);
    return { svg: parts.join(''), topY: contentTop, botY: fY - triH - Math.max(22, 30 * s) };
  }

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

export function renderMotifDiagram(motif: string, x: number, y: number, mw: number, mh: number, pal: ResolvedThemeTokens['palette']): string {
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

