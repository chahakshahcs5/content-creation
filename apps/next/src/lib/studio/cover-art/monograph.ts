import type { KeywordSlug, StudioPayload } from '@/types/studio';
import type { ResolvedThemeTokens } from '../themes';

import { esc } from './shared';
import type { ArtCtx } from './shared';

export function renderMonographKeywordArt(slug: string, c: ArtCtx): string[] {
  const { cx, cy, bw, bh, bx, by, u, s, pal, gold, rc, cr, ln, gl, pg, pl } = c;
  const shapes: string[] = [];
  switch (slug) {
    case 'explainer': {
      // Three nested concentric conceptual frames (Core -> Context -> Synthesis)
      [0.86, 0.58, 0.32].forEach((f, i) => {
        const w0 = bw * f;
        const h0 = bh * f;
        shapes.push(rc(cx - w0 * 0.5, cy - h0 * 0.5, w0, h0, i === 2 ? pal.accent : 'none', i === 0 ? pal.secondary : pal.accent, 2.5, 16 - i * 4, i === 2 ? 0.95 : 0.45 + i * 0.22));
      });
      break;
    }
    case 'what-is-this': {
      // Aperture crosshair isolating bright central diamond specimen
      const d = u * 0.24;
      shapes.push(cr(cx, cy, u * 0.38, 'none', pal.secondary, 2, 0.5));
      shapes.push(ln(cx - u * 0.45, cy, cx + u * 0.45, cy, pal.secondary, 1.5, 0.55));
      shapes.push(ln(cx, cy - u * 0.45, cx, cy + u * 0.45, pal.secondary, 1.5, 0.55));
      shapes.push(pg([[cx, cy - d], [cx + d, cy], [cx, cy + d], [cx - d, cy]], pal.accent, '#FFFFFF', 2, 0.96));
      break;
    }
    case 'how-it-works': {
      // Interlocking dual geometric cog circles + stepped horizontal pulse
      const r1 = u * 0.24;
      const r2 = u * 0.18;
      shapes.push(cr(cx - r1 * 0.72, cy, r1, 'none', pal.accent, 8 * s, 0.92));
      shapes.push(cr(cx - r1 * 0.72, cy, r1 * 0.32, pal.accent, 'none', 0, 0.95));
      shapes.push(cr(cx + r1 * 0.86, cy + 8 * s, r2, 'none', gold, 7 * s, 0.9));
      shapes.push(cr(cx + r1 * 0.86, cy + 8 * s, r2 * 0.32, gold, 'none', 0, 0.95));
      break;
    }
    case 'simplified': {
      // Complex outer faceted octagon collapsing to a single calm glowing circle
      const r = u * 0.38;
      const pts: Array<[number, number]> = [];
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      shapes.push(pg(pts, 'none', pal.secondary, 2.5, 0.55));
      shapes.push(cr(cx, cy, u * 0.16, pal.accent, 'none', 0, 0.96));
      break;
    }
    case 'knowledge': {
      // Archival museum seal + vertical tome triad spine bars
      shapes.push(cr(cx, cy - u * 0.1, u * 0.24, pal.accent, gold, 3, 0.92));
      [0, 1, 2].forEach((i) => {
        shapes.push(rc(cx - bw * 0.24 + i * bw * 0.19, cy + u * 0.18, bw * 0.1, 28 * s, i === 1 ? gold : pal.secondary, 'none', 0, 4, 0.9));
      });
      break;
    }
    case 'glossary': {
      // Typographic 'Aa' specimen tile + secondary glyph grid blocks
      shapes.push(rc(bx + bw * 0.14, by + bh * 0.14, bw * 0.38, bh * 0.72, pal.accent, 'none', 0, 12, 0.95));
      shapes.push(gl('Aa', bx + bw * 0.33, cy + 14 * s, u * 0.34, '#FFFFFF', 0.98, true));
      [0, 1, 2].forEach((i) => {
        shapes.push(rc(bx + bw * 0.58, by + bh * (0.18 + i * 0.24), bw * 0.28, 16 * s, i === 0 ? gold : pal.secondary, 'none', 0, 6, 0.85));
      });
      break;
    }
    case 'faq': {
      // Split left '?' ring mirrored cleanly against solid '✓' answer square right
      const s0 = u * 0.48;
      shapes.push(rc(cx - s0 - 12 * s, cy - s0 * 0.5, s0, s0, 'none', pal.secondary, 3, 14, 0.88));
      shapes.push(gl('?', cx - s0 * 0.5 - 12 * s, cy + s0 * 0.22, s0 * 0.62, gold, 0.98));
      shapes.push(rc(cx + 12 * s, cy - s0 * 0.5, s0, s0, pal.accent, 'none', 0, 14, 0.95));
      shapes.push(pl([[cx + s0 * 0.32, cy], [cx + s0 * 0.52, cy + 14 * s], [cx + s0 * 0.82, cy - 16 * s]], '#FFFFFF', 6 * s, 0.98));
      break;
    }
    case 'cheat-sheet': {
      // High-density asymmetric Swiss tile mosaic (pure geometry)
      const g = 8 * s;
      const w0 = bw * 0.76;
      const h0 = bh * 0.76;
      const sx = cx - w0 * 0.5;
      const sy = cy - h0 * 0.5;
      shapes.push(rc(sx, sy, w0 * 0.56 - g, h0 * 0.52 - g, pal.accent, 'none', 0, 10, 0.95));
      shapes.push(rc(sx + w0 * 0.56, sy, w0 * 0.44, h0 * 0.52 - g, gold, 'none', 0, 10, 0.88));
      shapes.push(rc(sx, sy + h0 * 0.52, w0 * 0.36 - g, h0 * 0.48, pal.secondary, 'none', 0, 10, 0.88));
      shapes.push(rc(sx + w0 * 0.36, sy + h0 * 0.52, w0 * 0.64, h0 * 0.48, pal.surfaceBg, pal.surfaceBorder, 2, 10, 0.92));
      break;
    }
    case 'data': {
      // Bilateral butterfly horizontal chart anchored on bright central vertical spine
      shapes.push(ln(cx, by + bh * 0.12, cx, by + bh * 0.88, pal.hairline, 2, 0.8));
      [0.24, 0.44, 0.64, 0.82].forEach((f, idx) => {
        const py = by + bh * f - 8 * s;
        const lw = bw * (0.28 + (idx % 2) * 0.1);
        const rw = bw * (0.36 - idx * 0.05);
        shapes.push(rc(cx - lw - 6 * s, py, lw, 14 * s, pal.secondary, 'none', 0, 7, 0.86));
        shapes.push(rc(cx + 6 * s, py, rw, 14 * s, pal.accent, 'none', 0, 7, 0.94));
      });
      break;
    }
    case 'statistics': {
      // Bell-curve arch path + glowing central median axis line
      const yBase = by + bh * 0.78;
      shapes.push(`<path d="M${(bx + bw * 0.1).toFixed(1)} ${yBase.toFixed(1)} C${(bx + bw * 0.3).toFixed(1)} ${yBase.toFixed(1)} ${(cx - bw * 0.14).toFixed(1)} ${(by + bh * 0.18).toFixed(1)} ${cx.toFixed(1)} ${(by + bh * 0.18).toFixed(1)} C${(cx + bw * 0.14).toFixed(1)} ${(by + bh * 0.18).toFixed(1)} ${(bx + bw * 0.7).toFixed(1)} ${yBase.toFixed(1)} ${(bx + bw * 0.9).toFixed(1)} ${yBase.toFixed(1)} Z" fill="${esc(pal.accent)}" fill-opacity="0.28" stroke="${esc(pal.accent)}" stroke-width="4"/>`);
      shapes.push(ln(cx, by + bh * 0.14, cx, yBase, gold, 3 * s, 0.95, '6 5'));
      shapes.push(ln(bx + bw * 0.08, yBase, bx + bw * 0.92, yBase, pal.secondary, 2.5 * s, 0.8));
      break;
    }
    case 'analytical': {
      // 3x3 correlation synthesis matrix with highlighted glowing diagonal
      const cell = u * 0.23;
      const g = cell * 0.22;
      const sx = cx - (cell * 3 + g * 2) * 0.5;
      const sy = cy - (cell * 3 + g * 2) * 0.5;
      for (let r = 0; r < 3; r++) {
        for (let col = 0; col < 3; col++) {
          const diag = r === col;
          shapes.push(rc(sx + col * (cell + g), sy + r * (cell + g), cell, cell, diag ? pal.accent : pal.secondary, 'none', 0, 8, diag ? 0.96 : 0.28));
        }
      }
      break;
    }
    case 'facts': {
      // Stark hexagonal seal crest centered between twin horizontal baseline rules
      const r = u * 0.34;
      const pts: Array<[number, number]> = [];
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      shapes.push(ln(bx + bw * 0.06, cy, cx - r * 1.15, cy, gold, 3, 0.7));
      shapes.push(ln(cx + r * 1.15, cy, bx + bw * 0.94, cy, gold, 3, 0.7));
      shapes.push(pg(pts, pal.secondary, '#FFFFFF', 2.5, 0.95));
      shapes.push(pl([[cx - r * 0.36, cy], [cx - r * 0.06, cy + r * 0.28], [cx + r * 0.4, cy - r * 0.28]], '#FFFFFF', 6 * s, 0.98));
      break;
    }
    case 'myth-vs-fact': {
      // Stacked misconception block crushed/superseded below by solid glowing fact foundation
      shapes.push(rc(cx - bw * 0.34, by + bh * 0.16, bw * 0.68, bh * 0.24, '#DC2626', 'none', 0, 10, 0.32));
      shapes.push(ln(cx - bw * 0.28, by + bh * 0.28, cx + bw * 0.28, by + bh * 0.28, '#DC2626', 6 * s, 0.9));
      shapes.push(rc(cx - bw * 0.38, by + bh * 0.52, bw * 0.76, bh * 0.32, '#059669', 'none', 0, 12, 0.95));
      shapes.push(pl([[cx - 22 * s, by + bh * 0.68], [cx - 4 * s, by + bh * 0.76], [cx + 26 * s, by + bh * 0.6]], '#FFFFFF', 6 * s, 0.98));
      break;
    }
    case 'fact-check': {
      // Scanner beam cone illuminating bright verified claim segment
      shapes.push(pg([[cx - bw * 0.08, by + bh * 0.14], [cx + bw * 0.08, by + bh * 0.14], [cx + bw * 0.36, by + bh * 0.78], [cx - bw * 0.36, by + bh * 0.78]], gold, 'none', 0, 0.22));
      shapes.push(rc(bx + bw * 0.14, by + bh * 0.64, bw * 0.72, 24 * s, pal.accent, 'none', 0, 12, 0.95));
      shapes.push(cr(cx, by + bh * 0.16, 12 * s, gold, 'none', 0, 1));
      break;
    }
    case 'one-number-decoded': {
      // Isometric-style exploded 3-layer stack dissecting top figure
      [0, 1, 2].forEach((i) => {
        const w0 = bw * 0.58;
        const py = by + bh * (0.16 + i * 0.24);
        shapes.push(rc(cx - w0 * 0.5 + (i - 1) * 14 * s, py, w0, bh * 0.18, i === 0 ? pal.accent : i === 1 ? pal.secondary : gold, 'none', 0, 10, 0.94));
      });
      break;
    }
    case 'paradox': {
      // Sharp X-divergence intersecting at highlighted diamond core
      shapes.push(ln(bx + bw * 0.18, by + bh * 0.18, bx + bw * 0.82, by + bh * 0.82, pal.accent, 8 * s, 0.92));
      shapes.push(ln(bx + bw * 0.18, by + bh * 0.82, bx + bw * 0.82, by + bh * 0.18, pal.secondary, 8 * s, 0.92));
      const d = 18 * s;
      shapes.push(pg([[cx, cy - d], [cx + d, cy], [cx, cy + d], [cx - d, cy]], gold, '#FFFFFF', 2.5, 1));
      break;
    }
    case 'ranking-top-n': {
      // Ascending staircase terraces crowned with bold top diamond crest
      [0.24, 0.44, 0.64, 0.84].forEach((f, idx) => {
        const rx = bx + bw * (0.1 + idx * 0.19);
        const ry = by + bh * (0.86 - f * 0.72);
        const rh = by + bh * 0.86 - ry;
        shapes.push(rc(rx, ry, bw * 0.16, rh, idx === 3 ? pal.accent : pal.secondary, 'none', 0, 8, idx === 3 ? 0.98 : 0.45 + idx * 0.15));
      });
      const ax = bx + bw * 0.75;
      const ay = by + bh * 0.16;
      shapes.push(cr(ax, ay, 11 * s, gold, 'none', 0, 1));
      break;
    }
    case 'comparison': {
      // Paired horizontal A vs B dual-benchmark bars
      [0.24, 0.5, 0.76].forEach((f, i) => {
        const py = by + bh * f;
        shapes.push(rc(bx + bw * 0.12, py - 14 * s, bw * (0.68 - i * 0.14), 11 * s, pal.accent, 'none', 0, 5, 0.94));
        shapes.push(rc(bx + bw * 0.12, py + 2 * s, bw * (0.42 + i * 0.14), 11 * s, pal.secondary, 'none', 0, 5, 0.88));
      });
      break;
    }
    case 'timeline': {
      // Stepped descending chronological cascade blocks joined orthogonally
      [0, 1, 2, 3].forEach((i) => {
        const px = bx + bw * (0.1 + i * 0.21);
        const py = by + bh * (0.14 + i * 0.18);
        shapes.push(rc(px, py, bw * 0.22, 24 * s, i === 3 ? gold : i === 0 ? pal.secondary : pal.accent, 'none', 0, 8, 0.95));
        if (i < 3) {
          shapes.push(ln(px + bw * 0.11, py + 24 * s, px + bw * 0.11, py + bh * 0.18 + 12 * s, pal.hairline, 2.5, 0.85));
        }
      });
      break;
    }
    case 'before-after': {
      // Dual stacked bands: 3 fractured segments above -> 1 unified continuous beam below
      const yTop = by + bh * 0.26;
      const yBot = by + bh * 0.62;
      [0, 1, 2].forEach((i) => {
        shapes.push(rc(bx + bw * (0.12 + i * 0.27), yTop, bw * 0.21, 24 * s, 'none', pal.secondary, 2.5, 8, 0.78));
      });
      shapes.push(rc(bx + bw * 0.12, yBot, bw * 0.76, 30 * s, pal.accent, 'none', 0, 12, 0.96));
      break;
    }
    case 'then-vs-now': {
      // Concentric expanding decade squares (small historical square inside bold present frame)
      shapes.push(rc(cx - u * 0.4, cy - u * 0.4, u * 0.8, u * 0.8, 'none', pal.accent, 4, 18, 0.92));
      shapes.push(rc(cx - u * 0.26, cy - u * 0.26, u * 0.52, u * 0.52, 'none', pal.secondary, 3, 12, 0.68));
      shapes.push(rc(cx - u * 0.12, cy - u * 0.12, u * 0.24, u * 0.24, gold, 'none', 0, 8, 0.96));
      break;
    }
    case 'roadmap': {
      // Ascending upward-right stepped chevron trajectory toward bright north-star dot
      [0, 1, 2].forEach((i) => {
        const px = bx + bw * (0.2 + i * 0.22);
        const py = by + bh * (0.68 - i * 0.2);
        shapes.push(pl([[px - 18 * s, py - 14 * s], [px + 12 * s, py], [px - 18 * s, py + 14 * s]], i === 2 ? gold : pal.accent, 6 * s, 0.55 + i * 0.2));
      });
      shapes.push(cr(bx + bw * 0.82, by + bh * 0.22, 16 * s, gold, '#FFFFFF', 2.5, 1));
      break;
    }
    case 'state-of-play': {
      // Wide horizon baseline bisected cleanly by bold vertical NOW pin
      shapes.push(ln(bx + bw * 0.08, cy, bx + bw * 0.92, cy, pal.secondary, 4 * s, 0.55));
      shapes.push(rc(bx + bw * 0.12, cy - 12 * s, bw * 0.36, 24 * s, pal.accent, 'none', 0, 8, 0.94));
      shapes.push(ln(cx + bw * 0.06, by + bh * 0.14, cx + bw * 0.06, by + bh * 0.86, gold, 5 * s, 0.96));
      shapes.push(cr(cx + bw * 0.06, cy, 14 * s, gold, '#FFFFFF', 3 * s, 1));
      break;
    }
    case 'insights': {
      // Three converging rays entering optical lens circle -> concentrated bright focal beam
      const lx = cx - bw * 0.06;
      [0.22, 0.5, 0.78].forEach((yf) => {
        shapes.push(ln(bx + bw * 0.1, by + bh * yf, lx, cy, pal.secondary, 3.5 * s, 0.7));
      });
      shapes.push(cr(lx, cy, u * 0.2, pal.accent, gold, 3, 0.92));
      shapes.push(ln(lx + u * 0.2, cy, bx + bw * 0.9, cy, gold, 6 * s, 0.98));
      break;
    }
    case 'why-it-matters': {
      // Telescoping nested zoom squares converging on central everyday circle
      [0.82, 0.54].forEach((f, idx) => {
        shapes.push(rc(cx - u * f * 0.45, cy - u * f * 0.45, u * f * 0.9, u * f * 0.9, 'none', idx === 0 ? pal.secondary : pal.accent, 3, 14, 0.55 + idx * 0.3));
      });
      shapes.push(cr(cx, cy, u * 0.16, gold, 'none', 0, 0.98));
      break;
    }
    case 'winners-losers': {
      // Crisp horizontal zero-axis with positive emerald bars above & crimson bars below
      shapes.push(ln(bx + bw * 0.1, cy, bx + bw * 0.9, cy, pal.hairline, 2.5, 0.85));
      [0.22, 0.38].forEach((xf, i) => {
        const h0 = bh * (0.36 - i * 0.1);
        shapes.push(rc(bx + bw * xf, cy - h0, bw * 0.11, h0, '#059669', 'none', 0, 6, 0.94));
      });
      [0.54, 0.7].forEach((xf, i) => {
        const h0 = bh * (0.24 + i * 0.12);
        shapes.push(rc(bx + bw * xf, cy, bw * 0.11, h0, '#DC2626', 'none', 0, 6, 0.88));
      });
      break;
    }
    case 'case-study': {
      // 3x3 field grid spotlighting one highlighted hero subject center tile
      const cell = u * 0.24;
      const g = cell * 0.24;
      const sx = cx - (cell * 3 + g * 2) * 0.5;
      const sy = cy - (cell * 3 + g * 2) * 0.5;
      for (let r = 0; r < 3; r++) {
        for (let col = 0; col < 3; col++) {
          const hit = r === 1 && col === 1;
          shapes.push(rc(sx + col * (cell + g), sy + r * (cell + g), cell, cell, hit ? gold : pal.surfaceBg, hit ? gold : pal.secondary, 2, 8, hit ? 1 : 0.35));
        }
      }
      break;
    }
    case 'profile': {
      // Shield monogram emblem with geometric star/crown inside
      const r = u * 0.34;
      shapes.push(`<path d="M${(cx - r).toFixed(1)} ${(cy - r * 0.8).toFixed(1)} L${(cx + r).toFixed(1)} ${(cy - r * 0.8).toFixed(1)} L${(cx + r).toFixed(1)} ${(cy + r * 0.12).toFixed(1)} Q${cx.toFixed(1)} ${(cy + r * 1.05).toFixed(1)} ${(cx - r).toFixed(1)} ${(cy + r * 0.12).toFixed(1)} Z" fill="${esc(pal.accent)}" fill-opacity="0.92" stroke="${esc(gold)}" stroke-width="2.5"/>`);
      shapes.push(cr(cx, cy - r * 0.12, r * 0.32, gold, 'none', 0, 0.96));
      break;
    }
    case 'quote': {
      // Framed museum plaque with twin top & bottom brass quotation rules
      const w0 = bw * 0.72;
      const h0 = bh * 0.72;
      shapes.push(rc(cx - w0 * 0.5, cy - h0 * 0.5, w0, h0, 'none', gold, 2.5, 10, 0.78));
      shapes.push(gl('“', cx - w0 * 0.28, cy + u * 0.08, u * 0.6, gold, 0.96, true));
      shapes.push(ln(cx - w0 * 0.1, cy - 8 * s, cx + w0 * 0.32, cy - 8 * s, '#FFFFFF', 5 * s, 0.85));
      shapes.push(ln(cx - w0 * 0.1, cy + 16 * s, cx + w0 * 0.22, cy + 16 * s, pal.accent, 5 * s, 0.95));
      break;
    }
    case 'counterpoint': {
      // Broad consensus arc challenged sharply by penetrating accent wedge
      shapes.push(rc(bx + bw * 0.12, cy - bh * 0.26, bw * 0.36, bh * 0.52, pal.secondary, 'none', 0, 12, 0.45));
      shapes.push(pg([[bx + bw * 0.86, cy - bh * 0.3], [bx + bw * 0.86, cy + bh * 0.3], [bx + bw * 0.36, cy]], pal.accent, gold, 2.5, 0.96));
      break;
    }
    case 'deep-dive': {
      // Telescoping descending square arch layers plunging downward cleanly
      [0, 1, 2, 3].forEach((i) => {
        const w0 = bw * (0.8 - i * 0.16);
        const h0 = bh * 0.16;
        shapes.push(rc(cx - w0 * 0.5, by + bh * (0.14 + i * 0.2), w0, h0, pal.accent, 'none', 0, 10, 0.32 + i * 0.22));
      });
      break;
    }
    case 'policy-primer': {
      // Classical civic rotunda dome arch spanning 4 vertical rule columns
      const cw = bw * 0.72;
      const fx = cx - cw * 0.5;
      shapes.push(`<path d="M${fx.toFixed(1)} ${(by + bh * 0.38).toFixed(1)} A${(cw * 0.5).toFixed(1)} ${(bh * 0.28).toFixed(1)} 0 0 1 ${(fx + cw).toFixed(1)} ${(by + bh * 0.38).toFixed(1)} Z" fill="${esc(gold)}" fill-opacity="0.88"/>`);
      [0.1, 0.34, 0.58, 0.82].forEach((xf) => {
        shapes.push(rc(fx + cw * xf, by + bh * 0.42, cw * 0.09, bh * 0.36, pal.accent, 'none', 0, 4, 0.92));
      });
      shapes.push(rc(fx, by + bh * 0.8, cw, 14 * s, pal.secondary, 'none', 0, 5, 0.9));
      break;
    }
    case 'budget-breakdown': {
      // Thick-ring multi-tranche treasury allocation wheel
      const r = u * 0.36;
      const circ = 2 * Math.PI * r;
      shapes.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="${(r * 0.42).toFixed(1)}" stroke-dasharray="${(circ * 0.44).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`);
      shapes.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-width="${(r * 0.42).toFixed(1)}" stroke-dasharray="${(circ * 0.28).toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-circ * 0.45).toFixed(1)}" transform="rotate(-90 ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`);
      shapes.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${esc(gold)}" stroke-width="${(r * 0.42).toFixed(1)}" stroke-dasharray="${(circ * 0.24).toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-circ * 0.74).toFixed(1)}" transform="rotate(-90 ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`);
      break;
    }
    case 'cost-of-x': {
      // Iceberg sticker price above vs 3 stacked hidden-cost blocks below dashed waterline
      const wLine = by + bh * 0.42;
      shapes.push(rc(cx - bw * 0.16, by + bh * 0.14, bw * 0.32, bh * 0.22, gold, 'none', 0, 8, 0.96));
      shapes.push(ln(bx + bw * 0.1, wLine, bx + bw * 0.9, wLine, pal.secondary, 2.5 * s, 0.75, '7 5'));
      [0.48, 0.68].forEach((yf, i) => {
        const w0 = bw * (0.56 + i * 0.14);
        shapes.push(rc(cx - w0 * 0.5, by + bh * yf, w0, bh * 0.15, pal.accent, 'none', 0, 8, 0.72 + i * 0.2));
      });
      break;
    }
    case 'checklist': {
      // 2x2 rounded verification stamp squares (3 checked bright + 1 pending outline)
      const sz = u * 0.34;
      const g = 14 * s;
      const sx = cx - (sz * 2 + g) * 0.5;
      const sy = cy - (sz * 2 + g) * 0.5;
      [0, 1, 2, 3].forEach((i) => {
        const px = sx + (i % 2) * (sz + g);
        const py = sy + Math.floor(i / 2) * (sz + g);
        const done = i < 3;
        shapes.push(rc(px, py, sz, sz, done ? pal.accent : 'none', done ? pal.accent : pal.secondary, 3, 12, done ? 0.94 : 0.85));
        if (done) {
          shapes.push(pl([[px + sz * 0.28, py + sz * 0.52], [px + sz * 0.44, py + sz * 0.68], [px + sz * 0.74, py + sz * 0.32]], '#FFFFFF', 4.5 * s, 0.98));
        }
      });
      break;
    }
    case 'map': {
      // Regional hexagonal tessellation grid highlighting active cluster
      const hr = u * 0.15;
      const centers = [
        [cx - hr * 1.8, cy],
        [cx, cy - hr * 1.05],
        [cx, cy + hr * 1.05],
        [cx + hr * 1.8, cy],
      ];
      centers.forEach(([hx, hy], idx) => {
        const pts: Array<[number, number]> = [];
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          pts.push([hx + Math.cos(a) * hr, hy + Math.sin(a) * hr]);
        }
        shapes.push(pg(pts, idx === 1 ? pal.accent : idx === 3 ? gold : pal.secondary, '#FFFFFF', 2, idx === 1 ? 0.98 : 0.42));
      });
      break;
    }
    case 'quiz': {
      // High-contrast segmented arcade wheel surrounding central '?' disk
      const r = u * 0.38;
      const circ = 2 * Math.PI * r;
      [0, 1, 2, 3].forEach((i) => {
        const col = i === 0 ? gold : i % 2 === 1 ? pal.accent : pal.secondary;
        shapes.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${esc(col)}" stroke-width="${(16 * s).toFixed(1)}" stroke-dasharray="${(circ * 0.21).toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-circ * i * 0.25).toFixed(1)}" transform="rotate(-90 ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`);
      });
      shapes.push(cr(cx, cy, r * 0.46, pal.accent, 'none', 0, 0.95));
      shapes.push(gl('?', cx, cy + r * 0.18, r * 0.56, '#FFFFFF', 0.98));
      break;
    }
    default: {
      shapes.push(cr(cx, cy, u * 0.34, 'none', gold, 3, 0.8));
      shapes.push(cr(cx, cy, u * 0.18, pal.accent, 'none', 0, 0.95));
      break;
    }
  }
  return shapes;
}

