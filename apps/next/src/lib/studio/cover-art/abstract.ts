import type { KeywordSlug, StudioPayload } from '@/types/studio';
import type { ResolvedThemeTokens } from '../themes';

import type { Pal, CoverComposition } from './vibe';
import { esc } from './shared';
import type { CoverArtVariant, ArtCtx } from './shared';
import { renderMastheadKeywordArt } from './masthead';
import { renderMonographKeywordArt } from './monograph';
import { renderBlueprintKeywordArt } from './blueprint';

export function renderCoverAbstractArt(opts: {
  slug?: KeywordSlug | string;
  composition: CoverComposition;
  variant?: CoverArtVariant;
  x: number;
  y: number;
  w: number;
  h: number;
  pal: Pal;
  s: number;
  opacity?: number;
}): string {
  const { slug = 'explainer', variant = 'classic', x, y, w, h, pal, s, opacity = 1 } = opts;
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const bw = Math.max(60, Math.min(w * 0.88, 520 * s));
  const bh = Math.max(60, Math.min(h * 0.88, 340 * s));
  const bx = cx - bw * 0.5;
  const by = cy - bh * 0.5;
  const u = Math.min(bw, bh);
  const gold = pal.gold || pal.accent;
  const shapes: string[] = [];

  const rc = (rx: number, ry: number, rw: number, rh: number, fill = pal.surfaceBg, stroke = pal.surfaceBorder, sw = 2, r = 12, op = 1) =>
    `<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${Math.max(1, rw).toFixed(1)}" height="${Math.max(1, rh).toFixed(1)}" rx="${r}" fill="${esc(fill)}" fill-opacity="${op}" stroke="${stroke === 'none' ? 'none' : esc(stroke)}" stroke-width="${stroke === 'none' ? 0 : sw}"/>`;
  const cr = (ccx: number, ccy: number, rad: number, fill = pal.accent, stroke = 'none', sw = 0, op = 1) =>
    `<circle cx="${ccx.toFixed(1)}" cy="${ccy.toFixed(1)}" r="${Math.max(1, rad).toFixed(1)}" fill="${fill === 'none' ? 'none' : esc(fill)}" fill-opacity="${fill === 'none' ? 1 : op}" stroke="${stroke === 'none' ? 'none' : esc(stroke)}" stroke-width="${sw}"/>`;
  const ln = (x1: number, y1: number, x2: number, y2: number, stroke = pal.accent, sw = 4, op = 1, dash = '') =>
    `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${esc(stroke)}" stroke-opacity="${op}" stroke-width="${sw}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const gl = (txtStr: string, tx: number, ty: number, sz: number, fill = pal.accent, op = 1, serif = false) =>
    `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-size="${sz.toFixed(1)}" font-weight="900" fill="${esc(fill)}" fill-opacity="${op}" text-anchor="middle" font-family="${serif ? 'Georgia, serif' : 'Segoe UI, sans-serif'}">${esc(txtStr)}</text>`;
  const pg = (pts: Array<[number, number]>, fill = pal.accent, stroke = 'none', sw = 0, op = 1) =>
    `<polygon points="${pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ')}" fill="${fill === 'none' ? 'none' : esc(fill)}" fill-opacity="${op}" stroke="${stroke === 'none' ? 'none' : esc(stroke)}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  const pl = (pts: Array<[number, number]>, stroke = pal.accent, sw = 4, op = 1, dash = '') =>
    `<polyline points="${pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ')}" fill="none" stroke="${esc(stroke)}" stroke-opacity="${op}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;

  if (variant !== 'classic') {
    const ctx: ArtCtx = { cx, cy, bw, bh, bx, by, u, s, pal, gold, rc, cr, ln, gl, pg, pl };
    const altShapes =
      variant === 'masthead'
        ? renderMastheadKeywordArt(slug, ctx)
        : variant === 'monograph'
        ? renderMonographKeywordArt(slug, ctx)
        : renderBlueprintKeywordArt(slug, ctx);
    const out = altShapes.join('');
    return opacity < 1 ? `<g opacity="${opacity.toFixed(2)}">${out}</g>` : out;
  }

  switch (slug) {
    case 'explainer': {
      // Cascading open chapter sheets + crisp multi-tone bookmark tabs
      [0, 1, 2].forEach((i) => {
        const px = bx + i * bw * 0.08;
        const py = by + i * bh * 0.09;
        const pw = bw * 0.78;
        const ph = bh * 0.78;
        const isFront = i === 2;
        const sheetStroke = isFront ? pal.accent : (i === 1 ? gold : pal.secondary);
        shapes.push(rc(px, py, pw, ph, isFront ? pal.surfaceBg : pal.canvasBgAlt || pal.surfaceBg, sheetStroke, isFront ? 2.6 : 2.0, 16, isFront ? 0.97 : 0.78));
        if (isFront) {
          shapes.push(rc(px + pw - 22 * s, py + 22 * s, 32 * s, 42 * s, pal.accent, 'none', 0, 8, 0.96));
          shapes.push(rc(px + pw - 22 * s, py + 72 * s, 32 * s, 34 * s, gold, 'none', 0, 8, 0.94));
          shapes.push(rc(px + 24 * s, py + 28 * s, pw * 0.44, 12 * s, pal.accent, 'none', 0, 6, 0.9));
          shapes.push(rc(px + 24 * s + pw * 0.48, py + 28 * s, pw * 0.2, 12 * s, gold, 'none', 0, 6, 0.88));
          shapes.push(rc(px + 24 * s, py + 56 * s, pw * 0.68, 9 * s, pal.hairline, 'none', 0, 4, 0.9));
          shapes.push(rc(px + 24 * s, py + 76 * s, pw * 0.56, 9 * s, pal.secondary, 'none', 0, 4, 0.72));
        }
      });
      break;
    }
    case 'what-is-this': {
      // Lexicon editorial square brackets [  core  ]
      const k = bw * 0.12;
      const m = bh * 0.16;
      const pathAttr = `fill="none" stroke="${esc(pal.accent)}" stroke-width="${(6 * s).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"`;
      shapes.push(`<polyline points="${(bx + k * 1.5).toFixed(1)},${(by + m).toFixed(1)} ${(bx + k * 0.5).toFixed(1)},${(by + m).toFixed(1)} ${(bx + k * 0.5).toFixed(1)},${(by + bh - m).toFixed(1)} ${(bx + k * 1.5).toFixed(1)},${(by + bh - m).toFixed(1)}" ${pathAttr}/>`);
      shapes.push(`<polyline points="${(bx + bw - k * 1.5).toFixed(1)},${(by + m).toFixed(1)} ${(bx + bw - k * 0.5).toFixed(1)},${(by + m).toFixed(1)} ${(bx + bw - k * 0.5).toFixed(1)},${(by + bh - m).toFixed(1)} ${(bx + bw - k * 1.5).toFixed(1)},${(by + bh - m).toFixed(1)}" ${pathAttr}/>`);
      shapes.push(cr(cx, cy - u * 0.08, u * 0.22, pal.secondary, 'none', 0, 0.22));
      shapes.push(cr(cx, cy - u * 0.08, u * 0.11, pal.accent, 'none', 0, 0.92));
      shapes.push(rc(cx - bw * 0.24, cy + u * 0.24, bw * 0.48, 8 * s, pal.inkStrong, 'none', 0, 4, 0.75));
      break;
    }
    case 'how-it-works': {
      // 3-node stepped mechanism chain
      const r = u * 0.13;
      const yMid = cy;
      const xs = [bx + bw * 0.16, cx, bx + bw * 0.84];
      shapes.push(ln(xs[0], yMid, xs[2], yMid, pal.secondary, 4 * s, 0.45, '8 8'));
      xs.forEach((nx, i) => {
        const col = i === 1 ? pal.accent : i === 2 ? gold : pal.secondary;
        shapes.push(cr(nx, yMid, r * 1.42, col, 'none', 0, 0.16));
        shapes.push(cr(nx, yMid, r, i === 1 ? pal.accent : pal.surfaceBg, col, 3 * s, 1));
        shapes.push(cr(nx, yMid, r * 0.38, i === 1 ? '#FFFFFF' : col, 'none', 0, 0.95));
      });
      break;
    }
    case 'simplified': {
      // Converging clarity funnel: 3 steps tapering down to one crisp core orb
      [0.86, 0.62, 0.38].forEach((wf, idx) => {
        const rw = bw * wf;
        const ry = by + bh * (0.14 + idx * 0.22);
        shapes.push(rc(cx - rw / 2, ry, rw, 20 * s, idx === 2 ? pal.accent : pal.secondary, 'none', 0, 10, 0.28 + idx * 0.28));
      });
      shapes.push(cr(cx, by + bh * 0.84, 16 * s, pal.accent, 'none', 0, 0.96));
      break;
    }
    case 'knowledge': {
      // Classic open twin-page book silhouette
      const pw = bw * 0.42;
      const ph = bh * 0.72;
      const top = by + bh * 0.14;
      shapes.push(rc(cx - pw - 4 * s, top, pw, ph, pal.surfaceBg, pal.accent, 2.2, 10, 0.92));
      shapes.push(rc(cx + 4 * s, top, pw, ph, pal.surfaceBg, pal.accent, 2.2, 10, 0.92));
      shapes.push(ln(cx, top - 6 * s, cx, top + ph + 6 * s, pal.accent, 3 * s, 0.8));
      [0.24, 0.42, 0.6].forEach((f) => {
        shapes.push(ln(cx - pw + 18 * s, top + ph * f, cx - 18 * s, top + ph * f, pal.ink, 3 * s, 0.3));
        shapes.push(ln(cx + 18 * s, top + ph * f, cx + pw - 18 * s, top + ph * f, pal.ink, 3 * s, 0.3));
      });
      break;
    }
    case 'glossary': {
      // A-Z stacked lexicon index cards with color edge tabs
      [0, 1, 2].forEach((i) => {
        const ry = by + bh * (0.16 + i * 0.24);
        const rw = bw * 0.84;
        shapes.push(rc(cx - rw / 2, ry, rw, bh * 0.18, pal.surfaceBg, pal.surfaceBorder, 1.5, 10, 0.94));
        shapes.push(rc(cx + rw / 2 - 46 * s, ry + 6 * s, 38 * s, bh * 0.18 - 12 * s, i === 0 ? pal.accent : i === 1 ? pal.secondary : gold, 'none', 0, 6, 0.88));
        shapes.push(ln(cx - rw / 2 + 18 * s, ry + bh * 0.09, cx + rw * 0.16, ry + bh * 0.09, pal.ink, 4 * s, 0.35));
      });
      break;
    }
    case 'faq': {
      // Dual Q&A speech dialogue plates + bold '?'
      const cw = bw * 0.58;
      const ch = bh * 0.46;
      shapes.push(rc(bx + bw * 0.06, by + bh * 0.1, cw, ch, pal.accent, 'none', 0, 18, 0.92));
      shapes.push(gl('?', bx + bw * 0.06 + cw * 0.5, by + bh * 0.1 + ch * 0.7, ch * 0.68, '#FFFFFF', 0.96));
      shapes.push(rc(bx + bw * 0.36, by + bh * 0.46, cw, ch, pal.surfaceBg, pal.secondary, 2.5, 18, 0.96));
      shapes.push(ln(bx + bw * 0.44, by + bh * 0.65, bx + bw * 0.84, by + bh * 0.65, pal.secondary, 5 * s, 0.8));
      shapes.push(ln(bx + bw * 0.44, by + bh * 0.76, bx + bw * 0.72, by + bh * 0.76, pal.ink, 4 * s, 0.35));
      break;
    }
    case 'cheat-sheet': {
      // Perforated 2x2 quick-reference blueprint sheet
      shapes.push(`<rect x="${(bx + 12 * s).toFixed(1)}" y="${(by + 12 * s).toFixed(1)}" width="${(bw - 24 * s).toFixed(1)}" height="${(bh - 24 * s).toFixed(1)}" rx="16" fill="${esc(pal.surfaceBg)}" fill-opacity="0.9" stroke="${esc(pal.accent)}" stroke-width="2.2" stroke-dasharray="10 6"/>`);
      const cw = (bw - 64 * s) * 0.5;
      const ch = (bh - 64 * s) * 0.5;
      [0, 1, 2, 3].forEach((i) => {
        const qx = bx + 26 * s + (i % 2) * (cw + 12 * s);
        const qy = by + 26 * s + Math.floor(i / 2) * (ch + 12 * s);
        shapes.push(rc(qx, qy, cw, ch, i === 0 ? pal.accent : pal.canvasBgAlt || pal.surfaceBg, pal.surfaceBorder, 1.4, 10, i === 0 ? 0.86 : 0.9));
      });
      break;
    }
    case 'data': {
      // Minimal ascending bar chart silhouette + axis rule (no numbers)
      const baseY = by + bh * 0.84;
      const leftX = bx + bw * 0.12;
      const bWidth = (bw * 0.72) / 5.4;
      const gapX = bWidth * 0.42;
      shapes.push(ln(leftX, by + bh * 0.16, leftX, baseY, pal.ink, 3 * s, 0.45));
      shapes.push(ln(leftX, baseY, bx + bw * 0.88, baseY, pal.ink, 3 * s, 0.45));
      [0.36, 0.62, 0.88, 0.54].forEach((hf, idx) => {
        const barH = bh * 0.62 * hf;
        const rx = leftX + 20 * s + idx * (bWidth + gapX);
        shapes.push(rc(rx, baseY - barH, bWidth, barH, idx === 2 ? pal.accent : pal.secondary, 'none', 0, 8, idx === 2 ? 0.94 : 0.65));
      });
      break;
    }
    case 'statistics': {
      // 5x3 proportional survey matrix waffle grid
      const cols = 5;
      const rows = 3;
      const cell = Math.min((bw * 0.78) / cols, (bh * 0.78) / rows) * 0.74;
      const gap = cell * 0.35;
      const gx0 = cx - (cols * cell + (cols - 1) * gap) * 0.5;
      const gy0 = cy - (rows * cell + (rows - 1) * gap) * 0.5;
      let k = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const hit = k < 9;
          shapes.push(rc(gx0 + c * (cell + gap), gy0 + r * (cell + gap), cell, cell, hit ? (k < 5 ? pal.accent : pal.secondary) : pal.surfaceBg, pal.surfaceBorder, 1.4, 8, hit ? 0.9 : 0.85));
          k++;
        }
      }
      break;
    }
    case 'analytical': {
      // Precision crosshair + causal converging nodes
      shapes.push(ln(cx, by + 12 * s, cx, by + bh - 12 * s, pal.accent, 2 * s, 0.35, '6 6'));
      shapes.push(ln(bx + 16 * s, cy, bx + bw - 16 * s, cy, pal.accent, 2 * s, 0.35, '6 6'));
      const lx = bx + bw * 0.18;
      const rx = bx + bw * 0.82;
      [0.24, 0.5, 0.76].forEach((yf, idx) => {
        const ty = by + bh * yf;
        shapes.push(ln(lx, cy, rx, ty, idx === 0 ? pal.accent : pal.secondary, 3.5 * s, 0.75));
        shapes.push(cr(rx, ty, 11 * s, idx === 0 ? pal.accent : pal.secondary, 'none', 0, 0.92));
      });
      shapes.push(cr(lx, cy, 18 * s, pal.accent, pal.surfaceBg, 3 * s, 1));
      break;
    }
    case 'facts': {
      // Verification seal medallion + bold polyline checkmark
      shapes.push(cr(cx, cy, u * 0.42, pal.secondary, 'none', 0, 0.14));
      shapes.push(cr(cx, cy, u * 0.33, pal.surfaceBg, pal.secondary, 3.5 * s, 0.96));
      shapes.push(`<polyline points="${(cx - u * 0.14).toFixed(1)},${(cy + u * 0.01).toFixed(1)} ${(cx - u * 0.03).toFixed(1)},${(cy + u * 0.13).toFixed(1)} ${(cx + u * 0.16).toFixed(1)},${(cy - u * 0.12).toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-width="${(7.5 * s).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`);
      break;
    }
    case 'myth-vs-fact': {
      // Two stark contrast verdict slabs: '✕' Myth vs '✓' Fact (zero circles!)
      const cw = (bw - 28 * s) * 0.48;
      const ch = bh * 0.68;
      const ty = cy - ch * 0.5;
      const lx = cx - cw - 12 * s;
      const rx = cx + 12 * s;
      shapes.push(rc(lx, ty, cw, ch, '#DC2626', 'none', 0, 16, 0.16));
      shapes.push(ln(lx + cw * 0.32, ty + ch * 0.32, lx + cw * 0.68, ty + ch * 0.68, '#DC2626', 6 * s, 0.85));
      shapes.push(ln(lx + cw * 0.68, ty + ch * 0.32, lx + cw * 0.32, ty + ch * 0.68, '#DC2626', 6 * s, 0.85));
      shapes.push(rc(rx, ty, cw, ch, '#059669', 'none', 0, 16, 0.22));
      shapes.push(`<polyline points="${(rx + cw * 0.28).toFixed(1)},${(cy + 2 * s).toFixed(1)} ${(rx + cw * 0.44).toFixed(1)},${(cy + 18 * s).toFixed(1)} ${(rx + cw * 0.74).toFixed(1)},${(cy - 18 * s).toFixed(1)}" fill="none" stroke="#059669" stroke-width="${(6.5 * s).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`);
      break;
    }
    case 'fact-check': {
      // Inspecting magnifying lens over verified statement strip
      shapes.push(rc(bx + bw * 0.08, cy - 22 * s, bw * 0.72, 44 * s, pal.surfaceBg, pal.surfaceBorder, 2, 12, 0.92));
      shapes.push(cr(cx - bw * 0.06, cy, u * 0.3, pal.accent, 'none', 0, 0.14));
      shapes.push(cr(cx - bw * 0.06, cy, u * 0.3, 'none', pal.accent, 5 * s, 0.95));
      shapes.push(ln(cx - bw * 0.06 + u * 0.21, cy + u * 0.21, cx + u * 0.34, cy + u * 0.42, pal.accent, 9 * s, 0.95));
      break;
    }
    case 'one-number-decoded': {
      // Optical prism splitting 1 core beam into 3 decoded rays
      const px = cx - bw * 0.06;
      const d = u * 0.32;
      shapes.push(ln(bx + 14 * s, cy, px - d * 0.5, cy, pal.accent, 6 * s, 0.9));
      shapes.push(`<polygon points="${px.toFixed(1)},${(cy - d).toFixed(1)} ${(px + d * 0.85).toFixed(1)},${(cy + d * 0.65).toFixed(1)} ${(px - d * 0.85).toFixed(1)},${(cy + d * 0.65).toFixed(1)}" fill="${esc(pal.surfaceBg)}" fill-opacity="0.92" stroke="${esc(pal.accent)}" stroke-width="${(3 * s).toFixed(1)}"/>`);
      [-0.28, 0, 0.28].forEach((dy, idx) => {
        shapes.push(ln(px + d * 0.45, cy + dy * d * 0.4, bx + bw - 16 * s, cy + dy * bh * 0.88, idx === 0 ? pal.accent : idx === 1 ? pal.secondary : gold, 4.5 * s, 0.9));
      });
      break;
    }
    case 'paradox': {
      // Two stark opposing arrow blocks locked in symmetrical tension
      const aw = bw * 0.64;
      const ah = 28 * s;
      const yTop = cy - bh * 0.2;
      const yBot = cy + bh * 0.2;
      shapes.push(ln(cx - aw * 0.45, yTop, cx + aw * 0.45, yTop, pal.accent, ah * 0.45, 0.9));
      shapes.push(`<polygon points="${(cx - aw * 0.55).toFixed(1)},${yTop.toFixed(1)} ${(cx - aw * 0.32).toFixed(1)},${(yTop - 22 * s).toFixed(1)} ${(cx - aw * 0.32).toFixed(1)},${(yTop + 22 * s).toFixed(1)}" fill="${esc(pal.accent)}"/>`);
      shapes.push(ln(cx - aw * 0.45, yBot, cx + aw * 0.45, yBot, pal.secondary, ah * 0.45, 0.9));
      shapes.push(`<polygon points="${(cx + aw * 0.55).toFixed(1)},${yBot.toFixed(1)} ${(cx + aw * 0.32).toFixed(1)},${(yBot - 22 * s).toFixed(1)} ${(cx + aw * 0.32).toFixed(1)},${(yBot + 22 * s).toFixed(1)}" fill="${esc(pal.secondary)}"/>`);
      shapes.push(ln(cx, by + bh * 0.14, cx, by + bh * 0.86, pal.hairline, 2 * s, 0.65, '6 6'));
      break;
    }
    case 'ranking-top-n': {
      // Classic 3-tier asymmetric winner podium (#2, #1 peak, #3)
      const pw = bw * 0.24;
      const gap = bw * 0.04;
      const sx = cx - (pw * 3 + gap * 2) * 0.5;
      const baseY = by + bh * 0.86;
      [
        { hFrac: 0.52, col: pal.secondary, op: 0.72 },
        { hFrac: 0.78, col: pal.accent, op: 0.96 },
        { hFrac: 0.38, col: pal.surfaceBg, op: 0.94 },
      ].forEach((b, i) => {
        const ph = bh * b.hFrac;
        const px = sx + i * (pw + gap);
        shapes.push(rc(px, baseY - ph, pw, ph, b.col, pal.surfaceBorder, 1.8, 12, b.op));
        if (i === 1) {
          shapes.push(cr(px + pw * 0.5, baseY - ph - 22 * s, 11 * s, gold, 'none', 0, 0.96));
        }
      });
      break;
    }
    case 'comparison': {
      // Twin tall side-by-side vertical cards connected by balance beam (no wedding rings!)
      const cw = bw * 0.36;
      const ch = bh * 0.68;
      const top = by + bh * 0.22;
      shapes.push(rc(cx - cw - 16 * s, top, cw, ch, pal.surfaceBg, pal.accent, 2.5, 14, 0.95));
      shapes.push(rc(cx + 16 * s, top, cw, ch, pal.surfaceBg, pal.secondary, 2.5, 14, 0.95));
      shapes.push(ln(cx - cw * 0.7, top - 16 * s, cx + cw * 0.7, top - 16 * s, pal.inkStrong, 4 * s, 0.75));
      shapes.push(cr(cx, top - 16 * s, 8 * s, gold, 'none', 0, 1));
      shapes.push(rc(cx - cw - 2 * s, top + 20 * s, cw - 28 * s, 10 * s, pal.accent, 'none', 0, 5, 0.85));
      shapes.push(rc(cx + 30 * s, top + 20 * s, cw - 28 * s, 10 * s, pal.secondary, 'none', 0, 5, 0.85));
      break;
    }
    case 'timeline': {
      // Vertical chronology rail with 4 staggered left/right dated milestone bars
      const x1 = bx + bw * 0.14;
      const x2 = bx + bw * 0.86;
      shapes.push(ln(x1, cy, x2, cy, pal.accent, 4 * s, 0.85));
      [0, 0.33, 0.66, 1].forEach((f, idx) => {
        const mx = x1 + (x2 - x1) * f;
        const up = idx % 2 === 0;
        const tickY = up ? cy - 42 * s : cy + 42 * s;
        shapes.push(ln(mx, cy, mx, tickY, pal.secondary, 2.5 * s, 0.6));
        shapes.push(rc(mx - 28 * s, up ? tickY - 18 * s : tickY + 4 * s, 56 * s, 14 * s, idx === 3 ? pal.accent : pal.surfaceBg, pal.surfaceBorder, 1.4, 7, 0.92));
        shapes.push(cr(mx, cy, idx === 3 ? 13 * s : 9 * s, idx === 3 ? pal.accent : pal.secondary, pal.surfaceBg, 2.5 * s, 1));
      });
      break;
    }
    case 'before-after': {
      // Dashed wireframe ghost card -> transform arrow -> solid crisp block
      const cw = bw * 0.32;
      const ch = bh * 0.62;
      const ty = cy - ch * 0.5;
      shapes.push(`<rect x="${(bx + bw * 0.08).toFixed(1)}" y="${ty.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="14" fill="none" stroke="${esc(pal.muted)}" stroke-width="2.5" stroke-dasharray="9 6"/>`);
      shapes.push(ln(cx - 24 * s, cy, cx + 22 * s, cy, pal.accent, 5 * s, 0.95));
      shapes.push(`<polyline points="${(cx + 10 * s).toFixed(1)},${(cy - 12 * s).toFixed(1)} ${(cx + 24 * s).toFixed(1)},${cy.toFixed(1)} ${(cx + 10 * s).toFixed(1)},${(cy + 12 * s).toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="${(5 * s).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`);
      shapes.push(rc(bx + bw * 0.6, ty, cw, ch, pal.accent, 'none', 0, 14, 0.9));
      break;
    }
    case 'then-vs-now': {
      // Rising horizon contrast: small historical plinth -> tall surging modern column + trend slope
      const baseY = by + bh * 0.84;
      const lx = bx + bw * 0.18;
      const rx = bx + bw * 0.62;
      const cw = bw * 0.22;
      shapes.push(rc(lx, baseY - bh * 0.26, cw, bh * 0.26, pal.surfaceBg, pal.surfaceBorder, 2, 10, 0.88));
      shapes.push(rc(rx, baseY - bh * 0.72, cw, bh * 0.72, pal.accent, 'none', 0, 10, 0.92));
      shapes.push(ln(lx + cw * 0.5, baseY - bh * 0.34, rx + cw * 0.5, baseY - bh * 0.78, gold, 4.5 * s, 0.95));
      shapes.push(cr(rx + cw * 0.5, baseY - bh * 0.78, 9 * s, gold, 'none', 0, 1));
      break;
    }
    case 'roadmap': {
      // Sweeping multi-stage rising curve with glowing future beacon
      const x1 = bx + bw * 0.12;
      const y1 = by + bh * 0.78;
      const x2 = bx + bw * 0.88;
      const y2 = by + bh * 0.22;
      shapes.push(`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} C${(bx + bw * 0.44).toFixed(1)} ${y1.toFixed(1)} ${(bx + bw * 0.56).toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="${(5.5 * s).toFixed(1)}" stroke-linecap="round"/>`);
      [
        { px: x1, py: y1, r: 10 * s, col: pal.secondary },
        { px: cx, py: cy, r: 14 * s, col: pal.accent },
        { px: x2, py: y2, r: 16 * s, col: gold },
      ].forEach((pt) => {
        shapes.push(cr(pt.px, pt.py, pt.r * 1.6, pt.col, 'none', 0, 0.2));
        shapes.push(cr(pt.px, pt.py, pt.r, pt.col, 'none', 0, 1));
      });
      break;
    }
    case 'state-of-play': {
      // Live concentric radar sweep + center beacon dot
      [0.44, 0.3, 0.16].forEach((f, idx) => {
        shapes.push(cr(cx, cy, u * f, 'none', idx === 0 ? pal.secondary : pal.accent, 2 * s, 0.28 + idx * 0.2));
      });
      shapes.push(ln(cx, cy, cx + u * 0.32, cy - u * 0.26, pal.secondary, 4 * s, 0.9));
      shapes.push(cr(cx, cy, 10 * s, pal.accent, '#FFFFFF', 2 * s, 1));
      break;
    }
    case 'insights': {
      // Converging stacked analytical prism chevrons (>>> second-order depth)
      [0, 1, 2].forEach((i) => {
        const ox = bx + bw * (0.2 + i * 0.22);
        const hHalf = bh * 0.28;
        shapes.push(`<polyline points="${ox.toFixed(1)},${(cy - hHalf).toFixed(1)} ${(ox + bw * 0.16).toFixed(1)},${cy.toFixed(1)} ${ox.toFixed(1)},${(cy + hHalf).toFixed(1)}" fill="none" stroke="${esc(i === 2 ? pal.accent : pal.secondary)}" stroke-width="${(6 * s).toFixed(1)}" stroke-opacity="${0.4 + i * 0.28}" stroke-linecap="round" stroke-linejoin="round"/>`);
      });
      break;
    }
    case 'why-it-matters': {
      // Core radiating outward ripples into daily impact
      [0.42, 0.28, 0.16].forEach((f, i) => {
        shapes.push(cr(cx, cy, u * f, i === 2 ? pal.accent : 'none', pal.accent, 2.5 * s, i === 2 ? 0.95 : 0.25 + i * 0.22));
      });
      break;
    }
    case 'winners-losers': {
      // Contrasting Upward Winner Peak vs Downward Loser Wedge
      const uw = bw * 0.28;
      const uh = bh * 0.56;
      const lx = cx - bw * 0.24;
      const rx = cx + bw * 0.24;
      shapes.push(`<polygon points="${lx.toFixed(1)},${(cy - uh * 0.55).toFixed(1)} ${(lx + uw * 0.5).toFixed(1)},${(cy + uh * 0.35).toFixed(1)} ${(lx - uw * 0.5).toFixed(1)},${(cy + uh * 0.35).toFixed(1)}" fill="#059669" fill-opacity="0.88"/>`);
      shapes.push(`<polygon points="${(rx - uw * 0.5).toFixed(1)},${(cy - uh * 0.35).toFixed(1)} ${(rx + uw * 0.5).toFixed(1)},${(cy - uh * 0.35).toFixed(1)} ${rx.toFixed(1)},${(cy + uh * 0.55).toFixed(1)}" fill="#DC2626" fill-opacity="0.72"/>`);
      shapes.push(ln(cx - bw * 0.4, cy + 4 * s, cx + bw * 0.4, cy - 4 * s, pal.inkStrong, 3.5 * s, 0.55));
      break;
    }
    case 'case-study': {
      // Crisp Dossier File Folder with upper index tab & spine rules
      const fw = bw * 0.82;
      const fh = bh * 0.72;
      const fx = cx - fw * 0.5;
      const fy = cy - fh * 0.5 + 10 * s;
      shapes.push(`<path d="M${fx.toFixed(1)} ${(fy + 16 * s).toFixed(1)} L${fx.toFixed(1)} ${(fy - 14 * s).toFixed(1)} L${(fx + fw * 0.32).toFixed(1)} ${(fy - 14 * s).toFixed(1)} L${(fx + fw * 0.4).toFixed(1)} ${fy.toFixed(1)} L${(fx + fw).toFixed(1)} ${fy.toFixed(1)} L${(fx + fw).toFixed(1)} ${(fy + fh).toFixed(1)} L${fx.toFixed(1)} ${(fy + fh).toFixed(1)} Z" fill="${esc(pal.surfaceBg)}" fill-opacity="0.95" stroke="${esc(pal.accent)}" stroke-width="2.5"/>`);
      shapes.push(rc(fx + 22 * s, fy + 24 * s, fw * 0.35, 10 * s, pal.accent, 'none', 0, 5, 0.9));
      shapes.push(ln(fx + 22 * s, fy + 56 * s, fx + fw * 0.76, fy + 56 * s, pal.ink, 4 * s, 0.3));
      shapes.push(ln(fx + 22 * s, fy + 78 * s, fx + fw * 0.58, fy + 78 * s, pal.ink, 4 * s, 0.22));
      break;
    }
    case 'profile': {
      // Editorial institutional / person crest silhouette framed vertically
      const pw = bw * 0.58;
      const ph = bh * 0.84;
      shapes.push(rc(cx - pw * 0.5, cy - ph * 0.5, pw, ph, pal.surfaceBg, pal.accent, 2.5, 16, 0.95));
      shapes.push(cr(cx, cy - ph * 0.14, u * 0.15, pal.accent, 'none', 0, 0.88));
      shapes.push(`<path d="M${(cx - pw * 0.28).toFixed(1)} ${(cy + ph * 0.28).toFixed(1)} A${(pw * 0.28).toFixed(1)} ${(ph * 0.22).toFixed(1)} 0 0 1 ${(cx + pw * 0.28).toFixed(1)} ${(cy + ph * 0.28).toFixed(1)} Z" fill="${esc(pal.secondary)}" fill-opacity="0.72"/>`);
      break;
    }
    case 'quote': {
      // Monumental architectural quote marks anchoring attribution rules
      shapes.push(gl('“', cx - bw * 0.16, cy + u * 0.18, u * 0.82, pal.accent, 0.85, true));
      shapes.push(ln(cx - bw * 0.1, cy + u * 0.28, cx + bw * 0.32, cy + u * 0.28, pal.inkStrong, 5 * s, 0.65));
      shapes.push(ln(cx - bw * 0.1, cy + u * 0.38, cx + bw * 0.18, cy + u * 0.38, gold, 4 * s, 0.85));
      break;
    }
    case 'counterpoint': {
      // Stacked thesis stripes cleaved diagonally by sharp counter-argument slash
      [0.24, 0.42, 0.6, 0.78].forEach((f, i) => {
        shapes.push(rc(bx + bw * 0.12, by + bh * f - 7 * s, bw * 0.76, 14 * s, i % 2 === 0 ? pal.surfaceBg : pal.secondary, pal.surfaceBorder, 1.2, 7, 0.82));
      });
      shapes.push(ln(cx + bw * 0.22, by + bh * 0.1, cx - bw * 0.22, by + bh * 0.9, pal.accent, 10 * s, 0.96));
      break;
    }
    case 'deep-dive': {
      // Descending ocean-depth strata bands deepening progressively
      [0.18, 0.38, 0.58, 0.78].forEach((f, i) => {
        shapes.push(rc(bx + bw * (0.06 + i * 0.05), by + bh * f - 14 * s, bw * (0.88 - i * 0.1), 28 * s, pal.accent, 'none', 0, 12, 0.24 + i * 0.22));
      });
      break;
    }
    case 'policy-primer': {
      // Classical civic colonnade pediment + 3 pillars + foundation step
      const cw = bw * 0.78;
      const fx = cx - cw * 0.5;
      const top = by + bh * 0.12;
      const base = by + bh * 0.84;
      shapes.push(`<polygon points="${cx.toFixed(1)},${top.toFixed(1)} ${(fx + cw).toFixed(1)},${(top + bh * 0.22).toFixed(1)} ${fx.toFixed(1)},${(top + bh * 0.22).toFixed(1)}" fill="${esc(pal.accent)}" fill-opacity="0.85"/>`);
      [0.16, 0.45, 0.74].forEach((xf) => {
        shapes.push(rc(fx + cw * xf, top + bh * 0.24, cw * 0.1, bh * 0.44, pal.surfaceBg, pal.accent, 2, 4, 0.94));
      });
      shapes.push(rc(fx, base - 14 * s, cw, 18 * s, pal.secondary, 'none', 0, 6, 0.88));
      break;
    }
    case 'budget-breakdown': {
      // Clean proportional fiscal treemap mosaic (zero numbers!)
      const gap = 8 * s;
      const leftW = bw * 0.5 - gap;
      const rightW = bw * 0.5;
      shapes.push(rc(bx, by + 10 * s, leftW, bh - 20 * s, pal.accent, 'none', 0, 12, 0.88));
      shapes.push(rc(bx + leftW + gap, by + 10 * s, rightW, (bh - 20 * s) * 0.48 - gap, pal.secondary, 'none', 0, 12, 0.82));
      const yLow = by + 10 * s + (bh - 20 * s) * 0.48;
      const hLow = (bh - 20 * s) * 0.52;
      shapes.push(rc(bx + leftW + gap, yLow, rightW * 0.55 - gap, hLow, gold, 'none', 0, 12, 0.88));
      shapes.push(rc(bx + leftW + gap + rightW * 0.55, yLow, rightW * 0.45, hLow, pal.surfaceBg, pal.surfaceBorder, 1.8, 12, 0.95));
      break;
    }
    case 'cost-of-x': {
      // Price tag / receipt silhouette with punch ring & horizontal price bands
      const tw = bw * 0.56;
      const th = bh * 0.82;
      const tx = cx - tw * 0.5;
      const ty = cy - th * 0.5;
      const chm = 28 * s;
      shapes.push(`<polygon points="${(tx + chm).toFixed(1)},${ty.toFixed(1)} ${(tx + tw - chm).toFixed(1)},${ty.toFixed(1)} ${(tx + tw).toFixed(1)},${(ty + chm).toFixed(1)} ${(tx + tw).toFixed(1)},${(ty + th).toFixed(1)} ${tx.toFixed(1)},${(ty + th).toFixed(1)} ${tx.toFixed(1)},${(ty + chm).toFixed(1)}" fill="${esc(pal.surfaceBg)}" fill-opacity="0.96" stroke="${esc(pal.accent)}" stroke-width="2.5"/>`);
      shapes.push(cr(cx, ty + 28 * s, 9 * s, pal.canvasBg, pal.accent, 2.5 * s, 1));
      [0.44, 0.62, 0.78].forEach((f, i) => {
        shapes.push(rc(tx + 22 * s, ty + th * f, tw - 44 * s, 12 * s, i === 2 ? pal.accent : pal.secondary, 'none', 0, 6, i === 2 ? 0.9 : 0.45));
      });
      break;
    }
    case 'checklist': {
      // Clipboard with 3 crisp rounded check-boxes + checkmarks
      const cw = bw * 0.64;
      const ch = bh * 0.84;
      const fx = cx - cw * 0.5;
      const fy = cy - ch * 0.5 + 8 * s;
      shapes.push(rc(fx, fy, cw, ch, pal.surfaceBg, pal.surfaceBorder, 2, 16, 0.95));
      shapes.push(rc(cx - cw * 0.24, fy - 12 * s, cw * 0.48, 22 * s, pal.accent, 'none', 0, 10, 0.95));
      [0.26, 0.5, 0.74].forEach((f, idx) => {
        const ry = fy + ch * f;
        shapes.push(rc(fx + 20 * s, ry - 11 * s, 22 * s, 22 * s, idx < 2 ? pal.secondary : 'none', pal.secondary, 2.2, 6, idx < 2 ? 0.92 : 1));
        shapes.push(ln(fx + 54 * s, ry, fx + cw - 22 * s, ry, pal.ink, 4 * s, idx < 2 ? 0.42 : 0.22));
      });
      break;
    }
    case 'map': {
      // Stylized territory map frame + dashed route trajectory + 3 map pins
      const mw = bw * 0.8;
      const mh = bh * 0.76;
      const mx = cx - mw * 0.5;
      const my = cy - mh * 0.5;
      shapes.push(rc(mx, my, mw, mh, pal.surfaceBg, pal.secondary, 2.2, 18, 0.94));
      shapes.push(`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(mw * 0.38).toFixed(1)}" ry="${(mh * 0.22).toFixed(1)}" fill="none" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
      const p1x = mx + mw * 0.22;
      const p1y = my + mh * 0.66;
      const p2x = cx;
      const p2y = my + mh * 0.34;
      const p3x = mx + mw * 0.78;
      const p3y = my + mh * 0.54;
      shapes.push(`<path d="M${p1x.toFixed(1)} ${p1y.toFixed(1)} Q${cx.toFixed(1)} ${my.toFixed(1)} ${p3x.toFixed(1)} ${p3y.toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="3" stroke-dasharray="6 5"/>`);
      [
        [p1x, p1y, pal.secondary],
        [p2x, p2y, pal.accent],
        [p3x, p3y, gold],
      ].forEach(([px0, py0, col]) => {
        shapes.push(cr(Number(px0), Number(py0), 14 * s, String(col), 'none', 0, 0.22));
        shapes.push(cr(Number(px0), Number(py0), 8 * s, String(col), '#FFFFFF', 2, 1));
      });
      break;
    }
    case 'quiz': {
      // 2x2 A/B/C/D answer option cards with glowing highlighted pick
      const gw = bw * 0.72;
      const gh = bh * 0.76;
      const gx = cx - gw * 0.5;
      const gy = cy - gh * 0.5;
      const cw = (gw - 14 * s) * 0.5;
      const ch = (gh - 14 * s) * 0.5;
      [0, 1, 2, 3].forEach((i) => {
        const qx = gx + (i % 2) * (cw + 14 * s);
        const qy = gy + Math.floor(i / 2) * (ch + 14 * s);
        const hit = i === 1;
        shapes.push(rc(qx, qy, cw, ch, hit ? pal.accent : pal.surfaceBg, hit ? pal.accent : pal.surfaceBorder, 2, 14, hit ? 0.95 : 0.92));
        if (hit) {
          shapes.push(gl('?', qx + cw * 0.5, qy + ch * 0.68, ch * 0.56, '#FFFFFF', 0.96));
        } else {
          shapes.push(cr(qx + cw * 0.5, qy + ch * 0.5, 9 * s, pal.hairline, 'none', 0, 0.85));
        }
      });
      break;
    }
    default: {
      // Architectural layered arch emblem
      shapes.push(cr(cx + u * 0.16, cy - u * 0.14, u * 0.24, pal.secondary, 'none', 0, 0.35));
      shapes.push(rc(cx - u * 0.32, cy - u * 0.24, u * 0.56, u * 0.68, pal.accent, 'none', 0, u * 0.28, 0.76));
      shapes.push(rc(cx - u * 0.12, cy + u * 0.04, u * 0.44, u * 0.38, pal.surfaceBg, pal.surfaceBorder, 2, u * 0.18, 0.88));
      shapes.push(cr(cx + u * 0.1, cy + u * 0.23, 14 * s, gold, 'none', 0, 1));
      break;
    }
  }

  return opacity < 1 ? `<g opacity="${opacity.toFixed(2)}">${shapes.join('')}</g>` : shapes.join('');
}

