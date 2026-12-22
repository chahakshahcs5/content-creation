import { esc, fontFamilyFor, tspans, wrapLines } from '@/lib/studio/svg/primitives';
import { autoInkFor, mixColor } from '../looks';
import type { BlockRenderCtx } from './helpers';
import {
  arcPath,
  asBars,
  asItems,
  num,
  renderBlockHeading,
  renderSparkline,
  renderSurfaceShell,
  softTrackColor,
  str,
} from './helpers';

export function renderChartOrKpiBlock(ctx: BlockRenderCtx): string {
  const { block, tokens, bpal, s } = ctx;
  const shell = renderSurfaceShell(ctx);
  const { ix, iy, iw, ih } = shell;
  const tFont = fontFamilyFor('title', tokens);
  const lFont = fontFamilyFor('label', tokens);
  const d = block.data || {};
  const parts: string[] = [];
  const v = block.variant;
  const track = softTrackColor(bpal, tokens);
  const refBg = bpal.bg || tokens.palette.canvasBg;

  // ---- HERO STAT ----
  if (block.type === 'hero_stat') {
    const eyebrow = str(d.eyebrow);
    const value = str(d.value, '0');
    const label = str(d.label);
    const delta = str(d.delta);
    const v = block.variant;
    const valSz = Math.max(30, Math.min(82 * s, ih * 0.36, iw * 0.24));

    if (v === 'ribbon-banner') {
      const lw = iw * 0.48;
      parts.push(`<text x="${ix.toFixed(1)}" y="${(iy + ih * 0.52).toFixed(1)}" font-size="${valSz.toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" dominant-baseline="middle" font-family="${tFont}">${esc(value)}</text>`);
      parts.push(`<line x1="${(ix + lw).toFixed(1)}" y1="${(iy + ih * 0.16).toFixed(1)}" x2="${(ix + lw).toFixed(1)}" y2="${(iy + ih * 0.84).toFixed(1)}" stroke="${esc(bpal.fg)}" stroke-opacity="0.22" stroke-width="2"/>`);
      const rx = ix + lw + 18 * s;
      const rw = Math.max(40, iw - lw - 18 * s);
      if (eyebrow) parts.push(`<text x="${rx.toFixed(1)}" y="${(iy + ih * 0.32).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.muted)}" letter-spacing="1.4" font-family="${lFont}">${esc(eyebrow.toUpperCase())}</text>`);
      const ll = wrapLines(label, Math.max(12, rw / (17 * s * 0.53)), 3);
      parts.push(tspans(ll, rx, iy + ih * 0.55, 22 * s, Math.max(13, 18 * s), bpal.body, 600));
    } else if (v === 'sparkline-card') {
      if (eyebrow) parts.push(`<text x="${ix.toFixed(1)}" y="${(iy + 18 * s).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.muted)}" letter-spacing="1.4" font-family="${lFont}">${esc(eyebrow.toUpperCase())}</text>`);
      parts.push(`<text x="${ix.toFixed(1)}" y="${(iy + ih * 0.42).toFixed(1)}" font-size="${(valSz * 0.92).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" dominant-baseline="middle" font-family="${tFont}">${esc(value)}</text>`);
      if (delta) {
        const dw = Math.max(70 * s, delta.length * 9 * s + 18 * s);
        parts.push(`<rect x="${(ix + iw - dw).toFixed(1)}" y="${(iy + 6 * s).toFixed(1)}" width="${dw.toFixed(1)}" height="${(26 * s).toFixed(1)}" rx="13" fill="${esc(bpal.accent)}" fill-opacity="0.18"/>`);
        parts.push(`<text x="${(ix + iw - dw / 2).toFixed(1)}" y="${(iy + 20 * s).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" text-anchor="middle" dominant-baseline="middle" font-family="${lFont}">${esc(delta)}</text>`);
      }
      parts.push(renderSparkline(ix, iy + ih * 0.56, iw, ih * 0.24, [18, 28, 25, 42, 54, 72, 92], bpal.accent, true));
      const ll = wrapLines(label, Math.max(16, iw / (15 * s * 0.53)), 1);
      parts.push(tspans(ll, ix, iy + ih * 0.94, 18 * s, Math.max(12, 15 * s), bpal.muted, 600));
    } else if (v === 'editorial-side') {
      if (eyebrow) parts.push(`<text x="${ix.toFixed(1)}" y="${(iy + 18 * s).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" letter-spacing="1.6" font-family="${lFont}">${esc(eyebrow.toUpperCase())}</text>`);
      parts.push(`<text x="${ix.toFixed(1)}" y="${(iy + ih * 0.46).toFixed(1)}" font-size="${valSz.toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" dominant-baseline="middle" font-family="${tFont}">${esc(value)}</text>`);
      if (delta) {
        parts.push(`<text x="${ix.toFixed(1)}" y="${(iy + ih * 0.66).toFixed(1)}" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.secondary)}" font-family="${lFont}">${esc(delta)}</text>`);
      }
      const ll = wrapLines(label, Math.max(14, iw / (17 * s * 0.53)), 2);
      parts.push(tspans(ll, ix, iy + ih * 0.82, 22 * s, Math.max(13, 17 * s), bpal.body, 600));
    } else if (v === 'oversized-watermark') {
      const cx = ix + iw / 2;
      parts.push(`<text x="${cx.toFixed(1)}" y="${(iy + ih * 0.46).toFixed(1)}" font-size="${(valSz * 1.48).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" fill-opacity="0.1" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(value)}</text>`);
      parts.push(`<text x="${cx.toFixed(1)}" y="${(iy + ih * 0.46).toFixed(1)}" font-size="${valSz.toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(value)}</text>`);
      parts.push(`<rect x="${(cx - 38 * s).toFixed(1)}" y="${(iy + ih * 0.66).toFixed(1)}" width="${(76 * s).toFixed(1)}" height="${(4 * s).toFixed(1)}" rx="2" fill="${esc(bpal.gold)}"/>`);
      const ll = wrapLines(label, Math.max(14, iw / (17 * s * 0.54)), 2);
      parts.push(tspans(ll, cx, iy + ih * 0.8, 22 * s, Math.max(13, 17 * s), bpal.body, 600, 'middle'));
    } else {
      // center-monument / badge-pill
      const cx = ix + iw / 2;
      if (v === 'badge-pill' && (delta || eyebrow)) {
        const tag = (delta || eyebrow).toUpperCase();
        const pw = Math.min(iw * 0.8, tag.length * 8.5 * s + 28 * s);
        parts.push(`<rect x="${(cx - pw / 2).toFixed(1)}" y="${(iy + 6 * s).toFixed(1)}" width="${pw.toFixed(1)}" height="${(26 * s).toFixed(1)}" rx="13" fill="${esc(bpal.gold)}"/>`);
        parts.push(`<text x="${cx.toFixed(1)}" y="${(iy + 20 * s).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.gold))}" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.2" font-family="${lFont}">${esc(tag)}</text>`);
      } else if (eyebrow) {
        parts.push(`<text x="${cx.toFixed(1)}" y="${(iy + 18 * s).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.muted)}" text-anchor="middle" letter-spacing="1.6" font-family="${lFont}">${esc(eyebrow.toUpperCase())}</text>`);
      }
      parts.push(`<text x="${cx.toFixed(1)}" y="${(iy + ih * 0.48).toFixed(1)}" font-size="${valSz.toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(value)}</text>`);
      parts.push(`<rect x="${(cx - 34 * s).toFixed(1)}" y="${(iy + ih * 0.66).toFixed(1)}" width="${(68 * s).toFixed(1)}" height="${(4 * s).toFixed(1)}" rx="2" fill="${esc(bpal.gold)}"/>`);
      const ll = wrapLines(label, Math.max(14, iw / (16 * s * 0.54)), 2);
      parts.push(tspans(ll, cx, iy + ih * 0.8, 21 * s, Math.max(12, 17 * s), bpal.body, 600, 'middle'));
    }
  }

  // ---- KPI STRIP ----
  else if (block.type === 'kpi_strip') {
    const items = asItems(d.items).slice(0, 4);
    const n = Math.max(1, items.length);
    const gap = Math.max(12, 16 * s);
    const cw = (iw - gap * (n - 1)) / n;
    const v = block.variant;
    items.forEach((it, i) => {
      const cx = ix + i * (cw + gap);
      const col = bpal.series[i % bpal.series.length];
      if (v === 'accent-blocks') {
        if (!tokens.isDark) {
          parts.push(`<rect x="${cx.toFixed(1)}" y="${(iy + 5 * s).toFixed(1)}" width="${cw.toFixed(1)}" height="${ih.toFixed(1)}" rx="${(18 * s).toFixed(1)}" fill="#0F172A" fill-opacity="0.06"/>`);
        }
        parts.push(`<rect x="${cx.toFixed(1)}" y="${iy.toFixed(1)}" width="${cw.toFixed(1)}" height="${ih.toFixed(1)}" rx="${(18 * s).toFixed(1)}" fill="${esc(col)}"/>`);
        const ink = autoInkFor(col);
        parts.push(`<text x="${(cx + cw / 2).toFixed(1)}" y="${(iy + ih * 0.4).toFixed(1)}" font-size="${Math.max(30, Math.min(54 * s, cw * 0.24)).toFixed(1)}" font-weight="900" fill="${esc(ink)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(it.title)}</text>`);
        const bl = wrapLines(it.body, Math.max(10, cw / (17 * s * 0.52)), 2);
        parts.push(tspans(bl, cx + cw / 2, iy + ih * 0.72, 22 * s, Math.max(15, 18.5 * s), ink, 700, 'middle'));
      } else if (v === 'open-ruled' || v === 'inline-divider') {
        if (i > 0) parts.push(`<line x1="${(cx - gap / 2).toFixed(1)}" y1="${(iy + ih * 0.14).toFixed(1)}" x2="${(cx - gap / 2).toFixed(1)}" y2="${(iy + ih * 0.86).toFixed(1)}" stroke="${esc(bpal.border || tokens.palette.hairline)}" stroke-width="1.5"/>`);
        parts.push(`<text x="${(cx + cw / 2).toFixed(1)}" y="${(iy + ih * 0.4).toFixed(1)}" font-size="${Math.max(30, Math.min(52 * s, cw * 0.25)).toFixed(1)}" font-weight="900" fill="${esc(col)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(it.title)}</text>`);
        const bl = wrapLines(it.body, Math.max(10, cw / (17 * s * 0.52)), 2);
        parts.push(tspans(bl, cx + cw / 2, iy + ih * 0.74, 22 * s, Math.max(15, 18 * s), bpal.muted, 700, 'middle'));
      } else {
        if (!tokens.isDark) {
          parts.push(`<rect x="${cx.toFixed(1)}" y="${(iy + 4 * s).toFixed(1)}" width="${cw.toFixed(1)}" height="${ih.toFixed(1)}" rx="${(16 * s).toFixed(1)}" fill="#0F172A" fill-opacity="0.045"/>`);
        }
        parts.push(`<rect x="${cx.toFixed(1)}" y="${iy.toFixed(1)}" width="${cw.toFixed(1)}" height="${ih.toFixed(1)}" rx="${(16 * s).toFixed(1)}" fill="${esc(tokens.isDark ? softTrackColor(bpal, tokens) : '#FFFFFF')}" stroke="${esc(bpal.border || tokens.palette.surfaceBorder)}" stroke-width="1.3"/>`);
        parts.push(`<rect x="${cx.toFixed(1)}" y="${iy.toFixed(1)}" width="${cw.toFixed(1)}" height="${(6 * s).toFixed(1)}" rx="3" fill="${esc(col)}"/>`);
        if (v === 'numbered-badges') {
          parts.push(`<circle cx="${(cx + cw / 2).toFixed(1)}" cy="${(iy + 26 * s).toFixed(1)}" r="${(14 * s).toFixed(1)}" fill="${esc(col)}"/>`);
          parts.push(`<text x="${(cx + cw / 2).toFixed(1)}" y="${(iy + 27 * s).toFixed(1)}" font-size="${(13 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(col))}" text-anchor="middle" dominant-baseline="middle" font-family="${lFont}">${esc(it.code)}</text>`);
        }
        parts.push(`<text x="${(cx + cw / 2).toFixed(1)}" y="${(iy + ih * (v === 'numbered-badges' ? 0.54 : 0.42)).toFixed(1)}" font-size="${Math.max(28, Math.min(48 * s, cw * 0.24)).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(it.title)}</text>`);
        const bl = wrapLines(it.body, Math.max(10, cw / (17 * s * 0.52)), 2);
        parts.push(tspans(bl, cx + cw / 2, iy + ih * 0.76, 21 * s, Math.max(15, 18 * s), bpal.muted, 700, 'middle'));
      }
    });
  }

  // ---- STACKED STATS CARD (Matches reference dark anchor card with hairlines & left stripe) ----
  else if (block.type === 'stacked_stats_card') {
    const eyebrow = str(d.eyebrow);
    const heroValue = str(d.heroValue, '0');
    const heroLabel = str(d.heroLabel);
    const items = asItems(d.items).slice(0, 2);
    const noteTitle = str(d.noteTitle);
    const noteBody = str(d.noteBody);
    const isInset = v === 'inset-highlight';
    const divCol = bpal.isDarkSurface ? '#2A4064' : tokens.palette.hairline;
    const accentInk = bpal.isDarkSurface ? '#FF8B4B' : bpal.accent;
    let cy = iy;
    if (eyebrow) {
      const ez = Math.max(15, 18 * s);
      cy += ez * 0.9;
      parts.push(`<text x="${ix.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${ez.toFixed(1)}" font-weight="800" fill="${esc(accentInk)}" letter-spacing="1.2" font-family="${lFont}">${esc(eyebrow.toUpperCase())}</text>`);
      cy += 22 * s;
    }
    const heroSz = Math.max(40, Math.min(84 * s, ih * 0.165, (iw * 1.48) / Math.max(3.6, heroValue.length)));
    cy += heroSz * 0.85;
    parts.push(`<text x="${ix.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${heroSz.toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(heroValue)}</text>`);
    if (heroLabel) {
      cy += 34 * s;
      parts.push(`<text x="${ix.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${Math.max(17, 22 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.body)}" font-family="${lFont}">${esc(heroLabel)}</text>`);
    }
    cy += 22 * s;

    items.forEach((it) => {
      parts.push(`<line x1="${ix.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${esc(divCol)}" stroke-width="1.3"/>`);
      cy += 18 * s;
      const sz = Math.max(24, Math.min(46 * s, iw * 0.145, ih * 0.088));
      const useLg = /^[+\-~₹$\d]/.test(it.title.trim()) && it.title.trim().length <= 12;
      const titleFz = useLg ? sz : Math.max(20, Math.min(28 * s, iw * 0.072));
      cy += titleFz * 0.9;
      parts.push(`<text x="${ix.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${titleFz.toFixed(1)}" font-weight="900" fill="${esc(accentInk)}" font-family="${tFont}">${esc(it.title)}</text>`);
      if (it.body) {
        const bz = Math.max(16, 20 * s);
        const bLines = wrapLines(it.body, Math.max(14, iw / (bz * 0.5)), 2);
        cy += bz * 1.45;
        parts.push(tspans(bLines, ix, cy, bz * 1.28, bz, bpal.body, 500));
        cy += (bLines.length - 1) * bz * 1.28;
      }
      cy += 22 * s;
    });

    if (noteTitle || noteBody) {
      const remBottom = iy + ih - cy;
      if (isInset) {
        const boxH = Math.max(76 * s, Math.min(126 * s, remBottom));
        const boxY = iy + ih - boxH;
        const insetBg = bpal.isDarkSurface ? '#152A4D' : softTrackColor(bpal, tokens);
        parts.push(`<rect x="${ix.toFixed(1)}" y="${boxY.toFixed(1)}" width="${iw.toFixed(1)}" height="${boxH.toFixed(1)}" rx="14" fill="${esc(insetBg)}" stroke="${esc(divCol)}" stroke-width="1"/>`);
        if (noteTitle) parts.push(`<text x="${(ix + 20 * s).toFixed(1)}" y="${(boxY + boxH * 0.44).toFixed(1)}" font-size="${Math.max(26, Math.min(44 * s, boxH * 0.36)).toFixed(1)}" font-weight="900" fill="${esc(accentInk)}" font-family="${tFont}">${esc(noteTitle)}</text>`);
        if (noteBody) parts.push(`<text x="${(ix + 20 * s).toFixed(1)}" y="${(boxY + boxH * 0.78).toFixed(1)}" font-size="${Math.max(15, 19 * s).toFixed(1)}" font-weight="600" fill="${esc(bpal.body)}" font-family="${lFont}">${esc(noteBody)}</text>`);
      } else {
        parts.push(`<line x1="${ix.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${esc(divCol)}" stroke-width="1.3"/>`);
        cy += 28 * s;
        if (noteTitle) {
          parts.push(`<text x="${ix.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${Math.max(15, 18.5 * s).toFixed(1)}" font-weight="800" fill="${esc(accentInk)}" letter-spacing="1.2" font-family="${lFont}">${esc(noteTitle.toUpperCase())}</text>`);
          cy += 28 * s;
        }
        if (noteBody) {
          const nz = Math.max(15.5, 19 * s);
          const nl = noteBody.split('\n').flatMap((ln) => wrapLines(ln, Math.max(14, iw / (nz * 0.5)), 2)).slice(0, 4);
          parts.push(tspans(nl, ix, cy, nz * 1.4, nz, bpal.body, 500));
        }
      }
    }
  }

  // ---- METRIC TICKER ----
  else if (block.type === 'metric_ticker') {
    const items = asBars(d.items || d.bars).slice(0, 5);
    const n = Math.max(1, items.length);
    const cw = iw / n;
    items.forEach((it, i) => {
      const cx = ix + i * cw;
      const neg = it.display.includes('-') || it.display.includes('−');
      const col = neg ? '#F43F5E' : (bpal.isDarkSurface ? '#FF8B4B' : bpal.accent);
      if (block.variant === 'arrow-chips') {
        const chipH = Math.min(82 * s, Math.max(44 * s, ih - 12 * s));
        const chipY = iy + (ih - chipH) / 2;
        parts.push(`<rect x="${(cx + 6 * s).toFixed(1)}" y="${chipY.toFixed(1)}" width="${Math.max(20, cw - 12 * s).toFixed(1)}" height="${chipH.toFixed(1)}" rx="${Math.min(18 * s, chipH / 2).toFixed(1)}" fill="${esc(softTrackColor(bpal, tokens))}" fill-opacity="0.72"/>`);
      } else if (i > 0) {
        parts.push(`<line x1="${cx.toFixed(1)}" y1="${(iy + ih * 0.16).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(iy + ih * 0.84).toFixed(1)}" stroke="${esc(bpal.fg)}" stroke-opacity="0.2" stroke-width="1.4"/>`);
      }
      parts.push(`<text x="${(cx + cw / 2).toFixed(1)}" y="${(iy + ih * 0.3).toFixed(1)}" font-size="${Math.max(13, 15.5 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.muted)}" text-anchor="middle" letter-spacing="1.2" font-family="${lFont}">${esc(it.label.toUpperCase())}</text>`);
      parts.push(`<text x="${(cx + cw / 2).toFixed(1)}" y="${(iy + ih * 0.68).toFixed(1)}" font-size="${Math.max(22, Math.min(34 * s, ih * 0.42)).toFixed(1)}" font-weight="900" fill="${esc(col)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(it.display)}</text>`);
    });
  }

  // ---- EQUATION FORMULA ----
  else if (block.type === 'equation_formula') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const terms = asItems(d.terms).slice(0, 3);
    const op = str(d.operator, '+');
    const remH = Math.max(40, iy + ih - hd.nextY);
    const n = Math.max(1, terms.length);
    const opW = 36 * s;
    const cw = (iw - opW * Math.max(0, n - 1)) / n;
    terms.forEach((t, i) => {
      const tx = ix + i * (cw + opW);
      const isResult = i === n - 1;
      const bg = isResult ? bpal.accent : softTrackColor(bpal, tokens);
      const fg = isResult ? autoInkFor(bpal.accent) : bpal.fg;
      parts.push(`<rect x="${tx.toFixed(1)}" y="${hd.nextY.toFixed(1)}" width="${cw.toFixed(1)}" height="${remH.toFixed(1)}" rx="${(14 * s).toFixed(1)}" fill="${esc(bg)}"/>`);
      parts.push(`<text x="${(tx + cw / 2).toFixed(1)}" y="${(hd.nextY + remH * 0.4).toFixed(1)}" font-size="${Math.max(16, Math.min(28 * s, cw * 0.16)).toFixed(1)}" font-weight="900" fill="${esc(fg)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(t.title)}</text>`);
      const bl = wrapLines(t.body, Math.max(10, cw / (13 * s * 0.56)), 2);
      parts.push(tspans(bl, tx + cw / 2, hd.nextY + remH * 0.68, 18 * s, Math.max(11, 14 * s), isResult ? fg : bpal.body, 600, 'middle'));
      if (i < n - 1) {
        const sym = i === n - 2 ? '=' : op;
        parts.push(`<text x="${(tx + cw + opW / 2).toFixed(1)}" y="${(hd.nextY + remH / 2).toFixed(1)}" font-size="${(28 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(sym)}</text>`);
      }
    });
  }

  // ---- BAR CHART (6 distinct variants!) ----
  else if (block.type === 'bar_chart') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s, str(d.subtitle));
    parts.push(hd.svg);
    const bars = asBars(d.bars).slice(0, 6);
    const remH = Math.max(40, iy + ih - hd.nextY);
    const track = softTrackColor(bpal, tokens);
    const v = block.variant;

    if (v === 'vertical-columns') {
      const n = Math.max(1, bars.length);
      const chartH = remH - 34 * s;
      const baseY = hd.nextY + chartH;
      const slotW = iw / n;
      const bw = Math.min(68 * s, slotW * 0.62);
      parts.push(`<line x1="${ix.toFixed(1)}" y1="${baseY.toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${baseY.toFixed(1)}" stroke="${esc(bpal.fg)}" stroke-opacity="0.3" stroke-width="1.6"/>`);
      bars.forEach((b, i) => {
        const bh = Math.max(8, (b.pct / 100) * (chartH - 26 * s));
        const bx = ix + i * slotW + (slotW - bw) / 2;
        const col = bpal.series[i % bpal.series.length];
        parts.push(`<rect x="${bx.toFixed(1)}" y="${(baseY - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="6" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(bx + bw / 2).toFixed(1)}" y="${(baseY - bh - 8 * s).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" font-family="${tFont}">${esc(b.display)}</text>`);
        const lbl = b.label.length > 12 ? `${b.label.slice(0, 11)}…` : b.label;
        parts.push(`<text x="${(bx + bw / 2).toFixed(1)}" y="${(baseY + 20 * s).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.muted)}" text-anchor="middle" font-family="${lFont}">${esc(lbl)}</text>`);
      });
    } else if (v === 'lollipop-stems') {
      const rowH = remH / Math.max(1, bars.length);
      bars.forEach((b, i) => {
        const ry = hd.nextY + i * rowH;
        const col = bpal.series[i % bpal.series.length];
        const labelY = ry + rowH * 0.34;
        const stemY = ry + rowH * 0.7;
        parts.push(`<text x="${ix.toFixed(1)}" y="${labelY.toFixed(1)}" font-size="${Math.max(13, 18 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.fg)}" font-family="${lFont}">${esc(b.label)}</text>`);
        parts.push(`<text x="${(ix + iw).toFixed(1)}" y="${labelY.toFixed(1)}" font-size="${Math.max(13, 18 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" text-anchor="end" font-family="${tFont}">${esc(b.display)}</text>`);
        parts.push(`<line x1="${ix.toFixed(1)}" y1="${stemY.toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${stemY.toFixed(1)}" stroke="${esc(track)}" stroke-width="3" stroke-linecap="round"/>`);
        const endX = ix + (b.pct / 100) * (iw - 10 * s);
        parts.push(`<line x1="${ix.toFixed(1)}" y1="${stemY.toFixed(1)}" x2="${endX.toFixed(1)}" y2="${stemY.toFixed(1)}" stroke="${esc(col)}" stroke-width="5" stroke-linecap="round"/>`);
        parts.push(`<circle cx="${endX.toFixed(1)}" cy="${stemY.toFixed(1)}" r="${Math.max(7, 10 * s).toFixed(1)}" fill="${esc(col)}" stroke="${esc(bpal.bg || tokens.palette.canvasBg)}" stroke-width="2.5"/>`);
      });
    } else if (v === 'segmented-meter') {
      const rowH = remH / Math.max(1, bars.length);
      const segs = 12;
      const segGap = 4 * s;
      const segW = (iw - segGap * (segs - 1)) / segs;
      bars.forEach((b, i) => {
        const ry = hd.nextY + i * rowH;
        const col = bpal.series[i % bpal.series.length];
        const filled = Math.round((b.pct / 100) * segs);
        parts.push(`<text x="${ix.toFixed(1)}" y="${(ry + rowH * 0.34).toFixed(1)}" font-size="${Math.max(13, 18 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.fg)}" font-family="${lFont}">${esc(b.label)}</text>`);
        parts.push(`<text x="${(ix + iw).toFixed(1)}" y="${(ry + rowH * 0.34).toFixed(1)}" font-size="${Math.max(13, 18 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" text-anchor="end" font-family="${tFont}">${esc(b.display)}</text>`);
        const sy = ry + rowH * 0.48;
        const sh = Math.max(10, Math.min(20 * s, rowH * 0.34));
        for (let k = 0; k < segs; k++) {
          parts.push(`<rect x="${(ix + k * (segW + segGap)).toFixed(1)}" y="${sy.toFixed(1)}" width="${segW.toFixed(1)}" height="${sh.toFixed(1)}" rx="3" fill="${esc(k < filled ? col : track)}"/>`);
        }
      });
    } else if (v === 'diverging-split') {
      const midX = ix + iw / 2;
      const rowH = remH / Math.max(1, bars.length);
      parts.push(`<line x1="${midX.toFixed(1)}" y1="${hd.nextY.toFixed(1)}" x2="${midX.toFixed(1)}" y2="${(iy + ih).toFixed(1)}" stroke="${esc(bpal.fg)}" stroke-opacity="0.35" stroke-width="1.8"/>`);
      bars.forEach((b, i) => {
        const ry = hd.nextY + i * rowH;
        const rightSide = i % 2 === 0;
        const bw = (b.pct / 100) * (iw * 0.44);
        const bh = Math.max(14, Math.min(24 * s, rowH * 0.44));
        const col = rightSide ? bpal.accent : bpal.secondary;
        const bx = rightSide ? midX : midX - bw;
        parts.push(`<rect x="${bx.toFixed(1)}" y="${(ry + rowH * 0.46 - bh / 2).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="5" fill="${esc(col)}"/>`);
        const tx = rightSide ? midX - 10 * s : midX + 10 * s;
        const anc = rightSide ? 'end' : 'start';
        parts.push(`<text x="${tx.toFixed(1)}" y="${(ry + rowH * 0.46).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" text-anchor="${anc}" dominant-baseline="middle" font-family="${lFont}">${esc(b.label)} · ${esc(b.display)}</text>`);
      });
    } else if (v === 'ranked-pills') {
      const rowH = remH / Math.max(1, bars.length);
      bars.forEach((b, i) => {
        const ry = hd.nextY + i * rowH;
        const col = bpal.series[i % bpal.series.length];
        const bh = Math.max(24, Math.min(40 * s, rowH * 0.68));
        const bw = Math.max(iw * 0.28, (b.pct / 100) * iw);
        parts.push(`<rect x="${ix.toFixed(1)}" y="${(ry + (rowH - bh) / 2).toFixed(1)}" width="${iw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${(bh / 2).toFixed(1)}" fill="${esc(track)}"/>`);
        parts.push(`<rect x="${ix.toFixed(1)}" y="${(ry + (rowH - bh) / 2).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${(bh / 2).toFixed(1)}" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(ix + 16 * s).toFixed(1)}" y="${(ry + rowH / 2).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="800" fill="${esc(autoInkFor(col))}" dominant-baseline="middle" font-family="${lFont}">${esc(b.label)}</text>`);
        parts.push(`<text x="${(ix + iw - 14 * s).toFixed(1)}" y="${(ry + rowH / 2).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="900" fill="${esc(b.pct > 82 ? autoInkFor(col) : bpal.fg)}" text-anchor="end" dominant-baseline="middle" font-family="${tFont}">${esc(b.display)}</text>`);
      });
    } else {
      // horizontal-ranked — crisp inline right-of-bar values (ref_2.jpg editorial style!)
      const footerNote = str(d.footerNote);
      const fnH = footerNote ? 60 * s : 0;
      const chartRemH = Math.max(60, remH - fnH);
      const rowH = chartRemH / Math.max(1, bars.length);
      const maxPct = Math.max(100, ...bars.map((b) => b.pct));
      const barAvailW = iw - 154 * s;
      bars.forEach((b, i) => {
        const ry = hd.nextY + i * rowH;
        const col = i === 0 ? bpal.secondary : i === bars.length - 1 ? mixColor(bpal.accent, '#000000', 0.16) : bpal.accent;
        const bh = Math.max(22, Math.min(34 * s, rowH * 0.36));
        const bw = Math.max(bh * 1.1, (b.pct / maxPct) * barAvailW);
        const by = ry + rowH * 0.44;
        parts.push(`<text x="${ix.toFixed(1)}" y="${(by - 14 * s).toFixed(1)}" font-size="${Math.max(16, 20 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.fg)}" font-family="${lFont}">${esc(b.label)}</text>`);
        parts.push(`<rect x="${ix.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="6" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(ix + bw + 14 * s).toFixed(1)}" y="${(by + bh * 0.54).toFixed(1)}" font-size="${Math.max(18, 24 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" dominant-baseline="middle" font-family="${tFont}">${esc(b.display)}</text>`);
      });
      if (footerNote) {
        const fy = iy + ih - fnH + 10 * s;
        const fnLines = footerNote.split('\n').flatMap((ln) => wrapLines(ln, Math.max(20, iw / (17 * s * 0.5)), 2)).slice(0, 2);
        parts.push(tspans(fnLines, ix, fy + 16 * s, 23 * s, Math.max(15, 17.5 * s), bpal.muted, 500));
      }
    }
  }

  // ---- STACKED BAR ----
  else if (block.type === 'stacked_bar') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const bars = asBars(d.bars).slice(0, 5);
    const total = Math.max(1, bars.reduce((a, b) => a + b.pct, 0));
    const remH = Math.max(40, iy + ih - hd.nextY);
    if (block.variant === 'vertical-stacked') {
      const colW = Math.min(130 * s, iw * 0.34);
      let cy = hd.nextY;
      bars.forEach((b, i) => {
        const segH = Math.max(18, (b.pct / total) * remH);
        const col = bpal.series[i % bpal.series.length];
        parts.push(`<rect x="${ix.toFixed(1)}" y="${cy.toFixed(1)}" width="${colW.toFixed(1)}" height="${(segH - 3 * s).toFixed(1)}" rx="5" fill="${esc(col)}"/>`);
        parts.push(`<line x1="${(ix + colW + 8 * s).toFixed(1)}" y1="${(cy + segH / 2).toFixed(1)}" x2="${(ix + colW + 30 * s).toFixed(1)}" y2="${(cy + segH / 2).toFixed(1)}" stroke="${esc(col)}" stroke-width="2"/>`);
        parts.push(`<text x="${(ix + colW + 38 * s).toFixed(1)}" y="${(cy + segH / 2).toFixed(1)}" font-size="${Math.max(13, 18 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" dominant-baseline="middle" font-family="${tFont}">${esc(b.display)} · ${esc(b.label)}</text>`);
        cy += segH;
      });
    } else {
      const barH = Math.max(28, Math.min(54 * s, remH * 0.38));
      let curX = ix;
      bars.forEach((b, i) => {
        const segW = Math.max(12, (b.pct / total) * iw);
        const col = bpal.series[i % bpal.series.length];
        parts.push(`<rect x="${curX.toFixed(1)}" y="${hd.nextY.toFixed(1)}" width="${Math.max(4, segW - 3 * s).toFixed(1)}" height="${barH.toFixed(1)}" rx="5" fill="${esc(col)}"/>`);
        if (segW > 54 * s) {
          parts.push(`<text x="${(curX + segW / 2).toFixed(1)}" y="${(hd.nextY + barH / 2).toFixed(1)}" font-size="${Math.max(11, 15 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(col))}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(b.display)}</text>`);
        }
        curX += segW;
      });
      const ly = hd.nextY + barH + 18 * s;
      const cw = iw / Math.max(1, bars.length > 2 ? 2 : bars.length);
      bars.forEach((b, i) => {
        const col = bpal.series[i % bpal.series.length];
        const gx = ix + (i % 2) * cw;
        const gy = ly + Math.floor(i / 2) * Math.max(28, 34 * s);
        if (gy > iy + ih - 8) return;
        parts.push(`<rect x="${gx.toFixed(1)}" y="${(gy - 7 * s).toFixed(1)}" width="${(14 * s).toFixed(1)}" height="${(14 * s).toFixed(1)}" rx="4" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(gx + 22 * s).toFixed(1)}" y="${gy.toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" dominant-baseline="middle" font-family="${lFont}">${esc(b.display)} — ${esc(b.label)}</text>`);
      });
    }
  }

  // ---- DONUT CHART (REAL SVG ARC SLICES!) ----
  else if (block.type === 'donut_chart') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const bars = asBars(d.bars).slice(0, 5);
    const total = Math.max(1, bars.reduce((a, b) => a + b.pct, 0));
    const remH = Math.max(60, iy + ih - hd.nextY);
    const v = block.variant;
    const isSide = v === 'ring-legend-split' || iw > remH * 1.25;
    const rOuter = Math.min(isSide ? iw * 0.25 : iw * 0.34, remH * (v === 'half-arc' ? 0.56 : isSide ? 0.41 : 0.34));
    const strokeW = Math.max(14, rOuter * 0.38);
    const cx = isSide ? ix + rOuter + strokeW * 0.6 : ix + iw / 2;
    const cy = v === 'half-arc' ? hd.nextY + rOuter + 14 * s : isSide ? hd.nextY + remH / 2 : hd.nextY + rOuter + strokeW * 0.55;
    const centerVal = str(d.centerValue, '100%');
    const centerLbl = str(d.centerLabel, 'TOTAL');
    const pillNote = str(d.pillNote);
    const singleMode = bars.length === 1;
    const pillH = pillNote ? 52 * s : 0;

    if (singleMode) {
      const rSolo = Math.min(iw * 0.36, (remH - pillH) * 0.39);
      const swSolo = Math.max(22, rSolo * 0.28);
      const cxSolo = ix + iw / 2;
      const cySolo = hd.nextY + (remH - pillH) * 0.48;
      const pctSolo = Math.max(2, Math.min(99, bars[0].pct));
      parts.push(`<circle cx="${cxSolo.toFixed(1)}" cy="${cySolo.toFixed(1)}" r="${rSolo.toFixed(1)}" fill="none" stroke="${esc(bpal.isDarkSurface ? softTrackColor(bpal, tokens) : '#EAE3D6')}" stroke-width="${swSolo.toFixed(1)}"/>`);
      parts.push(`<path d="${arcPath(cxSolo, cySolo, rSolo, 0, (pctSolo / 100) * 360)}" fill="none" stroke="${esc(bpal.accent)}" stroke-width="${swSolo.toFixed(1)}" stroke-linecap="round"/>`);
      parts.push(`<text x="${cxSolo.toFixed(1)}" y="${(cySolo - 10 * s).toFixed(1)}" font-size="${Math.max(38, Math.min(68 * s, rSolo * 0.54)).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(centerVal)}</text>`);
      parts.push(`<text x="${cxSolo.toFixed(1)}" y="${(cySolo + rSolo * 0.26).toFixed(1)}" font-size="${Math.max(15, 19 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.muted)}" text-anchor="middle" font-family="${lFont}">${esc(centerLbl)}</text>`);
      if (pillNote) {
        const pw = Math.min(iw - 12 * s, Math.max(200 * s, pillNote.length * 11 * s + 44 * s));
        const px = cxSolo - pw / 2;
        const py = iy + ih - 44 * s;
        parts.push(`<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${pw.toFixed(1)}" height="${(40 * s).toFixed(1)}" rx="20" fill="${esc(bpal.isDarkSurface ? softTrackColor(bpal, tokens) : '#EFEAE0')}"/>`);
        parts.push(`<text x="${cxSolo.toFixed(1)}" y="${(py + 20.5 * s).toFixed(1)}" font-size="${Math.max(15, 18.5 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" font-family="${lFont}">${esc(pillNote)}</text>`);
      }
      bars.length = 0;
    } else if (v === 'nested-concentric') {
      bars.slice(0, 4).forEach((b, i) => {
        const rr = rOuter - i * (strokeW * 0.54);
        if (rr < 14) return;
        const sw = Math.max(8, strokeW * 0.4);
        const col = bpal.series[i % bpal.series.length];
        const endDeg = Math.max(12, Math.min(358, (b.pct / 100) * 358));
        parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rr.toFixed(1)}" fill="none" stroke="${esc(softTrackColor(bpal, tokens))}" stroke-width="${sw.toFixed(1)}"/>`);
        parts.push(`<path d="${arcPath(cx, cy, rr, 0, endDeg)}" fill="none" stroke="${esc(col)}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round"/>`);
      });
    } else if (v === 'half-arc') {
      let cur = -90;
      bars.forEach((b, i) => {
        const span = (b.pct / total) * 180;
        const col = bpal.series[i % bpal.series.length];
        parts.push(`<path d="${arcPath(cx, cy, rOuter, cur + 1.5, cur + span - 1.5)}" fill="none" stroke="${esc(col)}" stroke-width="${strokeW.toFixed(1)}"/>`);
        cur += span;
      });
      parts.push(`<text x="${cx.toFixed(1)}" y="${(cy - rOuter * 0.16).toFixed(1)}" font-size="${Math.max(18, rOuter * 0.42).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" font-family="${tFont}">${esc(centerVal)}</text>`);
    } else {
      parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rOuter.toFixed(1)}" fill="none" stroke="${esc(softTrackColor(bpal, tokens))}" stroke-width="${strokeW.toFixed(1)}"/>`);
      let cur = 0;
      bars.forEach((b, i) => {
        const span = (b.pct / total) * 360;
        const col = bpal.series[i % bpal.series.length];
        const pop = v === 'exploded-slice' && i === 0 ? 7 * s : 0;
        const midRad = (((cur + span / 2) - 90) * Math.PI) / 180;
        const ox = cx + Math.cos(midRad) * pop;
        const oy = cy + Math.sin(midRad) * pop;
        parts.push(`<path d="${arcPath(ox, oy, rOuter, cur + 1.2, Math.min(cur + span - 1.2, cur + 358.8))}" fill="none" stroke="${esc(col)}" stroke-width="${(strokeW + (pop ? 4 * s : 0)).toFixed(1)}"/>`);
        cur += span;
      });
      parts.push(`<text x="${cx.toFixed(1)}" y="${(cy - 4 * s).toFixed(1)}" font-size="${Math.max(16, rOuter * 0.42).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(centerVal)}</text>`);
      parts.push(`<text x="${cx.toFixed(1)}" y="${(cy + rOuter * 0.28).toFixed(1)}" font-size="${Math.max(9, 11 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.muted)}" text-anchor="middle" letter-spacing="1.2" font-family="${lFont}">${esc(centerLbl.toUpperCase())}</text>`);
    }

    // Legend
    const lx = isSide ? cx + rOuter + strokeW * 0.9 + 12 * s : ix;
    const lyStart = isSide ? hd.nextY + Math.max(8, (remH - bars.length * 32 * s) / 2) : cy + (v === 'half-arc' ? 22 * s : rOuter + strokeW * 0.72);
    const lRowH = Math.max(22, Math.min(34 * s, (iy + ih - lyStart) / Math.max(1, bars.length)));
    bars.forEach((b, i) => {
      const ly = lyStart + i * lRowH;
      if (ly > iy + ih - 8) return;
      const col = bpal.series[i % bpal.series.length];
      parts.push(`<rect x="${lx.toFixed(1)}" y="${(ly + lRowH * 0.25).toFixed(1)}" width="${(12 * s).toFixed(1)}" height="${(12 * s).toFixed(1)}" rx="3" fill="${esc(col)}"/>`);
      parts.push(`<text x="${(lx + 19 * s).toFixed(1)}" y="${(ly + lRowH * 0.46).toFixed(1)}" font-size="${Math.max(11, 15 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.body)}" dominant-baseline="middle" font-family="${lFont}">${esc(b.label.length > 16 && !isSide ? `${b.label.slice(0, 15)}…` : b.label)}</text>`);
      parts.push(`<text x="${(ix + iw).toFixed(1)}" y="${(ly + lRowH * 0.46).toFixed(1)}" font-size="${Math.max(11, 15 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" text-anchor="end" dominant-baseline="middle" font-family="${tFont}">${esc(b.display)}</text>`);
    });
  }

  // ---- GAUGE DIAL ----
  else if (block.type === 'gauge_dial') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const pct = Math.max(0, Math.min(100, num(d.value, 74)));
    const display = str(d.display, `${Math.round(pct)}%`);
    const targetLabel = str(d.targetLabel);
    const remH = Math.max(50, iy + ih - hd.nextY);
    const cx = ix + iw / 2;
    const track = softTrackColor(bpal, tokens);
    const v = block.variant;

    if (v === 'linear-threshold') {
      const bh = Math.max(22, Math.min(34 * s, remH * 0.34));
      const by = hd.nextY + remH * 0.36;
      parts.push(`<rect x="${ix.toFixed(1)}" y="${by.toFixed(1)}" width="${iw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${(bh / 2).toFixed(1)}" fill="${esc(track)}"/>`);
      parts.push(`<rect x="${ix.toFixed(1)}" y="${by.toFixed(1)}" width="${Math.max(bh, (pct / 100) * iw).toFixed(1)}" height="${bh.toFixed(1)}" rx="${(bh / 2).toFixed(1)}" fill="${esc(bpal.accent)}"/>`);
      const markX = ix + 0.85 * iw;
      parts.push(`<line x1="${markX.toFixed(1)}" y1="${(by - 10 * s).toFixed(1)}" x2="${markX.toFixed(1)}" y2="${(by + bh + 10 * s).toFixed(1)}" stroke="${esc(bpal.gold)}" stroke-width="3"/>`);
      parts.push(`<text x="${ix.toFixed(1)}" y="${(by - 14 * s).toFixed(1)}" font-size="${Math.max(20, 32 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(display)}</text>`);
      if (targetLabel) parts.push(`<text x="${ix.toFixed(1)}" y="${(by + bh + 28 * s).toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.muted)}" font-family="${lFont}">${esc(targetLabel)}</text>`);
    } else if (v === 'ring-progress') {
      const r = Math.min(iw * 0.3, remH * 0.36);
      const cy = hd.nextY + remH * 0.48;
      const sw = Math.max(12, r * 0.28);
      parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${esc(track)}" stroke-width="${sw.toFixed(1)}"/>`);
      parts.push(`<path d="${arcPath(cx, cy, r, 0, Math.min(358, (pct / 100) * 360))}" fill="none" stroke="${esc(bpal.accent)}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round"/>`);
      parts.push(`<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${Math.max(22, r * 0.56).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(display)}</text>`);
    } else {
      const r = Math.min(iw * 0.38, remH * 0.62);
      const cy = hd.nextY + r + 18 * s;
      const sw = Math.max(14, r * 0.24);
      if (v === 'tick-speedometer') {
        const ticks = 20;
        for (let i = 0; i <= ticks; i++) {
          const deg = -90 + (180 * i) / ticks;
          const rad = ((deg - 90) * Math.PI) / 180;
          const active = i <= Math.round((pct / 100) * ticks);
          parts.push(`<line x1="${(cx + (r - sw * 0.6) * Math.cos(rad)).toFixed(1)}" y1="${(cy + (r - sw * 0.6) * Math.sin(rad)).toFixed(1)}" x2="${(cx + r * Math.cos(rad)).toFixed(1)}" y2="${(cy + r * Math.sin(rad)).toFixed(1)}" stroke="${esc(active ? bpal.accent : track)}" stroke-width="${(6 * s).toFixed(1)}" stroke-linecap="round"/>`);
        }
      } else {
        parts.push(`<path d="${arcPath(cx, cy, r, -90, 90)}" fill="none" stroke="${esc(track)}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round"/>`);
        parts.push(`<path d="${arcPath(cx, cy, r, -90, -90 + (pct / 100) * 180)}" fill="none" stroke="${esc(bpal.accent)}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round"/>`);
      }
      parts.push(`<text x="${cx.toFixed(1)}" y="${(cy - r * 0.16).toFixed(1)}" font-size="${Math.max(24, r * 0.44).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" font-family="${tFont}">${esc(display)}</text>`);
      if (targetLabel) parts.push(`<text x="${cx.toFixed(1)}" y="${(cy + 24 * s).toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.muted)}" text-anchor="middle" font-family="${lFont}">${esc(targetLabel)}</text>`);
    }
  }

  // ---- WAFFLE 10x10 GRID ----
  else if (block.type === 'waffle_grid') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s, str(d.subtitle));
    parts.push(hd.svg);
    const bars = asBars(d.bars).slice(0, 4);
    const total = Math.max(1, bars.reduce((a, b) => a + b.pct, 0));
    const remH = Math.max(60, iy + ih - hd.nextY);
    const cells: string[] = [];
    bars.forEach((b, i) => {
      const cnt = Math.round((b.pct / total) * 100);
      for (let k = 0; k < cnt && cells.length < 100; k++) cells.push(bpal.series[i % bpal.series.length]);
    });
    while (cells.length < 100) cells.push(softTrackColor(bpal, tokens));

    if (block.variant === 'bar-strip-100') {
      const cols = 25;
      const rows = 4;
      const gap = Math.max(2, 4 * s);
      const cw = (iw - gap * (cols - 1)) / cols;
      const ch = Math.min(cw, (remH * 0.52 - gap * (rows - 1)) / rows);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          parts.push(`<rect x="${(ix + c * (cw + gap)).toFixed(1)}" y="${(hd.nextY + r * (ch + gap)).toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="3" fill="${esc(cells[idx])}"/>`);
        }
      }
      const ly = hd.nextY + rows * (ch + gap) + 18 * s;
      bars.forEach((b, i) => {
        const lx = ix + i * (iw / bars.length);
        parts.push(`<rect x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" width="${(12 * s).toFixed(1)}" height="${(12 * s).toFixed(1)}" rx="3" fill="${esc(bpal.series[i % bpal.series.length])}"/>`);
        parts.push(`<text x="${(lx + 18 * s).toFixed(1)}" y="${(ly + 7 * s).toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" dominant-baseline="middle">${esc(b.display)} ${esc(b.label)}</text>`);
      });
    } else {
      const sideGrid = iw > remH * 1.15;
      const gridSz = Math.min(remH * 0.94, sideGrid ? iw * 0.48 : iw * 0.8);
      const gap = Math.max(2.5, gridSz * 0.025);
      const cell = (gridSz - gap * 9) / 10;
      const gx = sideGrid ? ix : ix + (iw - gridSz) / 2;
      const gy = hd.nextY + (remH - gridSz) / 2 * (sideGrid ? 1 : 0.25);
      for (let idx = 0; idx < 100; idx++) {
        const r = Math.floor(idx / 10);
        const c = idx % 10;
        const cx = gx + c * (cell + gap);
        const cy = gy + r * (cell + gap);
        if (block.variant === 'dots-10x10') {
          parts.push(`<circle cx="${(cx + cell / 2).toFixed(1)}" cy="${(cy + cell / 2).toFixed(1)}" r="${(cell * 0.46).toFixed(1)}" fill="${esc(cells[idx])}"/>`);
        } else {
          parts.push(`<rect x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" width="${cell.toFixed(1)}" height="${cell.toFixed(1)}" rx="${(block.variant === 'rounded-tiles-10x10' ? cell * 0.28 : 2).toFixed(1)}" fill="${esc(cells[idx])}"/>`);
        }
      }
      const lx = sideGrid ? gx + gridSz + 26 * s : ix;
      const ly = sideGrid ? hd.nextY + 24 * s : gy + gridSz + 18 * s;
      const rowStep = sideGrid ? Math.min(54 * s, remH / Math.max(1, bars.length)) : 26 * s;
      bars.forEach((b, i) => {
        const col = bpal.series[i % bpal.series.length];
        const yy = ly + (sideGrid ? i * rowStep : 0);
        const xx = sideGrid ? lx : ix + i * (iw / Math.max(1, bars.length));
        if (yy > iy + ih - 8) return;
        parts.push(`<rect x="${xx.toFixed(1)}" y="${yy.toFixed(1)}" width="${(14 * s).toFixed(1)}" height="${(14 * s).toFixed(1)}" rx="4" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(xx + 22 * s).toFixed(1)}" y="${(yy + 8 * s).toFixed(1)}" font-size="${Math.max(13, 18 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" dominant-baseline="middle" font-family="${tFont}">${esc(b.display)}</text>`);
        if (sideGrid) parts.push(`<text x="${(xx + 22 * s).toFixed(1)}" y="${(yy + 28 * s).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="600" fill="${esc(bpal.muted)}" font-family="${lFont}">${esc(b.label)}</text>`);
      });
    }
  }

  // ---- TREND LINE ----
  else if (block.type === 'trend_line') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s, str(d.subtitle));
    parts.push(hd.svg);
    const bars = asBars(d.bars).slice(0, 8);
    const remH = Math.max(60, iy + ih - hd.nextY);
    const padL = 18 * s;
    const padB = 34 * s;
    const padT = 28 * s;
    const pw = Math.max(40, iw - padL * 2);
    const ph = Math.max(30, remH - padB - padT);
    const px = (i: number) => ix + padL + (pw * i) / Math.max(1, bars.length - 1);
    const py = (pct: number) => hd.nextY + padT + ph - (pct / 100) * ph;
    const gid = `${ctx.clipId}-area`;

    for (let g = 0; g <= 3; g++) {
      const gy = hd.nextY + padT + (ph * g) / 3;
      parts.push(`<line x1="${(ix + padL).toFixed(1)}" y1="${gy.toFixed(1)}" x2="${(ix + padL + pw).toFixed(1)}" y2="${gy.toFixed(1)}" stroke="${esc(softTrackColor(bpal, tokens))}" stroke-width="1.2" stroke-dasharray="4 4"/>`);
    }

    const pts = bars.map((b, i) => [px(i), py(b.pct)] as const);
    let pathD = '';
    if (block.variant === 'smooth-area' && pts.length > 2) {
      pathD = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const mx = (pts[i - 1][0] + pts[i][0]) / 2;
        pathD += ` C ${mx.toFixed(1)} ${pts[i - 1][1].toFixed(1)}, ${mx.toFixed(1)} ${pts[i][1].toFixed(1)}, ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`;
      }
    } else {
      pathD = pts.map(([x0, y0], i) => `${i === 0 ? 'M' : 'L'} ${x0.toFixed(1)} ${y0.toFixed(1)}`).join(' ');
    }

    if (block.variant === 'smooth-area' || block.variant === 'multi-line-compare') {
      const baseD = `${pathD} L ${pts[pts.length - 1][0].toFixed(1)} ${(hd.nextY + padT + ph).toFixed(1)} L ${pts[0][0].toFixed(1)} ${(hd.nextY + padT + ph).toFixed(1)} Z`;
      parts.push(`<defs><linearGradient id="${gid}" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="${esc(bpal.accent)}" stop-opacity="0.34"/><stop offset="100%" stop-color="${esc(bpal.accent)}" stop-opacity="0.02"/></linearGradient></defs>`);
      parts.push(`<path d="${baseD}" fill="url(#${gid})"/>`);
    }
    if (block.variant === 'multi-line-compare' && pts.length > 1) {
      const compD = pts.map(([x0, y0], i) => `${i === 0 ? 'M' : 'L'} ${x0.toFixed(1)} ${Math.min(hd.nextY + padT + ph, y0 + ph * 0.24).toFixed(1)}`).join(' ');
      parts.push(`<path d="${compD}" fill="none" stroke="${esc(bpal.secondary)}" stroke-width="3" stroke-dasharray="8 5"/>`);
    }
    parts.push(`<path d="${pathD}" fill="none" stroke="${esc(bpal.accent)}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`);
    bars.forEach((b, i) => {
      const [x0, y0] = pts[i];
      parts.push(`<circle cx="${x0.toFixed(1)}" cy="${y0.toFixed(1)}" r="${(block.variant === 'annotated-dots' ? 9 * s : 7.5 * s).toFixed(1)}" fill="${esc(bpal.accent)}" stroke="${esc(bpal.bg || tokens.palette.canvasBg)}" stroke-width="3"/>`);
      if (block.variant === 'annotated-dots' || bars.length <= 6 || i === 0 || i === bars.length - 1) {
        const anchor = i === 0 ? 'start' : i === bars.length - 1 ? 'end' : 'middle';
        const tx = i === 0 ? x0 - 4 * s : i === bars.length - 1 ? x0 + 4 * s : x0;
        parts.push(`<text x="${tx.toFixed(1)}" y="${(y0 - 16 * s).toFixed(1)}" font-size="${Math.max(16, 19.5 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="${anchor}" font-family="${tFont}">${esc(b.display)}</text>`);
      }
      parts.push(`<text x="${x0.toFixed(1)}" y="${(hd.nextY + padT + ph + 28 * s).toFixed(1)}" font-size="${Math.max(15, 17.5 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.muted)}" text-anchor="middle" font-family="${lFont}">${esc(b.label)}</text>`);
    });
  }

  // ---- SPARKLINE TABLE ----
  else if (block.type === 'sparkline_table') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const bars = asBars(d.bars).slice(0, 6);
    const rowH = Math.max(24, (iy + ih - hd.nextY) / Math.max(1, bars.length));
    bars.forEach((b, i) => {
      const ry = hd.nextY + i * rowH;
      const neg = b.display.includes('-') || b.display.includes('−');
      const col = neg ? '#E11D48' : bpal.accent;
      if (block.variant === 'compact-cards') {
        parts.push(`<rect x="${ix.toFixed(1)}" y="${(ry + 3 * s).toFixed(1)}" width="${iw.toFixed(1)}" height="${(rowH - 6 * s).toFixed(1)}" rx="10" fill="${esc(softTrackColor(bpal, tokens))}" fill-opacity="0.5"/>`);
      } else if (i > 0) {
        parts.push(`<line x1="${ix.toFixed(1)}" y1="${ry.toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${ry.toFixed(1)}" stroke="${esc(bpal.border || tokens.palette.hairline)}" stroke-width="1.2"/>`);
      }
      parts.push(`<text x="${(ix + (block.variant === 'compact-cards' ? 12 * s : 0)).toFixed(1)}" y="${(ry + rowH / 2).toFixed(1)}" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" dominant-baseline="middle" font-family="${lFont}">${esc(b.label)}</text>`);
      const spX = ix + iw * 0.44;
      const spW = iw * 0.3;
      const trend = neg ? [82, 74, 70, 58, 50, b.pct] : [18, 28, 34, 52, 68, b.pct];
      parts.push(renderSparkline(spX, ry + rowH * 0.22, spW, rowH * 0.56, trend, col, false));
      const bw = 72 * s;
      parts.push(`<rect x="${(ix + iw - bw - (block.variant === 'compact-cards' ? 10 * s : 0)).toFixed(1)}" y="${(ry + rowH * 0.24).toFixed(1)}" width="${bw.toFixed(1)}" height="${(rowH * 0.52).toFixed(1)}" rx="${(rowH * 0.26).toFixed(1)}" fill="${esc(col)}" fill-opacity="0.18"/>`);
      parts.push(`<text x="${(ix + iw - bw / 2 - (block.variant === 'compact-cards' ? 10 * s : 0)).toFixed(1)}" y="${(ry + rowH / 2).toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(b.display)}</text>`);
    });
  }

  // ---- FUNNEL / PYRAMID ----
  else if (block.type === 'funnel_pyramid') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const bars = asBars(d.bars).slice(0, 5);
    const remH = Math.max(50, iy + ih - hd.nextY);
    const rowH = remH / Math.max(1, bars.length);
    const v = block.variant;
    bars.forEach((b, i) => {
      const col = bpal.series[i % bpal.series.length];
      const ry = hd.nextY + i * rowH;
      const ratioTop = v === 'tiered-pyramid' ? (i + 0.35) / bars.length : v === 'hourglass' ? Math.abs(i - (bars.length - 1) / 2) / ((bars.length - 1) / 2 + 0.5) * 0.65 + 0.35 : 1 - (i * 0.62) / bars.length;
      const ratioBot = v === 'tiered-pyramid' ? (i + 1) / bars.length : v === 'stepped-bars' ? ratioTop : v === 'hourglass' ? Math.abs(i + 1 - (bars.length - 1) / 2) / ((bars.length - 1) / 2 + 0.5) * 0.65 + 0.35 : 1 - ((i + 1) * 0.62) / bars.length;
      const wTop = Math.max(iw * 0.24, iw * Math.min(1, ratioTop));
      const wBot = Math.max(iw * 0.22, iw * Math.min(1, ratioBot));
      const cx = ix + iw / 2;
      const y1 = ry + 3 * s;
      const y2 = ry + rowH - 3 * s;
      parts.push(`<polygon points="${(cx - wTop / 2).toFixed(1)},${y1.toFixed(1)} ${(cx + wTop / 2).toFixed(1)},${y1.toFixed(1)} ${(cx + wBot / 2).toFixed(1)},${y2.toFixed(1)} ${(cx - wBot / 2).toFixed(1)},${y2.toFixed(1)}" fill="${esc(col)}" stroke="${esc(bpal.bg || tokens.palette.canvasBg)}" stroke-width="2"/>`);
      parts.push(`<text x="${cx.toFixed(1)}" y="${((y1 + y2) / 2).toFixed(1)}" font-size="${Math.max(12, Math.min(18 * s, rowH * 0.42)).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(col))}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(b.display)} · ${esc(b.label)}</text>`);
    });
  }

  // ---- SCATTER / BUBBLE ----
  else if (block.type === 'scatter_bubble') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const bars = asBars(d.bars).slice(0, 5);
    const remH = Math.max(60, iy + ih - hd.nextY);
    const v = block.variant;
    if (v === 'quadrant-scatter') {
      parts.push(`<line x1="${ix.toFixed(1)}" y1="${(hd.nextY + remH / 2).toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${(hd.nextY + remH / 2).toFixed(1)}" stroke="${esc(softTrackColor(bpal, tokens))}" stroke-width="1.6" stroke-dasharray="5 5"/>`);
      parts.push(`<line x1="${(ix + iw / 2).toFixed(1)}" y1="${hd.nextY.toFixed(1)}" x2="${(ix + iw / 2).toFixed(1)}" y2="${(iy + ih).toFixed(1)}" stroke="${esc(softTrackColor(bpal, tokens))}" stroke-width="1.6" stroke-dasharray="5 5"/>`);
      bars.forEach((b, i) => {
        const bx = ix + iw * (0.18 + ((i * 0.21 + 0.1) % 0.68));
        const by = hd.nextY + remH * (0.85 - (b.pct / 100) * 0.66);
        const r = Math.max(14, (b.pct / 100) * Math.min(iw, remH) * 0.16);
        const col = bpal.series[i % bpal.series.length];
        parts.push(`<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${r.toFixed(1)}" fill="${esc(col)}" fill-opacity="0.88"/>`);
        parts.push(`<text x="${bx.toFixed(1)}" y="${(by + r + 14 * s).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" text-anchor="middle">${esc(b.label)} (${esc(b.display)})</text>`);
      });
    } else {
      const n = Math.max(1, bars.length);
      const maxR = Math.min(remH * 0.4, (iw / n) * 0.48);
      bars.forEach((b, i) => {
        const r = Math.max(22, maxR * (0.48 + (b.pct / 100) * 0.52));
        const bx = ix + (iw * (i + 0.5)) / n;
        const by = hd.nextY + remH * 0.5 + (i % 2 === 0 ? -1 : 1) * Math.min(18 * s, remH * 0.08);
        const col = bpal.series[i % bpal.series.length];
        parts.push(`<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${r.toFixed(1)}" fill="${esc(col)}" fill-opacity="0.92" stroke="${esc(bpal.bg || tokens.palette.canvasBg)}" stroke-width="3"/>`);
        parts.push(`<text x="${bx.toFixed(1)}" y="${(by - 5 * s).toFixed(1)}" font-size="${Math.max(12, Math.min(20 * s, r * 0.42)).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(col))}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(b.display)}</text>`);
        parts.push(`<text x="${bx.toFixed(1)}" y="${(by + r * 0.34).toFixed(1)}" font-size="${Math.max(9, Math.min(13 * s, r * 0.28)).toFixed(1)}" font-weight="700" fill="${esc(autoInkFor(col))}" text-anchor="middle">${esc(b.label)}</text>`);
      });
    }
  }

  // ---- RADAR / SPIDER ----
  else if (block.type === 'radar_spider') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const bars = asBars(d.bars).slice(0, 6);
    const n = Math.max(3, bars.length);
    const remH = Math.max(60, iy + ih - hd.nextY);
    const cx = ix + iw / 2;
    const cy = hd.nextY + remH / 2;
    const maxR = Math.min(iw, remH) * 0.34;
    const angle = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
    const pt = (i: number, frac: number) => [cx + Math.cos(angle(i)) * maxR * frac, cy + Math.sin(angle(i)) * maxR * frac] as const;

    [0.33, 0.66, 1].forEach((lvl) => {
      if (block.variant === 'grid-rings') {
        parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(maxR * lvl).toFixed(1)}" fill="none" stroke="${esc(softTrackColor(bpal, tokens))}" stroke-width="1.3"/>`);
      } else {
        const poly = Array.from({ length: n }, (_, i) => pt(i, lvl).map((c) => c.toFixed(1)).join(',')).join(' ');
        parts.push(`<polygon points="${poly}" fill="none" stroke="${esc(softTrackColor(bpal, tokens))}" stroke-width="1.3"/>`);
      }
    });
    bars.forEach((b, i) => {
      const [ex, ey] = pt(i, 1);
      const [lx, ly] = pt(i, 1.24);
      parts.push(`<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${esc(softTrackColor(bpal, tokens))}" stroke-width="1.2"/>`);
      parts.push(`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" font-family="${lFont}">${esc(b.label)}</text>`);
    });
    if (block.variant === 'overlay-polygons') {
      const p2 = bars.map((b, i) => pt(i, Math.max(0.2, b.pct / 100 - 0.22)).map((c) => c.toFixed(1)).join(',')).join(' ');
      parts.push(`<polygon points="${p2}" fill="${esc(bpal.secondary)}" fill-opacity="0.24" stroke="${esc(bpal.secondary)}" stroke-width="2.5"/>`);
    }
    const p1 = bars.map((b, i) => pt(i, Math.max(0.15, b.pct / 100)).map((c) => c.toFixed(1)).join(',')).join(' ');
    parts.push(`<polygon points="${p1}" fill="${esc(bpal.accent)}" fill-opacity="0.3" stroke="${esc(bpal.accent)}" stroke-width="3"/>`);
    bars.forEach((b, i) => {
      const [vx, vy] = pt(i, Math.max(0.15, b.pct / 100));
      parts.push(`<circle cx="${vx.toFixed(1)}" cy="${vy.toFixed(1)}" r="${(5 * s).toFixed(1)}" fill="${esc(bpal.accent)}"/>`);
    });
  }

  // 1. WATERFALL / BRIDGE CHART
  else if (block.type === 'waterfall_chart') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s, str(d.subtitle));
    parts.push(hd.svg);
    const bars = asBars(d.bars).slice(0, 6);
    const n = Math.max(1, bars.length);
    const remH = Math.max(60, iy + ih - hd.nextY);
    const chartH = remH - 36 * s;
    const baseY = hd.nextY + chartH;
    const slotW = iw / n;
    const bw = Math.min(72 * s, slotW * 0.66);

    parts.push(`<line x1="${ix.toFixed(1)}" y1="${baseY.toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${baseY.toFixed(1)}" stroke="${esc(bpal.fg)}" stroke-opacity="0.28" stroke-width="1.5"/>`);

    // Compute running levels from deltas/displays (first & last treated as total anchors)
    let running = 0;
    const segs = bars.map((b, i) => {
      const isAnchor = i === 0 || i === bars.length - 1;
      const isNeg = !isAnchor && (b.display.trim().startsWith('-') || b.display.trim().startsWith('−'));
      if (isAnchor) {
        running = b.pct;
        return { label: b.label, display: b.display, lo: 0, hi: b.pct, kind: 'total' as const };
      }
      const delta = Math.max(6, Math.min(48, b.pct * 0.55));
      const lo = isNeg ? Math.max(0, running - delta) : running;
      const hi = isNeg ? running : Math.min(100, running + delta);
      running = isNeg ? lo : hi;
      return { label: b.label, display: b.display, lo, hi, kind: isNeg ? ('neg' as const) : ('pos' as const) };
    });

    const maxHi = Math.max(100, ...segs.map((sg) => sg.hi));
    segs.forEach((sg, i) => {
      const bx = ix + i * slotW + (slotW - bw) / 2;
      const yTop = baseY - (sg.hi / maxHi) * (chartH - 26 * s);
      const yBot = baseY - (sg.lo / maxHi) * (chartH - 26 * s);
      const bh = Math.max(12 * s, yBot - yTop);
      const col = sg.kind === 'total' ? bpal.fg : sg.kind === 'neg' ? '#DC2626' : '#15803D';

      if (i > 0 && v !== 'baseline-pills') {
        const prev = segs[i - 1];
        const prevX = ix + (i - 1) * slotW + (slotW + bw) / 2;
        const connY = baseY - ((prev.kind === 'neg' ? prev.lo : prev.hi) / maxHi) * (chartH - 26 * s);
        parts.push(`<line x1="${prevX.toFixed(1)}" y1="${connY.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${connY.toFixed(1)}" stroke="${esc(bpal.muted)}" stroke-width="1.4" stroke-dasharray="4 3"/>`);
      }

      const rx = v === 'baseline-pills' ? Math.min(14 * s, bw / 2) : 6 * s;
      parts.push(`<rect x="${bx.toFixed(1)}" y="${yTop.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${rx.toFixed(1)}" fill="${esc(col)}"/>`);
      parts.push(`<text x="${(bx + bw / 2).toFixed(1)}" y="${(yTop - 8 * s).toFixed(1)}" font-size="${Math.max(11, 14.5 * s).toFixed(1)}" font-weight="900" fill="${esc(sg.kind === 'total' ? bpal.fg : col)}" text-anchor="middle" font-family="${tFont}">${esc(sg.display)}</text>`);
      const lbl = sg.label.length > 10 ? `${sg.label.slice(0, 9)}…` : sg.label;
      parts.push(`<text x="${(bx + bw / 2).toFixed(1)}" y="${(baseY + 20 * s).toFixed(1)}" font-size="${Math.max(10, 12.5 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.muted)}" text-anchor="middle" font-family="${lFont}">${esc(lbl)}</text>`);
    });
  }

  // 2. TREEMAP / BENTO AREA SHARE
  else if (block.type === 'treemap_grid') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s, str(d.subtitle));
    parts.push(hd.svg);
    const bars = asBars(d.bars).slice(0, 5);
    const remH = Math.max(60, iy + ih - hd.nextY);
    const gap = Math.max(6, 9 * s);
    const total = Math.max(1, bars.reduce((a, b) => a + b.pct, 0));

    interface TileRect { x: number; y: number; w: number; h: number; bar: typeof bars[number]; idx: number }
    const rects: TileRect[] = [];
    if (v === 'strip-rows') {
      let cy = hd.nextY;
      bars.forEach((b, i) => {
        const th = Math.max(24, (b.pct / total) * (remH - gap * Math.max(0, bars.length - 1)));
        rects.push({ x: ix, y: cy, w: iw, h: th, bar: b, idx: i });
        cy += th + gap;
      });
    } else if (bars.length >= 2) {
      const firstShare = Math.max(0.32, Math.min(0.62, bars[0].pct / total));
      const lw = (iw - gap) * firstShare;
      rects.push({ x: ix, y: hd.nextY, w: lw, h: remH, bar: bars[0], idx: 0 });
      const rest = bars.slice(1);
      const restTotal = Math.max(1, rest.reduce((a, b) => a + b.pct, 0));
      const rx0 = ix + lw + gap;
      const rw = Math.max(30, iw - lw - gap);
      let cy = hd.nextY;
      rest.forEach((b, j) => {
        const avail = remH - gap * Math.max(0, rest.length - 1);
        const rh = Math.max(24, (b.pct / restTotal) * avail);
        rects.push({ x: rx0, y: cy, w: rw, h: rh, bar: b, idx: j + 1 });
        cy += rh + gap;
      });
    } else if (bars.length === 1) {
      rects.push({ x: ix, y: hd.nextY, w: iw, h: remH, bar: bars[0], idx: 0 });
    }

    rects.forEach(({ x, y, w, h, bar, idx }) => {
      const col = bpal.series[idx % bpal.series.length];
      const ink = v === 'labeled-blocks' ? bpal.fg : autoInkFor(col);
      const fill = v === 'labeled-blocks' ? mixColor(col, refBg, bpal.isDarkSurface ? 0.72 : 0.85) : col;
      parts.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(16 * s).toFixed(1)}" fill="${esc(fill)}"${v === 'labeled-blocks' ? ` stroke="${esc(col)}" stroke-width="2"` : ''}/>`);
      const dsz = Math.max(20, Math.min(48 * s, h * 0.36, w * 0.24));
      parts.push(`<text x="${(x + 20 * s).toFixed(1)}" y="${(y + Math.min(h * 0.44, dsz + 22 * s)).toFixed(1)}" font-size="${dsz.toFixed(1)}" font-weight="900" fill="${esc(v === 'labeled-blocks' ? col : ink)}" font-family="${tFont}">${esc(bar.display)}</text>`);
      if (h > 50 * s) {
        parts.push(`<text x="${(x + 20 * s).toFixed(1)}" y="${(y + h - 18 * s).toFixed(1)}" font-size="${Math.max(15, Math.min(22 * s, h * 0.26)).toFixed(1)}" font-weight="700" fill="${esc(ink)}" opacity="0.94" font-family="${lFont}">${esc(bar.label.slice(0, 26))}</text>`);
      }
    });
  }

  // 3. PICTOGRAPH / ISOTYPE UNIT GRID
  else if (block.type === 'pictograph_units') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const ratio = Math.max(1, Math.min(10, Math.round(num(d.filledCount, 7))));
    const total = Math.max(ratio, Math.min(10, Math.round(num(d.totalCount, 10))));
    const headline = str(d.headline, `${ratio} out of ${total}`);
    const caption = str(d.caption, 'Units meeting the benchmark in this sample');
    const remH = Math.max(60, iy + ih - hd.nextY);

    parts.push(`<text x="${ix.toFixed(1)}" y="${(hd.nextY + Math.min(48 * s, remH * 0.22)).toFixed(1)}" font-size="${Math.max(32, Math.min(50 * s, remH * 0.22)).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(headline)}</text>`);

    const rowY = hd.nextY + Math.max(58 * s, remH * 0.28);
    const capH = 56 * s;
    const rowH = Math.max(60 * s, remH - Math.max(58 * s, remH * 0.28) - capH);
    const cols = Math.min(total, 5);
    const rows = Math.ceil(total / cols);
    const gapX = 16 * s;
    const gapY = 16 * s;
    const cellW = (iw - gapX * (cols - 1)) / cols;
    const cellH = (rowH - gapY * (rows - 1)) / rows;
    const iconSz = Math.min(cellW * 0.65, cellH * 0.88, 74 * s);

    for (let i = 0; i < total; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const cx = ix + c * (cellW + gapX) + cellW / 2;
      const cy = rowY + r * (cellH + gapY) + cellH / 2;
      const active = i < ratio;
      const col = active ? bpal.accent : track;
      if (v === 'dot-ratio') {
        parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(iconSz * 0.46).toFixed(1)}" fill="${esc(col)}"/>`);
      } else if (v === 'bar-units') {
        parts.push(`<rect x="${(cx - iconSz * 0.42).toFixed(1)}" y="${(cy - iconSz * 0.42).toFixed(1)}" width="${(iconSz * 0.84).toFixed(1)}" height="${(iconSz * 0.84).toFixed(1)}" rx="${(iconSz * 0.2).toFixed(1)}" fill="${esc(col)}"/>`);
      } else {
        const hr = iconSz * 0.19;
        parts.push(`<circle cx="${cx.toFixed(1)}" cy="${(cy - iconSz * 0.26).toFixed(1)}" r="${hr.toFixed(1)}" fill="${esc(col)}"/>`);
        parts.push(`<rect x="${(cx - iconSz * 0.23).toFixed(1)}" y="${(cy - iconSz * 0.04).toFixed(1)}" width="${(iconSz * 0.46).toFixed(1)}" height="${(iconSz * 0.52).toFixed(1)}" rx="${(iconSz * 0.16).toFixed(1)}" fill="${esc(col)}"/>`);
      }
    }
    const cSz = Math.max(15.5, 18.5 * s);
    parts.push(tspans(wrapLines(caption, Math.max(24, iw / (cSz * 0.5)), 2), ix, iy + ih - 24 * s, cSz * 1.28, cSz, bpal.muted, 600));
  }

  // 4. SLOPE CHART (THEN -> NOW)
  else if (block.type === 'slope_chart') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const bars = asBars(d.bars).slice(0, 5);
    const leftLbl = str(d.leftLabel, '2021');
    const rightLbl = str(d.rightLabel, '2026');
    const remH = Math.max(60, iy + ih - hd.nextY);
    const xL = ix + iw * 0.28;
    const xR = ix + iw * 0.72;
    const topP = hd.nextY + 28 * s;
    const botP = iy + ih - 14 * s;
    const spanH = Math.max(40, botP - topP);

    parts.push(`<text x="${xL.toFixed(1)}" y="${(hd.nextY + 14 * s).toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.muted)}" text-anchor="middle" font-family="${lFont}">${esc(leftLbl)}</text>`);
    parts.push(`<text x="${xR.toFixed(1)}" y="${(hd.nextY + 14 * s).toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" text-anchor="middle" font-family="${lFont}">${esc(rightLbl)}</text>`);
    parts.push(`<line x1="${xL.toFixed(1)}" y1="${topP.toFixed(1)}" x2="${xL.toFixed(1)}" y2="${botP.toFixed(1)}" stroke="${esc(track)}" stroke-width="2"/>`);
    parts.push(`<line x1="${xR.toFixed(1)}" y1="${topP.toFixed(1)}" x2="${xR.toFixed(1)}" y2="${botP.toFixed(1)}" stroke="${esc(track)}" stroke-width="2"/>`);

    bars.forEach((b, i) => {
      const nums = b.display.match(/\d+/g);
      const fromV = nums ? Math.max(5, Math.min(95, parseInt(nums[0], 10))) : 25 + i * 12;
      const toV = nums && nums[1] ? Math.max(5, Math.min(95, parseInt(nums[1], 10))) : b.pct;
      const y1 = botP - (fromV / 100) * spanH;
      const y2 = botP - (toV / 100) * spanH;
      const col = bpal.series[i % bpal.series.length];
      const sw = v === 'bold-highlight' && i === 0 ? 5.5 : 3;
      const op = v === 'bold-highlight' && i > 0 ? '0.42' : '0.95';
      parts.push(`<line x1="${xL.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${xR.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${esc(col)}" stroke-width="${sw}" stroke-opacity="${op}" stroke-linecap="round"/>`);
      parts.push(`<circle cx="${xL.toFixed(1)}" cy="${y1.toFixed(1)}" r="${(5.5 * s).toFixed(1)}" fill="${esc(col)}"/>`);
      parts.push(`<circle cx="${xR.toFixed(1)}" cy="${y2.toFixed(1)}" r="${(6.5 * s).toFixed(1)}" fill="${esc(col)}"/>`);
      parts.push(`<text x="${(xL - 10 * s).toFixed(1)}" y="${y1.toFixed(1)}" font-size="${Math.max(11, 13.5 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" text-anchor="end" dominant-baseline="middle">${esc(b.label.slice(0, 12))}</text>`);
      parts.push(`<text x="${(xR + 10 * s).toFixed(1)}" y="${y2.toFixed(1)}" font-size="${Math.max(11, 13.5 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" dominant-baseline="middle">${esc(toV + '%')}</text>`);
    });
  }

  // 9. GOAL / BENCHMARK PROGRESS BARS
  else if (block.type === 'progress_bars_card') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const bars = asBars(d.bars).slice(0, 5);
    const rh = Math.max(28, (iy + ih - hd.nextY) / Math.max(1, bars.length));
    bars.forEach((b, i) => {
      const ry = hd.nextY + i * rh;
      const col = bpal.series[i % bpal.series.length];
      const bh = v === 'minimal-lines' ? Math.max(5, 7 * s) : Math.max(12, Math.min(22 * s, rh * 0.34));
      const by = ry + rh * 0.56;
      parts.push(`<text x="${ix.toFixed(1)}" y="${(ry + rh * 0.32).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" font-family="${lFont}">${esc(b.label)}</text>`);
      parts.push(`<text x="${(ix + iw).toFixed(1)}" y="${(ry + rh * 0.32).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" text-anchor="end" font-family="${tFont}">${esc(b.display)}</text>`);
      parts.push(`<rect x="${ix.toFixed(1)}" y="${by.toFixed(1)}" width="${iw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${(bh / 2).toFixed(1)}" fill="${esc(track)}"/>`);
      parts.push(`<rect x="${ix.toFixed(1)}" y="${by.toFixed(1)}" width="${Math.max(bh, (b.pct / 100) * iw).toFixed(1)}" height="${bh.toFixed(1)}" rx="${(bh / 2).toFixed(1)}" fill="${esc(col)}"/>`);
      if (v === 'target-ticks') {
        const tx = ix + iw * 0.8;
        parts.push(`<line x1="${tx.toFixed(1)}" y1="${(by - 5 * s).toFixed(1)}" x2="${tx.toFixed(1)}" y2="${(by + bh + 5 * s).toFixed(1)}" stroke="${esc(bpal.gold)}" stroke-width="3"/>`);
      }
    });
  }

  // 10. BIG RATIO / MULTIPLIER COMPARISON
  else if (block.type === 'ratio_compare') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s, str(d.subtitle));
    parts.push(hd.svg);
    const mult = str(d.multiplier, '4.2×');
    const leftLbl = str(d.leftLabel, 'Baseline');
    const leftVal = str(d.leftValue, '1.0×');
    const rightLbl = str(d.rightLabel, 'New Model');
    const rightVal = str(d.rightValue, '4.2×');
    const ratio = Math.max(0.18, Math.min(0.65, num(d.smallRatio, 0.32)));
    const remH = Math.max(80, iy + ih - hd.nextY);
    const cxL = ix + iw * 0.25;
    const cxR = ix + iw * 0.72;
    const cy = hd.nextY + remH * 0.5;

    if (v === 'height-bars') {
      const base = iy + ih - 42 * s;
      const maxH = Math.max(80, remH * 0.68);
      const bw = Math.min(180 * s, iw * 0.28);
      parts.push(`<line x1="${(ix + 10 * s).toFixed(1)}" y1="${base.toFixed(1)}" x2="${(ix + iw - 10 * s).toFixed(1)}" y2="${base.toFixed(1)}" stroke="${esc(bpal.fg)}" stroke-opacity="0.22" stroke-width="2"/>`);
      parts.push(`<rect x="${(cxL - bw / 2).toFixed(1)}" y="${(base - maxH * ratio).toFixed(1)}" width="${bw.toFixed(1)}" height="${(maxH * ratio).toFixed(1)}" rx="14" fill="${esc(track)}" stroke="${esc(bpal.muted)}" stroke-opacity="0.4" stroke-width="1.5"/>`);
      parts.push(`<rect x="${(cxR - bw / 2).toFixed(1)}" y="${(base - maxH).toFixed(1)}" width="${bw.toFixed(1)}" height="${maxH.toFixed(1)}" rx="14" fill="${esc(bpal.accent)}"/>`);
      parts.push(`<text x="${cxL.toFixed(1)}" y="${(base - maxH * ratio - 14 * s).toFixed(1)}" font-size="${Math.max(22, 30 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" font-family="${tFont}">${esc(leftVal)}</text>`);
      parts.push(`<text x="${cxR.toFixed(1)}" y="${(base - maxH - 14 * s).toFixed(1)}" font-size="${Math.max(26, 36 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" text-anchor="middle" font-family="${tFont}">${esc(rightVal)}</text>`);
      parts.push(`<text x="${cxL.toFixed(1)}" y="${(base + 28 * s).toFixed(1)}" font-size="${Math.max(15, 19 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.muted)}" text-anchor="middle">${esc(leftLbl)}</text>`);
      parts.push(`<text x="${cxR.toFixed(1)}" y="${(base + 28 * s).toFixed(1)}" font-size="${Math.max(15, 19 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" text-anchor="middle">${esc(rightLbl)}</text>`);
      const badgeTxt = `${mult} LARGER`;
      const bpw = Math.max(120 * s, badgeTxt.length * 10 * s + 30 * s);
      const bx = (cxL + cxR) / 2 - bpw / 2;
      const by = base - maxH * 0.65;
      parts.push(`<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bpw.toFixed(1)}" height="${(34 * s).toFixed(1)}" rx="17" fill="${esc(mixColor(bpal.gold, refBg, 0.84))}" stroke="${esc(bpal.gold)}" stroke-width="1.4"/>`);
      parts.push(`<text x="${((cxL + cxR) / 2).toFixed(1)}" y="${(by + 17.5 * s).toFixed(1)}" font-size="${Math.max(13, 15.5 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.8" font-family="${lFont}">${esc(badgeTxt)}</text>`);
    } else if (v === 'side-multiplier') {
      parts.push(`<text x="${(ix + iw / 2).toFixed(1)}" y="${(hd.nextY + remH * 0.42).toFixed(1)}" font-size="${Math.max(44, Math.min(92 * s, remH * 0.5)).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(mult)}</text>`);
      parts.push(`<text x="${(ix + iw / 2).toFixed(1)}" y="${(hd.nextY + remH * 0.78).toFixed(1)}" font-size="${Math.max(17, 22 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" text-anchor="middle" font-family="${lFont}">${esc(`${rightLbl} vs ${leftLbl}`)}</text>`);
    } else {
      const rBig = Math.min(iw * 0.21, remH * 0.37);
      const rSmall = Math.max(44 * s, rBig * Math.sqrt(ratio));
      const fitCircleFont = (txt: string, r: number, maxFz: number) => Math.max(16, Math.min(maxFz, (r * 1.68) / Math.max(2.6, txt.length * 0.62)));
      parts.push(`<circle cx="${cxL.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rSmall.toFixed(1)}" fill="${esc(track)}" stroke="${esc(bpal.muted)}" stroke-opacity="0.45" stroke-width="2"/>`);
      parts.push(`<circle cx="${cxR.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rBig.toFixed(1)}" fill="${esc(bpal.accent)}"/>`);
      parts.push(`<text x="${cxL.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${fitCircleFont(leftVal, rSmall, 30 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(leftVal)}</text>`);
      parts.push(`<text x="${cxR.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${fitCircleFont(rightVal, rBig, 46 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.accent))}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(rightVal)}</text>`);
      parts.push(`<text x="${cxL.toFixed(1)}" y="${(iy + ih - 12 * s).toFixed(1)}" font-size="${Math.max(15, 19 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.muted)}" text-anchor="middle">${esc(leftLbl)}</text>`);
      parts.push(`<text x="${cxR.toFixed(1)}" y="${(iy + ih - 12 * s).toFixed(1)}" font-size="${Math.max(15, 19 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" text-anchor="middle">${esc(rightLbl)}</text>`);
      const badgeTxt = `${mult} LARGER`;
      const bpw = Math.max(120 * s, badgeTxt.length * 10 * s + 30 * s);
      const bx = (cxL + cxR) / 2 - bpw / 2;
      parts.push(`<rect x="${bx.toFixed(1)}" y="${(hd.nextY + 4 * s).toFixed(1)}" width="${bpw.toFixed(1)}" height="${(32 * s).toFixed(1)}" rx="16" fill="${esc(mixColor(bpal.gold, refBg, 0.84))}"/>`);
      parts.push(`<text x="${((cxL + cxR) / 2).toFixed(1)}" y="${(hd.nextY + 20.5 * s).toFixed(1)}" font-size="${Math.max(13, 16 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.8" font-family="${lFont}">${esc(badgeTxt)}</text>`);
    }
  }

  return `<defs>${shell.defs}</defs>${shell.svg}<g clip-path="url(#${ctx.clipId})">${parts.join('')}</g>`;
}
