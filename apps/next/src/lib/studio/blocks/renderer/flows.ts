import { esc, fontFamilyFor, tspans, wrapLines } from '@/lib/studio/svg/primitives';
import { autoInkFor, mixColor } from '../looks';
import type { BlockRenderCtx } from './helpers';
import { arcPath, asBars, asCol, asItems, num, renderBlockHeading, renderSurfaceShell, softTrackColor, str } from './helpers';

export function renderFlowOrTimeBlock(ctx: BlockRenderCtx): string {
  const { block, tokens, bpal, s } = ctx;
  const shell = renderSurfaceShell(ctx);
  const { ix, iy, iw, ih } = shell;
  const tFont = fontFamilyFor('title', tokens);
  const lFont = fontFamilyFor('label', tokens);
  const d = block.data || {};
  const parts: string[] = [];
  const v = block.variant;
  const refBg = bpal.bg || tokens.palette.canvasBg;

  // ---- PROCESS FLOW ----
  if (block.type === 'process_flow') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const items = asItems(d.items).slice(0, 5);
    const n = Math.max(1, items.length);
    const remH = Math.max(50, iy + ih - hd.nextY);
    const v = block.variant;
    const vertical = v === 'vertical-ladder' || (remH > iw * 0.72 && n >= 3 && v !== 'chevron-ribbon' && v !== 'stepline-flow');

    if (vertical) {
      const rh = remH / n;
      items.forEach((it, i) => {
        const ry = hd.nextY + i * rh;
        const col = bpal.series[i % bpal.series.length];
        if (i < n - 1) parts.push(`<line x1="${(ix + 22 * s).toFixed(1)}" y1="${(ry + rh * 0.5).toFixed(1)}" x2="${(ix + 22 * s).toFixed(1)}" y2="${(ry + rh * 1.15).toFixed(1)}" stroke="${esc(col)}" stroke-width="3" stroke-dasharray="5 4"/>`);
        parts.push(`<circle cx="${(ix + 22 * s).toFixed(1)}" cy="${(ry + rh * 0.48).toFixed(1)}" r="${Math.min(20 * s, rh * 0.32).toFixed(1)}" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(ix + 22 * s).toFixed(1)}" y="${(ry + rh * 0.48).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(col))}" text-anchor="middle" dominant-baseline="middle" font-family="${lFont}">${esc(it.code)}</text>`);
        parts.push(`<rect x="${(ix + 54 * s).toFixed(1)}" y="${(ry + 6 * s).toFixed(1)}" width="${Math.max(40, iw - 54 * s).toFixed(1)}" height="${Math.max(26, rh - 12 * s).toFixed(1)}" rx="12" fill="${esc(softTrackColor(bpal, tokens))}" fill-opacity="0.5"/>`);
        parts.push(`<text x="${(ix + 70 * s).toFixed(1)}" y="${(ry + rh * 0.38).toFixed(1)}" font-size="${Math.max(14, 19 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(it.title)}</text>`);
        parts.push(tspans(wrapLines(it.body, Math.max(14, (iw - 90 * s) / (15 * s * 0.54)), 1), ix + 70 * s, ry + rh * 0.72, 18 * s, Math.max(12, 15 * s), bpal.body, 500));
      });
    } else if (v === 'chevron-ribbon') {
      const cw = iw / n;
      const tip = Math.min(24 * s, cw * 0.14);
      const bh = Math.min(remH * 0.64, 152 * s);
      const by = hd.nextY + Math.max(6 * s, (remH - bh - 56 * s) * 0.42);
      items.forEach((it, i) => {
        const col = bpal.series[i % bpal.series.length];
        const x0 = ix + i * cw + 2;
        const x1 = x0 + cw - 4;
        const pts = i === 0
          ? `${x0.toFixed(1)},${by.toFixed(1)} ${(x1 - tip).toFixed(1)},${by.toFixed(1)} ${x1.toFixed(1)},${(by + bh / 2).toFixed(1)} ${(x1 - tip).toFixed(1)},${(by + bh).toFixed(1)} ${x0.toFixed(1)},${(by + bh).toFixed(1)}`
          : `${x0.toFixed(1)},${by.toFixed(1)} ${(x1 - tip).toFixed(1)},${by.toFixed(1)} ${x1.toFixed(1)},${(by + bh / 2).toFixed(1)} ${(x1 - tip).toFixed(1)},${(by + bh).toFixed(1)} ${x0.toFixed(1)},${(by + bh).toFixed(1)} ${(x0 + tip).toFixed(1)},${(by + bh / 2).toFixed(1)}`;
        parts.push(`<polygon points="${pts}" fill="${esc(col)}"/>`);
        const ink = autoInkFor(col);
        parts.push(`<text x="${(x0 + cw / 2 + (i > 0 ? tip * 0.2 : 0)).toFixed(1)}" y="${(by + bh * 0.36).toFixed(1)}" font-size="${Math.max(14, 17 * s).toFixed(1)}" font-weight="900" fill="${esc(ink)}" text-anchor="middle" opacity="0.88" font-family="${lFont}">${esc(it.code)}</text>`);
        parts.push(`<text x="${(x0 + cw / 2 + (i > 0 ? tip * 0.2 : 0)).toFixed(1)}" y="${(by + bh * 0.65).toFixed(1)}" font-size="${Math.max(17, Math.min(24 * s, cw * 0.14)).toFixed(1)}" font-weight="900" fill="${esc(ink)}" text-anchor="middle" font-family="${tFont}">${esc(it.title)}</text>`);
        parts.push(tspans(wrapLines(it.body, Math.max(10, (cw - 16 * s) / (16 * s * 0.52)), 2), x0 + cw / 2, by + bh + 28 * s, 21 * s, Math.max(14.5, 17 * s), bpal.body, 600, 'middle'));
      });
    } else if (v === 'stepline-flow') {
      const cw = iw / n;
      items.forEach((it, i) => {
        const col = bpal.series[i % bpal.series.length];
        const frac = (i + 1) / n;
        const bh = Math.max(46, remH * (0.28 + frac * 0.62));
        const bx = ix + i * cw + 4 * s;
        const by = hd.nextY + remH - bh;
        parts.push(`<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${Math.max(20, cw - 8 * s).toFixed(1)}" height="${bh.toFixed(1)}" rx="10" fill="${esc(col)}"/>`);
        const ink = autoInkFor(col);
        parts.push(`<text x="${(bx + cw / 2 - 4 * s).toFixed(1)}" y="${(by + 26 * s).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="900" fill="${esc(ink)}" text-anchor="middle" font-family="${tFont}">${esc(it.title)}</text>`);
        parts.push(`<text x="${(bx + cw / 2 - 4 * s).toFixed(1)}" y="${(by + bh - 16 * s).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(ink)}" text-anchor="middle" opacity="0.85" font-family="${lFont}">${esc(it.code)}</text>`);
      });
    } else {
      const gap = 14 * s;
      const cw = (iw - gap * (n - 1)) / n;
      const cy = hd.nextY + remH * 0.36;
      if (v === 'connected-nodes') {
        parts.push(`<line x1="${(ix + cw / 2).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(ix + iw - cw / 2).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${esc(bpal.accent)}" stroke-width="3" stroke-dasharray="6 5"/>`);
      }
      items.forEach((it, i) => {
        const bx = ix + i * (cw + gap);
        const col = bpal.series[i % bpal.series.length];
        if (v === 'connected-nodes') {
          parts.push(`<circle cx="${(bx + cw / 2).toFixed(1)}" cy="${cy.toFixed(1)}" r="${Math.min(24 * s, cw * 0.24).toFixed(1)}" fill="${esc(col)}" stroke="${esc(bpal.bg || tokens.palette.canvasBg)}" stroke-width="3"/>`);
          parts.push(`<text x="${(bx + cw / 2).toFixed(1)}" y="${cy.toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(col))}" text-anchor="middle" dominant-baseline="middle" font-family="${lFont}">${esc(it.code)}</text>`);
          parts.push(`<text x="${(bx + cw / 2).toFixed(1)}" y="${(cy + 40 * s).toFixed(1)}" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" font-family="${tFont}">${esc(it.title)}</text>`);
          parts.push(tspans(wrapLines(it.body, Math.max(9, cw / (13 * s * 0.56)), 3), bx + cw / 2, cy + 62 * s, 17 * s, Math.max(11, 13 * s), bpal.body, 500, 'middle'));
        } else {
          parts.push(`<rect x="${bx.toFixed(1)}" y="${hd.nextY.toFixed(1)}" width="${cw.toFixed(1)}" height="${remH.toFixed(1)}" rx="12" fill="${esc(softTrackColor(bpal, tokens))}" fill-opacity="0.55" stroke="${esc(col)}" stroke-opacity="0.45" stroke-width="1.4"/>`);
          parts.push(`<text x="${(bx + 12 * s).toFixed(1)}" y="${(hd.nextY + 28 * s).toFixed(1)}" font-size="${Math.max(14, 22 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" font-family="${lFont}">${esc(it.code)}</text>`);
          parts.push(tspans(wrapLines(it.title, Math.max(8, (cw - 24 * s) / (15 * s * 0.56)), 2), bx + 12 * s, hd.nextY + 56 * s, 20 * s, Math.max(12, 16 * s), bpal.fg, 900, 'start', `font-family="${tFont}"`));
          parts.push(tspans(wrapLines(it.body, Math.max(8, (cw - 24 * s) / (13 * s * 0.56)), 3), bx + 12 * s, hd.nextY + 98 * s, 17 * s, Math.max(11, 13 * s), bpal.body, 500));
        }
      });
    }
  }

  // ---- CYCLE / FLYWHEEL ----
  else if (block.type === 'cycle_loop') {
    const items = asItems(d.items).slice(0, 5);
    const n = Math.max(3, items.length);
    const center = str(d.centerLabel, 'CYCLE');
    const cx = ix + iw / 2;
    const cy = iy + ih / 2;
    const r = Math.min(iw, ih) * 0.34;
    parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${esc(bpal.accent)}" stroke-opacity="0.28" stroke-width="${Math.max(4, 10 * s).toFixed(1)}" stroke-dasharray="${block.variant === 'flywheel-spokes' ? '6 6' : 'none'}"/>`);
    if (block.variant === 'infinity-two-loop') {
      parts.push(`<circle cx="${(cx - r * 0.5).toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 0.52).toFixed(1)}" fill="none" stroke="${esc(bpal.accent)}" stroke-width="4"/>`);
      parts.push(`<circle cx="${(cx + r * 0.5).toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 0.52).toFixed(1)}" fill="none" stroke="${esc(bpal.secondary)}" stroke-width="4"/>`);
    } else {
      parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 0.42).toFixed(1)}" fill="${esc(bpal.accent)}"/>`);
      parts.push(`<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${Math.max(11, r * 0.19).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.accent))}" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.2" font-family="${lFont}">${esc(center)}</text>`);
    }
    items.forEach((it, i) => {
      const ang = (Math.PI * 2 * i) / n - Math.PI / 2;
      const nx = cx + Math.cos(ang) * r;
      const ny = cy + Math.sin(ang) * r;
      const col = bpal.series[i % bpal.series.length];
      if (block.variant === 'flywheel-spokes') {
        parts.push(`<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="${esc(col)}" stroke-width="2" stroke-opacity="0.5"/>`);
      }
      const nw = Math.min(138 * s, iw * 0.28);
      const nh = Math.min(62 * s, ih * 0.22);
      parts.push(`<rect x="${(nx - nw / 2).toFixed(1)}" y="${(ny - nh / 2).toFixed(1)}" width="${nw.toFixed(1)}" height="${nh.toFixed(1)}" rx="12" fill="${esc(bpal.bg || tokens.palette.surfaceBg)}" stroke="${esc(col)}" stroke-width="2.2"/>`);
      parts.push(`<text x="${nx.toFixed(1)}" y="${(ny - 6 * s).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(it.title)}</text>`);
      parts.push(`<text x="${nx.toFixed(1)}" y="${(ny + 13 * s).toFixed(1)}" font-size="${Math.max(9.5, 11 * s).toFixed(1)}" font-weight="600" fill="${esc(bpal.muted)}" text-anchor="middle" dominant-baseline="middle">${esc(it.body.slice(0, 20))}</text>`);
    });
  }

  // ---- LAYER STACK / ICEBERG ----
  else if (block.type === 'layer_stack') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const items = asItems(d.items).slice(0, 5);
    const n = Math.max(1, items.length);
    const remH = Math.max(50, iy + ih - hd.nextY);
    const rowH = remH / n;
    items.forEach((it, i) => {
      const ry = hd.nextY + i * rowH;
      const col = bpal.series[i % bpal.series.length];
      if (block.variant === 'iceberg-split' && i === 1) {
        parts.push(`<line x1="${ix.toFixed(1)}" y1="${(ry - 2).toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${(ry - 2).toFixed(1)}" stroke="${esc(bpal.secondary)}" stroke-width="2.5" stroke-dasharray="10 6"/>`);
        parts.push(`<text x="${(ix + iw).toFixed(1)}" y="${(ry - 8).toFixed(1)}" font-size="${Math.max(9.5, 11 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.secondary)}" text-anchor="end" letter-spacing="1.2" font-family="${lFont}">BELOW THE SURFACE</text>`);
      }
      const wRatio = block.variant === 'pyramid-stack' ? 0.52 + (i / Math.max(1, n - 1)) * 0.48 : block.variant === 'exploded-planes' ? 0.9 - i * 0.04 : 1;
      const bw = iw * wRatio;
      const bx = ix + (iw - bw) / 2;
      const bh = Math.max(24, rowH - 8 * s);
      const fill = i === 0 && block.variant === 'iceberg-split' ? mixColor(col, '#FFFFFF', bpal.isDarkSurface ? 0.25 : 0.72) : col;
      const fg = autoInkFor(fill);
      parts.push(`<rect x="${bx.toFixed(1)}" y="${(ry + 3 * s).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="10" fill="${esc(fill)}"/>`);
      parts.push(`<text x="${(bx + 18 * s).toFixed(1)}" y="${(ry + 3 * s + bh / 2).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="900" fill="${esc(fg)}" dominant-baseline="middle" opacity="0.85" font-family="${lFont}">${esc(it.code)}</text>`);
      parts.push(`<text x="${(bx + 60 * s).toFixed(1)}" y="${(ry + 3 * s + bh / 2).toFixed(1)}" font-size="${Math.max(13, 18 * s).toFixed(1)}" font-weight="900" fill="${esc(fg)}" dominant-baseline="middle" font-family="${tFont}">${esc(it.title)}</text>`);
      if (iw > 360 * s) {
        parts.push(`<text x="${(bx + bw - 18 * s).toFixed(1)}" y="${(ry + 3 * s + bh / 2).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="600" fill="${esc(fg)}" text-anchor="end" dominant-baseline="middle" opacity="0.9">${esc(it.body.slice(0, 32))}</text>`);
      }
    });
  }

  // ---- HUB & SPOKE ----
  else if (block.type === 'hub_spoke_diagram') {
    const items = asItems(d.items).slice(0, 6);
    const n = Math.max(3, items.length);
    const cx = ix + iw / 2;
    const cy = iy + ih / 2;
    const r = Math.min(iw, ih) * 0.34;
    if (block.variant === 'orbit-nodes') {
      parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${esc(softTrackColor(bpal, tokens))}" stroke-width="1.6" stroke-dasharray="6 5"/>`);
    }
    items.forEach((it, i) => {
      const ang = (Math.PI * 2 * i) / n - Math.PI / 4;
      const nx = cx + Math.cos(ang) * r;
      const ny = cy + Math.sin(ang) * r;
      const col = bpal.series[i % bpal.series.length];
      parts.push(`<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="${esc(col)}" stroke-width="2.5"/>`);
      const nw = 114 * s;
      const nh = 54 * s;
      parts.push(`<rect x="${(nx - nw / 2).toFixed(1)}" y="${(ny - nh / 2).toFixed(1)}" width="${nw.toFixed(1)}" height="${nh.toFixed(1)}" rx="12" fill="${esc(bpal.bg || tokens.palette.surfaceBg)}" stroke="${esc(col)}" stroke-width="2"/>`);
      parts.push(`<text x="${nx.toFixed(1)}" y="${(ny - 6 * s).toFixed(1)}" font-size="${Math.max(11, 15 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(it.title)}</text>`);
      parts.push(`<text x="${nx.toFixed(1)}" y="${(ny + 12 * s).toFixed(1)}" font-size="${Math.max(9.5, 11.5 * s).toFixed(1)}" font-weight="600" fill="${esc(bpal.muted)}" text-anchor="middle" dominant-baseline="middle">${esc(it.body.slice(0, 16))}</text>`);
    });
    const hr = Math.min(54 * s, r * 0.42);
    parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${hr.toFixed(1)}" fill="${esc(bpal.accent)}"/>`);
    parts.push(tspans(wrapLines(str(d.centerLabel, 'HUB'), 10, 2), cx, cy - 2, 16 * s, Math.max(11, 13 * s), autoInkFor(bpal.accent), 900, 'middle', `font-family="${lFont}"`));
  }

  // ---- DECISION TREE ----
  else if (block.type === 'decision_tree') {
    const q = str(d.question, 'Key Question?');
    const yl = str(d.yesLabel, 'YES');
    const yb = str(d.yesBody);
    const nl = str(d.noLabel, 'NO');
    const nb = str(d.noBody);
    const qH = ih * 0.3;
    const qW = iw * 0.78;
    const qX = ix + (iw - qW) / 2;
    parts.push(`<rect x="${qX.toFixed(1)}" y="${iy.toFixed(1)}" width="${qW.toFixed(1)}" height="${qH.toFixed(1)}" rx="14" fill="${esc(bpal.fg)}"/>`);
    parts.push(tspans(wrapLines(q, Math.max(14, qW / (18 * s * 0.56)), 2), ix + iw / 2, iy + qH * 0.5, 22 * s, Math.max(14, 19 * s), autoInkFor(bpal.fg), 900, 'middle', `font-family="${tFont}"`));
    const branchTop = iy + qH + 28 * s;
    const cw = (iw - 20 * s) / 2;
    parts.push(`<path d="M ${(ix + iw / 2).toFixed(1)} ${(iy + qH).toFixed(1)} L ${(ix + iw / 2).toFixed(1)} ${(iy + qH + 14 * s).toFixed(1)} L ${(ix + cw / 2).toFixed(1)} ${(iy + qH + 14 * s).toFixed(1)} L ${(ix + cw / 2).toFixed(1)} ${branchTop.toFixed(1)}" fill="none" stroke="#15803D" stroke-width="2.5"/>`);
    parts.push(`<path d="M ${(ix + iw / 2).toFixed(1)} ${(iy + qH).toFixed(1)} L ${(ix + iw / 2).toFixed(1)} ${(iy + qH + 14 * s).toFixed(1)} L ${(ix + cw + 20 * s + cw / 2).toFixed(1)} ${(iy + qH + 14 * s).toFixed(1)} L ${(ix + cw + 20 * s + cw / 2).toFixed(1)} ${branchTop.toFixed(1)}" fill="none" stroke="#DC2626" stroke-width="2.5"/>`);
    const bh = Math.max(46, iy + ih - branchTop);
    [
      { x: ix, title: yl, body: yb, col: '#15803D' },
      { x: ix + cw + 20 * s, title: nl, body: nb, col: '#DC2626' },
    ].forEach((b) => {
      parts.push(`<rect x="${b.x.toFixed(1)}" y="${branchTop.toFixed(1)}" width="${cw.toFixed(1)}" height="${bh.toFixed(1)}" rx="14" fill="${esc(mixColor(b.col, bpal.bg || tokens.palette.canvasBg, 0.88))}" stroke="${b.col}" stroke-width="2"/>`);
      parts.push(`<text x="${(b.x + 18 * s).toFixed(1)}" y="${(branchTop + 32 * s).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="900" fill="${b.col}" font-family="${lFont}">${esc(b.title)}</text>`);
      parts.push(tspans(wrapLines(b.body, Math.max(10, (cw - 36 * s) / (15 * s * 0.54)), 4), b.x + 18 * s, branchTop + 64 * s, 21 * s, Math.max(12, 16 * s), bpal.body, 600));
    });
  }

  // ---- PROS & CONS SCALE ----
  else if (block.type === 'pros_cons_scale') {
    const left = asCol(d.leftColumn, { heading: 'PROS (+)', points: [] });
    const right = asCol(d.rightColumn, { heading: 'CONS (−)', points: [] });
    const pct = Math.max(5, Math.min(95, num(d.scorePct, 70)));
    const meterH = 38 * s;
    const colsH = Math.max(48, ih - meterH - 18 * s);
    const cw = (iw - 16 * s) / 2;
    [
      { x: ix, col: '#15803D', data: left },
      { x: ix + cw + 16 * s, col: '#DC2626', data: right },
    ].forEach((c) => {
      parts.push(`<rect x="${c.x.toFixed(1)}" y="${iy.toFixed(1)}" width="${cw.toFixed(1)}" height="${colsH.toFixed(1)}" rx="12" fill="${esc(mixColor(c.col, bpal.bg || tokens.palette.canvasBg, 0.9))}" stroke="${c.col}" stroke-opacity="0.4" stroke-width="1.4"/>`);
      parts.push(`<text x="${(c.x + 16 * s).toFixed(1)}" y="${(iy + 30 * s).toFixed(1)}" font-size="${Math.max(14, 18 * s).toFixed(1)}" font-weight="900" fill="${c.col}" font-family="${tFont}">${esc(c.data.heading)}</text>`);
      let py = iy + 62 * s;
      c.data.points.slice(0, 4).forEach((pt) => {
        const ll = wrapLines(`• ${pt}`, Math.max(10, (cw - 32 * s) / (15 * s * 0.54)), 2);
        parts.push(tspans(ll, c.x + 16 * s, py, 20 * s, Math.max(12, 15 * s), bpal.body, 600));
        py += ll.length * 20 * s + 8 * s;
      });
    });
    const my = iy + colsH + 14 * s;
    const lw = iw * (pct / 100);
    parts.push(`<rect x="${ix.toFixed(1)}" y="${my.toFixed(1)}" width="${lw.toFixed(1)}" height="${(meterH * 0.68).toFixed(1)}" rx="10" fill="#15803D"/>`);
    parts.push(`<rect x="${(ix + lw + 3).toFixed(1)}" y="${my.toFixed(1)}" width="${Math.max(6, iw - lw - 3).toFixed(1)}" height="${(meterH * 0.68).toFixed(1)}" rx="10" fill="#DC2626"/>`);
    parts.push(`<text x="${(ix + 14 * s).toFixed(1)}" y="${(my + meterH * 0.34).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="900" fill="#FFFFFF" dominant-baseline="middle">UPSIDE ${Math.round(pct)}%</text>`);
  }

  // ---- TIMELINE TRACK ----
  else if (block.type === 'timeline_track') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const items = asItems(d.items).slice(0, 5);
    const n = Math.max(1, items.length);
    const remH = Math.max(60, iy + ih - hd.nextY);
    const v = block.variant;

    if (v === 'horizontal-rail') {
      const midY = hd.nextY + remH * 0.48;
      parts.push(`<line x1="${(ix + 20 * s).toFixed(1)}" y1="${midY.toFixed(1)}" x2="${(ix + iw - 20 * s).toFixed(1)}" y2="${midY.toFixed(1)}" stroke="${esc(bpal.accent)}" stroke-width="4"/>`);
      const cw = iw / n;
      items.forEach((it, i) => {
        const cx = ix + (i + 0.5) * cw;
        const col = bpal.series[i % bpal.series.length];
        parts.push(`<circle cx="${cx.toFixed(1)}" cy="${midY.toFixed(1)}" r="${(12 * s).toFixed(1)}" fill="${esc(col)}" stroke="${esc(bpal.bg || tokens.palette.canvasBg)}" stroke-width="3"/>`);
        parts.push(`<text x="${cx.toFixed(1)}" y="${(midY - 24 * s).toFixed(1)}" font-size="${Math.max(13, 18 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" text-anchor="middle" font-family="${tFont}">${esc(it.code)}</text>`);
        parts.push(`<text x="${cx.toFixed(1)}" y="${(midY + 34 * s).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" font-family="${tFont}">${esc(it.title)}</text>`);
        parts.push(tspans(wrapLines(it.body, Math.max(9, cw / (13 * s * 0.56)), 3), cx, midY + 56 * s, 17 * s, Math.max(11, 13 * s), bpal.body, 500, 'middle'));
      });
    } else if (v === 'zigzag-alternating') {
      const midX = ix + iw / 2;
      parts.push(`<line x1="${midX.toFixed(1)}" y1="${hd.nextY.toFixed(1)}" x2="${midX.toFixed(1)}" y2="${(iy + ih).toFixed(1)}" stroke="${esc(bpal.accent)}" stroke-width="3"/>`);
      const rh = remH / n;
      items.forEach((it, i) => {
        const ry = hd.nextY + i * rh + rh / 2;
        const leftSide = i % 2 === 0;
        const col = bpal.series[i % bpal.series.length];
        parts.push(`<circle cx="${midX.toFixed(1)}" cy="${ry.toFixed(1)}" r="${(10 * s).toFixed(1)}" fill="${esc(col)}" stroke="${esc(bpal.bg || tokens.palette.canvasBg)}" stroke-width="3"/>`);
        const tx = leftSide ? midX - 24 * s : midX + 24 * s;
        const anc = leftSide ? 'end' : 'start';
        parts.push(`<text x="${tx.toFixed(1)}" y="${(ry - 14 * s).toFixed(1)}" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" text-anchor="${anc}" font-family="${lFont}">${esc(it.code)}</text>`);
        parts.push(`<text x="${tx.toFixed(1)}" y="${(ry + 8 * s).toFixed(1)}" font-size="${Math.max(14, 19 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="${anc}" font-family="${tFont}">${esc(it.title)}</text>`);
        parts.push(tspans(wrapLines(it.body, Math.max(10, (iw * 0.42) / (14 * s * 0.56)), 2), tx, ry + 28 * s, 17 * s, Math.max(11, 13 * s), bpal.body, 500, anc));
      });
    } else {
      const rh = remH / n;
      const railX = ix + 78 * s;
      if (v !== 'date-badge-stack') parts.push(`<line x1="${railX.toFixed(1)}" y1="${(hd.nextY + 14 * s).toFixed(1)}" x2="${railX.toFixed(1)}" y2="${(iy + ih - 14 * s).toFixed(1)}" stroke="${esc(bpal.accent)}" stroke-width="3"/>`);
      items.forEach((it, i) => {
        const ry = hd.nextY + i * rh;
        const col = bpal.series[i % bpal.series.length];
        if (v === 'date-badge-stack') {
          parts.push(`<rect x="${ix.toFixed(1)}" y="${(ry + 6 * s).toFixed(1)}" width="${(74 * s).toFixed(1)}" height="${Math.max(24, rh - 12 * s).toFixed(1)}" rx="10" fill="${esc(col)}"/>`);
          parts.push(`<text x="${(ix + 37 * s).toFixed(1)}" y="${(ry + rh / 2).toFixed(1)}" font-size="${Math.max(13, 18 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(col))}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(it.code)}</text>`);
        } else {
          parts.push(`<text x="${(railX - 18 * s).toFixed(1)}" y="${(ry + rh / 2).toFixed(1)}" font-size="${Math.max(13, 18 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" text-anchor="end" dominant-baseline="middle" font-family="${tFont}">${esc(it.code)}</text>`);
          parts.push(`<circle cx="${railX.toFixed(1)}" cy="${(ry + rh / 2).toFixed(1)}" r="${(9 * s).toFixed(1)}" fill="${esc(col)}" stroke="${esc(bpal.bg || tokens.palette.canvasBg)}" stroke-width="2.5"/>`);
        }
        const tx = v === 'date-badge-stack' ? ix + 92 * s : railX + 24 * s;
        parts.push(`<text x="${tx.toFixed(1)}" y="${(ry + rh * 0.4).toFixed(1)}" font-size="${Math.max(14, 20 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(it.title)}</text>`);
        parts.push(tspans(wrapLines(it.body, Math.max(14, (ix + iw - tx) / (15 * s * 0.54)), 2), tx, ry + rh * 0.72, 19 * s, Math.max(12, 15 * s), bpal.body, 500));
      });
    }
  }

  // ---- ROADMAP / GANTT ----
  else if (block.type === 'roadmap_gantt') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const bars = asBars(d.bars).slice(0, 5);
    const remH = Math.max(60, iy + ih - hd.nextY);
    const lblW = iw * 0.32;
    const gx = ix + lblW;
    const gw = iw - lblW;
    for (let q = 0; q <= 4; q++) {
      const lx = gx + (gw * q) / 4;
      parts.push(`<line x1="${lx.toFixed(1)}" y1="${hd.nextY.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${(iy + ih).toFixed(1)}" stroke="${esc(softTrackColor(bpal, tokens))}" stroke-width="1.3"/>`);
    }
    const rh = remH / Math.max(1, bars.length);
    bars.forEach((b, i) => {
      const ry = hd.nextY + i * rh;
      const col = bpal.series[i % bpal.series.length];
      const startPct = Math.max(0, b.pct - 32);
      const sx = gx + (startPct / 100) * gw;
      const sw = Math.max(40 * s, ((b.pct - startPct) / 100) * gw);
      const bh = Math.max(18, Math.min(34 * s, rh * 0.54));
      parts.push(`<text x="${ix.toFixed(1)}" y="${(ry + rh / 2).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" dominant-baseline="middle">${esc(b.label)}</text>`);
      parts.push(`<rect x="${sx.toFixed(1)}" y="${(ry + (rh - bh) / 2).toFixed(1)}" width="${sw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${(bh / 2).toFixed(1)}" fill="${esc(col)}"/>`);
      parts.push(`<text x="${(sx + sw / 2).toFixed(1)}" y="${(ry + rh / 2).toFixed(1)}" font-size="${Math.max(10, 12.5 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(col))}" text-anchor="middle" dominant-baseline="middle">${esc(b.display)}</text>`);
      if (block.variant === 'milestone-gates') {
        const mx = sx + sw;
        const my = ry + rh / 2;
        parts.push(`<polygon points="${mx.toFixed(1)},${(my - 8 * s).toFixed(1)} ${(mx + 8 * s).toFixed(1)},${my.toFixed(1)} ${mx.toFixed(1)},${(my + 8 * s).toFixed(1)} ${(mx - 8 * s).toFixed(1)},${my.toFixed(1)}" fill="${esc(bpal.gold)}"/>`);
      }
    });
  }

  // ---- DUMBBELL DELTA ----
  else if (block.type === 'dumbbell_delta') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const bars = asBars(d.bars).slice(0, 5);
    const remH = Math.max(60, iy + ih - hd.nextY);
    const lblW = iw * 0.34;
    const gx = ix + lblW;
    const gw = iw - lblW - 14 * s;
    const rh = remH / Math.max(1, bars.length);
    bars.forEach((b, i) => {
      const ry = hd.nextY + i * rh;
      const midY = ry + rh / 2;
      const nums = b.display.match(/\d+/g);
      const fromV = nums ? Math.max(0, Math.min(100, parseInt(nums[0], 10))) : 25;
      const toV = nums && nums[1] ? Math.max(0, Math.min(100, parseInt(nums[1], 10))) : b.pct;
      const x1 = gx + (fromV / 100) * gw;
      const x2 = gx + (toV / 100) * gw;
      parts.push(`<text x="${ix.toFixed(1)}" y="${midY.toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" dominant-baseline="middle">${esc(b.label)}</text>`);
      parts.push(`<line x1="${gx.toFixed(1)}" y1="${midY.toFixed(1)}" x2="${(gx + gw).toFixed(1)}" y2="${midY.toFixed(1)}" stroke="${esc(softTrackColor(bpal, tokens))}" stroke-width="2"/>`);
      parts.push(`<line x1="${x1.toFixed(1)}" y1="${midY.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${midY.toFixed(1)}" stroke="${esc(bpal.accent)}" stroke-width="5" stroke-linecap="round"/>`);
      parts.push(`<circle cx="${x1.toFixed(1)}" cy="${midY.toFixed(1)}" r="${(8 * s).toFixed(1)}" fill="${esc(bpal.muted)}"/>`);
      parts.push(`<circle cx="${x2.toFixed(1)}" cy="${midY.toFixed(1)}" r="${(10 * s).toFixed(1)}" fill="${esc(bpal.accent)}"/>`);
      parts.push(`<text x="${x2.toFixed(1)}" y="${(midY - 14 * s).toFixed(1)}" font-size="${Math.max(10, 12 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" text-anchor="middle">${esc(b.display)}</text>`);
    });
  }

  // ---- CALENDAR HEATMAP ----
  else if (block.type === 'calendar_heatmap') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const bars = asBars(d.bars).slice(0, 12);
    const remH = Math.max(40, iy + ih - hd.nextY);
    if (block.variant === 'week-matrix') {
      const cols = 14;
      const rows = 4;
      const gap = 5 * s;
      const cw = (iw - gap * (cols - 1)) / cols;
      const ch = Math.min(cw, (remH - gap * (rows - 1)) / rows);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const val = ((r * 7 + c * 13) % 10) / 10;
          parts.push(`<rect x="${(ix + c * (cw + gap)).toFixed(1)}" y="${(hd.nextY + r * (ch + gap)).toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="4" fill="${esc(bpal.accent)}" fill-opacity="${(0.14 + val * 0.86).toFixed(2)}"/>`);
        }
      }
    } else {
      const n = Math.max(1, bars.length);
      const gap = 10 * s;
      const cw = (iw - gap * (n - 1)) / n;
      bars.forEach((b, i) => {
        const bx = ix + i * (cw + gap);
        const op = (0.18 + (b.pct / 100) * 0.82).toFixed(2);
        parts.push(`<rect x="${bx.toFixed(1)}" y="${hd.nextY.toFixed(1)}" width="${cw.toFixed(1)}" height="${remH.toFixed(1)}" rx="12" fill="${esc(bpal.accent)}" fill-opacity="${op}"/>`);
        const fg = b.pct > 55 ? autoInkFor(bpal.accent) : bpal.fg;
        parts.push(`<text x="${(bx + cw / 2).toFixed(1)}" y="${(hd.nextY + remH * 0.4).toFixed(1)}" font-size="${Math.max(13, 18 * s).toFixed(1)}" font-weight="900" fill="${esc(fg)}" text-anchor="middle" font-family="${tFont}">${esc(b.label)}</text>`);
        parts.push(`<text x="${(bx + cw / 2).toFixed(1)}" y="${(hd.nextY + remH * 0.68).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="700" fill="${esc(fg)}" text-anchor="middle">${esc(b.display)}</text>`);
      });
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
    const gap = Math.max(14, 18 * s);
    const cw = (iw - gap) / 2;
    const ch = (ih - gap) / 2;
    meta.forEach((m, i) => {
      const it = items[i] || { code: m.code, title: m.title, body: '' };
      const qx = ix + (i % 2) * (cw + gap);
      const qy = iy + Math.floor(i / 2) * (ch + gap);
      if (!tokens.isDark) {
        parts.push(`<rect x="${qx.toFixed(1)}" y="${(qy + 4 * s).toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="18" fill="#0F172A" fill-opacity="0.04"/>`);
      }
      parts.push(`<rect x="${qx.toFixed(1)}" y="${qy.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="18" fill="${esc(mixColor(m.col, refBg, bpal.isDarkSurface ? 0.78 : 0.92))}" stroke="${m.col}" stroke-opacity="0.45" stroke-width="1.8"/>`);
      if (v === 'corner-badges') {
        parts.push(`<rect x="${qx.toFixed(1)}" y="${qy.toFixed(1)}" width="${(50 * s).toFixed(1)}" height="${(50 * s).toFixed(1)}" rx="14" fill="${m.col}"/>`);
        parts.push(`<text x="${(qx + 25 * s).toFixed(1)}" y="${(qy + 26 * s).toFixed(1)}" font-size="${Math.max(20, 26 * s).toFixed(1)}" font-weight="900" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${m.code}</text>`);
        parts.push(`<text x="${(qx + 64 * s).toFixed(1)}" y="${(qy + 32 * s).toFixed(1)}" font-size="${Math.max(17, 21 * s).toFixed(1)}" font-weight="900" fill="${m.col}" font-family="${lFont}">${esc((it.title || m.title).toUpperCase())}</text>`);
      } else {
        parts.push(`<text x="${(qx + 22 * s).toFixed(1)}" y="${(qy + 38 * s).toFixed(1)}" font-size="${Math.max(17, 21 * s).toFixed(1)}" font-weight="900" fill="${m.col}" font-family="${lFont}">${m.code} · ${esc((it.title || m.title).toUpperCase())}</text>`);
      }
      const bullets = it.body.split(/[\n;]+/).map((p) => p.trim()).filter(Boolean);
      const bz = Math.max(16.5, Math.min(20.5 * s, ch * 0.088));
      const startY = qy + 82 * s;
      const availH = Math.max(60, ch - 96 * s);
      if (bullets.length > 1) {
        const stepH = availH / bullets.length;
        bullets.slice(0, 4).forEach((b, bi) => {
          const by = startY + bi * stepH;
          parts.push(`<circle cx="${(qx + 26 * s).toFixed(1)}" cy="${(by + bz * 0.12).toFixed(1)}" r="${(5 * s).toFixed(1)}" fill="${m.col}"/>`);
          parts.push(tspans(wrapLines(b, Math.max(12, (cw - 62 * s) / (bz * 0.51)), 3), qx + 42 * s, by + bz * 0.42, bz * 1.3, bz, bpal.fg, 600));
        });
      } else {
        const wLines = wrapLines(it.body, Math.max(12, (cw - 44 * s) / (bz * 0.5)), 6);
        parts.push(tspans(wLines, qx + 22 * s, startY + bz * 0.4, bz * 1.34, bz, bpal.fg, 600));
      }
    });
  }

  // 13. COUNTDOWN / HORIZON CARDS
  else if (block.type === 'countdown_milestone') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const items = asItems(d.items).slice(0, 3);
    const n = Math.max(1, items.length);
    const gap = 16 * s;
    const cw = (iw - gap * (n - 1)) / n;
    const remH = Math.max(80, iy + ih - hd.nextY);
    items.forEach((it, i) => {
      const bx = ix + i * (cw + gap);
      const col = bpal.series[i % bpal.series.length];
      if (!tokens.isDark) {
        parts.push(`<rect x="${bx.toFixed(1)}" y="${(hd.nextY + 5 * s).toFixed(1)}" width="${cw.toFixed(1)}" height="${remH.toFixed(1)}" rx="18" fill="#0F172A" fill-opacity="0.06"/>`);
      }
      parts.push(`<rect x="${bx.toFixed(1)}" y="${hd.nextY.toFixed(1)}" width="${cw.toFixed(1)}" height="${remH.toFixed(1)}" rx="18" fill="${esc(v === 'flip-digits' ? bpal.fg : mixColor(col, refBg, 0.88))}" stroke="${esc(col)}" stroke-width="1.8"/>`);
      const fg = v === 'flip-digits' ? autoInkFor(bpal.fg) : bpal.fg;
      if (v === 'flip-digits') {
        parts.push(`<line x1="${bx.toFixed(1)}" y1="${(hd.nextY + remH * 0.46).toFixed(1)}" x2="${(bx + cw).toFixed(1)}" y2="${(hd.nextY + remH * 0.46).toFixed(1)}" stroke="${esc(bpal.muted)}" stroke-opacity="0.35" stroke-width="1.5"/>`);
      }
      parts.push(`<text x="${(bx + cw / 2).toFixed(1)}" y="${(hd.nextY + remH * 0.34).toFixed(1)}" font-size="${Math.max(32, Math.min(54 * s, cw * 0.28)).toFixed(1)}" font-weight="900" fill="${esc(v === 'flip-digits' ? bpal.gold : col)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(it.code)}</text>`);
      parts.push(`<text x="${(bx + cw / 2).toFixed(1)}" y="${(hd.nextY + remH * 0.62).toFixed(1)}" font-size="${Math.max(17, 21 * s).toFixed(1)}" font-weight="900" fill="${esc(fg)}" text-anchor="middle" font-family="${lFont}">${esc(it.title)}</text>`);
      parts.push(tspans(wrapLines(it.body, Math.max(10, (cw - 28 * s) / (17 * s * 0.52)), 2), bx + cw / 2, hd.nextY + remH * 0.78, 22 * s, Math.max(15, 17.5 * s), v === 'flip-digits' ? mixColor(fg, bpal.fg, 0.2) : bpal.body, 500, 'middle'));
    });
  }

  return `<defs>${shell.defs}</defs>${shell.svg}<g clip-path="url(#${ctx.clipId})">${parts.join('')}</g>`;
}
