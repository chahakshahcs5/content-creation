import type { KeywordSlug, StudioPayload } from '@/types/studio';
import type { ResolvedThemeTokens } from '../themes';

import { esc } from './shared';
import type { ArtCtx } from './shared';

export function renderMastheadKeywordArt(slug: string, c: ArtCtx): string[] {
  const { cx, cy, bw, bh, bx, by, u, s, pal, gold, rc, cr, ln, gl, pg, pl } = c;
  const shapes: string[] = [];
  switch (slug) {
    case 'explainer': {
      // Accordion z-fold walkthrough panels + continuous flow ribbon
      const pw = bw * 0.25;
      const gap = bw * 0.04;
      const ph = bh * 0.68;
      [0, 1, 2].forEach((i) => {
        const px = bx + bw * 0.1 + i * (pw + gap);
        const py = by + bh * (0.14 + (i % 2 === 1 ? 0.08 : 0));
        shapes.push(rc(px, py, pw, ph, i === 1 ? pal.accent : pal.surfaceBg, pal.accent, i === 1 ? 0 : 2, 12, 0.94));
        shapes.push(rc(px + 12 * s, py + 18 * s, pw - 24 * s, 9 * s, i === 1 ? '#FFFFFF' : pal.accent, 'none', 0, 4, 0.85));
        shapes.push(rc(px + 12 * s, py + 38 * s, (pw - 24 * s) * 0.72, 7 * s, i === 1 ? '#FFFFFF' : pal.hairline, 'none', 0, 3, 0.7));
      });
      shapes.push(ln(bx + bw * 0.16, by + bh * 0.88, bx + bw * 0.84, by + bh * 0.88, pal.secondary, 4 * s, 0.85));
      break;
    }
    case 'what-is-this': {
      // Editorial dictionary headword plaque with focus dot & phonetic rail
      shapes.push(rc(bx + bw * 0.08, by + bh * 0.14, bw * 0.84, bh * 0.72, pal.surfaceBg, pal.accent, 2.4, 14, 0.95));
      shapes.push(rc(bx + bw * 0.15, by + bh * 0.26, bw * 0.28, 16 * s, pal.accent, 'none', 0, 8, 0.92));
      shapes.push(ln(bx + bw * 0.48, by + bh * 0.29, bx + bw * 0.82, by + bh * 0.29, pal.secondary, 4 * s, 0.75, '6 5'));
      shapes.push(ln(bx + bw * 0.15, by + bh * 0.48, bx + bw * 0.85, by + bh * 0.48, pal.hairline, 1.8, 0.9));
      shapes.push(cr(bx + bw * 0.22, by + bh * 0.66, 12 * s, gold, 'none', 0, 0.95));
      shapes.push(rc(bx + bw * 0.32, by + bh * 0.62, bw * 0.5, 10 * s, pal.inkStrong, 'none', 0, 5, 0.75));
      break;
    }
    case 'how-it-works': {
      // Input gate -> central rotor turbine -> output chevron
      const r = u * 0.24;
      shapes.push(rc(bx + bw * 0.06, cy - 22 * s, bw * 0.2, 44 * s, pal.surfaceBg, pal.secondary, 2.4, 10, 0.95));
      shapes.push(ln(bx + bw * 0.26, cy, cx - r, cy, pal.secondary, 4 * s, 0.85));
      shapes.push(cr(cx, cy, r * 1.18, pal.secondary, 'none', 0, 0.14));
      shapes.push(cr(cx, cy, r * 0.84, pal.accent, 'none', 0, 0.95));
      shapes.push(cr(cx, cy, r * 0.34, '#FFFFFF', 'none', 0, 0.96));
      shapes.push(ln(cx + r, cy, bx + bw * 0.88, cy, pal.accent, 5 * s, 0.95));
      shapes.push(pl([[bx + bw * 0.81, cy - 14 * s], [bx + bw * 0.9, cy], [bx + bw * 0.81, cy + 14 * s]], pal.accent, 5 * s, 0.95));
      break;
    }
    case 'simplified': {
      // Tangled curve unraveling smoothly into 1 clean arrow
      shapes.push(pl([[bx + bw * 0.08, cy + 20 * s], [bx + bw * 0.18, cy - 28 * s], [bx + bw * 0.28, cy + 28 * s], [bx + bw * 0.38, cy - 22 * s], [bx + bw * 0.48, cy]], pal.muted, 4.5 * s, 0.65));
      shapes.push(ln(bx + bw * 0.52, cy, bx + bw * 0.9, cy, pal.accent, 7 * s, 0.96));
      shapes.push(pl([[bx + bw * 0.8, cy - 16 * s], [bx + bw * 0.92, cy], [bx + bw * 0.8, cy + 16 * s]], pal.accent, 7 * s, 0.96));
      break;
    }
    case 'knowledge': {
      // Classical library book spines stack + rising sun dome
      const sy = by + bh * 0.82;
      shapes.push(`<path d="M${(cx - bw * 0.28).toFixed(1)} ${(sy - 56 * s).toFixed(1)} A${(bw * 0.28).toFixed(1)} ${(bh * 0.38).toFixed(1)} 0 0 1 ${(cx + bw * 0.28).toFixed(1)} ${(sy - 56 * s).toFixed(1)} Z" fill="${esc(gold)}" fill-opacity="0.26"/>`);
      [0, 1, 2].forEach((i) => {
        const w0 = bw * (0.76 - i * 0.1);
        const ry = sy - (i + 1) * 24 * s;
        shapes.push(rc(cx - w0 * 0.5, ry, w0, 18 * s, i === 2 ? pal.accent : i === 1 ? pal.secondary : pal.surfaceBg, pal.surfaceBorder, 1.5, 6, 0.94));
      });
      break;
    }
    case 'glossary': {
      // Staggered rotary index cards A · B · C
      ['A', 'B', 'C'].forEach((ltr, idx) => {
        const w0 = bw * 0.64;
        const h0 = bh * 0.54;
        const px = bx + bw * 0.1 + idx * bw * 0.1;
        const py = by + bh * 0.12 + idx * bh * 0.11;
        const front = idx === 2;
        shapes.push(rc(px, py, w0, h0, front ? pal.surfaceBg : pal.canvasBgAlt || pal.surfaceBg, front ? pal.accent : pal.surfaceBorder, front ? 2.5 : 1.5, 12, front ? 0.96 : 0.8));
        shapes.push(gl(ltr, px + 28 * s, py + 34 * s, 24 * s, idx === 2 ? pal.accent : pal.secondary, 0.95));
        shapes.push(ln(px + 54 * s, py + 26 * s, px + w0 - 20 * s, py + 26 * s, pal.ink, 4 * s, 0.35));
      });
      break;
    }
    case 'faq': {
      // Staggered 3-row Q -> A dialogue stream
      [
        { x: bx + bw * 0.06, w0: bw * 0.64, col: pal.accent, fill: pal.surfaceBg, tag: '?' },
        { x: bx + bw * 0.28, w0: bw * 0.66, col: pal.secondary, fill: pal.accent, tag: '✓' },
        { x: bx + bw * 0.08, w0: bw * 0.58, col: gold, fill: pal.surfaceBg, tag: '?' },
      ].forEach((b, idx) => {
        const py = by + bh * (0.1 + idx * 0.29);
        const isMid = idx === 1;
        shapes.push(rc(b.x, py, b.w0, bh * 0.22, b.fill, b.col, 2.2, 14, 0.95));
        shapes.push(cr(b.x + 24 * s, py + bh * 0.11, 13 * s, isMid ? '#FFFFFF' : b.col, 'none', 0, 0.92));
        shapes.push(gl(b.tag, b.x + 24 * s, py + bh * 0.11 + 6 * s, 16 * s, isMid ? pal.accent : '#FFFFFF', 0.98));
        shapes.push(ln(b.x + 48 * s, py + bh * 0.11, b.x + b.w0 - 20 * s, py + bh * 0.11, isMid ? '#FFFFFF' : pal.ink, 5 * s, isMid ? 0.85 : 0.35));
      });
      break;
    }
    case 'cheat-sheet': {
      // Folded pocket sheet with dog-ear flap & compact horizontal rule grid
      const cw = bw * 0.72;
      const ch = bh * 0.78;
      const fx = cx - cw * 0.5;
      const fy = cy - ch * 0.5;
      const fold = 34 * s;
      shapes.push(pg([[fx, fy], [fx + cw - fold, fy], [fx + cw, fy + fold], [fx + cw, fy + ch], [fx, fy + ch]], pal.surfaceBg, pal.accent, 2.4, 0.95));
      shapes.push(pg([[fx + cw - fold, fy], [fx + cw - fold, fy + fold], [fx + cw, fy + fold]], pal.accent, 'none', 0, 0.35));
      [0.28, 0.48, 0.68].forEach((f, idx) => {
        shapes.push(rc(fx + 20 * s, fy + ch * f, cw * (idx === 0 ? 0.45 : 0.7), 10 * s, idx === 0 ? pal.accent : pal.secondary, 'none', 0, 5, idx === 0 ? 0.9 : 0.38));
      });
      break;
    }
    case 'data': {
      // Stepped area mountain curve with highlighted apex beacon
      const base = by + bh * 0.82;
      const x0 = bx + bw * 0.1;
      const x3 = bx + bw * 0.9;
      const p1y = by + bh * 0.62;
      const p2y = by + bh * 0.44;
      const p3y = by + bh * 0.22;
      shapes.push(pg([[x0, base], [x0, p1y], [cx - bw * 0.12, p2y], [cx + bw * 0.14, by + bh * 0.52], [x3, p3y], [x3, base]], pal.accent, 'none', 0, 0.18));
      shapes.push(pl([[x0, p1y], [cx - bw * 0.12, p2y], [cx + bw * 0.14, by + bh * 0.52], [x3, p3y]], pal.accent, 5 * s, 0.95));
      shapes.push(cr(x3, p3y, 10 * s, gold, pal.surfaceBg, 3 * s, 1));
      shapes.push(ln(x0, base, x3, base, pal.ink, 2.5 * s, 0.45));
      break;
    }
    case 'statistics': {
      // Segmented census multi-arc gauge
      const rad = u * 0.36;
      const circ = 2 * Math.PI * rad;
      const sw = rad * 0.34;
      shapes.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="none" stroke="${esc(pal.surfaceBorder)}" stroke-width="${sw.toFixed(1)}"/>`);
      shapes.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="${sw.toFixed(1)}" stroke-dasharray="${(circ * 0.46).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`);
      shapes.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-width="${sw.toFixed(1)}" stroke-dasharray="${(circ * 0.28).toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-circ * 0.49).toFixed(1)}" transform="rotate(-90 ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`);
      shapes.push(cr(cx, cy, rad * 0.36, gold, 'none', 0, 0.85));
      break;
    }
    case 'analytical': {
      // Causal waterfall bridge steps (Start + Gain - Drag = Net)
      const w0 = bw * 0.16;
      const gap = bw * 0.05;
      const sx = bx + bw * 0.1;
      const blocks = [
        { y: by + bh * 0.46, h0: bh * 0.36, col: pal.secondary },
        { y: by + bh * 0.26, h0: bh * 0.2, col: '#059669' },
        { y: by + bh * 0.26, h0: bh * 0.12, col: '#DC2626' },
        { y: by + bh * 0.38, h0: bh * 0.44, col: pal.accent },
      ];
      blocks.forEach((b, i) => {
        const rx = sx + i * (w0 + gap);
        shapes.push(rc(rx, b.y, w0, b.h0, b.col, 'none', 0, 8, 0.92));
        if (i < 3) {
          shapes.push(ln(rx + w0, b.y, rx + w0 + gap, b.y, pal.hairline, 2, 0.8, '4 4'));
        }
      });
      break;
    }
    case 'facts': {
      // Stamped archival verification docket with 3 crisp green check bars
      shapes.push(rc(bx + bw * 0.1, by + bh * 0.12, bw * 0.8, bh * 0.76, pal.surfaceBg, pal.secondary, 2.2, 14, 0.95));
      [0.32, 0.52, 0.72].forEach((f) => {
        const ry = by + bh * f;
        shapes.push(cr(bx + bw * 0.22, ry, 11 * s, '#059669', 'none', 0, 0.95));
        shapes.push(ln(bx + bw * 0.32, ry, bx + bw * 0.8, ry, pal.inkStrong, 5 * s, 0.55));
      });
      break;
    }
    case 'myth-vs-fact': {
      // Bold diagonal cleave slicing crossed misconception vs intact truth
      const cw = bw * 0.38;
      const ch = bh * 0.6;
      const ty = cy - ch * 0.5;
      shapes.push(rc(bx + bw * 0.08, ty, cw, ch, '#DC2626', 'none', 0, 12, 0.18));
      shapes.push(ln(bx + bw * 0.12, cy, bx + bw * 0.42, cy, '#DC2626', 6 * s, 0.88));
      shapes.push(ln(cx - 10 * s, by + bh * 0.82, cx + 14 * s, by + bh * 0.18, pal.inkStrong, 5 * s, 0.75));
      shapes.push(rc(bx + bw * 0.54, ty, cw, ch, '#059669', 'none', 0, 12, 0.92));
      shapes.push(pl([[bx + bw * 0.64, cy], [bx + bw * 0.71, cy + 12 * s], [bx + bw * 0.83, cy - 14 * s]], '#FFFFFF', 6 * s, 0.98));
      break;
    }
    case 'fact-check': {
      // Semi-circular verdict dial pointing solidly into verified arc
      const r = Math.min(bw * 0.36, bh * 0.56);
      const vy = by + bh * 0.76;
      shapes.push(`<path d="M${(cx - r).toFixed(1)} ${vy.toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(cx + r).toFixed(1)} ${vy.toFixed(1)}" fill="none" stroke="${esc(pal.surfaceBorder)}" stroke-width="${(18 * s).toFixed(1)}" stroke-linecap="round"/>`);
      shapes.push(`<path d="M${(cx + r * 0.28).toFixed(1)} ${(vy - r * 0.95).toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(cx + r).toFixed(1)} ${vy.toFixed(1)}" fill="none" stroke="#059669" stroke-width="${(18 * s).toFixed(1)}" stroke-linecap="round"/>`);
      shapes.push(ln(cx, vy, cx + r * 0.66, vy - r * 0.62, pal.accent, 6 * s, 0.96));
      shapes.push(cr(cx, vy, 12 * s, pal.inkStrong, pal.surfaceBg, 3 * s, 1));
      break;
    }
    case 'one-number-decoded': {
      // Concentric bullseye core splitting rightward into 2 breakdown rails
      const rx = bx + bw * 0.28;
      shapes.push(cr(rx, cy, u * 0.32, pal.accent, 'none', 0, 0.16));
      shapes.push(cr(rx, cy, u * 0.18, pal.accent, 'none', 0, 0.95));
      shapes.push(pl([[rx + u * 0.18, cy], [cx + bw * 0.04, cy - bh * 0.2], [bx + bw * 0.88, cy - bh * 0.2]], '#059669', 4.5 * s, 0.85));
      shapes.push(pl([[rx + u * 0.18, cy], [cx + bw * 0.04, cy + bh * 0.2], [bx + bw * 0.88, cy + bh * 0.2]], '#DC2626', 4.5 * s, 0.85));
      shapes.push(rc(cx + bw * 0.14, cy - bh * 0.2 - 14 * s, bw * 0.28, 28 * s, pal.surfaceBg, '#059669', 2, 8, 0.95));
      shapes.push(rc(cx + bw * 0.14, cy + bh * 0.2 - 14 * s, bw * 0.28, 28 * s, pal.surfaceBg, '#DC2626', 2, 8, 0.95));
      break;
    }
    case 'paradox': {
      // Angular infinity diamond loop tension (sharp geometric, zero soft rings)
      const dx = bw * 0.34;
      const dy = bh * 0.28;
      shapes.push(pg([[cx, cy], [cx - dx, cy - dy], [cx - dx, cy + dy]], pal.accent, 'none', 0, 0.85));
      shapes.push(pg([[cx, cy], [cx + dx, cy - dy], [cx + dx, cy + dy]], pal.secondary, 'none', 0, 0.85));
      shapes.push(cr(cx, cy, 12 * s, pal.surfaceBg, pal.inkStrong, 3 * s, 1));
      break;
    }
    case 'ranking-top-n': {
      // Horizontal Top-4 leaderboard taper bars + gold crown dot
      [0.82, 0.66, 0.5, 0.34].forEach((wf, idx) => {
        const py = by + bh * (0.14 + idx * 0.2);
        const rw = bw * 0.74 * wf;
        shapes.push(rc(bx + bw * 0.18, py, rw, 18 * s, idx === 0 ? pal.accent : idx === 1 ? pal.secondary : pal.surfaceBorder, 'none', 0, 9, idx === 0 ? 0.96 : 0.82));
        shapes.push(cr(bx + bw * 0.11, py + 9 * s, 8 * s, idx === 0 ? gold : pal.muted, 'none', 0, idx === 0 ? 1 : 0.5));
      });
      break;
    }
    case 'comparison': {
      // Triple vertical scorecard columns with winner highlight bars
      const cw = bw * 0.24;
      const gap = bw * 0.05;
      const sx = cx - (cw * 3 + gap * 2) * 0.5;
      [0, 1, 2].forEach((i) => {
        const px = sx + i * (cw + gap);
        const win = i === 1;
        shapes.push(rc(px, by + bh * 0.14, cw, bh * 0.72, win ? pal.accent : pal.surfaceBg, win ? pal.accent : pal.surfaceBorder, 2, 12, 0.95));
        shapes.push(rc(px + 12 * s, by + bh * 0.24, cw - 24 * s, 10 * s, win ? '#FFFFFF' : pal.secondary, 'none', 0, 5, 0.85));
        shapes.push(rc(px + 12 * s, by + bh * 0.44, cw - 24 * s, 8 * s, win ? '#FFFFFF' : pal.hairline, 'none', 0, 4, 0.7));
      });
      break;
    }
    case 'timeline': {
      // Vertical architectural spine alternating left/right date flagstones
      shapes.push(ln(cx, by + bh * 0.1, cx, by + bh * 0.9, pal.accent, 4 * s, 0.85));
      [0.2, 0.45, 0.7].forEach((yf, idx) => {
        const ny = by + bh * yf;
        const left = idx % 2 === 0;
        const rw = bw * 0.34;
        const rx = left ? cx - rw - 16 * s : cx + 16 * s;
        shapes.push(ln(cx, ny, left ? cx - 16 * s : cx + 16 * s, ny, pal.secondary, 2.5 * s, 0.7));
        shapes.push(rc(rx, ny - 14 * s, rw, 28 * s, idx === 2 ? pal.accent : pal.surfaceBg, pal.surfaceBorder, 1.5, 8, 0.95));
        shapes.push(cr(cx, ny, 9 * s, idx === 2 ? gold : pal.accent, pal.surfaceBg, 2.5 * s, 1));
      });
      break;
    }
    case 'before-after': {
      // Vertical wipe bisecting fractured legacy shards -> solid cohesive monolith
      const cw = bw * 0.34;
      [0, 1, 2].forEach((i) => {
        shapes.push(rc(bx + bw * 0.08, by + bh * (0.18 + i * 0.22), cw * (0.7 + (i % 2) * 0.25), 18 * s, 'none', pal.muted, 2, 6, 0.8));
      });
      shapes.push(ln(cx, by + bh * 0.1, cx, by + bh * 0.9, pal.inkStrong, 3 * s, 0.45, '6 6'));
      shapes.push(rc(bx + bw * 0.58, by + bh * 0.18, cw, bh * 0.64, pal.accent, 'none', 0, 14, 0.94));
      break;
    }
    case 'then-vs-now': {
      // Crossing trajectories anchored between Then & Now vertical bounds
      const x1 = bx + bw * 0.16;
      const x2 = bx + bw * 0.84;
      shapes.push(ln(x1, by + bh * 0.16, x1, by + bh * 0.84, pal.hairline, 2.5, 0.9));
      shapes.push(ln(x2, by + bh * 0.16, x2, by + bh * 0.84, pal.accent, 3, 0.85));
      shapes.push(ln(x1, by + bh * 0.7, x2, by + bh * 0.26, pal.accent, 5.5 * s, 0.96));
      shapes.push(ln(x1, by + bh * 0.32, x2, by + bh * 0.66, pal.secondary, 4 * s, 0.7, '7 5'));
      shapes.push(cr(x2, by + bh * 0.26, 10 * s, gold, '#FFFFFF', 2, 1));
      break;
    }
    case 'roadmap': {
      // 3-lane staggered Gantt bars marching up to target gate line
      const finishX = bx + bw * 0.84;
      shapes.push(ln(finishX, by + bh * 0.12, finishX, by + bh * 0.88, gold, 3 * s, 0.9, '5 5'));
      [
        { x: 0.1, w0: 0.32, col: pal.secondary },
        { x: 0.28, w0: 0.36, col: pal.accent },
        { x: 0.46, w0: 0.38, col: gold },
      ].forEach((b, i) => {
        shapes.push(rc(bx + bw * b.x, by + bh * (0.2 + i * 0.24), bw * b.w0, 22 * s, b.col, 'none', 0, 11, 0.92));
      });
      break;
    }
    case 'state-of-play': {
      // Telemetry status card with live pulse badge & 3 gauge sliders
      shapes.push(rc(bx + bw * 0.1, by + bh * 0.14, bw * 0.8, bh * 0.72, pal.surfaceBg, pal.secondary, 2.2, 14, 0.95));
      shapes.push(cr(bx + bw * 0.2, by + bh * 0.28, 9 * s, '#059669', 'none', 0, 1));
      shapes.push(rc(bx + bw * 0.28, by + bh * 0.23, bw * 0.26, 10 * s, pal.accent, 'none', 0, 5, 0.9));
      [0.46, 0.62, 0.76].forEach((f, idx) => {
        const fw = bw * (0.58 - idx * 0.14);
        shapes.push(rc(bx + bw * 0.18, by + bh * f, bw * 0.62, 10 * s, pal.surfaceBorder, 'none', 0, 5, 0.8));
        shapes.push(rc(bx + bw * 0.18, by + bh * f, fw, 10 * s, idx === 0 ? pal.accent : pal.secondary, 'none', 0, 5, 0.92));
      });
      break;
    }
    case 'insights': {
      // Iceberg depth wedge: small surface peak + deep subsurface triangle
      const waterY = by + bh * 0.38;
      shapes.push(ln(bx + bw * 0.08, waterY, bx + bw * 0.92, waterY, pal.secondary, 2.5 * s, 0.65, '7 5'));
      shapes.push(pg([[cx, by + bh * 0.14], [cx + bw * 0.12, waterY], [cx - bw * 0.12, waterY]], pal.secondary, 'none', 0, 0.88));
      shapes.push(pg([[cx - bw * 0.16, waterY + 6 * s], [cx + bw * 0.16, waterY + 6 * s], [cx + bw * 0.3, by + bh * 0.86], [cx - bw * 0.3, by + bh * 0.86]], pal.accent, 'none', 0, 0.9));
      break;
    }
    case 'why-it-matters': {
      // Central policy core broadcasting impact waves rightward to 3 household circles
      const lx = bx + bw * 0.2;
      shapes.push(rc(lx - 20 * s, cy - 20 * s, 40 * s, 40 * s, pal.accent, 'none', 0, 10, 0.95));
      [0.24, 0.5, 0.76].forEach((yf, idx) => {
        const ty = by + bh * yf;
        shapes.push(ln(lx + 24 * s, cy, bx + bw * 0.76, ty, pal.secondary, 3.5 * s, 0.7));
        shapes.push(cr(bx + bw * 0.8, ty, 13 * s, idx === 1 ? gold : pal.secondary, pal.surfaceBg, 2, 0.96));
      });
      break;
    }
    case 'winners-losers': {
      // Tilted seesaw beam + green upward lift left vs red dip right
      const yL = cy - 24 * s;
      const yR = cy + 24 * s;
      shapes.push(pg([[cx, cy + 4 * s], [cx - 22 * s, cy + 40 * s], [cx + 22 * s, cy + 40 * s]], pal.inkStrong, 'none', 0, 0.65));
      shapes.push(ln(bx + bw * 0.14, yL, bx + bw * 0.86, yR, pal.inkStrong, 5 * s, 0.85));
      shapes.push(rc(bx + bw * 0.14, yL - 44 * s, bw * 0.2, 34 * s, '#059669', 'none', 0, 8, 0.94));
      shapes.push(rc(bx + bw * 0.66, yR - 36 * s, bw * 0.2, 26 * s, '#DC2626', 'none', 0, 8, 0.82));
      break;
    }
    case 'case-study': {
      // Ringed field binder dossier folio + redaction spotlight rules
      const fx = cx - bw * 0.34;
      const fy = cy - bh * 0.38;
      const fw = bw * 0.68;
      const fh = bh * 0.76;
      shapes.push(rc(fx, fy, fw, fh, pal.surfaceBg, pal.accent, 2.5, 14, 0.95));
      shapes.push(rc(fx + fw - 38 * s, fy - 6 * s, 22 * s, 44 * s, pal.accent, 'none', 0, 5, 0.95));
      [0.3, 0.5, 0.7].forEach((f) => {
        shapes.push(cr(fx - 4 * s, fy + fh * f, 7 * s, pal.surfaceBg, pal.accent, 2.5, 1));
      });
      shapes.push(ln(fx + 26 * s, fy + fh * 0.36, fx + fw * 0.76, fy + fh * 0.36, pal.inkStrong, 5 * s, 0.7));
      shapes.push(ln(fx + 26 * s, fy + fh * 0.58, fx + fw * 0.62, fy + fh * 0.58, pal.ink, 4 * s, 0.35));
      break;
    }
    case 'profile': {
      // Editorial institutional portrait emblem + flanking bio lines
      const lw = bw * 0.32;
      const lh = bh * 0.72;
      const px = bx + bw * 0.1;
      const py = cy - lh * 0.5;
      shapes.push(rc(px, py, lw, lh, pal.accent, 'none', 0, 14, 0.92));
      shapes.push(cr(px + lw * 0.5, py + lh * 0.36, u * 0.12, '#FFFFFF', 'none', 0, 0.95));
      shapes.push(`<path d="M${(px + lw * 0.22).toFixed(1)} ${(py + lh * 0.78).toFixed(1)} A${(lw * 0.28).toFixed(1)} ${(lh * 0.22).toFixed(1)} 0 0 1 ${(px + lw * 0.78).toFixed(1)} ${(py + lh * 0.78).toFixed(1)} Z" fill="#FFFFFF" fill-opacity="0.88"/>`);
      [0.34, 0.5, 0.66].forEach((f, i) => {
        shapes.push(ln(bx + bw * 0.48, by + bh * f, bx + bw * (i === 0 ? 0.88 : 0.76), by + bh * f, i === 0 ? pal.inkStrong : pal.hairline, i === 0 ? 6 * s : 4 * s, i === 0 ? 0.8 : 0.9));
      });
      break;
    }
    case 'quote': {
      // Vertical architectural quote bar + clean stacked pull lines + closing mark
      shapes.push(rc(bx + bw * 0.12, by + bh * 0.16, 10 * s, bh * 0.68, pal.accent, 'none', 0, 5, 0.95));
      [0.32, 0.48, 0.64].forEach((f, idx) => {
        shapes.push(ln(bx + bw * 0.2, by + bh * f, bx + bw * (0.86 - idx * 0.14), by + bh * f, idx === 2 ? gold : pal.inkStrong, idx === 2 ? 4 * s : 6 * s, idx === 2 ? 0.9 : 0.72));
      });
      shapes.push(gl('”', bx + bw * 0.84, by + bh * 0.84, u * 0.44, pal.accent, 0.75, true));
      break;
    }
    case 'counterpoint': {
      // Stacked muted consensus bars challenged by bright offset foreground wedge bar
      [0.2, 0.4, 0.76].forEach((f) => {
        shapes.push(rc(bx + bw * 0.1, by + bh * f, bw * 0.68, 16 * s, pal.surfaceBg, pal.surfaceBorder, 1.5, 8, 0.8));
      });
      shapes.push(rc(bx + bw * 0.22, by + bh * 0.52, bw * 0.7, 26 * s, pal.accent, 'none', 0, 12, 0.96));
      break;
    }
    case 'deep-dive': {
      // Bathymetric depth gauge descending down past 4 progressively deeper ocean slabs
      const gx = bx + bw * 0.16;
      shapes.push(ln(gx, by + bh * 0.12, gx, by + bh * 0.88, pal.accent, 3 * s, 0.85));
      [0.18, 0.38, 0.58, 0.78].forEach((f, i) => {
        const y0 = by + bh * f;
        shapes.push(ln(gx - 8 * s, y0, gx + 8 * s, y0, pal.accent, 2.5 * s, 0.9));
        shapes.push(rc(gx + 22 * s, y0 - 11 * s, bw * (0.64 - i * 0.08), 22 * s, pal.accent, 'none', 0, 8, 0.24 + i * 0.24));
      });
      break;
    }
    case 'policy-primer': {
      // Official gazetted statutory folio with circular wax seal & lines
      const cw = bw * 0.66;
      const ch = bh * 0.78;
      const fx = cx - cw * 0.5;
      const fy = cy - ch * 0.5;
      shapes.push(rc(fx, fy, cw, ch, pal.surfaceBg, pal.accent, 2.2, 12, 0.96));
      [0.28, 0.44].forEach((f) => {
        shapes.push(ln(fx + 22 * s, fy + ch * f, fx + cw - 22 * s, fy + ch * f, pal.inkStrong, 4 * s, 0.55));
      });
      shapes.push(cr(fx + cw * 0.72, fy + ch * 0.72, 22 * s, gold, pal.surfaceBg, 2.5, 0.95));
      shapes.push(ln(fx + 22 * s, fy + ch * 0.74, fx + cw * 0.48, fy + ch * 0.74, pal.secondary, 4 * s, 0.8));
      break;
    }
    case 'budget-breakdown': {
      // Continuous segmented budget ribbon split across 4 fiscal tranches + ledger rules
      const rx = bx + bw * 0.08;
      const rw = bw * 0.84;
      const sws = [0.42, 0.26, 0.18, 0.14];
      const cols = [pal.accent, pal.secondary, gold, pal.muted];
      let cur = rx;
      sws.forEach((f, idx) => {
        const seg = rw * f - 4 * s;
        shapes.push(rc(cur, by + bh * 0.24, Math.max(8, seg), 34 * s, cols[idx], 'none', 0, 8, 0.94));
        cur += rw * f;
      });
      [0.58, 0.74].forEach((f) => {
        shapes.push(ln(rx, by + bh * f, rx + rw, by + bh * f, pal.hairline, 2, 0.9));
      });
      break;
    }
    case 'cost-of-x': {
      // Thermal itemized receipt strip with zig-zag top/bottom edge effect & emphasized total bar
      const cw = bw * 0.56;
      const ch = bh * 0.78;
      const fx = cx - cw * 0.5;
      const fy = cy - ch * 0.5;
      shapes.push(rc(fx, fy, cw, ch, pal.surfaceBg, pal.accent, 2.2, 10, 0.96));
      [0.26, 0.44].forEach((f) => {
        shapes.push(ln(fx + 18 * s, fy + ch * f, fx + cw * 0.56, fy + ch * f, pal.ink, 3.5 * s, 0.4));
        shapes.push(ln(fx + cw * 0.68, fy + ch * f, fx + cw - 18 * s, fy + ch * f, pal.secondary, 4 * s, 0.7));
      });
      shapes.push(ln(fx + 18 * s, fy + ch * 0.62, fx + cw - 18 * s, fy + ch * 0.62, pal.hairline, 1.5, 0.9, '5 4'));
      shapes.push(rc(fx + 18 * s, fy + ch * 0.72, cw - 36 * s, 16 * s, pal.accent, 'none', 0, 6, 0.94));
      break;
    }
    case 'checklist': {
      // Staggered active verification queue ending with bright progress track
      [0.18, 0.44, 0.7].forEach((f, idx) => {
        const py = by + bh * f;
        shapes.push(rc(bx + bw * 0.12, py, bw * 0.76, bh * 0.18, pal.surfaceBg, idx < 2 ? pal.secondary : pal.surfaceBorder, 2, 10, 0.95));
        shapes.push(cr(bx + bw * 0.2, py + bh * 0.09, 10 * s, idx < 2 ? pal.secondary : 'none', pal.secondary, 2, idx < 2 ? 0.95 : 1));
        shapes.push(ln(bx + bw * 0.28, py + bh * 0.09, bx + bw * 0.8, py + bh * 0.09, pal.inkStrong, 4 * s, idx < 2 ? 0.65 : 0.28));
      });
      break;
    }
    case 'map': {
      // Latitude / Longitude graticule globe with highlighted pin cluster
      const gr = u * 0.36;
      shapes.push(cr(cx, cy, gr, pal.surfaceBg, pal.secondary, 2.5, 0.95));
      shapes.push(`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(gr * 0.48).toFixed(1)}" ry="${gr.toFixed(1)}" fill="none" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
      shapes.push(`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${gr.toFixed(1)}" ry="${(gr * 0.42).toFixed(1)}" fill="none" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
      shapes.push(cr(cx + gr * 0.32, cy - gr * 0.22, 14 * s, pal.accent, 'none', 0, 0.22));
      shapes.push(cr(cx + gr * 0.32, cy - gr * 0.22, 8 * s, pal.accent, '#FFFFFF', 2, 1));
      break;
    }
    case 'quiz': {
      // Stacked Q-flashcard fanning behind active '?' prompt card
      shapes.push(rc(bx + bw * 0.2, by + bh * 0.14, bw * 0.64, bh * 0.66, pal.secondary, 'none', 0, 14, 0.28));
      shapes.push(rc(bx + bw * 0.14, by + bh * 0.2, bw * 0.64, bh * 0.66, pal.accent, 'none', 0, 14, 0.96));
      shapes.push(gl('?', bx + bw * 0.46, cy + 28 * s, u * 0.46, '#FFFFFF', 0.96));
      break;
    }
    default: {
      shapes.push(rc(bx + bw * 0.16, by + bh * 0.2, bw * 0.68, bh * 0.6, pal.surfaceBg, pal.accent, 2.4, 14, 0.94));
      shapes.push(cr(cx, cy, u * 0.2, pal.accent, 'none', 0, 0.88));
      break;
    }
  }
  return shapes;
}

