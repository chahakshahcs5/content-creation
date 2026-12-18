import type { KeywordSlug, StudioPayload } from '@/types/studio';
import type { ResolvedThemeTokens } from '../themes';

import { esc } from './shared';
import type { ArtCtx } from './shared';

export function renderBlueprintKeywordArt(slug: string, c: ArtCtx): string[] {
  const { cx, cy, bw, bh, bx, by, u, s, pal, gold, rc, cr, ln, gl, pg, pl } = c;
  const shapes: string[] = [];
  switch (slug) {
    case 'explainer': {
      // 3 interlocking structural concept nodes with orthogonal callout rules
      [0, 1, 2].forEach((i) => {
        const rx = bx + bw * (0.08 + i * 0.3);
        const ry = by + bh * (i === 1 ? 0.2 : 0.48);
        shapes.push(rc(rx, ry, bw * 0.24, bh * 0.32, i === 1 ? pal.accent : pal.surfaceBg, pal.accent, 2.2, 10, 0.95));
        if (i < 2) {
          shapes.push(ln(rx + bw * 0.24, ry + bh * 0.16, rx + bw * 0.3, by + bh * (i === 0 ? 0.36 : 0.64), pal.secondary, 3 * s, 0.85));
        }
      });
      break;
    }
    case 'what-is-this': {
      // Venn boundary plate separating What It Is (solid circle) vs Adjacent Noise (dashed circle)
      const r = u * 0.32;
      shapes.push(cr(cx - r * 0.48, cy, r, pal.accent, pal.accent, 2.5, 0.22));
      shapes.push(cr(cx - r * 0.48, cy, r * 0.52, pal.accent, 'none', 0, 0.92));
      shapes.push(`<circle cx="${(cx + r * 0.52).toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-width="2.5" stroke-dasharray="8 6"/>`);
      break;
    }
    case 'how-it-works': {
      // Orthogonal 2x2 routed circuit nodes connected by crisp PCB traces
      const cw = bw * 0.24;
      const ch = bh * 0.26;
      const pts: Array<[number, number]> = [
        [bx + bw * 0.14, by + bh * 0.18],
        [bx + bw * 0.62, by + bh * 0.18],
        [bx + bw * 0.62, by + bh * 0.56],
        [bx + bw * 0.14, by + bh * 0.56],
      ];
      shapes.push(pl([[pts[0][0] + cw, pts[0][1] + ch * 0.5], [pts[1][0], pts[1][1] + ch * 0.5], [pts[1][0] + cw * 0.5, pts[1][1] + ch], [pts[2][0] + cw * 0.5, pts[2][1]], [pts[3][0] + cw, pts[3][1] + ch * 0.5]], pal.accent, 3.5 * s, 0.85));
      pts.forEach(([px, py], i) => {
        shapes.push(rc(px, py, cw, ch, i === 2 ? pal.accent : pal.surfaceBg, pal.secondary, 2, 8, 0.96));
      });
      break;
    }
    case 'simplified': {
      // Arch bridge linking dense lattice box left to single pure orb right
      shapes.push(rc(bx + bw * 0.08, cy - 26 * s, bw * 0.26, 52 * s, pal.surfaceBg, pal.muted, 2, 8, 0.9));
      shapes.push(`<path d="M${(bx + bw * 0.34).toFixed(1)} ${cy.toFixed(1)} Q${cx.toFixed(1)} ${(by + bh * 0.14).toFixed(1)} ${(bx + bw * 0.78).toFixed(1)} ${cy.toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="${(4.5 * s).toFixed(1)}"/>`);
      shapes.push(cr(bx + bw * 0.82, cy, 22 * s, pal.accent, 'none', 0, 0.96));
      break;
    }
    case 'knowledge': {
      // Architectural 3-pillar foundation holding unified keystone arch above
      shapes.push(rc(bx + bw * 0.14, by + bh * 0.16, bw * 0.72, 24 * s, gold, 'none', 0, 8, 0.92));
      [0.18, 0.44, 0.7].forEach((xf, i) => {
        shapes.push(rc(bx + bw * xf, by + bh * 0.34, bw * 0.12, bh * 0.44, i === 1 ? pal.accent : pal.surfaceBg, pal.secondary, 2, 6, 0.95));
      });
      shapes.push(rc(bx + bw * 0.12, by + bh * 0.8, bw * 0.76, 12 * s, pal.secondary, 'none', 0, 4, 0.88));
      break;
    }
    case 'glossary': {
      // Cross-reference taxonomy tree branching from 1 parent headword node to 3 terms
      const lx = bx + bw * 0.14;
      [0.24, 0.5, 0.76].forEach((yf, i) => {
        const ty = by + bh * yf;
        shapes.push(ln(lx + 42 * s, cy, bx + bw * 0.54, ty, pal.secondary, 2.5 * s, 0.75));
        shapes.push(rc(bx + bw * 0.54, ty - 14 * s, bw * 0.34, 28 * s, pal.surfaceBg, i === 0 ? pal.accent : pal.surfaceBorder, 2, 8, 0.95));
      });
      shapes.push(rc(lx - 14 * s, cy - 22 * s, 68 * s, 44 * s, pal.accent, 'none', 0, 10, 0.96));
      break;
    }
    case 'faq': {
      // '?' origin diamond branching right to 3 clean resolved checklist dots
      const lx = bx + bw * 0.2;
      [0.24, 0.5, 0.76].forEach((yf) => {
        const ty = by + bh * yf;
        shapes.push(ln(lx + 24 * s, cy, bx + bw * 0.54, ty, pal.accent, 2.5 * s, 0.7));
        shapes.push(rc(bx + bw * 0.54, ty - 12 * s, bw * 0.34, 24 * s, pal.surfaceBg, pal.secondary, 2, 10, 0.95));
      });
      shapes.push(cr(lx, cy, 24 * s, pal.accent, 'none', 0, 0.96));
      shapes.push(gl('?', lx, cy + 10 * s, 26 * s, '#FFFFFF', 0.98));
      break;
    }
    case 'cheat-sheet': {
      // Perforated 3x2 index pegboard matrix with top punch holes
      const cols = 3;
      const rows = 2;
      const cw = (bw * 0.8 - 20 * s) / cols;
      const ch = (bh * 0.72 - 12 * s) / rows;
      const sx = bx + bw * 0.1;
      const sy = by + bh * 0.18;
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const hit = r === 0 && col === 0;
          shapes.push(rc(sx + col * (cw + 10 * s), sy + r * (ch + 12 * s), cw, ch, hit ? pal.accent : pal.surfaceBg, pal.surfaceBorder, 1.8, 10, 0.95));
        }
      }
      break;
    }
    case 'data': {
      // Precision XY quadrant axis with proportional scatter bubbles
      const axX = bx + bw * 0.16;
      const axY = by + bh * 0.82;
      shapes.push(ln(axX, by + bh * 0.14, axX, axY, pal.inkStrong, 2.5, 0.6));
      shapes.push(ln(axX, axY, bx + bw * 0.88, axY, pal.inkStrong, 2.5, 0.6));
      [
        [0.32, 0.64, 12, pal.secondary],
        [0.48, 0.44, 16, pal.accent],
        [0.64, 0.56, 10, gold],
        [0.78, 0.28, 22, pal.accent],
      ].forEach(([xf, yf, rad, col]) => {
        shapes.push(cr(bx + bw * Number(xf), by + bh * Number(yf), Number(rad) * s, String(col), pal.surfaceBg, 2, 0.9));
      });
      break;
    }
    case 'statistics': {
      // Grouped survey dot-plot rows (4 horizontal metric rows with bead ratings)
      [0.24, 0.42, 0.6, 0.78].forEach((yf, r) => {
        const py = by + bh * yf;
        shapes.push(ln(bx + bw * 0.12, py, bx + bw * 0.88, py, pal.hairline, 2, 0.7));
        const active = 5 - (r % 3);
        for (let i = 0; i < 6; i++) {
          shapes.push(cr(bx + bw * (0.22 + i * 0.11), py, 8 * s, i < active ? (r === 0 ? pal.accent : pal.secondary) : pal.surfaceBorder, 'none', 0, 0.94));
        }
      });
      break;
    }
    case 'analytical': {
      // Ishikawa causal bone diagram converging rightward to outcome octagon
      const spineX1 = bx + bw * 0.1;
      const spineX2 = bx + bw * 0.74;
      shapes.push(ln(spineX1, cy, spineX2, cy, pal.accent, 4 * s, 0.9));
      [0.26, 0.5].forEach((xf) => {
        const sx = bx + bw * xf;
        shapes.push(ln(sx - 28 * s, by + bh * 0.2, sx, cy, pal.secondary, 3 * s, 0.85));
        shapes.push(ln(sx - 28 * s, by + bh * 0.8, sx, cy, gold, 3 * s, 0.85));
      });
      shapes.push(rc(spineX2, cy - 22 * s, 44 * s, 44 * s, pal.accent, 'none', 0, 10, 0.96));
      break;
    }
    case 'facts': {
      // Indexed numbered claim rows each anchored with verified shield dot
      [0.24, 0.5, 0.76].forEach((yf) => {
        const py = by + bh * yf;
        shapes.push(rc(bx + bw * 0.1, py - 14 * s, bw * 0.8, 28 * s, pal.surfaceBg, pal.secondary, 1.8, 8, 0.95));
        shapes.push(cr(bx + bw * 0.18, py, 8 * s, '#059669', 'none', 0, 1));
        shapes.push(ln(bx + bw * 0.26, py, bx + bw * 0.82, py, pal.ink, 4 * s, 0.45));
      });
      break;
    }
    case 'myth-vs-fact': {
      // Filter aperture gate: false circles blocked on left, truth passes straight through center gate
      shapes.push(ln(cx, by + bh * 0.12, cx, by + bh * 0.36, pal.inkStrong, 4 * s, 0.7));
      shapes.push(ln(cx, by + bh * 0.64, cx, by + bh * 0.88, pal.inkStrong, 4 * s, 0.7));
      shapes.push(cr(bx + bw * 0.24, by + bh * 0.26, 12 * s, '#DC2626', 'none', 0, 0.85));
      shapes.push(ln(bx + bw * 0.18, cy, bx + bw * 0.82, cy, '#059669', 6 * s, 0.96));
      shapes.push(pl([[bx + bw * 0.74, cy - 12 * s], [bx + bw * 0.84, cy], [bx + bw * 0.74, cy + 12 * s]], '#059669', 6 * s, 0.96));
      break;
    }
    case 'fact-check': {
      // One highlighted assertion block linked back via dotted trace lines to 3 source squares
      shapes.push(rc(bx + bw * 0.08, cy - 22 * s, bw * 0.34, 44 * s, pal.accent, 'none', 0, 10, 0.96));
      [0.24, 0.5, 0.76].forEach((yf) => {
        const py = by + bh * yf;
        shapes.push(ln(bx + bw * 0.42, cy, bx + bw * 0.68, py, pal.secondary, 2.5 * s, 0.75, '5 4'));
        shapes.push(rc(bx + bw * 0.68, py - 12 * s, bw * 0.2, 24 * s, pal.surfaceBg, '#059669', 2, 6, 0.95));
      });
      break;
    }
    case 'one-number-decoded': {
      // Precision Fraction / Denominator Specimen: Bold numerator bar over fraction line & 2 split denominator bars
      shapes.push(rc(bx + bw * 0.22, by + bh * 0.18, bw * 0.56, 30 * s, pal.accent, 'none', 0, 10, 0.96));
      shapes.push(ln(bx + bw * 0.12, cy, bx + bw * 0.88, cy, pal.inkStrong, 4 * s, 0.85));
      shapes.push(rc(bx + bw * 0.18, cy + bh * 0.16, bw * 0.3, 24 * s, '#059669', 'none', 0, 8, 0.88));
      shapes.push(rc(bx + bw * 0.52, cy + bh * 0.16, bw * 0.3, 24 * s, pal.secondary, 'none', 0, 8, 0.88));
      break;
    }
    case 'paradox': {
      // Symmetrical opposing triangular peaks rising above and falling below flat fulcrum rail
      shapes.push(ln(bx + bw * 0.1, cy, bx + bw * 0.9, cy, pal.inkStrong, 3, 0.75));
      shapes.push(pg([[bx + bw * 0.2, cy], [bx + bw * 0.36, by + bh * 0.16], [bx + bw * 0.52, cy]], pal.accent, 'none', 0, 0.92));
      shapes.push(pg([[bx + bw * 0.48, cy], [bx + bw * 0.64, by + bh * 0.84], [bx + bw * 0.8, cy]], pal.secondary, 'none', 0, 0.92));
      break;
    }
    case 'ranking-top-n': {
      // Clean 4-slice stepped hierarchy pyramid plate
      [0.24, 0.44, 0.64, 0.84].forEach((wf, i) => {
        const py = by + bh * (0.14 + i * 0.19);
        const rw = bw * 0.78 * wf;
        shapes.push(rc(cx - rw * 0.5, py, rw, 20 * s, i === 0 ? gold : i === 1 ? pal.accent : pal.secondary, 'none', 0, 8, i < 2 ? 0.96 : 0.72 - i * 0.1));
      });
      break;
    }
    case 'comparison': {
      // 3x3 comparative matrix grid highlighting column winners
      const cw = bw * 0.22;
      const g = 10 * s;
      const sx = cx - (cw * 3 + g * 2) * 0.5;
      [0, 1, 2].forEach((r) => {
        [0, 1, 2].forEach((col) => {
          const py = by + bh * (0.18 + r * 0.24);
          const hit = (r + col) % 2 === 0;
          shapes.push(rc(sx + col * (cw + g), py, cw, 20 * s, hit ? (col === 0 ? pal.accent : pal.secondary) : pal.surfaceBg, pal.surfaceBorder, 1.5, 6, 0.94));
        });
      });
      break;
    }
    case 'timeline': {
      // Graduated precision ruler rail with 4 vertical inflection ticks and capped marker dot
      const yR = by + bh * 0.66;
      shapes.push(ln(bx + bw * 0.1, yR, bx + bw * 0.9, yR, pal.inkStrong, 3 * s, 0.85));
      [0.2, 0.4, 0.62, 0.84].forEach((xf, idx) => {
        const tx = bx + bw * xf;
        const h0 = bh * (0.18 + (idx % 2 === 1 ? 0.26 : 0.12) + (idx === 3 ? 0.14 : 0));
        shapes.push(ln(tx, yR, tx, yR - h0, idx === 3 ? pal.accent : pal.secondary, 4 * s, 0.92));
        shapes.push(cr(tx, yR - h0, idx === 3 ? 11 * s : 7 * s, idx === 3 ? gold : pal.accent, pal.surfaceBg, 2, 1));
      });
      break;
    }
    case 'before-after': {
      // Diagonal transition frame morphing wireframe corner to solid accent polygon
      shapes.push(rc(bx + bw * 0.12, by + bh * 0.16, bw * 0.76, bh * 0.68, pal.surfaceBg, pal.surfaceBorder, 2, 14, 0.92));
      shapes.push(pg([[bx + bw * 0.12, by + bh * 0.84], [bx + bw * 0.88, by + bh * 0.16], [bx + bw * 0.88, by + bh * 0.84]], pal.accent, 'none', 0, 0.9));
      break;
    }
    case 'then-vs-now': {
      // Twin-axis precision slopegraph showing 3 clean metric trajectories
      const lx = bx + bw * 0.2;
      const rx = bx + bw * 0.8;
      shapes.push(ln(lx, by + bh * 0.14, lx, by + bh * 0.86, pal.hairline, 2.5, 0.9));
      shapes.push(ln(rx, by + bh * 0.14, rx, by + bh * 0.86, pal.accent, 3, 0.9));
      [
        [0.68, 0.22, pal.accent],
        [0.44, 0.42, gold],
        [0.26, 0.72, pal.secondary],
      ].forEach(([y1f, y2f, col]) => {
        shapes.push(ln(lx, by + bh * Number(y1f), rx, by + bh * Number(y2f), String(col), 4.5 * s, 0.9));
        shapes.push(cr(lx, by + bh * Number(y1f), 6 * s, String(col), 'none', 0, 1));
        shapes.push(cr(rx, by + bh * Number(y2f), 8 * s, String(col), '#FFFFFF', 2, 1));
      });
      break;
    }
    case 'roadmap': {
      // Dual-track checkpoint gates converging on finish flag banner
      [0.34, 0.66].forEach((yf, row) => {
        const py = by + bh * yf;
        shapes.push(ln(bx + bw * 0.12, py, bx + bw * 0.86, py, row === 0 ? pal.accent : pal.secondary, 3.5 * s, 0.85));
        [0.24, 0.52, 0.8].forEach((xf, idx) => {
          shapes.push(cr(bx + bw * xf, py, idx === 2 ? 11 * s : 8 * s, idx === 2 ? gold : pal.surfaceBg, row === 0 ? pal.accent : pal.secondary, 3, 1));
        });
      });
      break;
    }
    case 'state-of-play': {
      // Quad-sector diagnostic dial with highlighted live active quadrant
      const r = u * 0.36;
      shapes.push(cr(cx, cy, r, pal.surfaceBg, pal.surfaceBorder, 2.2, 0.95));
      shapes.push(`<path d="M${cx.toFixed(1)} ${cy.toFixed(1)} L${cx.toFixed(1)} ${(cy - r).toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(cx + r).toFixed(1)} ${cy.toFixed(1)} Z" fill="${esc(pal.accent)}" fill-opacity="0.92"/>`);
      shapes.push(ln(cx - r, cy, cx + r, cy, pal.hairline, 1.8, 0.9));
      shapes.push(ln(cx, cy - r, cx, cy + r, pal.hairline, 1.8, 0.9));
      break;
    }
    case 'insights': {
      // 3-domino causal step chain reaction (Order 1 -> 2 -> 3)
      [0, 1, 2].forEach((i) => {
        const rx = bx + bw * (0.14 + i * 0.28);
        const rw = bw * 0.16;
        shapes.push(rc(rx, by + bh * (0.28 - i * 0.06), rw, bh * (0.48 + i * 0.08), i === 2 ? pal.accent : i === 1 ? pal.secondary : pal.surfaceBg, pal.accent, 2, 10, 0.95));
      });
      break;
    }
    case 'why-it-matters': {
      // Dual expanding beam arcs linking origin block to daily horizon strip
      shapes.push(pg([[bx + bw * 0.14, cy], [bx + bw * 0.84, by + bh * 0.18], [bx + bw * 0.84, by + bh * 0.82]], pal.accent, 'none', 0, 0.18));
      shapes.push(cr(bx + bw * 0.14, cy, 16 * s, pal.accent, 'none', 0, 0.96));
      [0.24, 0.5, 0.76].forEach((yf) => {
        shapes.push(cr(bx + bw * 0.84, by + bh * yf, 9 * s, gold, 'none', 0, 0.95));
      });
      break;
    }
    case 'winners-losers': {
      // Opposing bold green UP triangle & crimson DOWN wedge
      shapes.push(pg([[cx - bw * 0.22, by + bh * 0.18], [cx - bw * 0.04, by + bh * 0.74], [cx - bw * 0.4, by + bh * 0.74]], '#059669', 'none', 0, 0.9));
      shapes.push(pg([[cx + bw * 0.04, by + bh * 0.26], [cx + bw * 0.4, by + bh * 0.26], [cx + bw * 0.22, by + bh * 0.82]], '#DC2626', 'none', 0, 0.82));
      break;
    }
    case 'case-study': {
      // Architectural corner caliper extracting 1 focal specimen block cleanly out of roster
      shapes.push(rc(bx + bw * 0.14, by + bh * 0.16, bw * 0.72, bh * 0.68, pal.surfaceBg, pal.surfaceBorder, 2, 12, 0.9));
      const sw = bw * 0.36;
      const sh = bh * 0.34;
      shapes.push(rc(cx - sw * 0.5, cy - sh * 0.5, sw, sh, pal.accent, 'none', 0, 10, 0.96));
      shapes.push(rc(cx - sw * 0.5 + 12 * s, cy - 4 * s, sw - 24 * s, 8 * s, '#FFFFFF', 'none', 0, 4, 0.9));
      break;
    }
    case 'profile': {
      // Executive org-chart hierarchy: apex seal branching cleanly to 3 pillar nodes
      shapes.push(rc(cx - bw * 0.14, by + bh * 0.14, bw * 0.28, 28 * s, pal.accent, 'none', 0, 8, 0.96));
      [0.2, 0.5, 0.8].forEach((xf, i) => {
        const px = bx + bw * xf;
        shapes.push(ln(cx, by + bh * 0.28, px, by + bh * 0.6, pal.secondary, 2.5 * s, 0.8));
        shapes.push(rc(px - bw * 0.11, by + bh * 0.6, bw * 0.22, bh * 0.24, pal.surfaceBg, i === 1 ? pal.accent : pal.secondary, 2, 8, 0.95));
      });
      break;
    }
    case 'quote': {
      // Bold primary quotation slab anchored by official circular attribution seal underneath
      shapes.push(rc(bx + bw * 0.1, by + bh * 0.16, bw * 0.8, bh * 0.44, pal.surfaceBg, pal.accent, 2.2, 12, 0.96));
      shapes.push(ln(bx + bw * 0.18, by + bh * 0.32, bx + bw * 0.82, by + bh * 0.32, pal.inkStrong, 5 * s, 0.7));
      shapes.push(ln(bx + bw * 0.18, by + bh * 0.46, bx + bw * 0.64, by + bh * 0.46, pal.ink, 4 * s, 0.35));
      shapes.push(cr(bx + bw * 0.2, by + bh * 0.76, 16 * s, gold, 'none', 0, 0.95));
      shapes.push(ln(bx + bw * 0.28, by + bh * 0.76, bx + bw * 0.68, by + bh * 0.76, pal.accent, 4 * s, 0.85));
      break;
    }
    case 'counterpoint': {
      // Straight flat consensus trajectory interrupted by sharply diverging rebuttal fork
      shapes.push(ln(bx + bw * 0.1, by + bh * 0.72, bx + bw * 0.88, by + bh * 0.72, pal.muted, 4 * s, 0.65, '8 6'));
      shapes.push(pl([[bx + bw * 0.1, by + bh * 0.72], [cx, by + bh * 0.72], [bx + bw * 0.86, by + bh * 0.2]], pal.accent, 6 * s, 0.96));
      shapes.push(cr(bx + bw * 0.86, by + bh * 0.2, 10 * s, gold, 'none', 0, 1));
      break;
    }
    case 'deep-dive': {
      // Cross-section strata blocks sliced diagonally by clear fault axis
      [0.18, 0.4, 0.62].forEach((yf, i) => {
        shapes.push(rc(bx + bw * 0.12, by + bh * yf, bw * 0.76, 20 * s, i === 2 ? pal.accent : i === 1 ? pal.secondary : pal.surfaceBg, pal.surfaceBorder, 1.5, 6, 0.9));
      });
      shapes.push(ln(bx + bw * 0.36, by + bh * 0.12, bx + bw * 0.64, by + bh * 0.88, gold, 4.5 * s, 0.95));
      break;
    }
    case 'policy-primer': {
      // Three-pillar statutory gate frame (Scope | Eligibility | Process)
      [0, 1, 2].forEach((i) => {
        const rx = bx + bw * (0.1 + i * 0.28);
        shapes.push(rc(rx, by + bh * 0.24, bw * 0.24, bh * 0.58, i === 1 ? pal.accent : pal.surfaceBg, pal.accent, 2, 10, 0.95));
        shapes.push(rc(rx + 12 * s, by + bh * 0.34, bw * 0.24 - 24 * s, 10 * s, i === 1 ? '#FFFFFF' : gold, 'none', 0, 5, 0.9));
      });
      shapes.push(ln(bx + bw * 0.1, by + bh * 0.14, bx + bw * 0.9, by + bh * 0.14, pal.inkStrong, 4 * s, 0.7));
      break;
    }
    case 'budget-breakdown': {
      // Stepped Sankey fiscal allocation split: 1 left trunk fanning out to 3 distinct right allocations
      shapes.push(rc(bx + bw * 0.08, by + bh * 0.28, bw * 0.2, bh * 0.44, pal.accent, 'none', 0, 10, 0.95));
      [0.24, 0.5, 0.76].forEach((yf, i) => {
        const ty = by + bh * yf;
        shapes.push(ln(bx + bw * 0.28, cy, bx + bw * 0.58, ty, i === 0 ? pal.accent : i === 1 ? pal.secondary : gold, (6 - i) * s, 0.88));
        shapes.push(rc(bx + bw * 0.58, ty - 14 * s, bw * (0.3 - i * 0.04), 28 * s, i === 0 ? pal.accent : i === 1 ? pal.secondary : gold, 'none', 0, 8, 0.94));
      });
      break;
    }
    case 'cost-of-x': {
      // Unit economics compound cost stack (Base + Overhead + Hidden = Headline Price)
      const cols = [pal.secondary, gold, pal.accent];
      [0.54, 0.36, 0.18].forEach((yf, i) => {
        shapes.push(rc(bx + bw * 0.16, by + bh * yf, bw * 0.34, 22 * s, cols[i], 'none', 0, 6, 0.92));
      });
      shapes.push(ln(bx + bw * 0.54, cy, bx + bw * 0.62, cy, pal.inkStrong, 4 * s, 0.8));
      shapes.push(rc(bx + bw * 0.66, by + bh * 0.18, bw * 0.22, bh * 0.64, pal.accent, 'none', 0, 10, 0.96));
      break;
    }
    case 'checklist': {
      // Vertical verification spine with branching horizontal audit sign-off bars
      const vx = bx + bw * 0.2;
      shapes.push(ln(vx, by + bh * 0.16, vx, by + bh * 0.84, pal.secondary, 3.5 * s, 0.85));
      [0.24, 0.5, 0.76].forEach((yf, i) => {
        const py = by + bh * yf;
        shapes.push(cr(vx, py, 11 * s, i < 2 ? '#059669' : pal.surfaceBg, pal.secondary, 2.5, 1));
        shapes.push(rc(vx + 22 * s, py - 12 * s, bw * (0.64 - i * 0.1), 24 * s, pal.surfaceBg, pal.surfaceBorder, 1.8, 8, 0.95));
      });
      break;
    }
    case 'map': {
      // Survey sector N/E/S/W compass cross linking 3 spatial hub beacons
      shapes.push(ln(cx, by + bh * 0.12, cx, by + bh * 0.88, pal.hairline, 2, 0.85));
      shapes.push(ln(bx + bw * 0.12, cy, bx + bw * 0.88, cy, pal.hairline, 2, 0.85));
      const p1: [number, number] = [bx + bw * 0.28, by + bh * 0.34];
      const p2: [number, number] = [bx + bw * 0.66, by + bh * 0.28];
      const p3: [number, number] = [bx + bw * 0.62, by + bh * 0.68];
      shapes.push(pl([p1, p2, p3], pal.accent, 3 * s, 0.85, '6 4'));
      [p1, p2, p3].forEach(([px, py], i) => {
        shapes.push(cr(px, py, 14 * s, i === 1 ? pal.accent : pal.secondary, 'none', 0, 0.22));
        shapes.push(cr(px, py, 8 * s, i === 1 ? pal.accent : pal.secondary, '#FFFFFF', 2, 1));
      });
      break;
    }
    case 'quiz': {
      // Precision OMR Optical Answer Bubble Sheet Grid (4 rows x 4 bubbles with filled selection)
      [0.24, 0.42, 0.6, 0.78].forEach((yf, r) => {
        const py = by + bh * yf;
        const pick = (r + 1) % 4;
        for (let c0 = 0; c0 < 4; c0++) {
          const hit = c0 === pick;
          shapes.push(cr(bx + bw * (0.24 + c0 * 0.17), py, 11 * s, hit ? pal.accent : pal.surfaceBg, hit ? pal.accent : pal.surfaceBorder, 2.2, 0.96));
        }
      });
      break;
    }
    default: {
      shapes.push(rc(bx + bw * 0.16, by + bh * 0.2, bw * 0.68, bh * 0.6, pal.surfaceBg, pal.accent, 2, 12, 0.95));
      shapes.push(cr(cx, cy, u * 0.16, pal.accent, 'none', 0, 0.95));
      break;
    }
  }
  return shapes;
}

