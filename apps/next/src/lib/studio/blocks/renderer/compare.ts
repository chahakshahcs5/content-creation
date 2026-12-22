import { esc, fontFamilyFor, tspans, wrapLines } from '@/lib/studio/svg/primitives';
import { autoInkFor, mixColor } from '../looks';
import type { BlockRenderCtx } from './helpers';
import { asBars, asCol, asItems, renderBlockHeading, renderSurfaceShell, softTrackColor, str } from './helpers';

export function renderCompareBlock(ctx: BlockRenderCtx): string {
  const { block, tokens, bpal, s } = ctx;
  const shell = renderSurfaceShell(ctx);
  const { ix, iy, iw, ih } = shell;
  const tFont = fontFamilyFor('title', tokens);
  const lFont = fontFamilyFor('label', tokens);
  const d = block.data || {};
  const parts: string[] = [];
  const v = block.variant;
  const refBg = bpal.bg || tokens.palette.canvasBg;

  if (block.type === 'versus_split') {
    const left = asCol(d.leftColumn, { heading: 'Side A', points: ['Point 1', 'Point 2'] });
    const right = asCol(d.rightColumn, { heading: 'Side B', points: ['Point 1', 'Point 2'] });
    const v = block.variant;
    const stack = ih > iw * 1.15 && v !== 'scoreboard-rows' && v !== 'diagonal-clash';
    const gap = Math.max(12, 20 * s);

    if (v === 'scoreboard-rows') {
      const rows = Math.max(left.points.length, right.points.length, 1);
      const headH = 38 * s;
      parts.push(`<rect x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" width="${(iw / 2 - 4 * s).toFixed(1)}" height="${headH.toFixed(1)}" rx="8" fill="${esc(bpal.accent)}"/>`);
      parts.push(`<text x="${(ix + iw * 0.25).toFixed(1)}" y="${(iy + headH / 2).toFixed(1)}" font-size="${Math.max(14, 18 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.accent))}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(left.heading)}</text>`);
      parts.push(`<rect x="${(ix + iw / 2 + 4 * s).toFixed(1)}" y="${iy.toFixed(1)}" width="${(iw / 2 - 4 * s).toFixed(1)}" height="${headH.toFixed(1)}" rx="8" fill="${esc(bpal.secondary)}"/>`);
      parts.push(`<text x="${(ix + iw * 0.75).toFixed(1)}" y="${(iy + headH / 2).toFixed(1)}" font-size="${Math.max(14, 18 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.secondary))}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(right.heading)}</text>`);
      const rh = (ih - headH - 12 * s) / rows;
      for (let i = 0; i < rows; i++) {
        const ry = iy + headH + 10 * s + i * rh;
        if (i % 2 === 0) parts.push(`<rect x="${ix.toFixed(1)}" y="${ry.toFixed(1)}" width="${iw.toFixed(1)}" height="${rh.toFixed(1)}" rx="6" fill="${esc(softTrackColor(bpal, tokens))}" fill-opacity="0.45"/>`);
        const ltxt = wrapLines(left.points[i] || '—', Math.max(12, (iw * 0.44) / (16 * s * 0.54)), 2);
        const rtxt = wrapLines(right.points[i] || '—', Math.max(12, (iw * 0.44) / (16 * s * 0.54)), 2);
        parts.push(tspans(ltxt, ix + 14 * s, ry + rh * 0.48, 20 * s, Math.max(12, 16 * s), bpal.body, 600));
        parts.push(tspans(rtxt, ix + iw / 2 + 16 * s, ry + rh * 0.48, 20 * s, Math.max(12, 16 * s), bpal.body, 600));
      }
    } else if (v === 'diagonal-clash') {
      const midX = ix + iw / 2;
      parts.push(`<polygon points="${ix.toFixed(1)},${iy.toFixed(1)} ${(midX + 26 * s).toFixed(1)},${iy.toFixed(1)} ${(midX - 26 * s).toFixed(1)},${(iy + ih).toFixed(1)} ${ix.toFixed(1)},${(iy + ih).toFixed(1)}" fill="${esc(mixColor(bpal.accent, bpal.bg || tokens.palette.canvasBg, 0.85))}"/>`);
      parts.push(`<polygon points="${(midX + 26 * s).toFixed(1)},${iy.toFixed(1)} ${(ix + iw).toFixed(1)},${iy.toFixed(1)} ${(ix + iw).toFixed(1)},${(iy + ih).toFixed(1)} ${(midX - 26 * s).toFixed(1)},${(iy + ih).toFixed(1)}" fill="${esc(mixColor(bpal.secondary, bpal.bg || tokens.palette.canvasBg, 0.85))}"/>`);
      parts.push(`<line x1="${(midX + 26 * s).toFixed(1)}" y1="${iy.toFixed(1)}" x2="${(midX - 26 * s).toFixed(1)}" y2="${(iy + ih).toFixed(1)}" stroke="${esc(bpal.gold)}" stroke-width="5"/>`);
      [
        { x: ix + 20 * s, data: left, col: bpal.accent },
        { x: midX + 24 * s, data: right, col: bpal.secondary },
      ].forEach(({ x: cx, data, col }) => {
        parts.push(`<text x="${cx.toFixed(1)}" y="${(iy + 38 * s).toFixed(1)}" font-size="${Math.max(18, 24 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" font-family="${tFont}">${esc(data.heading)}</text>`);
        let py = iy + 78 * s;
        data.points.slice(0, 4).forEach((pt) => {
          const ll = wrapLines(`• ${pt}`, Math.max(10, (iw * 0.4) / (16 * s * 0.54)), 2);
          parts.push(tspans(ll, cx, py, 22 * s, Math.max(12, 16 * s), bpal.body, 600));
          py += ll.length * 22 * s + 14 * s;
        });
      });
    } else {
      const boxes = stack
        ? [
            { x: ix, y: iy, w: iw, h: (ih - gap) / 2, data: left, col: bpal.accent },
            { x: ix, y: iy + (ih - gap) / 2 + gap, w: iw, h: (ih - gap) / 2, data: right, col: bpal.secondary },
          ]
        : [
            { x: ix, y: iy, w: (iw - gap) / 2, h: ih, data: left, col: bpal.accent },
            { x: ix + (iw - gap) / 2 + gap, y: iy, w: (iw - gap) / 2, h: ih, data: right, col: bpal.secondary },
          ];
      boxes.forEach((bx) => {
        const bgCol = v === 'split-tint-bands' ? mixColor(bx.col, bpal.bg || tokens.palette.canvasBg, 0.86) : softTrackColor(bpal, tokens);
        parts.push(`<rect x="${bx.x.toFixed(1)}" y="${bx.y.toFixed(1)}" width="${bx.w.toFixed(1)}" height="${bx.h.toFixed(1)}" rx="${(16 * s).toFixed(1)}" fill="${esc(bgCol)}" stroke="${esc(bx.col)}" stroke-opacity="0.4" stroke-width="1.6"/>`);
        parts.push(`<rect x="${bx.x.toFixed(1)}" y="${bx.y.toFixed(1)}" width="${bx.w.toFixed(1)}" height="${(6 * s).toFixed(1)}" rx="3" fill="${esc(bx.col)}"/>`);
        parts.push(`<text x="${(bx.x + 22 * s).toFixed(1)}" y="${(bx.y + 40 * s).toFixed(1)}" font-size="${Math.max(17, 24 * s).toFixed(1)}" font-weight="900" fill="${esc(bx.col)}" font-family="${tFont}">${esc(bx.data.heading)}</text>`);
        let py = bx.y + 76 * s;
        bx.data.points.slice(0, 4).forEach((pt) => {
          const ll = wrapLines(`• ${pt}`, Math.max(12, (bx.w - 44 * s) / (18 * s * 0.53)), 2);
          parts.push(tspans(ll, bx.x + 22 * s, py, 24 * s, Math.max(13, 19 * s), bpal.body, 600));
          py += ll.length * 24 * s + 12 * s;
        });
      });
      if (v === 'vs-badge-center') {
        const cx = ix + iw / 2;
        const cy = iy + ih / 2;
        const r = Math.min(30 * s, Math.min(iw, ih) * 0.11);
        parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${esc(bpal.fg)}" stroke="${esc(bpal.bg || tokens.palette.canvasBg)}" stroke-width="4"/>`);
        parts.push(`<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${(r * 0.72).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.fg))}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">VS</text>`);
      }
    }
  } else if (block.type === 'myth_fact') {
    const mythTitle = str(d.mythTitle, 'MYTH');
    const myth = str(d.myth, 'Common misconception');
    const factTitle = str(d.factTitle, 'FACT');
    const fact = str(d.fact, 'Verified reality');
    const v = block.variant;
    const gap = Math.max(14, 20 * s);
    const sideBySide = v === 'split-verdict' || iw > ih * 1.35;
    const mRect = sideBySide
      ? { x: ix, y: iy, w: (iw - gap) / 2, h: ih }
      : { x: ix, y: iy, w: iw, h: (ih - gap) / 2 };
    const fRect = sideBySide
      ? { x: ix + (iw - gap) / 2 + gap, y: iy, w: (iw - gap) / 2, h: ih }
      : { x: ix, y: iy + (ih - gap) / 2 + gap, w: iw, h: (ih - gap) / 2 };

    // Myth card
    const mBg = mixColor('#DC2626', bpal.bg || tokens.palette.canvasBg, bpal.isDarkSurface ? 0.78 : 0.92);
    parts.push(`<rect x="${mRect.x.toFixed(1)}" y="${mRect.y.toFixed(1)}" width="${mRect.w.toFixed(1)}" height="${mRect.h.toFixed(1)}" rx="${(20 * s).toFixed(1)}" fill="${esc(mBg)}" stroke="#DC2626" stroke-opacity="0.45" stroke-width="2"/>`);
    const mSz = Math.max(20, Math.min(28 * s, mRect.h * 0.145));
    const mLines = wrapLines(myth, Math.max(14, (mRect.w - 56 * s) / (mSz * 0.51)), 4);
    const mStackH = 42 * s + 18 * s + mLines.length * mSz * 1.3;
    const mTop = mRect.y + Math.max(22 * s, (mRect.h - mStackH) * 0.45);
    parts.push(`<rect x="${(mRect.x + 28 * s).toFixed(1)}" y="${mTop.toFixed(1)}" width="${(118 * s).toFixed(1)}" height="${(36 * s).toFixed(1)}" rx="18" fill="#DC2626"/>`);
    parts.push(`<text x="${(mRect.x + 87 * s).toFixed(1)}" y="${(mTop + 18.5 * s).toFixed(1)}" font-size="${Math.max(14, 16.5 * s).toFixed(1)}" font-weight="900" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.2" font-family="${lFont}">✕ ${esc(mythTitle)}</text>`);
    parts.push(tspans(mLines, mRect.x + 28 * s, mTop + 42 * s + 18 * s + mSz * 0.8, mSz * 1.3, mSz, bpal.fg, 600, 'start', v === 'strike-vs-check' ? 'text-decoration="line-through" opacity="0.78"' : ''));

    // Fact card
    const fCol = '#15803D';
    const fBg = mixColor(fCol, bpal.bg || tokens.palette.canvasBg, bpal.isDarkSurface ? 0.72 : 0.9);
    parts.push(`<rect x="${fRect.x.toFixed(1)}" y="${fRect.y.toFixed(1)}" width="${fRect.w.toFixed(1)}" height="${fRect.h.toFixed(1)}" rx="${(20 * s).toFixed(1)}" fill="${esc(fBg)}" stroke="${fCol}" stroke-width="2.4"/>`);
    const fLines = wrapLines(fact, Math.max(14, (fRect.w - 56 * s) / (mSz * 0.51)), 4);
    const fStackH = 42 * s + 18 * s + fLines.length * mSz * 1.3;
    const fTop = fRect.y + Math.max(22 * s, (fRect.h - fStackH) * 0.45);
    parts.push(`<rect x="${(fRect.x + 28 * s).toFixed(1)}" y="${fTop.toFixed(1)}" width="${(122 * s).toFixed(1)}" height="${(36 * s).toFixed(1)}" rx="18" fill="${fCol}"/>`);
    parts.push(`<text x="${(fRect.x + 89 * s).toFixed(1)}" y="${(fTop + 18.5 * s).toFixed(1)}" font-size="${Math.max(14, 16.5 * s).toFixed(1)}" font-weight="900" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.2" font-family="${lFont}">✓ ${esc(factTitle)}</text>`);
    parts.push(tspans(fLines, fRect.x + 28 * s, fTop + 42 * s + 18 * s + mSz * 0.8, mSz * 1.3, mSz, bpal.fg, 800));
    if (v === 'stamp-verdicts') {
      parts.push(`<g transform="translate(${(fRect.x + fRect.w - 92 * s).toFixed(1)} ${(fRect.y + 44 * s).toFixed(1)}) rotate(-10)"><rect x="-56" y="-17" width="112" height="34" rx="6" fill="none" stroke="${fCol}" stroke-width="2.6"/><text x="0" y="1" font-size="14" font-weight="900" fill="${fCol}" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.4">VERIFIED</text></g>`);
    }
  } else if (block.type === 'winners_losers') {
    const left = asCol(d.leftColumn, { heading: 'GAINERS ↑', points: [] });
    const right = asCol(d.rightColumn, { heading: 'PRESSURED ↓', points: [] });
    const v = block.variant;
    if (v === 'tilted-seesaw') {
      const cx = ix + iw / 2;
      const fulY = iy + ih * 0.3;
      parts.push(`<polygon points="${cx.toFixed(1)},${(fulY - 12 * s).toFixed(1)} ${(cx - 26 * s).toFixed(1)},${(fulY + 26 * s).toFixed(1)} ${(cx + 26 * s).toFixed(1)},${(fulY + 26 * s).toFixed(1)}" fill="${esc(bpal.gold)}"/>`);
      parts.push(`<g transform="rotate(-7 ${cx.toFixed(1)} ${fulY.toFixed(1)})">`);
      parts.push(`<rect x="${(ix + 12 * s).toFixed(1)}" y="${(fulY - 12 * s).toFixed(1)}" width="${(iw - 24 * s).toFixed(1)}" height="${(12 * s).toFixed(1)}" rx="6" fill="${esc(bpal.fg)}"/>`);
      parts.push(`<circle cx="${(ix + 48 * s).toFixed(1)}" cy="${(fulY - 26 * s).toFixed(1)}" r="${(18 * s).toFixed(1)}" fill="#15803D"/>`);
      parts.push(`<text x="${(ix + 48 * s).toFixed(1)}" y="${(fulY - 26 * s).toFixed(1)}" font-size="${(16 * s).toFixed(1)}" font-weight="900" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle">↑</text>`);
      parts.push(`<circle cx="${(ix + iw - 48 * s).toFixed(1)}" cy="${(fulY - 26 * s).toFixed(1)}" r="${(18 * s).toFixed(1)}" fill="#DC2626"/>`);
      parts.push(`<text x="${(ix + iw - 48 * s).toFixed(1)}" y="${(fulY - 26 * s).toFixed(1)}" font-size="${(16 * s).toFixed(1)}" font-weight="900" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle">↓</text>`);
      parts.push(`</g>`);
      const colTop = fulY + 48 * s;
      const cw = (iw - 20 * s) / 2;
      [
        { x: ix, data: left, col: '#15803D' },
        { x: ix + cw + 20 * s, data: right, col: '#DC2626' },
      ].forEach((c) => {
        const cardBg = bpal.isDarkSurface ? '#FAF7F2' : mixColor(c.col, '#FFFFFF', 0.92);
        const cardInk = '#1E293B';
        parts.push(`<rect x="${c.x.toFixed(1)}" y="${colTop.toFixed(1)}" width="${cw.toFixed(1)}" height="${Math.max(40, iy + ih - colTop).toFixed(1)}" rx="14" fill="${esc(cardBg)}" stroke="${c.col}" stroke-opacity="0.5" stroke-width="1.8"/>`);
        parts.push(`<text x="${(c.x + 18 * s).toFixed(1)}" y="${(colTop + 34 * s).toFixed(1)}" font-size="${Math.max(15, 20 * s).toFixed(1)}" font-weight="900" fill="${c.col}" font-family="${tFont}">${esc(c.data.heading)}</text>`);
        let py = colTop + 68 * s;
        c.data.points.slice(0, 4).forEach((pt) => {
          const ll = wrapLines(`• ${pt}`, Math.max(10, (cw - 36 * s) / (15 * s * 0.54)), 2);
          parts.push(tspans(ll, c.x + 18 * s, py, 21 * s, Math.max(12, 16 * s), cardInk, 600));
          py += ll.length * 21 * s + 10 * s;
        });
      });
    } else {
      // zero-axis-bars / polarity-cards / arrow-ledger
      const midX = ix + iw / 2;
      const n = Math.max(left.points.length, right.points.length, 1);
      const rh = ih / n;
      parts.push(`<line x1="${midX.toFixed(1)}" y1="${iy.toFixed(1)}" x2="${midX.toFixed(1)}" y2="${(iy + ih).toFixed(1)}" stroke="${esc(bpal.fg)}" stroke-opacity="0.25" stroke-width="2"/>`);
      for (let i = 0; i < n; i++) {
        const ry = iy + i * rh;
        if (left.points[i]) {
          parts.push(`<rect x="${(midX - iw * 0.46).toFixed(1)}" y="${(ry + 8 * s).toFixed(1)}" width="${(iw * 0.43).toFixed(1)}" height="${Math.max(24, rh - 16 * s).toFixed(1)}" rx="10" fill="${esc(mixColor('#15803D', bpal.bg || tokens.palette.canvasBg, 0.85))}"/>`);
          parts.push(`<text x="${(midX - 18 * s).toFixed(1)}" y="${(ry + rh / 2).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="800" fill="#15803D" text-anchor="end" dominant-baseline="middle">↑ ${esc(left.points[i])}</text>`);
        }
        if (right.points[i]) {
          parts.push(`<rect x="${(midX + iw * 0.03).toFixed(1)}" y="${(ry + 8 * s).toFixed(1)}" width="${(iw * 0.43).toFixed(1)}" height="${Math.max(24, rh - 16 * s).toFixed(1)}" rx="10" fill="${esc(mixColor('#DC2626', bpal.bg || tokens.palette.canvasBg, 0.85))}"/>`);
          parts.push(`<text x="${(midX + 18 * s).toFixed(1)}" y="${(ry + rh / 2).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="800" fill="#DC2626" dominant-baseline="middle">↓ ${esc(right.points[i])}</text>`);
        }
      }
    }
  } else if (block.type === 'scorecard_matrix') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const colA = str(d.colA, 'A');
    const colB = str(d.colB, 'B');
    const bars = asBars(d.bars).slice(0, 6);
    const headY = hd.nextY + 14 * s;
    const xA = ix + iw * 0.56;
    const xB = ix + iw * 0.82;
    parts.push(`<text x="${xA.toFixed(1)}" y="${headY.toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" text-anchor="middle" font-family="${lFont}">${esc(colA.toUpperCase())}</text>`);
    parts.push(`<text x="${xB.toFixed(1)}" y="${headY.toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.secondary)}" text-anchor="middle" font-family="${lFont}">${esc(colB.toUpperCase())}</text>`);
    const rh = Math.max(28, (iy + ih - headY - 12 * s) / Math.max(1, bars.length));
    bars.forEach((b, i) => {
      const ry = headY + 10 * s + i * rh;
      const [saStr, sbStr] = b.display.split('|');
      const sa = Math.max(0, Math.min(5, parseInt(saStr || '4', 10) || 4));
      const sb = Math.max(0, Math.min(5, parseInt(sbStr || '3', 10) || 3));
      parts.push(`<line x1="${ix.toFixed(1)}" y1="${ry.toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${ry.toFixed(1)}" stroke="${esc(bpal.border || tokens.palette.hairline)}" stroke-width="1.2"/>`);
      parts.push(`<text x="${ix.toFixed(1)}" y="${(ry + rh / 2).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.fg)}" dominant-baseline="middle">${esc(b.label)}</text>`);
      [
        { cx: xA, score: sa, col: bpal.accent },
        { cx: xB, score: sb, col: bpal.secondary },
      ].forEach(({ cx, score, col }) => {
        if (block.variant === 'check-cross') {
          parts.push(`<text x="${cx.toFixed(1)}" y="${(ry + rh / 2).toFixed(1)}" font-size="${Math.max(16, 22 * s).toFixed(1)}" font-weight="900" fill="${esc(score >= 3 ? col : bpal.muted)}" text-anchor="middle" dominant-baseline="middle">${score >= 3 ? '✓' : '—'}</text>`);
        } else if (block.variant === 'heat-cells') {
          const op = (0.2 + (score / 5) * 0.8).toFixed(2);
          parts.push(`<rect x="${(cx - 32 * s).toFixed(1)}" y="${(ry + rh * 0.2).toFixed(1)}" width="${(64 * s).toFixed(1)}" height="${(rh * 0.6).toFixed(1)}" rx="6" fill="${esc(col)}" fill-opacity="${op}"/>`);
          parts.push(`<text x="${cx.toFixed(1)}" y="${(ry + rh / 2).toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="900" fill="${esc(score >= 3 ? autoInkFor(col) : bpal.fg)}" text-anchor="middle" dominant-baseline="middle">${score}/5</text>`);
        } else if (block.variant === 'mini-bars') {
          const mw = 88 * s;
          parts.push(`<rect x="${(cx - mw / 2).toFixed(1)}" y="${(ry + rh / 2 - 5 * s).toFixed(1)}" width="${mw.toFixed(1)}" height="${(10 * s).toFixed(1)}" rx="5" fill="${esc(softTrackColor(bpal, tokens))}"/>`);
          parts.push(`<rect x="${(cx - mw / 2).toFixed(1)}" y="${(ry + rh / 2 - 5 * s).toFixed(1)}" width="${(mw * (score / 5)).toFixed(1)}" height="${(10 * s).toFixed(1)}" rx="5" fill="${esc(col)}"/>`);
        } else {
          for (let k = 0; k < 5; k++) {
            parts.push(`<circle cx="${(cx - 32 * s + k * 16 * s).toFixed(1)}" cy="${(ry + rh / 2).toFixed(1)}" r="${Math.max(4.5, 5.5 * s).toFixed(1)}" fill="${esc(k < score ? col : softTrackColor(bpal, tokens))}"/>`);
          }
        }
      });
    });
  } else if (block.type === 'paradox_clash') {
    const lv = str(d.leftValue);
    const lb = str(d.leftBody);
    const rv = str(d.rightValue);
    const rb = str(d.rightBody);
    const syn = str(d.synthesis);
    const topH = syn ? ih * 0.66 : ih;
    const cw = (iw - 52 * s) / 2;
    parts.push(`<rect x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" width="${cw.toFixed(1)}" height="${topH.toFixed(1)}" rx="16" fill="${esc(mixColor(bpal.accent, bpal.bg || tokens.palette.canvasBg, 0.84))}" stroke="${esc(bpal.accent)}" stroke-width="2"/>`);
    parts.push(`<rect x="${(ix + cw + 52 * s).toFixed(1)}" y="${iy.toFixed(1)}" width="${cw.toFixed(1)}" height="${topH.toFixed(1)}" rx="16" fill="${esc(mixColor(bpal.secondary, bpal.bg || tokens.palette.canvasBg, 0.84))}" stroke="${esc(bpal.secondary)}" stroke-width="2"/>`);
    parts.push(`<circle cx="${(ix + iw / 2).toFixed(1)}" cy="${(iy + topH / 2).toFixed(1)}" r="${(24 * s).toFixed(1)}" fill="${esc(bpal.gold)}"/>`);
    parts.push(`<text x="${(ix + iw / 2).toFixed(1)}" y="${(iy + topH / 2).toFixed(1)}" font-size="${(22 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.gold))}" text-anchor="middle" dominant-baseline="middle">⇌</text>`);
    parts.push(tspans(wrapLines(lv, Math.max(10, (cw - 28 * s) / (21 * s * 0.56)), 2), ix + 18 * s, iy + 46 * s, 26 * s, Math.max(16, 22 * s), bpal.accent, 900, 'start', `font-family="${tFont}"`));
    parts.push(tspans(wrapLines(lb, Math.max(12, (cw - 28 * s) / (15 * s * 0.54)), 3), ix + 18 * s, iy + 96 * s, 21 * s, Math.max(12, 16 * s), bpal.body, 600));
    parts.push(tspans(wrapLines(rv, Math.max(10, (cw - 28 * s) / (21 * s * 0.56)), 2), ix + cw + 70 * s, iy + 46 * s, 26 * s, Math.max(16, 22 * s), bpal.secondary, 900, 'start', `font-family="${tFont}"`));
    parts.push(tspans(wrapLines(rb, Math.max(12, (cw - 28 * s) / (15 * s * 0.54)), 3), ix + cw + 70 * s, iy + 96 * s, 21 * s, Math.max(12, 16 * s), bpal.body, 600));
    if (syn) {
      const sy = iy + topH + 14 * s;
      const sh = Math.max(36, ih - topH - 14 * s);
      parts.push(`<rect x="${ix.toFixed(1)}" y="${sy.toFixed(1)}" width="${iw.toFixed(1)}" height="${sh.toFixed(1)}" rx="12" fill="${esc(bpal.fg)}"/>`);
      parts.push(tspans(wrapLines(syn, Math.max(18, (iw - 36 * s) / (15 * s * 0.54)), 2), ix + iw / 2, sy + sh / 2, 20 * s, Math.max(12, 16 * s), autoInkFor(bpal.fg), 700, 'middle'));
    }
  } else if (block.type === 'quadrant_2x2') {
    const items = asItems(d.items).slice(0, 4);
    const xLbl = str(d.xLabel, 'EFFORT →');
    const yLbl = str(d.yLabel, '↑ IMPACT');
    const axPad = 24 * s;
    const gw = iw - axPad;
    const gh = ih - axPad;
    const gx = ix + axPad;
    const gy = iy;
    const cw = (gw - 10 * s) / 2;
    const ch = (gh - 10 * s) / 2;
    parts.push(`<text x="${(gx + gw / 2).toFixed(1)}" y="${(iy + ih - 2).toFixed(1)}" font-size="${Math.max(10, 12 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.muted)}" text-anchor="middle" letter-spacing="1.4" font-family="${lFont}">${esc(xLbl)}</text>`);
    parts.push(`<text x="${(ix + 10 * s).toFixed(1)}" y="${(gy + gh / 2).toFixed(1)}" font-size="${Math.max(10, 12 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.muted)}" text-anchor="middle" letter-spacing="1.4" font-family="${lFont}" transform="rotate(-90 ${(ix + 10 * s).toFixed(1)} ${(gy + gh / 2).toFixed(1)})">${esc(yLbl)}</text>`);
    items.forEach((it, i) => {
      const r = Math.floor(i / 2);
      const c = i % 2;
      const qx = gx + c * (cw + 10 * s);
      const qy = gy + r * (ch + 10 * s);
      const col = bpal.series[i % bpal.series.length];
      parts.push(`<rect x="${qx.toFixed(1)}" y="${qy.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="12" fill="${esc(mixColor(col, bpal.bg || tokens.palette.canvasBg, 0.86))}" stroke="${esc(col)}" stroke-opacity="0.4" stroke-width="1.4"/>`);
      if (block.variant === 'bubble-plot') {
        parts.push(`<circle cx="${(qx + cw / 2).toFixed(1)}" cy="${(qy + ch * 0.42).toFixed(1)}" r="${Math.min(cw, ch) * 0.2}" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(qx + cw / 2).toFixed(1)}" y="${(qy + ch * 0.78).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" text-anchor="middle" font-family="${tFont}">${esc(it.title)}</text>`);
      } else {
        parts.push(`<text x="${(qx + 14 * s).toFixed(1)}" y="${(qy + 24 * s).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" font-family="${lFont}">${esc(it.code)}</text>`);
        parts.push(`<text x="${(qx + 14 * s).toFixed(1)}" y="${(qy + 50 * s).toFixed(1)}" font-size="${Math.max(14, 19 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(it.title)}</text>`);
        parts.push(tspans(wrapLines(it.body, Math.max(10, (cw - 28 * s) / (14 * s * 0.54)), 2), qx + 14 * s, qy + 74 * s, 19 * s, Math.max(11, 14 * s), bpal.body, 600));
      }
    });
  }

  // 5. VENN DIAGRAM (2 OR 3 OVERLAPPING SETS)
  else if (block.type === 'venn_diagram') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const items = asItems(d.items);
    const remH = Math.max(70, iy + ih - hd.nextY);
    const cx = ix + iw / 2;
    const cy = hd.nextY + remH / 2;
    const isTrio = v === 'trio-core' || items.length >= 4;
    const isOutline = v === 'outline-rings';
    const r = Math.min(iw * 0.25, remH * 0.36);

    if (isTrio) {
      const offs = [
        [0, -r * 0.48],
        [-r * 0.56, r * 0.42],
        [r * 0.56, r * 0.42],
      ];
      offs.forEach(([ox, oy], i) => {
        const col = bpal.series[i % bpal.series.length];
        parts.push(`<circle cx="${(cx + ox).toFixed(1)}" cy="${(cy + oy).toFixed(1)}" r="${r.toFixed(1)}" fill="${esc(col)}" fill-opacity="${isOutline ? '0.08' : '0.32'}" stroke="${esc(col)}" stroke-width="2.5"/>`);
        const tx = cx + ox * 1.48;
        const ty = cy + oy * 1.48;
        parts.push(`<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(items[i]?.title || `Set ${i + 1}`)}</text>`);
      });
      parts.push(`<text x="${cx.toFixed(1)}" y="${(cy + r * 0.12).toFixed(1)}" font-size="${Math.max(11, 13.5 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" font-family="${lFont}">${esc(str(d.centerLabel, 'CORE'))}</text>`);
    } else {
      const dx = r * 0.58;
      [
        { x: cx - dx, col: bpal.accent, lbl: items[0]?.title || 'Speed' },
        { x: cx + dx, col: bpal.secondary, lbl: items[1]?.title || 'Trust' },
      ].forEach((c, idx) => {
        parts.push(`<circle cx="${c.x.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${esc(c.col)}" fill-opacity="${isOutline ? '0.08' : '0.32'}" stroke="${esc(c.col)}" stroke-width="2.8"/>`);
        const tx = idx === 0 ? c.x - r * 0.36 : c.x + r * 0.36;
        parts.push(`<text x="${tx.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(c.lbl)}</text>`);
      });
      parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 0.34).toFixed(1)}" fill="${esc(bpal.gold)}"/>`);
      parts.push(`<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.gold))}" text-anchor="middle" dominant-baseline="middle" font-family="${lFont}">${esc(str(d.centerLabel, 'SWEET SPOT'))}</text>`);
    }
  }

  // 6. SPECTRUM / CONTINUUM SLIDER
  else if (block.type === 'spectrum_slider') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const leftLbl = str(d.leftLabel, 'LOW / CAUTIOUS');
    const rightLbl = str(d.rightLabel, 'HIGH / AGGRESSIVE');
    const bars = asBars(d.bars).slice(0, 4);
    const remH = Math.max(50, iy + ih - hd.nextY);
    const barY = hd.nextY + remH * 0.56;
    const barH = Math.max(14 * s, 20 * s);

    if (v === 'segmented-zones') {
      const zw = (iw - 8 * s) / 3;
      [bpal.secondary, bpal.gold, bpal.accent].forEach((c, i) => {
        parts.push(`<rect x="${(ix + i * (zw + 4 * s)).toFixed(1)}" y="${(barY - barH / 2).toFixed(1)}" width="${zw.toFixed(1)}" height="${barH.toFixed(1)}" rx="6" fill="${esc(c)}"/>`);
      });
    } else {
      const gid = `${ctx.clipId}-spec`;
      parts.push(`<defs><linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="${esc(bpal.secondary)}"/><stop offset="50%" stop-color="${esc(bpal.gold)}"/><stop offset="100%" stop-color="${esc(bpal.accent)}"/></linearGradient></defs>`);
      parts.push(`<rect x="${ix.toFixed(1)}" y="${(barY - barH / 2).toFixed(1)}" width="${iw.toFixed(1)}" height="${barH.toFixed(1)}" rx="${(barH / 2).toFixed(1)}" fill="url(#${gid})"/>`);
    }
    parts.push(`<text x="${ix.toFixed(1)}" y="${(barY + barH + 18 * s).toFixed(1)}" font-size="${Math.max(10.5, 13 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.secondary)}" font-family="${lFont}">${esc(leftLbl)}</text>`);
    parts.push(`<text x="${(ix + iw).toFixed(1)}" y="${(barY + barH + 18 * s).toFixed(1)}" font-size="${Math.max(10.5, 13 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" text-anchor="end" font-family="${lFont}">${esc(rightLbl)}</text>`);

    bars.forEach((b, i) => {
      const px = ix + (b.pct / 100) * iw;
      const above = i % 2 === 0;
      const ly = above ? barY - 34 * s : barY + 46 * s;
      parts.push(`<circle cx="${px.toFixed(1)}" cy="${barY.toFixed(1)}" r="${(10 * s).toFixed(1)}" fill="${esc(bpal.fg)}" stroke="${esc(refBg)}" stroke-width="3"/>`);
      if (v === 'pinned-markers' || above) {
        parts.push(`<line x1="${px.toFixed(1)}" y1="${(above ? barY - 11 * s : barY + 11 * s).toFixed(1)}" x2="${px.toFixed(1)}" y2="${(above ? ly + 10 * s : ly - 16 * s).toFixed(1)}" stroke="${esc(bpal.fg)}" stroke-width="1.6"/>`);
        parts.push(`<text x="${px.toFixed(1)}" y="${ly.toFixed(1)}" font-size="${Math.max(11, 13.5 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" font-family="${tFont}">${esc(b.label)}</text>`);
      }
    });
  }

  // 7. BEFORE -> AFTER ARROW STRIP (matches reference editorial trend ribbon)
  else if (block.type === 'delta_arrow_strip') {
    const eyebrow = str(d.eyebrow, 'THE TREND');
    const fromLabel = str(d.fromLabel, '2014');
    const fromValue = str(d.fromValue, '248 km');
    const toLabel = str(d.toLabel, '2025–26');
    const toValue = str(d.toValue, '1,095+ km');
    const delta = str(d.delta);
    const caption = str(d.caption);
    const midY = iy + ih * 0.58;
    const eyeSz = Math.max(14, 17 * s);
    parts.push(`<text x="${ix.toFixed(1)}" y="${(iy + eyeSz * 0.9).toFixed(1)}" font-size="${eyeSz.toFixed(1)}" font-weight="800" fill="${esc(bpal.accent)}" letter-spacing="1.4" font-family="${lFont}">${esc(eyebrow.toUpperCase())}</text>`);
    const vSz = Math.max(26, Math.min(40 * s, ih * 0.34, iw * 0.065));
    const lSz = Math.max(14, 17 * s);
    const x1 = ix;
    const xArrow1 = ix + iw * 0.22;
    const xArrow2 = ix + iw * 0.36;
    const x2 = xArrow2 + 22 * s;
    const xCap = ix + iw * 0.62;
    parts.push(`<text x="${x1.toFixed(1)}" y="${(midY - vSz * 0.68).toFixed(1)}" font-size="${lSz.toFixed(1)}" font-weight="600" fill="${esc(bpal.muted)}" font-family="${lFont}">${esc(fromLabel)}</text>`);
    parts.push(`<text x="${x1.toFixed(1)}" y="${(midY + vSz * 0.28).toFixed(1)}" font-size="${vSz.toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(fromValue)}</text>`);
    parts.push(`<line x1="${xArrow1.toFixed(1)}" y1="${midY.toFixed(1)}" x2="${xArrow2.toFixed(1)}" y2="${midY.toFixed(1)}" stroke="${esc(bpal.accent)}" stroke-width="${(3.2 * s).toFixed(1)}" stroke-linecap="round"/>`);
    parts.push(`<polyline points="${(xArrow2 - 11 * s).toFixed(1)},${(midY - 9 * s).toFixed(1)} ${xArrow2.toFixed(1)},${midY.toFixed(1)} ${(xArrow2 - 11 * s).toFixed(1)},${(midY + 9 * s).toFixed(1)}" fill="none" stroke="${esc(bpal.accent)}" stroke-width="${(3.2 * s).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`);
    if (v === 'pill-delta' && delta) {
      const mx = (xArrow1 + xArrow2) / 2;
      const pw = Math.max(76 * s, delta.length * 10 * s + 20 * s);
      parts.push(`<rect x="${(mx - pw / 2).toFixed(1)}" y="${(midY - 34 * s).toFixed(1)}" width="${pw.toFixed(1)}" height="${(24 * s).toFixed(1)}" rx="12" fill="${esc(mixColor(bpal.accent, refBg, 0.86))}"/>`);
      parts.push(`<text x="${mx.toFixed(1)}" y="${(midY - 21 * s).toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" text-anchor="middle" dominant-baseline="middle" font-family="${lFont}">${esc(delta)}</text>`);
    }
    parts.push(`<text x="${x2.toFixed(1)}" y="${(midY - vSz * 0.68).toFixed(1)}" font-size="${lSz.toFixed(1)}" font-weight="600" fill="${esc(bpal.muted)}" font-family="${lFont}">${esc(toLabel)}</text>`);
    parts.push(`<text x="${x2.toFixed(1)}" y="${(midY + vSz * 0.28).toFixed(1)}" font-size="${vSz.toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" font-family="${tFont}">${esc(toValue)}</text>`);
    if (caption) {
      const cz = Math.max(16, Math.min(20 * s, ih * 0.2));
      const cLines = wrapLines(caption, Math.max(14, (ix + iw - xCap) / (cz * 0.5)), 2);
      parts.push(tspans(cLines, xCap, midY - (cLines.length - 1) * cz * 0.52, cz * 1.28, cz, bpal.body, 500));
    }
  }

  return `<defs>${shell.defs}</defs>${shell.svg}<g clip-path="url(#${ctx.clipId})">${parts.join('')}</g>`;
}
