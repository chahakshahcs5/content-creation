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
  const rings = [1.0, 0.89, 0.78, 0.67, 0.56, 0.45, 0.34, 0.24, 0.14];
  const stepOp = (peakOpacity / rings.length).toFixed(3);
  return rings
    .map((f) => `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(maxR * f).toFixed(1)}" fill="${esc(colHex)}" fill-opacity="${stepOp}"/>`)
    .join('');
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

  if (!hideTop) {
    const headerH = Math.max(40, 46 * s);
    let leftX = padX;
    if (branding.brandLogoUrl) {
      const logoSz = Math.max(24, 30 * s);
      parts.push(`<image href="${esc(branding.brandLogoUrl)}" x="${leftX.toFixed(1)}" y="${(topY - 4).toFixed(1)}" width="${logoSz.toFixed(1)}" height="${logoSz.toFixed(1)}" preserveAspectRatio="xMidYMid meet"/>`);
      leftX += logoSz + 12 * s;
    }
    const labelStr = [sectionLabel, branding.brandHandle || branding.brandName].filter(Boolean).join(' · ');
    parts.push(`<text x="${leftX.toFixed(1)}" y="${(topY + 20 * s).toFixed(1)}" font-size="${Math.max(16, 22 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" letter-spacing="1.1" font-family="Segoe UI, sans-serif">${esc(labelStr)}</text>`);
    if (counterText) {
      parts.push(`<text x="${(w - padX).toFixed(1)}" y="${(topY + 20 * s).toFixed(1)}" font-size="${Math.max(16, 22 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.ink)}" text-anchor="end" font-family="Segoe UI, sans-serif">${esc(counterText)}</text>`);
    }
    const lineY = topY + headerH - 6 * s;
    parts.push(`<line x1="${padX.toFixed(1)}" y1="${lineY.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${lineY.toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
    contentTop = lineY + Math.max(18, 22 * s);
  }

  const footerH = Math.max(50, 60 * s);
  const footerY = h - footerH;
  parts.push(`<rect x="0" y="${footerY.toFixed(1)}" width="${w}" height="${footerH.toFixed(1)}" fill="${esc(pal.footerBg)}"/>`);
  parts.push(`<rect x="0" y="${footerY.toFixed(1)}" width="${(w * 0.5).toFixed(1)}" height="4" fill="${esc(pal.accent)}"/>`);
  parts.push(`<rect x="${(w * 0.5).toFixed(1)}" y="${footerY.toFixed(1)}" width="${(w * 0.5).toFixed(1)}" height="4" fill="${esc(pal.secondary)}"/>`);
  const fLabel = footerText || branding.brandName || branding.brandHandle;
  parts.push(`<text x="${(w / 2).toFixed(1)}" y="${(footerY + footerH * 0.65).toFixed(1)}" font-size="${Math.max(15, 20 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.footerInk)}" text-anchor="middle" letter-spacing="1.8" font-family="Segoe UI, sans-serif">${esc(fLabel)}</text>`);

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
  const titleFontAttr = vibe.serifTitle ? `font-family="Georgia, 'Times New Roman', serif"` : '';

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
    const pillW = Math.min(310 * s, Math.max(156 * s, badgeTag.length * 11.4 * s + 34 * s));
    parts.push(`<rect x="${(w - padX - pillW).toFixed(1)}" y="${(chrome.topY - 4 * s).toFixed(1)}" width="${pillW.toFixed(1)}" height="${(28 * s).toFixed(1)}" rx="${isCentered ? 5 : 14}" fill="${esc(pal.surfaceBg)}" fill-opacity="0.85" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.2"/>`);
    parts.push(`<text x="${(w - padX - pillW / 2).toFixed(1)}" y="${(chrome.topY + 15 * s).toFixed(1)}" font-size="${Math.max(12, 14.5 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" text-anchor="middle" letter-spacing="1.1" font-family="Segoe UI, sans-serif">${esc(badgeTag)}</text>`);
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

  parts.push(`<text x="${padX.toFixed(1)}" y="${curY.toFixed(1)}" font-size="${Math.max(16, 21 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" letter-spacing="1.6" font-family="Segoe UI, sans-serif">${esc(slide.eyebrow || payload.keywordName.toUpperCase())}</text>`);
  const tSize = Math.max(30, 48 * s);
  curY += tSize * 0.96 + 10 * s;

  const tLines = wrapLines(slide.title, Math.max(16, usableW / (tSize * 0.56)), 2);
  parts.push(tspans(tLines, padX, curY, tSize * 1.12, tSize, pal.inkStrong, 900));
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
      parts.push(`<text x="${padX.toFixed(1)}" y="${(ry + 22 * s).toFixed(1)}" font-size="${Math.max(17, 23 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.ink)}" font-family="Segoe UI, sans-serif">${esc(b.label)}</text>`);
      parts.push(`<text x="${(w - padX).toFixed(1)}" y="${(ry + 22 * s).toFixed(1)}" font-size="${Math.max(17, 23 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" text-anchor="end" font-family="Segoe UI, sans-serif">${esc(b.display)}</text>`);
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
        parts.push(`<rect x="${cx.toFixed(1)}" y="${curY.toFixed(1)}" width="${cw.toFixed(1)}" height="${remH.toFixed(1)}" rx="18" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="2"/>`);
        parts.push(`<rect x="${cx.toFixed(1)}" y="${curY.toFixed(1)}" width="${cw.toFixed(1)}" height="8" rx="4" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(cx + 22 * s).toFixed(1)}" y="${(curY + 46 * s).toFixed(1)}" font-size="${Math.max(20, 27 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" font-family="Segoe UI, sans-serif">${esc(data.heading)}</text>`);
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
        parts.push(`<rect x="${padX.toFixed(1)}" y="${ry.toFixed(1)}" width="${usableW.toFixed(1)}" height="${ch.toFixed(1)}" rx="18" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="2"/>`);
        parts.push(`<text x="${(padX + 24 * s).toFixed(1)}" y="${(ry + 42 * s).toFixed(1)}" font-size="${Math.max(20, 27 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" font-family="Segoe UI, sans-serif">${esc(data.heading)}</text>`);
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
    parts.push(`<rect x="${padX.toFixed(1)}" y="${curY.toFixed(1)}" width="${usableW.toFixed(1)}" height="${boxH.toFixed(1)}" rx="20" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.accent)}" stroke-width="2.5"/>`);
    parts.push(`<text x="${(w / 2).toFixed(1)}" y="${(curY + boxH * 0.48).toFixed(1)}" font-size="${Math.max(48, 82 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" text-anchor="middle" font-family="Segoe UI, sans-serif">${esc(slide.heroValue)}</text>`);
    const hl = wrapLines(slide.heroLabel || '', 38, 2);
    parts.push(tspans(hl, w / 2, curY + boxH * 0.72, 30 * s, Math.max(19, 25 * s), pal.body, 600, 'middle'));
    const items = (slide.items || []).slice(0, 3);
    if (items.length) {
      const iy = curY + boxH + 26 * s;
      const cw = usableW / items.length;
      items.forEach((it, idx) => {
        const ix = padX + idx * cw;
        parts.push(`<text x="${(ix + 10 * s).toFixed(1)}" y="${(iy + 26 * s).toFixed(1)}" font-size="${Math.max(18, 24 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.inkStrong)}" font-family="Segoe UI, sans-serif">${esc(it.title)}</text>`);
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
        parts.push(`<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="18" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="2"/>`);
        parts.push(`<text x="${(bx + 20 * s).toFixed(1)}" y="${(by + 44 * s).toFixed(1)}" font-size="${Math.max(24, 34 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="Segoe UI, sans-serif">${esc(it.code || `0${idx + 1}`)}</text>`);
        parts.push(`<text x="${(bx + 20 * s).toFixed(1)}" y="${(by + 82 * s).toFixed(1)}" font-size="${Math.max(19, 26 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.inkStrong)}" font-family="Segoe UI, sans-serif">${esc(it.title)}</text>`);
        const bl = wrapLines(it.body, (cw - 40 * s) / (22 * s * 0.54), 3);
        parts.push(tspans(bl, bx + 20 * s, by + 116 * s, 28 * s, Math.max(17, 22 * s), pal.body, 500));
      });
    } else {
      const rowH = remH / Math.max(1, items.length);
      items.forEach((it, idx) => {
        const ry = curY + idx * rowH;
        if (idx > 0) {
          parts.push(`<line x1="${padX.toFixed(1)}" y1="${ry.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${ry.toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
        }
        parts.push(`<text x="${padX.toFixed(1)}" y="${(ry + 48 * s).toFixed(1)}" font-size="${Math.max(26, 42 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="Segoe UI, sans-serif">${esc(it.code || `0${idx + 1}`)}</text>`);
        const tx = padX + 78 * s;
        parts.push(`<text x="${tx.toFixed(1)}" y="${(ry + 38 * s).toFixed(1)}" font-size="${Math.max(20, 27 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.inkStrong)}" font-family="Segoe UI, sans-serif">${esc(it.title)}</text>`);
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

  parts.push(`<text x="${padX.toFixed(1)}" y="${curY.toFixed(1)}" font-size="${Math.max(16, 21 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" letter-spacing="1.6" font-family="Segoe UI, sans-serif">${esc(cl.eyebrow)}</text>`);
  const tSz = Math.max(32, 52 * s);
  curY += tSz * 0.98 + 10 * s;

  const tLines = wrapLines(cl.title, usableW / (tSz * 0.56), 2);
  parts.push(tspans(tLines, padX, curY, tSz * 1.12, tSz, pal.inkStrong, 900));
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

  const tSz = Math.max(28, 42 * s);
  const subSz = Math.max(16, 21 * s);
  curY += tSz * 0.92;
  const tLines = wrapLines(info.title || payload.topic, usableW / (tSz * 0.56), 2);
  parts.push(tspans(tLines, padX, curY, tSz * 1.12, tSz, pal.inkStrong, 900));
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
    parts.push(`<text x="${(padX + 20 * s).toFixed(1)}" y="${(curY + topH * 0.48).toFixed(1)}" font-size="${Math.max(30, 46 * s).toFixed(1)}" font-weight="900" fill="${esc(bentoInk)}" font-family="Segoe UI, sans-serif">${esc(info.heroMetric.value)}</text>`);
    const hl = wrapLines(info.heroMetric.label, (leftW - 40 * s) / (19 * s * 0.53), 2);
    parts.push(tspans(hl, padX + 20 * s, curY + topH * 0.72, 23 * s, Math.max(15, 19 * s), bentoInk, 600));

    parts.push(`<rect x="${(padX + leftW + gap).toFixed(1)}" y="${curY.toFixed(1)}" width="${rightW.toFixed(1)}" height="${topH.toFixed(1)}" rx="16" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="2"/>`);
    parts.push(renderMotifDiagram(info.visualType, padX + leftW + gap + 10 * s, curY + 10 * s, rightW - 20 * s, topH - 20 * s, pal));

    const midY = curY + topH + gap;
    const cw = (usableW - gap) / 2;
    const ch = (midH - gap) / 2;
    pillars.forEach((p, idx) => {
      const bx = padX + (idx % 2) * (cw + gap);
      const by = midY + Math.floor(idx / 2) * (ch + gap);
      parts.push(`<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="14" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.5"/>`);
      parts.push(`<text x="${(bx + 16 * s).toFixed(1)}" y="${(by + 32 * s).toFixed(1)}" font-size="${Math.max(16, 21 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="Segoe UI, sans-serif">${esc(p.title)}</text>`);
      const pl = wrapLines(p.body, (cw - 32 * s) / (18 * s * 0.54), 2);
      parts.push(tspans(pl, bx + 16 * s, by + 62 * s, 23 * s, Math.max(15, 18 * s), pal.body, 500));
    });

    const lowY = midY + midH + gap;
    parts.push(`<rect x="${padX.toFixed(1)}" y="${lowY.toFixed(1)}" width="${usableW.toFixed(1)}" height="${lowH.toFixed(1)}" rx="14" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.5"/>`);
    const bw = usableW / Math.max(1, bars.length);
    bars.forEach((b, idx) => {
      const bx = padX + idx * bw + 14 * s;
      parts.push(`<text x="${bx.toFixed(1)}" y="${(lowY + lowH * 0.42).toFixed(1)}" font-size="${Math.max(17, 23 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.inkStrong)}" font-family="Segoe UI, sans-serif">${esc(b.display)}</text>`);
      const bl = wrapLines(b.label, (bw - 24 * s) / (16 * s * 0.54), 2);
      parts.push(tspans(bl, bx, lowY + lowH * 0.66, 20 * s, Math.max(13, 16 * s), pal.muted, 600));
    });
  } else if (isLand || variantKey === 'split') {
    const leftW = usableW * (isLand ? 0.44 : 0.46);
    const rightW = usableW - leftW - gap;
    parts.push(`<rect x="${padX.toFixed(1)}" y="${curY.toFixed(1)}" width="${leftW.toFixed(1)}" height="${bodyH.toFixed(1)}" rx="18" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.accent)}" stroke-width="2"/>`);
    parts.push(`<text x="${(padX + 20 * s).toFixed(1)}" y="${(curY + 54 * s).toFixed(1)}" font-size="${Math.max(32, 50 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="Segoe UI, sans-serif">${esc(info.heroMetric.value)}</text>`);
    const hl = wrapLines(info.heroMetric.label, (leftW - 40 * s) / (19 * s * 0.53), 3);
    parts.push(tspans(hl, padX + 20 * s, curY + 88 * s, 25 * s, Math.max(16, 19 * s), pal.body, 600));
    parts.push(renderMotifDiagram(info.visualType, padX + 14 * s, curY + bodyH * 0.44, leftW - 28 * s, bodyH * 0.5, pal));

    const rx = padX + leftW + gap;
    const rowH = bodyH / Math.max(1, pillars.length);
    pillars.forEach((p, idx) => {
      const ry = curY + idx * rowH;
      parts.push(`<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${rightW.toFixed(1)}" height="${(rowH - 10 * s).toFixed(1)}" rx="14" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.5"/>`);
      parts.push(`<text x="${(rx + 18 * s).toFixed(1)}" y="${(ry + 34 * s).toFixed(1)}" font-size="${Math.max(17, 22 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.inkStrong)}" font-family="Segoe UI, sans-serif">${esc(p.code)} · ${esc(p.title)}</text>`);
      const pl = wrapLines(p.body, (rightW - 36 * s) / (18 * s * 0.53), 2);
      parts.push(tspans(pl, rx + 18 * s, ry + 62 * s, 23 * s, Math.max(15, 18 * s), pal.body, 500));
    });
  } else {
    const heroH = bodyH * 0.25;
    parts.push(`<rect x="${padX.toFixed(1)}" y="${curY.toFixed(1)}" width="${usableW.toFixed(1)}" height="${heroH.toFixed(1)}" rx="18" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.accent)}" stroke-width="2"/>`);
    parts.push(`<text x="${(padX + 24 * s).toFixed(1)}" y="${(curY + heroH * 0.48).toFixed(1)}" font-size="${Math.max(36, 56 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="Segoe UI, sans-serif">${esc(info.heroMetric.value)}</text>`);
    const hl = wrapLines(info.heroMetric.label, 38, 2);
    parts.push(tspans(hl, padX + 24 * s, curY + heroH * 0.76, 25 * s, Math.max(17, 21 * s), pal.body, 600));

    const midY = curY + heroH + gap;
    const midH = bodyH * 0.44;
    const rowH = midH / Math.max(1, pillars.length);
    pillars.forEach((p, idx) => {
      const ry = midY + idx * rowH;
      if (idx > 0) parts.push(`<line x1="${padX.toFixed(1)}" y1="${ry.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${ry.toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);
      parts.push(`<text x="${padX.toFixed(1)}" y="${(ry + 34 * s).toFixed(1)}" font-size="${Math.max(20, 26 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="Segoe UI, sans-serif">${esc(p.code || `0${idx + 1}`)}</text>`);
      parts.push(`<text x="${(padX + 58 * s).toFixed(1)}" y="${(ry + 30 * s).toFixed(1)}" font-size="${Math.max(18, 23 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.inkStrong)}" font-family="Segoe UI, sans-serif">${esc(p.title)}</text>`);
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
      parts.push(`<text x="${padX.toFixed(1)}" y="${(by + 18 * s).toFixed(1)}" font-size="${Math.max(15, 19 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.ink)}" font-family="Segoe UI, sans-serif">${esc(b.label)}</text>`);
      parts.push(`<text x="${(w - padX).toFixed(1)}" y="${(by + 18 * s).toFixed(1)}" font-size="${Math.max(15, 19 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" text-anchor="end" font-family="Segoe UI, sans-serif">${esc(b.display)}</text>`);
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
