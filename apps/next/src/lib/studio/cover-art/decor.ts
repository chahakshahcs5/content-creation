import type { KeywordSlug, StudioPayload } from '@/types/studio';
import type { ResolvedThemeTokens } from '../themes';

import { getKeywordVibe } from './vibe';
import type { Pal } from './vibe';
import { esc } from './shared';

export function renderCoverDecor(
  slug: KeywordSlug | string,
  w: number,
  h: number,
  pal: Pal,
  s: number
): string {
  const vibe = getKeywordVibe(slug);
  const parts: string[] = [];

  switch (vibe.decor) {
    case 'chapters': {
      const chapterCols = [pal.accent, pal.secondary, pal.gold || pal.accent, pal.surfaceBorder];
      for (let i = 0; i < 4; i++) {
        const ty = h * (0.24 + i * 0.12);
        parts.push(`<rect x="${(w - 20 * s).toFixed(1)}" y="${ty.toFixed(1)}" width="${(20 * s).toFixed(1)}" height="${(42 * s).toFixed(1)}" rx="4" fill="${esc(chapterCols[i])}" fill-opacity="${i < 3 ? '0.88' : '0.65'}"/>`);
      }
      break;
    }
    case 'lexicon': {
      const m = 24 * s;
      parts.push(`<rect x="${m.toFixed(1)}" y="${m.toFixed(1)}" width="${(w - 2 * m).toFixed(1)}" height="${(h - 2 * m).toFixed(1)}" rx="8" fill="none" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
      parts.push(`<text x="${(w - 40 * s).toFixed(1)}" y="${(h * 0.24).toFixed(1)}" font-size="${(64 * s).toFixed(1)}" font-weight="900" font-family="Georgia, serif" fill="${esc(pal.accent)}" fill-opacity="0.13" text-anchor="end">[def.]</text>`);
      break;
    }
    case 'blueprint': {
      const step = Math.max(36, 48 * s);
      const gl: string[] = [];
      for (let gx = step; gx < w; gx += step) gl.push(`<line x1="${gx.toFixed(0)}" y1="0" x2="${gx.toFixed(0)}" y2="${h}"/>`);
      for (let gy = step; gy < h; gy += step) gl.push(`<line x1="0" y1="${gy.toFixed(0)}" x2="${w}" y2="${gy.toFixed(0)}"/>`);
      parts.push(`<g stroke="${esc(pal.accent)}" stroke-opacity="0.09" stroke-width="1">${gl.join('')}</g>`);
      parts.push(`<path d="M${28 * s} ${52 * s} L${28 * s} ${28 * s} L${52 * s} ${28 * s} M${w - 52 * s} ${28 * s} L${w - 28 * s} ${28 * s} L${w - 28 * s} ${52 * s}" fill="none" stroke="${esc(pal.accent)}" stroke-width="2.5" stroke-opacity="0.5"/>`);
      break;
    }
    case 'clouds': {
      parts.push(`<circle cx="${(w * 0.88).toFixed(1)}" cy="${(h * 0.2).toFixed(1)}" r="${(120 * s).toFixed(1)}" fill="${esc(pal.secondary)}" fill-opacity="0.11"/>`);
      parts.push(`<circle cx="${(w * 0.14).toFixed(1)}" cy="${(h * 0.72).toFixed(1)}" r="${(95 * s).toFixed(1)}" fill="${esc(pal.accent)}" fill-opacity="0.09"/>`);
      break;
    }
    case 'broadsheet': {
      const m = 28 * s;
      parts.push(`<rect x="${m.toFixed(1)}" y="${m.toFixed(1)}" width="${(w - 2 * m).toFixed(1)}" height="${(h - 2 * m).toFixed(1)}" fill="none" stroke="${esc(pal.ink)}" stroke-opacity="0.22" stroke-width="2"/>`);
      parts.push(`<rect x="${(m + 6 * s).toFixed(1)}" y="${(m + 6 * s).toFixed(1)}" width="${(w - 2 * (m + 6 * s)).toFixed(1)}" height="${(h - 2 * (m + 6 * s)).toFixed(1)}" fill="none" stroke="${esc(pal.hairline)}" stroke-width="1"/>`);
      break;
    }
    case 'az-index': {
      const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'Z'];
      letters.forEach((ch, idx) => {
        const y = h * (0.2 + idx * 0.085);
        parts.push(`<text x="${(w - 26 * s).toFixed(1)}" y="${y.toFixed(1)}" font-size="${(16 * s).toFixed(1)}" font-weight="900" fill="${esc(idx === 0 ? pal.accent : pal.muted)}" fill-opacity="0.18" text-anchor="middle" font-family="Segoe UI, sans-serif">${ch}</text>`);
      });
      break;
    }
    case 'watermark-q': {
      parts.push(`<text x="${(w * 0.88).toFixed(1)}" y="${(h * 0.36).toFixed(1)}" font-size="${(270 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" fill-opacity="0.11" text-anchor="end" font-family="Segoe UI, sans-serif">?</text>`);
      break;
    }
    case 'perforated': {
      const m = 24 * s;
      parts.push(`<rect x="${m.toFixed(1)}" y="${m.toFixed(1)}" width="${(w - 2 * m).toFixed(1)}" height="${(h - 2 * m).toFixed(1)}" rx="12" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.38" stroke-width="2" stroke-dasharray="10 8"/>`);
      break;
    }
    case 'chart-grid': {
      for (let i = 1; i <= 5; i++) {
        const gy = h * (0.16 + i * 0.13);
        parts.push(`<line x1="0" y1="${gy.toFixed(1)}" x2="${w}" y2="${gy.toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1" stroke-dasharray="4 6"/>`);
      }
      break;
    }
    case 'waffle-ticks': {
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          parts.push(`<circle cx="${(w - (36 + c * 16) * s).toFixed(1)}" cy="${((36 + r * 16) * s).toFixed(1)}" r="${(2.6 * s).toFixed(1)}" fill="${esc(pal.accent)}" fill-opacity="0.22"/>`);
        }
      }
      break;
    }
    case 'crosshair': {
      const cx = w * 0.82;
      const cy = h * 0.24;
      parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(58 * s).toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.18" stroke-width="1.5"/>`);
      parts.push(`<line x1="${(cx - 76 * s).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + 76 * s).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${esc(pal.accent)}" stroke-opacity="0.2" stroke-width="1.5"/>`);
      parts.push(`<line x1="${cx.toFixed(1)}" y1="${(cy - 76 * s).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(cy + 76 * s).toFixed(1)}" stroke="${esc(pal.accent)}" stroke-opacity="0.2" stroke-width="1.5"/>`);
      break;
    }
    case 'wire-seal': {
      parts.push(`<circle cx="${(w * 0.84).toFixed(1)}" cy="${(h * 0.21).toFixed(1)}" r="${(48 * s).toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-opacity="0.25" stroke-width="3" stroke-dasharray="6 4"/>`);
      parts.push(`<text x="${(w * 0.84).toFixed(1)}" y="${(h * 0.22).toFixed(1)}" font-size="${(30 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.secondary)}" fill-opacity="0.28" text-anchor="middle">✓</text>`);
      break;
    }
    case 'myth-split': {
      parts.push(`<polygon points="0,0 ${w},0 ${w},${(h * 0.48).toFixed(1)} 0,${(h * 0.56).toFixed(1)}" fill="#DC2626" fill-opacity="0.06"/>`);
      parts.push(`<polygon points="0,${(h * 0.56).toFixed(1)} ${w},${(h * 0.48).toFixed(1)} ${w},${h} 0,${h}" fill="#059669" fill-opacity="0.07"/>`);
      break;
    }
    case 'audit-reticle': {
      const cx = w * 0.84;
      const cy = h * 0.2;
      parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(44 * s).toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.28" stroke-width="4"/>`);
      parts.push(`<line x1="${(cx + 30 * s).toFixed(1)}" y1="${(cy + 30 * s).toFixed(1)}" x2="${(cx + 68 * s).toFixed(1)}" y2="${(cy + 68 * s).toFixed(1)}" stroke="${esc(pal.accent)}" stroke-opacity="0.28" stroke-width="7" stroke-linecap="round"/>`);
      break;
    }
    case 'caliper': {
      parts.push(`<text x="${(w * 0.9).toFixed(1)}" y="${(h * 0.35).toFixed(1)}" font-size="${(200 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" fill-opacity="0.08" text-anchor="end" font-family="Segoe UI, sans-serif">#1</text>`);
      break;
    }
    case 'tension-slash': {
      parts.push(`<polygon points="${(w * 0.55).toFixed(1)},0 ${w},0 ${w},${(h * 0.42).toFixed(1)}" fill="${esc(pal.accent)}" fill-opacity="0.14"/>`);
      parts.push(`<polygon points="0,${(h * 0.58).toFixed(1)} ${(w * 0.45).toFixed(1)},${h} 0,${h}" fill="${esc(pal.secondary)}" fill-opacity="0.14"/>`);
      break;
    }
    case 'podium-lines': {
      parts.push(`<rect x="0" y="0" width="${w}" height="${(12 * s).toFixed(1)}" fill="${esc(pal.gold || pal.accent)}"/>`);
      break;
    }
    case 'versus-split': {
      parts.push(`<rect x="${(w * 0.5).toFixed(1)}" y="0" width="${(w * 0.5).toFixed(1)}" height="${h}" fill="${esc(pal.secondary)}" fill-opacity="0.045"/>`);
      break;
    }
    case 'ruler-spine': {
      const rx = 20 * s;
      parts.push(`<line x1="${rx.toFixed(1)}" y1="${(60 * s).toFixed(1)}" x2="${rx.toFixed(1)}" y2="${(h - 90 * s).toFixed(1)}" stroke="${esc(pal.accent)}" stroke-opacity="0.35" stroke-width="2.5"/>`);
      for (let i = 0; i < 8; i++) {
        const ty = 90 * s + i * ((h - 200 * s) / 7);
        parts.push(`<line x1="${(rx - 7 * s).toFixed(1)}" y1="${ty.toFixed(1)}" x2="${(rx + 7 * s).toFixed(1)}" y2="${ty.toFixed(1)}" stroke="${esc(pal.accent)}" stroke-opacity="0.45" stroke-width="2"/>`);
      }
      break;
    }
    case 'curtain-shift': {
      parts.push(`<rect x="0" y="0" width="${(w * 0.5).toFixed(1)}" height="${h}" fill="${esc(pal.ink)}" fill-opacity="0.04"/>`);
      parts.push(`<line x1="${(w * 0.5).toFixed(1)}" y1="0" x2="${(w * 0.5).toFixed(1)}" y2="${h}" stroke="${esc(pal.accent)}" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="8 8"/>`);
      break;
    }
    case 'slope-frame': {
      parts.push(`<line x1="0" y1="${(h * 0.8).toFixed(1)}" x2="${w}" y2="${(h * 0.25).toFixed(1)}" stroke="${esc(pal.accent)}" stroke-opacity="0.12" stroke-width="${(36 * s).toFixed(1)}"/>`);
      break;
    }
    case 'horizon-rays': {
      parts.push(`<line x1="${(w * 0.1).toFixed(1)}" y1="${(h * 0.88).toFixed(1)}" x2="${(w * 0.96).toFixed(1)}" y2="${(h * 0.16).toFixed(1)}" stroke="${esc(pal.secondary)}" stroke-opacity="0.16" stroke-width="3" stroke-dasharray="10 8"/>`);
      break;
    }
    case 'radar-corner': {
      const cx = w * 0.85;
      const cy = h * 0.2;
      [48, 86, 126].forEach((r) => {
        parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * s).toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-opacity="0.18" stroke-width="1.5"/>`);
      });
      parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(7 * s).toFixed(1)}" fill="${esc(pal.secondary)}" fill-opacity="0.6"/>`);
      break;
    }
    case 'ripple-corner': {
      [70, 120, 175].forEach((r) => {
        parts.push(`<circle cx="${(w * 0.14).toFixed(1)}" cy="${(h * 0.16).toFixed(1)}" r="${(r * s).toFixed(1)}" fill="none" stroke="${esc(pal.gold || pal.accent)}" stroke-opacity="0.16" stroke-width="1.8"/>`);
      });
      break;
    }
    case 'target-halo': {
      const cx = w * 0.5;
      const cy = h * 0.62;
      [180, 120].forEach((r) => {
        parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * s).toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.11" stroke-width="2"/>`);
      });
      break;
    }
    case 'ticker-wedges': {
      parts.push(`<polygon points="0,0 ${(w * 0.38).toFixed(1)},0 0,${(h * 0.24).toFixed(1)}" fill="#059669" fill-opacity="0.14"/>`);
      parts.push(`<polygon points="${w},${h} ${(w * 0.62).toFixed(1)},${h} ${w},${(h * 0.76).toFixed(1)}" fill="#DC2626" fill-opacity="0.14"/>`);
      break;
    }
    case 'folder-tab': {
      parts.push(`<path d="M${28 * s} ${28 * s} L${210 * s} ${28 * s} L${238 * s} ${52 * s} L${w - 28 * s} ${52 * s} L${w - 28 * s} ${h - 28 * s} L${28 * s} ${h - 28 * s} Z" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.34" stroke-width="2.5"/>`);
      break;
    }
    case 'portrait-frame': {
      const m = 22 * s;
      parts.push(`<rect x="${m.toFixed(1)}" y="${m.toFixed(1)}" width="${(w - 2 * m).toFixed(1)}" height="${(h - 2 * m).toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="${(6 * s).toFixed(1)}"/>`);
      parts.push(`<rect x="${(m + 9 * s).toFixed(1)}" y="${(m + 9 * s).toFixed(1)}" width="${(w - 2 * (m + 9 * s)).toFixed(1)}" height="${(h - 2 * (m + 9 * s)).toFixed(1)}" fill="none" stroke="${esc(pal.gold || pal.ink)}" stroke-opacity="0.4" stroke-width="1.2"/>`);
      break;
    }
    case 'quote-marks': {
      parts.push(`<text x="${(44 * s).toFixed(1)}" y="${(h * 0.34).toFixed(1)}" font-size="${(250 * s).toFixed(1)}" font-weight="900" font-family="Georgia, serif" fill="${esc(pal.accent)}" fill-opacity="0.14">“</text>`);
      break;
    }
    case 'rebuttal-stripes': {
      for (let i = 0; i < 4; i++) {
        const ox = w - (110 - i * 24) * s;
        parts.push(`<line x1="${ox.toFixed(1)}" y1="0" x2="${(ox + 60 * s).toFixed(1)}" y2="${(95 * s).toFixed(1)}" stroke="${esc(pal.accent)}" stroke-opacity="0.22" stroke-width="${(8 * s).toFixed(1)}"/>`);
      }
      break;
    }
    case 'depth-strata': {
      for (let i = 0; i < 4; i++) {
        const sy = h * (0.58 + i * 0.1);
        parts.push(`<path d="M0 ${sy.toFixed(1)} Q${(w * 0.35).toFixed(1)} ${(sy - 20 * s).toFixed(1)} ${w} ${(sy + 8 * s).toFixed(1)} L${w} ${h} L0 ${h} Z" fill="${esc(pal.accent)}" fill-opacity="0.045"/>`);
      }
      break;
    }
    case 'gazette-pediment': {
      parts.push(`<polygon points="${(w * 0.5).toFixed(1)},${(16 * s).toFixed(1)} ${(w - 40 * s).toFixed(1)},${(44 * s).toFixed(1)} ${(40 * s).toFixed(1)},${(44 * s).toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.35" stroke-width="2"/>`);
      break;
    }
    case 'ledger-rules': {
      for (let i = 1; i <= 6; i++) {
        const ry = h * (0.2 + i * 0.11);
        parts.push(`<line x1="${(32 * s).toFixed(1)}" y1="${ry.toFixed(1)}" x2="${(w - 32 * s).toFixed(1)}" y2="${ry.toFixed(1)}" stroke="${esc(pal.gold || pal.accent)}" stroke-opacity="0.16" stroke-width="1"/>`);
      }
      break;
    }
    case 'receipt-edges': {
      const teeth = 18;
      const step = w / teeth;
      const pts: string[] = ['0,0'];
      for (let i = 0; i < teeth; i++) {
        pts.push(`${((i + 0.5) * step).toFixed(1)},${(12 * s).toFixed(1)}`);
        pts.push(`${((i + 1) * step).toFixed(1)},0`);
      }
      parts.push(`<polyline points="${pts.join(' ')}" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.45" stroke-width="2.5"/>`);
      break;
    }
    case 'clipboard-ring': {
      const cx = w * 0.5;
      parts.push(`<rect x="${(cx - 56 * s).toFixed(1)}" y="${(10 * s).toFixed(1)}" width="${(112 * s).toFixed(1)}" height="${(22 * s).toFixed(1)}" rx="10" fill="${esc(pal.accent)}" fill-opacity="0.32"/>`);
      parts.push(`<line x1="${(34 * s).toFixed(1)}" y1="0" x2="${(34 * s).toFixed(1)}" y2="${h}" stroke="${esc(pal.accent)}" stroke-opacity="0.18" stroke-width="2"/>`);
      break;
    }
    case 'meridians': {
      const cx = w * 0.5;
      const cy = h * 0.54;
      parts.push(`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(w * 0.44).toFixed(1)}" ry="${(h * 0.24).toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-opacity="0.14" stroke-width="1.5"/>`);
      parts.push(`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(w * 0.22).toFixed(1)}" ry="${(h * 0.42).toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-opacity="0.12" stroke-width="1.5"/>`);
      break;
    }
    case 'arcade-quiz': {
      const m = 22 * s;
      parts.push(`<rect x="${m.toFixed(1)}" y="${m.toFixed(1)}" width="${(w - 2 * m).toFixed(1)}" height="${(h - 2 * m).toFixed(1)}" rx="24" fill="none" stroke="${esc(pal.accent)}" stroke-opacity="0.32" stroke-width="3" stroke-dasharray="14 8"/>`);
      parts.push(`<text x="${(w - 38 * s).toFixed(1)}" y="${(h * 0.25).toFixed(1)}" font-size="${(86 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" fill-opacity="0.14" text-anchor="end" font-family="Segoe UI, sans-serif">Q1</text>`);
      break;
    }
  }

  return parts.join('');
}

