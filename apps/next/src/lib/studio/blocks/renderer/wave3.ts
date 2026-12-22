import { esc, fontFamilyFor, tspans, wrapLines } from '@/lib/studio/svg/primitives';
import { autoInkFor, mixColor } from '../looks';
import type { BlockRenderCtx } from './helpers';
import {
  asBars,
  asItems,
  asStrings,
  num,
  renderBlockHeading,
  renderSurfaceShell,
  softTrackColor,
  str,
} from './helpers';

export const WAVE3_BLOCK_TYPES = new Set([
  'waterfall_chart',
  'treemap_grid',
  'pictograph_units',
  'slope_chart',
  'venn_diagram',
  'spectrum_slider',
  'data_table',
  'footnote_key',
  'progress_bars_card',
  'ratio_compare',
  'mind_map',
  'swot_grid',
  'countdown_milestone',
  'poll_card',
  'headline_card',
  'numbered_banner',
]);

export function renderWave3Block(ctx: BlockRenderCtx): string {
  const { block, tokens, bpal, s } = ctx;
  const shell = renderSurfaceShell(ctx);
  const { ix, iy, iw, ih } = shell;
  const tFont = fontFamilyFor('title', tokens);
  const lFont = fontFamilyFor('label', tokens);
  const d = block.data || {};
  const v = block.variant;
  const refBg = bpal.bg || tokens.palette.canvasBg;
  const track = softTrackColor(bpal, tokens);
  const parts: string[] = [];

  // 1. WATERFALL / BRIDGE CHART
  if (block.type === 'waterfall_chart') {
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
      parts.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(12 * s).toFixed(1)}" fill="${esc(fill)}"${v === 'labeled-blocks' ? ` stroke="${esc(col)}" stroke-width="2"` : ''}/>`);
      const dsz = Math.max(14, Math.min(34 * s, h * 0.34, w * 0.24));
      parts.push(`<text x="${(x + 14 * s).toFixed(1)}" y="${(y + Math.min(h * 0.44, dsz + 14 * s)).toFixed(1)}" font-size="${dsz.toFixed(1)}" font-weight="900" fill="${esc(v === 'labeled-blocks' ? col : ink)}" font-family="${tFont}">${esc(bar.display)}</text>`);
      if (h > 46 * s) {
        parts.push(`<text x="${(x + 14 * s).toFixed(1)}" y="${(y + h - 14 * s).toFixed(1)}" font-size="${Math.max(11, Math.min(16 * s, h * 0.22)).toFixed(1)}" font-weight="700" fill="${esc(ink)}" opacity="0.92" font-family="${lFont}">${esc(bar.label.slice(0, 22))}</text>`);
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

    parts.push(`<text x="${ix.toFixed(1)}" y="${(hd.nextY + Math.min(44 * s, remH * 0.24)).toFixed(1)}" font-size="${Math.max(24, Math.min(44 * s, remH * 0.24)).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(headline)}</text>`);

    const rowY = hd.nextY + Math.max(46 * s, remH * 0.34);
    const rowH = Math.max(42 * s, remH * 0.42);
    const cols = Math.min(total, 5);
    const rows = Math.ceil(total / cols);
    const gapX = 12 * s;
    const gapY = 12 * s;
    const cellW = (iw - gapX * (cols - 1)) / cols;
    const cellH = (rowH - gapY * (rows - 1)) / rows;
    const iconSz = Math.min(cellW * 0.62, cellH * 0.88, 52 * s);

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
        // Stylized human figure silhouette
        const hr = iconSz * 0.19;
        parts.push(`<circle cx="${cx.toFixed(1)}" cy="${(cy - iconSz * 0.26).toFixed(1)}" r="${hr.toFixed(1)}" fill="${esc(col)}"/>`);
        parts.push(`<rect x="${(cx - iconSz * 0.23).toFixed(1)}" y="${(cy - iconSz * 0.04).toFixed(1)}" width="${(iconSz * 0.46).toFixed(1)}" height="${(iconSz * 0.52).toFixed(1)}" rx="${(iconSz * 0.16).toFixed(1)}" fill="${esc(col)}"/>`);
      }
    }
    parts.push(`<text x="${ix.toFixed(1)}" y="${(iy + ih - 8 * s).toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="600" fill="${esc(bpal.muted)}">${esc(caption.slice(0, 62))}</text>`);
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

  // 7. CLEAN EDITORIAL DATA TABLE
  else if (block.type === 'data_table') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const cols = asStrings(d.columns, ['Metric', 'Before', 'Now', 'Shift']).slice(0, 4);
    const items = asItems(d.items).slice(0, 5);
    const remH = Math.max(60, iy + ih - hd.nextY);
    const headH = Math.min(38 * s, remH * 0.24);
    const rh = Math.max(24, (remH - headH) / Math.max(1, items.length));
    const cw = iw / Math.max(1, cols.length);

    parts.push(`<rect x="${ix.toFixed(1)}" y="${hd.nextY.toFixed(1)}" width="${iw.toFixed(1)}" height="${headH.toFixed(1)}" rx="6" fill="${esc(bpal.fg)}"/>`);
    cols.forEach((c, i) => {
      const tx = i === 0 ? ix + 14 * s : ix + i * cw + cw / 2;
      parts.push(`<text x="${tx.toFixed(1)}" y="${(hd.nextY + headH / 2).toFixed(1)}" font-size="${Math.max(11, 13.5 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.fg))}" text-anchor="${i === 0 ? 'start' : 'middle'}" dominant-baseline="middle" letter-spacing="0.8" font-family="${lFont}">${esc(c.toUpperCase())}</text>`);
    });

    items.forEach((it, r) => {
      const ry = hd.nextY + headH + r * rh;
      if (v === 'striped-cards' || (v !== 'ledger-ruled' && r % 2 === 0)) {
        parts.push(`<rect x="${ix.toFixed(1)}" y="${(ry + 2 * s).toFixed(1)}" width="${iw.toFixed(1)}" height="${Math.max(18, rh - 4 * s).toFixed(1)}" rx="6" fill="${esc(track)}" fill-opacity="0.48"/>`);
      } else {
        parts.push(`<line x1="${ix.toFixed(1)}" y1="${(ry + rh).toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${(ry + rh).toFixed(1)}" stroke="${esc(bpal.border || tokens.palette.hairline)}" stroke-width="1.2"/>`);
      }
      const vals = [it.title, ...it.body.split('|').map((x) => x.trim())];
      cols.forEach((_, c) => {
        const val = vals[c] || (c === cols.length - 1 ? it.code : '—');
        const tx = c === 0 ? ix + 14 * s : ix + c * cw + cw / 2;
        const isLast = c === cols.length - 1;
        parts.push(`<text x="${tx.toFixed(1)}" y="${(ry + rh / 2).toFixed(1)}" font-size="${Math.max(11.5, 14.5 * s).toFixed(1)}" font-weight="${c === 0 || isLast ? '800' : '600'}" fill="${esc(isLast ? bpal.accent : bpal.fg)}" text-anchor="${c === 0 ? 'start' : 'middle'}" dominant-baseline="middle" font-family="${c === 0 ? tFont : lFont}">${esc(val.slice(0, 18))}</text>`);
      });
    });
  }

  // 8. FOOTNOTE / LEGEND KEY
  else if (block.type === 'footnote_key') {
    const items = asItems(d.items).slice(0, 4);
    const cw = iw / Math.max(1, items.length);
    items.forEach((it, i) => {
      const col = bpal.series[i % bpal.series.length];
      const bx = ix + i * cw;
      const cy = iy + ih / 2;
      if (v === 'pill-key') {
        const pw = Math.max(40, cw - 10 * s);
        parts.push(`<rect x="${bx.toFixed(1)}" y="${(cy - 16 * s).toFixed(1)}" width="${pw.toFixed(1)}" height="${(32 * s).toFixed(1)}" rx="16" fill="${esc(mixColor(col, refBg, 0.84))}"/>`);
        parts.push(`<circle cx="${(bx + 16 * s).toFixed(1)}" cy="${cy.toFixed(1)}" r="${(5.5 * s).toFixed(1)}" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(bx + 28 * s).toFixed(1)}" y="${cy.toFixed(1)}" font-size="${Math.max(10.5, 12.5 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" dominant-baseline="middle">${esc(it.title.slice(0, 16))}</text>`);
      } else if (v === 'numbered-notes') {
        parts.push(`<text x="${bx.toFixed(1)}" y="${(cy - 6 * s).toFixed(1)}" font-size="${Math.max(10.5, 13 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" font-family="${lFont}">${esc(it.code)} · ${esc(it.title)}</text>`);
        parts.push(`<text x="${bx.toFixed(1)}" y="${(cy + 12 * s).toFixed(1)}" font-size="${Math.max(9.5, 11.5 * s).toFixed(1)}" fill="${esc(bpal.muted)}">${esc(it.body.slice(0, 22))}</text>`);
      } else {
        parts.push(`<rect x="${bx.toFixed(1)}" y="${(cy - 7 * s).toFixed(1)}" width="${(14 * s).toFixed(1)}" height="${(14 * s).toFixed(1)}" rx="4" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(bx + 20 * s).toFixed(1)}" y="${cy.toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.fg)}" dominant-baseline="middle">${esc(it.title.slice(0, 18))}</text>`);
      }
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
    const mult = str(d.multiplier, '4.2×');
    const leftLbl = str(d.leftLabel, 'Baseline');
    const leftVal = str(d.leftValue, '1.0×');
    const rightLbl = str(d.rightLabel, 'New Model');
    const rightVal = str(d.rightValue, '4.2×');
    const ratio = Math.max(0.18, Math.min(0.65, num(d.smallRatio, 0.32)));
    const cxL = ix + iw * 0.24;
    const cxR = ix + iw * 0.72;
    const cy = iy + ih * 0.52;

    if (v === 'height-bars') {
      const base = iy + ih - 34 * s;
      const maxH = ih * 0.68;
      const bw = Math.min(110 * s, iw * 0.26);
      parts.push(`<rect x="${(cxL - bw / 2).toFixed(1)}" y="${(base - maxH * ratio).toFixed(1)}" width="${bw.toFixed(1)}" height="${(maxH * ratio).toFixed(1)}" rx="10" fill="${esc(track)}" stroke="${esc(bpal.muted)}" stroke-width="1.5"/>`);
      parts.push(`<rect x="${(cxR - bw / 2).toFixed(1)}" y="${(base - maxH).toFixed(1)}" width="${bw.toFixed(1)}" height="${maxH.toFixed(1)}" rx="10" fill="${esc(bpal.accent)}"/>`);
      parts.push(`<text x="${cxL.toFixed(1)}" y="${(base - maxH * ratio - 10 * s).toFixed(1)}" font-size="${Math.max(15, 22 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" font-family="${tFont}">${esc(leftVal)}</text>`);
      parts.push(`<text x="${cxR.toFixed(1)}" y="${(base - maxH - 10 * s).toFixed(1)}" font-size="${Math.max(18, 28 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" text-anchor="middle" font-family="${tFont}">${esc(rightVal)}</text>`);
      parts.push(`<text x="${cxL.toFixed(1)}" y="${(base + 22 * s).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.muted)}" text-anchor="middle">${esc(leftLbl)}</text>`);
      parts.push(`<text x="${cxR.toFixed(1)}" y="${(base + 22 * s).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" text-anchor="middle">${esc(rightLbl)}</text>`);
    } else if (v === 'side-multiplier') {
      parts.push(`<text x="${(ix + iw / 2).toFixed(1)}" y="${(iy + ih * 0.42).toFixed(1)}" font-size="${Math.max(38, Math.min(84 * s, ih * 0.48)).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(mult)}</text>`);
      parts.push(`<text x="${(ix + iw / 2).toFixed(1)}" y="${(iy + ih * 0.78).toFixed(1)}" font-size="${Math.max(13, 18 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" text-anchor="middle" font-family="${lFont}">${esc(`${rightLbl} vs ${leftLbl}`)}</text>`);
    } else {
      const rBig = Math.min(iw * 0.2, ih * 0.34);
      const rSmall = Math.max(18 * s, rBig * Math.sqrt(ratio));
      parts.push(`<circle cx="${cxL.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rSmall.toFixed(1)}" fill="${esc(track)}" stroke="${esc(bpal.muted)}" stroke-width="2"/>`);
      parts.push(`<circle cx="${cxR.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rBig.toFixed(1)}" fill="${esc(bpal.accent)}"/>`);
      parts.push(`<text x="${cxL.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${Math.max(12, rSmall * 0.46).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(leftVal)}</text>`);
      parts.push(`<text x="${cxR.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${Math.max(18, rBig * 0.46).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.accent))}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(rightVal)}</text>`);
      parts.push(`<text x="${cxL.toFixed(1)}" y="${(iy + ih - 10 * s).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.muted)}" text-anchor="middle">${esc(leftLbl)}</text>`);
      parts.push(`<text x="${cxR.toFixed(1)}" y="${(iy + ih - 10 * s).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" text-anchor="middle">${esc(rightLbl)}</text>`);
      parts.push(`<text x="${(ix + iw * 0.47).toFixed(1)}" y="${(iy + 24 * s).toFixed(1)}" font-size="${Math.max(14, 19 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.gold)}" text-anchor="middle" font-family="${lFont}">${esc(mult)} LARGER</text>`);
    }
  }

  // 11. MIND MAP / BRANCH TREE
  else if (block.type === 'mind_map') {
    const center = str(d.centerLabel, 'CORE IDEA');
    const items = asItems(d.items).slice(0, 4);
    const cx = ix + iw / 2;
    const cy = iy + ih / 2;
    const nw = Math.min(170 * s, iw * 0.3);
    const nh = Math.min(54 * s, ih * 0.24);

    if (v === 'top-down-org') {
      const rootY = iy + nh / 2 + 8 * s;
      const leafY = iy + ih - nh / 2 - 12 * s;
      const slot = iw / Math.max(1, items.length);
      items.forEach((it, i) => {
        const lx = ix + (i + 0.5) * slot;
        const lw = Math.max(56, slot - 12 * s);
        const col = bpal.series[i % bpal.series.length];
        parts.push(`<path d="M ${cx.toFixed(1)} ${(rootY + nh / 2).toFixed(1)} C ${cx.toFixed(1)} ${cy.toFixed(1)}, ${lx.toFixed(1)} ${cy.toFixed(1)}, ${lx.toFixed(1)} ${(leafY - nh / 2).toFixed(1)}" fill="none" stroke="${esc(col)}" stroke-width="2.5"/>`);
        parts.push(`<rect x="${(lx - lw / 2).toFixed(1)}" y="${(leafY - nh / 2).toFixed(1)}" width="${lw.toFixed(1)}" height="${nh.toFixed(1)}" rx="10" fill="${esc(mixColor(col, refBg, 0.84))}" stroke="${esc(col)}" stroke-width="1.8"/>`);
        parts.push(`<text x="${lx.toFixed(1)}" y="${leafY.toFixed(1)}" font-size="${Math.max(10.5, 13.5 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(it.title.slice(0, 14))}</text>`);
      });
      parts.push(`<rect x="${(cx - nw / 2).toFixed(1)}" y="${(rootY - nh / 2).toFixed(1)}" width="${nw.toFixed(1)}" height="${nh.toFixed(1)}" rx="${(nh / 2).toFixed(1)}" fill="${esc(bpal.accent)}"/>`);
      parts.push(`<text x="${cx.toFixed(1)}" y="${rootY.toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.accent))}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(center)}</text>`);
    } else {
      const sideCount = Math.ceil(items.length / 2);
      items.forEach((it, i) => {
        const isLeft = i < sideCount;
        const rowI = isLeft ? i : i - sideCount;
        const totalSide = isLeft ? sideCount : Math.max(1, items.length - sideCount);
        const ny = iy + ((rowI + 0.5) / totalSide) * ih;
        const nx = isLeft ? ix + nw * 0.48 : ix + iw - nw * 0.48;
        const bw = Math.min(nw, iw * 0.34);
        const col = bpal.series[i % bpal.series.length];
        const mx = (cx + nx) / 2;
        parts.push(`<path d="M ${cx.toFixed(1)} ${cy.toFixed(1)} C ${mx.toFixed(1)} ${cy.toFixed(1)}, ${mx.toFixed(1)} ${ny.toFixed(1)}, ${nx.toFixed(1)} ${ny.toFixed(1)}" fill="none" stroke="${esc(col)}" stroke-width="2.6"/>`);
        parts.push(`<rect x="${(nx - bw / 2).toFixed(1)}" y="${(ny - nh / 2).toFixed(1)}" width="${bw.toFixed(1)}" height="${nh.toFixed(1)}" rx="12" fill="${esc(mixColor(col, refBg, 0.84))}" stroke="${esc(col)}" stroke-width="1.8"/>`);
        parts.push(`<text x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" font-size="${Math.max(10.5, 13.5 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(it.title.slice(0, 16))}</text>`);
      });
      parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${Math.min(52 * s, iw * 0.14, ih * 0.28).toFixed(1)}" fill="${esc(bpal.accent)}"/>`);
      parts.push(tspans(wrapLines(center, 10, 2), cx, cy - 2, 16 * s, Math.max(11, 13.5 * s), autoInkFor(bpal.accent), 900, 'middle', `font-family="${lFont}"`));
    }
  }

  // 12. SWOT 2x2 FRAMEWORK
  else if (block.type === 'swot_grid') {
    const items = asItems(d.items).slice(0, 4);
    const meta = [
      { code: 'S', title: 'Strengths', col: '#15803D' },
      { code: 'W', title: 'Weaknesses', col: '#DC2626' },
      { code: 'O', title: 'Opportunities', col: '#2563EB' },
      { code: 'T', title: 'Threats', col: '#D97706' },
    ];
    const gap = Math.max(10, 12 * s);
    const cw = (iw - gap) / 2;
    const ch = (ih - gap) / 2;
    meta.forEach((m, i) => {
      const it = items[i] || { code: m.code, title: m.title, body: '' };
      const qx = ix + (i % 2) * (cw + gap);
      const qy = iy + Math.floor(i / 2) * (ch + gap);
      parts.push(`<rect x="${qx.toFixed(1)}" y="${qy.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="14" fill="${esc(mixColor(m.col, refBg, bpal.isDarkSurface ? 0.78 : 0.9))}" stroke="${m.col}" stroke-opacity="0.55" stroke-width="1.8"/>`);
      if (v === 'corner-badges') {
        parts.push(`<rect x="${qx.toFixed(1)}" y="${qy.toFixed(1)}" width="${(42 * s).toFixed(1)}" height="${(42 * s).toFixed(1)}" rx="12" fill="${m.col}"/>`);
        parts.push(`<text x="${(qx + 21 * s).toFixed(1)}" y="${(qy + 21 * s).toFixed(1)}" font-size="${Math.max(16, 22 * s).toFixed(1)}" font-weight="900" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${m.code}</text>`);
        parts.push(`<text x="${(qx + 54 * s).toFixed(1)}" y="${(qy + 26 * s).toFixed(1)}" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="900" fill="${m.col}" font-family="${lFont}">${esc((it.title || m.title).toUpperCase())}</text>`);
      } else {
        parts.push(`<text x="${(qx + 16 * s).toFixed(1)}" y="${(qy + 30 * s).toFixed(1)}" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="900" fill="${m.col}" font-family="${lFont}">${m.code} · ${esc((it.title || m.title).toUpperCase())}</text>`);
      }
      parts.push(tspans(wrapLines(it.body, Math.max(12, (cw - 32 * s) / (14.5 * s * 0.54)), 4), qx + 16 * s, qy + 62 * s, 20 * s, Math.max(11.5, 15 * s), bpal.fg, 600));
    });
  }

  // 13. COUNTDOWN / HORIZON CARDS
  else if (block.type === 'countdown_milestone') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const items = asItems(d.items).slice(0, 3);
    const n = Math.max(1, items.length);
    const gap = 12 * s;
    const cw = (iw - gap * (n - 1)) / n;
    const remH = Math.max(60, iy + ih - hd.nextY);
    items.forEach((it, i) => {
      const bx = ix + i * (cw + gap);
      const col = bpal.series[i % bpal.series.length];
      parts.push(`<rect x="${bx.toFixed(1)}" y="${hd.nextY.toFixed(1)}" width="${cw.toFixed(1)}" height="${remH.toFixed(1)}" rx="14" fill="${esc(v === 'flip-digits' ? bpal.fg : mixColor(col, refBg, 0.88))}" stroke="${esc(col)}" stroke-width="1.8"/>`);
      const fg = v === 'flip-digits' ? autoInkFor(bpal.fg) : bpal.fg;
      if (v === 'flip-digits') {
        parts.push(`<line x1="${bx.toFixed(1)}" y1="${(hd.nextY + remH * 0.44).toFixed(1)}" x2="${(bx + cw).toFixed(1)}" y2="${(hd.nextY + remH * 0.44).toFixed(1)}" stroke="${esc(bpal.muted)}" stroke-opacity="0.4" stroke-width="1.5"/>`);
      }
      parts.push(`<text x="${(bx + cw / 2).toFixed(1)}" y="${(hd.nextY + remH * 0.36).toFixed(1)}" font-size="${Math.max(24, Math.min(46 * s, cw * 0.28)).toFixed(1)}" font-weight="900" fill="${esc(v === 'flip-digits' ? bpal.gold : col)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(it.code)}</text>`);
      parts.push(`<text x="${(bx + cw / 2).toFixed(1)}" y="${(hd.nextY + remH * 0.65).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="900" fill="${esc(fg)}" text-anchor="middle" font-family="${lFont}">${esc(it.title)}</text>`);
      parts.push(tspans(wrapLines(it.body, Math.max(10, (cw - 20 * s) / (13 * s * 0.56)), 2), bx + cw / 2, hd.nextY + remH * 0.84, 16 * s, Math.max(10.5, 13 * s), v === 'flip-digits' ? mixColor(fg, bpal.fg, 0.25) : bpal.body, 500, 'middle'));
    });
  }

  // 14. SOCIAL POLL / VOTE BARS
  else if (block.type === 'poll_card') {
    const q = str(d.question, 'Which lever moves the needle most?');
    const bars = asBars(d.bars).slice(0, 4);
    const totalVotes = str(d.votesLabel, '12.4k votes');
    const qLines = wrapLines(q, Math.max(14, iw / (21 * s * 0.54)), 2);
    parts.push(tspans(qLines, ix, iy + 24 * s, 26 * s, Math.max(16, 22 * s), bpal.fg, 900, 'start', `font-family="${tFont}"`));
    const topB = iy + 24 * s + qLines.length * 26 * s + 10 * s;
    const remH = Math.max(60, iy + ih - topB - 24 * s);
    const rh = remH / Math.max(1, bars.length);
    const winIdx = bars.reduce((best, b, i, arr) => (b.pct > arr[best].pct ? i : best), 0);

    bars.forEach((b, i) => {
      const ry = topB + i * rh;
      const isWin = i === winIdx;
      const col = isWin ? bpal.accent : bpal.secondary;
      const bh = Math.max(28, rh - 10 * s);
      parts.push(`<rect x="${ix.toFixed(1)}" y="${ry.toFixed(1)}" width="${iw.toFixed(1)}" height="${bh.toFixed(1)}" rx="10" fill="${esc(track)}"/>`);
      parts.push(`<rect x="${ix.toFixed(1)}" y="${ry.toFixed(1)}" width="${Math.max(bh, (b.pct / 100) * iw).toFixed(1)}" height="${bh.toFixed(1)}" rx="10" fill="${esc(col)}" fill-opacity="${isWin ? '0.92' : '0.38'}"/>`);
      const leftInk = b.pct > 38 && isWin ? autoInkFor(col) : bpal.fg;
      parts.push(`<text x="${(ix + 16 * s).toFixed(1)}" y="${(ry + bh / 2).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="${isWin ? '900' : '700'}" fill="${esc(leftInk)}" dominant-baseline="middle">${isWin ? '✓ ' : ''}${esc(b.label)}</text>`);
      parts.push(`<text x="${(ix + iw - 14 * s).toFixed(1)}" y="${(ry + bh / 2).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="900" fill="${esc(b.pct > 86 && isWin ? autoInkFor(col) : bpal.fg)}" text-anchor="end" dominant-baseline="middle" font-family="${tFont}">${esc(b.display)}</text>`);
    });
    parts.push(`<text x="${ix.toFixed(1)}" y="${(iy + ih - 6 * s).toFixed(1)}" font-size="${Math.max(10.5, 12.5 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.muted)}" font-family="${lFont}">${esc(totalVotes.toUpperCase())}</text>`);
  }

  // 15. PRESS / NEWS CLIPPING CARD
  else if (block.type === 'headline_card') {
    const pub = str(d.publication, 'FINANCIAL BRIEF');
    const date = str(d.date, 'DEC 2026');
    const headline = str(d.title, 'Open Infrastructure Cuts Unit Costs Across Small Merchants');
    const excerpt = str(d.body, '“What once required expensive terminals now runs on a printed sticker and any basic phone.”');

    parts.push(`<text x="${ix.toFixed(1)}" y="${(iy + 20 * s).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" letter-spacing="1.6" font-family="Georgia, serif">${esc(pub.toUpperCase())}</text>`);
    parts.push(`<text x="${(ix + iw).toFixed(1)}" y="${(iy + 20 * s).toFixed(1)}" font-size="${Math.max(10, 12.5 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.muted)}" text-anchor="end" font-family="${lFont}">${esc(date)}</text>`);
    parts.push(`<line x1="${ix.toFixed(1)}" y1="${(iy + 32 * s).toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${(iy + 32 * s).toFixed(1)}" stroke="${esc(bpal.fg)}" stroke-width="2"/>`);

    const hSz = Math.max(18, Math.min(28 * s, ih * 0.16));
    const hLines = wrapLines(headline, Math.max(14, iw / (hSz * 0.54)), 3);
    parts.push(tspans(hLines, ix, iy + 32 * s + hSz * 1.15, hSz * 1.2, hSz, bpal.fg, 900, 'start', 'font-family="Georgia, serif"'));
    const exY = iy + 32 * s + hSz * 1.15 + hLines.length * hSz * 1.2 + 8 * s;
    if (v === 'highlighted-quote') {
      parts.push(`<rect x="${ix.toFixed(1)}" y="${(exY - 16 * s).toFixed(1)}" width="${iw.toFixed(1)}" height="${Math.max(30, iy + ih - exY + 12 * s).toFixed(1)}" rx="6" fill="${esc(bpal.gold)}" fill-opacity="0.24"/>`);
    }
    parts.push(tspans(wrapLines(excerpt, Math.max(16, (iw - 12 * s) / (15 * s * 0.54)), 3), ix + (v === 'highlighted-quote' ? 10 * s : 0), exY + 4 * s, 21 * s, Math.max(12, 15.5 * s), bpal.body, 600, 'start', 'font-family="Georgia, serif" font-style="italic"'));
  }

  // 16. NUMBERED CHAPTER SECTION BANNER
  else if (block.type === 'numbered_banner') {
    const number = str(d.number, '03');
    const title = str(d.title, 'Deep Dive');
    const sub = str(d.subtitle, 'Swipe for the numbers →');
    if (v === 'split-index') {
      const boxW = Math.min(110 * s, iw * 0.24);
      parts.push(`<rect x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" width="${boxW.toFixed(1)}" height="${ih.toFixed(1)}" rx="12" fill="${esc(bpal.accent)}"/>`);
      parts.push(`<text x="${(ix + boxW / 2).toFixed(1)}" y="${(iy + ih / 2).toFixed(1)}" font-size="${Math.max(26, Math.min(48 * s, ih * 0.56)).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.accent))}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(number)}</text>`);
      parts.push(`<text x="${(ix + boxW + 20 * s).toFixed(1)}" y="${(iy + ih * 0.42).toFixed(1)}" font-size="${Math.max(18, Math.min(28 * s, ih * 0.34)).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" dominant-baseline="middle" font-family="${tFont}">${esc(title)}</text>`);
      parts.push(`<text x="${(ix + boxW + 20 * s).toFixed(1)}" y="${(iy + ih * 0.74).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.muted)}" font-family="${lFont}">${esc(sub)}</text>`);
    } else if (v === 'editorial-rule') {
      parts.push(`<line x1="${ix.toFixed(1)}" y1="${(iy + 6 * s).toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${(iy + 6 * s).toFixed(1)}" stroke="${esc(bpal.fg)}" stroke-width="2.4"/>`);
      parts.push(`<text x="${ix.toFixed(1)}" y="${(iy + ih * 0.54).toFixed(1)}" font-size="${Math.max(20, Math.min(34 * s, ih * 0.42)).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" dominant-baseline="middle" font-family="${tFont}"><tspan fill="${esc(bpal.accent)}">${esc(number)} · </tspan>${esc(title)}</text>`);
      parts.push(`<text x="${(ix + iw).toFixed(1)}" y="${(iy + ih * 0.54).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.muted)}" text-anchor="end" dominant-baseline="middle" font-family="${lFont}">${esc(sub)}</text>`);
    } else {
      parts.push(`<text x="${ix.toFixed(1)}" y="${(iy + ih * 0.52).toFixed(1)}" font-size="${Math.max(36, Math.min(72 * s, ih * 0.78)).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" fill-opacity="0.28" dominant-baseline="middle" font-family="${tFont}">${esc(number)}</text>`);
      parts.push(`<text x="${(ix + 58 * s).toFixed(1)}" y="${(iy + ih * 0.44).toFixed(1)}" font-size="${Math.max(20, Math.min(32 * s, ih * 0.36)).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" dominant-baseline="middle" font-family="${tFont}">${esc(title)}</text>`);
      parts.push(`<text x="${(ix + 58 * s).toFixed(1)}" y="${(iy + ih * 0.78).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.muted)}" font-family="${lFont}">${esc(sub)}</text>`);
    }
  }

  return `<defs>${shell.defs}</defs>${shell.svg}<g clip-path="url(#${ctx.clipId})">${parts.join('')}</g>`;
}
