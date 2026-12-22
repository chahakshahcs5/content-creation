import { esc, fontFamilyFor, renderMotifDiagram, tspans, wrapLines } from '@/lib/studio/svg/primitives';
import { autoInkFor, mixColor } from '../looks';
import type { BlockRenderCtx } from './helpers';
import { asBars, asItems, asStrings, num, renderBlockHeading, renderSurfaceShell, softTrackColor, str } from './helpers';

function renderImageOrPlaceholder(
  url: string,
  x: number,
  y: number,
  w: number,
  h: number,
  rx: number,
  fit: string,
  clipId: string,
  bpal: BlockRenderCtx['bpal'],
  tokens: BlockRenderCtx['tokens'],
  s: number,
  badge?: string
): string {
  const pres = fit === 'contain' ? 'xMidYMid meet' : 'xMidYMid slice';
  const inner = url
    ? `<image href="${esc(url)}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="${pres}"/>`
    : `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${esc(softTrackColor(bpal, tokens))}"/>` +
      `<circle cx="${(x + w / 2).toFixed(1)}" cy="${(y + h * 0.44).toFixed(1)}" r="${Math.min(w, h) * 0.14}" fill="${esc(bpal.accent)}" fill-opacity="0.24"/>` +
      `<polygon points="${(x + w * 0.24).toFixed(1)},${(y + h * 0.72).toFixed(1)} ${(x + w * 0.44).toFixed(1)},${(y + h * 0.48).toFixed(1)} ${(x + w * 0.62).toFixed(1)},${(y + h * 0.66).toFixed(1)} ${(x + w * 0.72).toFixed(1)},${(y + h * 0.56).toFixed(1)} ${(x + w * 0.82).toFixed(1)},${(y + h * 0.72).toFixed(1)}" fill="${esc(bpal.accent)}" fill-opacity="0.34"/>` +
      `<text x="${(x + w / 2).toFixed(1)}" y="${(y + h * 0.84).toFixed(1)}" font-size="${Math.max(10, 12.5 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.muted)}" text-anchor="middle" letter-spacing="1.2">UPLOAD IMAGE</text>`;
  const pill = badge
    ? `<rect x="${(x + 12 * s).toFixed(1)}" y="${(y + 12 * s).toFixed(1)}" width="${Math.min(w - 24 * s, badge.length * 8.5 * s + 20 * s).toFixed(1)}" height="${(24 * s).toFixed(1)}" rx="12" fill="${esc(bpal.accent)}"/><text x="${(x + 12 * s + Math.min(w - 24 * s, badge.length * 8.5 * s + 20 * s) / 2).toFixed(1)}" y="${(y + 24 * s).toFixed(1)}" font-size="${Math.max(9.5, 11 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.accent))}" text-anchor="middle" dominant-baseline="middle">${esc(badge.toUpperCase())}</text>`
    : '';
  return `<defs><clipPath id="${clipId}"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${rx.toFixed(1)}"/></clipPath></defs><g clip-path="url(#${clipId})">${inner}</g>${pill}`;
}

export function renderMediaOrSocialBlock(ctx: BlockRenderCtx): string {
  const { block, tokens, bpal, s } = ctx;
  const shell = renderSurfaceShell(ctx);
  const { ix, iy, iw, ih } = shell;
  const tFont = fontFamilyFor('title', tokens);
  const lFont = fontFamilyFor('label', tokens);
  const d = block.data || {};
  const parts: string[] = [];
  const v = block.variant;
  const track = softTrackColor(bpal, tokens);

  // ---- IMAGE FRAME ----
  if (block.type === 'image_frame') {
    const url = str(d.imageUrl);
    const caption = str(d.caption);
    const badge = str(d.badge);
    const fit = str(d.fit, 'cover');
    const v = block.variant;
    const capH = caption && v !== 'scrim-overlay' ? 32 * s : 0;
    const imgH = Math.max(40, ih - capH);
    const rx = v === 'circle-spotlight' ? Math.min(iw, imgH) / 2 : v === 'arch-editorial' ? Math.min(iw, imgH) * 0.42 : v === 'polaroid-frame' ? 6 * s : 16 * s;

    if (v === 'polaroid-frame') {
      parts.push(`<rect x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" width="${iw.toFixed(1)}" height="${ih.toFixed(1)}" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>`);
      parts.push(renderImageOrPlaceholder(url, ix + 10 * s, iy + 10 * s, iw - 20 * s, Math.max(30, imgH - 16 * s), 4, fit, `${ctx.clipId}-im`, bpal, tokens, s, badge));
    } else if (v === 'angled-cut') {
      const cut = 26 * s;
      parts.push(`<defs><clipPath id="${ctx.clipId}-ang"><polygon points="${(ix + cut).toFixed(1)},${iy.toFixed(1)} ${(ix + iw).toFixed(1)},${iy.toFixed(1)} ${(ix + iw).toFixed(1)},${(iy + imgH - cut).toFixed(1)} ${(ix + iw - cut).toFixed(1)},${(iy + imgH).toFixed(1)} ${ix.toFixed(1)},${(iy + imgH).toFixed(1)} ${ix.toFixed(1)},${(iy + cut).toFixed(1)}"/></clipPath></defs>`);
      parts.push(`<g clip-path="url(#${ctx.clipId}-ang)">${renderImageOrPlaceholder(url, ix, iy, iw, imgH, 0, fit, `${ctx.clipId}-im`, bpal, tokens, s, badge)}</g>`);
    } else if (v === 'circle-spotlight') {
      const rad = Math.min(iw, imgH) * 0.46;
      const cx = ix + iw / 2;
      const cy = iy + imgH / 2;
      parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(rad + 5 * s).toFixed(1)}" fill="none" stroke="${esc(bpal.accent)}" stroke-width="3"/>`);
      parts.push(renderImageOrPlaceholder(url, cx - rad, cy - rad, rad * 2, rad * 2, rad, fit, `${ctx.clipId}-im`, bpal, tokens, s));
    } else {
      parts.push(renderImageOrPlaceholder(url, ix, iy, iw, imgH, rx, fit, `${ctx.clipId}-im`, bpal, tokens, s, badge));
      if (v === 'duotone-tint') {
        parts.push(`<rect x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" width="${iw.toFixed(1)}" height="${imgH.toFixed(1)}" rx="${rx.toFixed(1)}" fill="${esc(bpal.accent)}" fill-opacity="0.3"/>`);
      }
      if (v === 'scrim-overlay' && caption) {
        parts.push(`<rect x="${ix.toFixed(1)}" y="${(iy + imgH * 0.62).toFixed(1)}" width="${iw.toFixed(1)}" height="${(imgH * 0.38).toFixed(1)}" rx="${rx.toFixed(1)}" fill="#000000" fill-opacity="0.58"/>`);
        parts.push(tspans(wrapLines(caption, Math.max(12, (iw - 28 * s) / (15 * s * 0.54)), 2), ix + 14 * s, iy + imgH * 0.84, 20 * s, Math.max(12, 15 * s), '#FFFFFF', 800));
      }
    }
    if (caption && v !== 'scrim-overlay') {
      parts.push(`<text x="${(ix + iw / 2).toFixed(1)}" y="${(iy + ih - 8 * s).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="600" fill="${esc(v === 'polaroid-frame' ? '#334155' : bpal.muted)}" text-anchor="middle">${esc(caption.slice(0, 46))}</text>`);
    }
  }

  // ---- IMAGE COLLAGE ----
  else if (block.type === 'image_collage') {
    const imgs = asStrings(d.images, ['', '', '']);
    const caption = str(d.caption);
    const gap = Math.max(8, 12 * s);
    const ch = caption ? ih - 28 * s : ih;
    const v = block.variant;
    if (v === 'split-duo') {
      const cw = (iw - gap) / 2;
      parts.push(renderImageOrPlaceholder(imgs[0] || '', ix, iy, cw, ch, 14 * s, 'cover', `${ctx.clipId}-c0`, bpal, tokens, s));
      parts.push(renderImageOrPlaceholder(imgs[1] || '', ix + cw + gap, iy, cw, ch, 14 * s, 'cover', `${ctx.clipId}-c1`, bpal, tokens, s));
    } else if (v === 'grid-quad') {
      const cw = (iw - gap) / 2;
      const rh = (ch - gap) / 2;
      [0, 1, 2, 3].forEach((i) => {
        parts.push(renderImageOrPlaceholder(imgs[i] || '', ix + (i % 2) * (cw + gap), iy + Math.floor(i / 2) * (rh + gap), cw, rh, 12 * s, 'cover', `${ctx.clipId}-c${i}`, bpal, tokens, s));
      });
    } else {
      const lw = iw * 0.58;
      const rw = iw - lw - gap;
      const rh = (ch - gap) / 2;
      parts.push(renderImageOrPlaceholder(imgs[0] || '', ix, iy, lw, ch, 14 * s, 'cover', `${ctx.clipId}-c0`, bpal, tokens, s));
      parts.push(renderImageOrPlaceholder(imgs[1] || '', ix + lw + gap, iy, rw, rh, 12 * s, 'cover', `${ctx.clipId}-c1`, bpal, tokens, s));
      parts.push(renderImageOrPlaceholder(imgs[2] || '', ix + lw + gap, iy + rh + gap, rw, rh, 12 * s, 'cover', `${ctx.clipId}-c2`, bpal, tokens, s));
    }
    if (caption) {
      parts.push(`<text x="${(ix + iw / 2).toFixed(1)}" y="${(iy + ih - 6 * s).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="600" fill="${esc(bpal.muted)}" text-anchor="middle">${esc(caption.slice(0, 62))}</text>`);
    }
  }

  // ---- IMAGE + TEXT SPLIT ----
  else if (block.type === 'image_text_split') {
    const url = str(d.imageUrl);
    const eye = str(d.eyebrow);
    const title = str(d.title);
    const body = str(d.body);
    const v = block.variant;
    if (v === 'photo-top-banner') {
      const th = ih * 0.52;
      parts.push(renderImageOrPlaceholder(url, ix, iy, iw, th, 14 * s, 'cover', `${ctx.clipId}-it`, bpal, tokens, s));
      const ty = iy + th + 20 * s;
      if (eye) parts.push(`<text x="${ix.toFixed(1)}" y="${ty.toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" letter-spacing="1.4" font-family="${lFont}">${esc(eye.toUpperCase())}</text>`);
      parts.push(tspans(wrapLines(title, Math.max(14, iw / (22 * s * 0.56)), 2), ix, ty + 28 * s, 28 * s, Math.max(16, 22 * s), bpal.fg, 900, 'start', `font-family="${tFont}"`));
      parts.push(tspans(wrapLines(body, Math.max(18, iw / (16 * s * 0.53)), 2), ix, ty + 78 * s, 22 * s, Math.max(12, 16 * s), bpal.body, 500));
    } else if (v === 'full-bleed-caption') {
      parts.push(renderImageOrPlaceholder(url, ix, iy, iw, ih, 16 * s, 'cover', `${ctx.clipId}-it`, bpal, tokens, s));
      parts.push(`<rect x="${ix.toFixed(1)}" y="${(iy + ih * 0.45).toFixed(1)}" width="${iw.toFixed(1)}" height="${(ih * 0.55).toFixed(1)}" rx="16" fill="#090D16" fill-opacity="0.72"/>`);
      if (eye) parts.push(`<text x="${(ix + 20 * s).toFixed(1)}" y="${(iy + ih * 0.6).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.gold)}" letter-spacing="1.4" font-family="${lFont}">${esc(eye.toUpperCase())}</text>`);
      parts.push(tspans(wrapLines(title, Math.max(14, (iw - 40 * s) / (23 * s * 0.56)), 2), ix + 20 * s, iy + ih * 0.72, 28 * s, Math.max(16, 24 * s), '#FFFFFF', 900, 'start', `font-family="${tFont}"`));
      parts.push(tspans(wrapLines(body, Math.max(16, (iw - 40 * s) / (15 * s * 0.53)), 2), ix + 20 * s, iy + ih * 0.9, 20 * s, Math.max(12, 15 * s), '#E2E8F0', 500));
    } else {
      const photoW = iw * 0.44;
      const gap = 22 * s;
      const px = v === 'photo-right' ? ix + iw - photoW : ix;
      const tx = v === 'photo-right' ? ix : ix + photoW + gap;
      const tw = iw - photoW - gap;
      parts.push(renderImageOrPlaceholder(url, px, iy, photoW, ih, 14 * s, 'cover', `${ctx.clipId}-it`, bpal, tokens, s));
      if (eye) parts.push(`<text x="${tx.toFixed(1)}" y="${(iy + 24 * s).toFixed(1)}" font-size="${Math.max(11, 13.5 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" letter-spacing="1.4" font-family="${lFont}">${esc(eye.toUpperCase())}</text>`);
      const tLines = wrapLines(title, Math.max(10, tw / (24 * s * 0.56)), 3);
      parts.push(tspans(tLines, tx, iy + 58 * s, 29 * s, Math.max(17, 24 * s), bpal.fg, 900, 'start', `font-family="${tFont}"`));
      parts.push(tspans(wrapLines(body, Math.max(12, tw / (16 * s * 0.53)), 5), tx, iy + 68 * s + tLines.length * 29 * s, 22 * s, Math.max(13, 16 * s), bpal.body, 500));
    }
  }

  // ---- MOTIF ART ----
  else if (block.type === 'motif_art') {
    const motif = str(d.motif, 'flow');
    const caption = str(d.caption);
    const capH = caption ? 28 * s : 0;
    const pal = {
      ...tokens.palette,
      accent: bpal.accent,
      secondary: bpal.secondary,
      surfaceBg: bpal.bg || tokens.palette.surfaceBg,
      surfaceBorder: bpal.border || tokens.palette.surfaceBorder,
      ink: bpal.fg,
      canvasBg: tokens.palette.canvasBg,
      hairline: bpal.border || tokens.palette.hairline,
    };
    parts.push(renderMotifDiagram(motif, ix, iy, iw, Math.max(40, ih - capH), pal));
    if (caption) {
      parts.push(`<text x="${(ix + iw / 2).toFixed(1)}" y="${(iy + ih - 6 * s).toFixed(1)}" font-size="${Math.max(10, 12.5 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.muted)}" text-anchor="middle" letter-spacing="1.6" font-family="${lFont}">${esc(caption.toUpperCase())}</text>`);
    }
  }

  // ---- GEO CALLOUTS ----
  else if (block.type === 'geo_callouts') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const items = asItems(d.items).slice(0, 4);
    const remH = Math.max(50, iy + ih - hd.nextY);
    if (block.variant === 'region-hex' || block.variant === 'pin-cards') {
      const n = Math.max(1, items.length);
      const cw = (iw - 14 * s * (n - 1)) / n;
      items.forEach((it, i) => {
        const bx = ix + i * (cw + 14 * s);
        const col = bpal.series[i % bpal.series.length];
        parts.push(`<rect x="${bx.toFixed(1)}" y="${hd.nextY.toFixed(1)}" width="${cw.toFixed(1)}" height="${remH.toFixed(1)}" rx="14" fill="${esc(mixColor(col, bpal.bg || tokens.palette.canvasBg, 0.88))}" stroke="${esc(col)}" stroke-width="1.6"/>`);
        parts.push(`<circle cx="${(bx + cw / 2).toFixed(1)}" cy="${(hd.nextY + 32 * s).toFixed(1)}" r="${(18 * s).toFixed(1)}" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(bx + cw / 2).toFixed(1)}" y="${(hd.nextY + 32 * s).toFixed(1)}" font-size="${Math.max(10, 11 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(col))}" text-anchor="middle" dominant-baseline="middle">${esc(it.code)}</text>`);
        parts.push(`<text x="${(bx + cw / 2).toFixed(1)}" y="${(hd.nextY + remH * 0.58).toFixed(1)}" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" font-family="${tFont}">${esc(it.title)}</text>`);
        parts.push(`<text x="${(bx + cw / 2).toFixed(1)}" y="${(hd.nextY + remH * 0.78).toFixed(1)}" font-size="${Math.max(10.5, 13 * s).toFixed(1)}" font-weight="600" fill="${esc(bpal.muted)}" text-anchor="middle">${esc(it.body.slice(0, 18))}</text>`);
      });
    } else {
      const coords = [[0.24, 0.3], [0.76, 0.28], [0.32, 0.76], [0.74, 0.72]];
      const pts = items.map((_, i) => [ix + iw * coords[i % coords.length][0], hd.nextY + remH * coords[i % coords.length][1]] as const);
      for (let i = 0; i < pts.length - 1; i++) {
        parts.push(`<line x1="${pts[i][0].toFixed(1)}" y1="${pts[i][1].toFixed(1)}" x2="${pts[i + 1][0].toFixed(1)}" y2="${pts[i + 1][1].toFixed(1)}" stroke="${esc(bpal.accent)}" stroke-width="3" stroke-dasharray="8 6"/>`);
      }
      items.forEach((it, i) => {
        const [px, py] = pts[i];
        const col = bpal.series[i % bpal.series.length];
        parts.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(24 * s).toFixed(1)}" fill="${esc(col)}" stroke="${esc(bpal.bg || tokens.palette.canvasBg)}" stroke-width="4"/>`);
        parts.push(`<text x="${px.toFixed(1)}" y="${py.toFixed(1)}" font-size="${Math.max(10, 12 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(col))}" text-anchor="middle" dominant-baseline="middle">${esc(it.code)}</text>`);
        parts.push(`<text x="${px.toFixed(1)}" y="${(py + 36 * s).toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" font-family="${tFont}">${esc(it.title)}</text>`);
      });
    }
  }

  // ---- CHECKLIST ----
  else if (block.type === 'checklist') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const items = asItems(d.items).slice(0, 6);
    let cy = hd.nextY;
    if (block.variant === 'progress-header') {
      const pct = Math.max(0, Math.min(100, num(d.progressPct, 75)));
      parts.push(`<rect x="${ix.toFixed(1)}" y="${cy.toFixed(1)}" width="${iw.toFixed(1)}" height="${(10 * s).toFixed(1)}" rx="5" fill="${esc(softTrackColor(bpal, tokens))}"/>`);
      parts.push(`<rect x="${ix.toFixed(1)}" y="${cy.toFixed(1)}" width="${(iw * (pct / 100)).toFixed(1)}" height="${(10 * s).toFixed(1)}" rx="5" fill="${esc(bpal.accent)}"/>`);
      cy += 22 * s;
    }
    const remH = Math.max(48, iy + ih - cy);
    if (block.variant === 'two-col-compact') {
      const cols = 2;
      const rows = Math.ceil(items.length / 2);
      const gap = 12 * s;
      const cw = (iw - gap) / 2;
      const ch = (remH - gap * Math.max(0, rows - 1)) / Math.max(1, rows);
      items.forEach((it, i) => {
        const bx = ix + (i % cols) * (cw + gap);
        const by = cy + Math.floor(i / cols) * (ch + gap);
        parts.push(`<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="12" fill="${esc(softTrackColor(bpal, tokens))}" fill-opacity="0.5"/>`);
        parts.push(`<circle cx="${(bx + 22 * s).toFixed(1)}" cy="${(by + ch / 2).toFixed(1)}" r="${(12 * s).toFixed(1)}" fill="${esc(bpal.accent)}"/>`);
        parts.push(`<text x="${(bx + 22 * s).toFixed(1)}" y="${(by + ch / 2).toFixed(1)}" font-size="${(12 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.accent))}" text-anchor="middle" dominant-baseline="middle">✓</text>`);
        parts.push(tspans(wrapLines(it.title, Math.max(10, (cw - 50 * s) / (15 * s * 0.56)), 2), bx + 42 * s, by + ch * 0.48, 19 * s, Math.max(12, 15 * s), bpal.fg, 800));
      });
    } else {
      const rh = remH / Math.max(1, items.length);
      items.forEach((it, i) => {
        const ry = cy + i * rh;
        if (block.variant === 'checkbox-cards') {
          parts.push(`<rect x="${ix.toFixed(1)}" y="${(ry + 3 * s).toFixed(1)}" width="${iw.toFixed(1)}" height="${Math.max(24, rh - 6 * s).toFixed(1)}" rx="12" fill="${esc(softTrackColor(bpal, tokens))}" fill-opacity="0.48"/>`);
        }
        parts.push(`<rect x="${(ix + 10 * s).toFixed(1)}" y="${(ry + rh / 2 - 12 * s).toFixed(1)}" width="${(24 * s).toFixed(1)}" height="${(24 * s).toFixed(1)}" rx="7" fill="${esc(bpal.accent)}"/>`);
        parts.push(`<text x="${(ix + 22 * s).toFixed(1)}" y="${(ry + rh / 2).toFixed(1)}" font-size="${(14 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.accent))}" text-anchor="middle" dominant-baseline="middle">✓</text>`);
        parts.push(`<text x="${(ix + 48 * s).toFixed(1)}" y="${(ry + rh * 0.42).toFixed(1)}" font-size="${Math.max(14, 19 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(it.title)}</text>`);
        if (it.body) parts.push(`<text x="${(ix + 48 * s).toFixed(1)}" y="${(ry + rh * 0.74).toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="500" fill="${esc(bpal.body)}">${esc(it.body.slice(0, 56))}</text>`);
      });
    }
  }

  // ---- QUIZ CARD ----
  else if (block.type === 'quiz_card') {
    const q = str(d.question);
    const opts = asStrings(d.options, ['A', 'B', 'C', 'D']).slice(0, 4);
    const ansIdx = Math.max(0, Math.min(opts.length - 1, Math.round(num(d.answerIndex, 2))));
    const exp = str(d.explanation);
    const isReveal = block.variant === 'reveal-highlight';
    const qH = ih * 0.3;
    parts.push(tspans(wrapLines(q, Math.max(14, iw / (24 * s * 0.54)), 3), ix, iy + 28 * s, 30 * s, Math.max(17, 25 * s), bpal.fg, 900, 'start', `font-family="${tFont}"`));
    const optTop = iy + qH + 10 * s;
    const expH = isReveal && exp ? 56 * s : 0;
    const optH = Math.max(60, iy + ih - optTop - expH);
    const letters = ['A', 'B', 'C', 'D'];
    if (block.variant === 'option-grid') {
      const gap = 12 * s;
      const cw = (iw - gap) / 2;
      const ch = (optH - gap) / 2;
      opts.forEach((opt, i) => {
        const bx = ix + (i % 2) * (cw + gap);
        const by = optTop + Math.floor(i / 2) * (ch + gap);
        const win = isReveal && i === ansIdx;
        parts.push(`<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="14" fill="${esc(win ? '#15803D' : softTrackColor(bpal, tokens))}" fill-opacity="${win ? '1' : '0.6'}" stroke="${esc(win ? '#15803D' : bpal.accent)}" stroke-opacity="0.35" stroke-width="1.6"/>`);
        parts.push(`<circle cx="${(bx + 26 * s).toFixed(1)}" cy="${(by + ch / 2).toFixed(1)}" r="${(16 * s).toFixed(1)}" fill="${esc(win ? '#FFFFFF' : bpal.accent)}"/>`);
        parts.push(`<text x="${(bx + 26 * s).toFixed(1)}" y="${(by + ch / 2).toFixed(1)}" font-size="${(14 * s).toFixed(1)}" font-weight="900" fill="${esc(win ? '#15803D' : autoInkFor(bpal.accent))}" text-anchor="middle" dominant-baseline="middle">${letters[i]}</text>`);
        parts.push(tspans(wrapLines(opt, Math.max(8, (cw - 56 * s) / (16 * s * 0.54)), 2), bx + 50 * s, by + ch * 0.52, 20 * s, Math.max(12, 17 * s), win ? '#FFFFFF' : bpal.fg, 800));
      });
    } else {
      const rh = optH / Math.max(1, opts.length);
      opts.forEach((opt, i) => {
        const ry = optTop + i * rh;
        const win = isReveal && i === ansIdx;
        parts.push(`<rect x="${ix.toFixed(1)}" y="${(ry + 4 * s).toFixed(1)}" width="${iw.toFixed(1)}" height="${Math.max(26, rh - 8 * s).toFixed(1)}" rx="12" fill="${esc(win ? '#15803D' : softTrackColor(bpal, tokens))}" fill-opacity="${win ? '1' : '0.58'}"/>`);
        parts.push(`<text x="${(ix + 18 * s).toFixed(1)}" y="${(ry + rh / 2).toFixed(1)}" font-size="${Math.max(14, 18 * s).toFixed(1)}" font-weight="900" fill="${esc(win ? '#FFFFFF' : bpal.accent)}" dominant-baseline="middle">${letters[i]}.</text>`);
        parts.push(`<text x="${(ix + 48 * s).toFixed(1)}" y="${(ry + rh / 2).toFixed(1)}" font-size="${Math.max(14, 18 * s).toFixed(1)}" font-weight="700" fill="${esc(win ? '#FFFFFF' : bpal.fg)}" dominant-baseline="middle">${esc(opt)}</text>`);
      });
    }
    if (isReveal && exp) {
      parts.push(`<rect x="${ix.toFixed(1)}" y="${(iy + ih - expH + 6 * s).toFixed(1)}" width="${iw.toFixed(1)}" height="${(expH - 8 * s).toFixed(1)}" rx="10" fill="${esc(mixColor('#15803D', bpal.bg || tokens.palette.canvasBg, 0.86))}"/>`);
      parts.push(tspans(wrapLines(`✓ ${exp}`, Math.max(16, (iw - 24 * s) / (14 * s * 0.54)), 2), ix + 14 * s, iy + ih - expH + 28 * s, 18 * s, Math.max(11, 14 * s), bpal.fg, 700));
    }
  }

  // ---- SOCIAL CTA CARD ----
  else if (block.type === 'social_cta_card') {
    const title = str(d.title, 'Save & share this breakdown');
    const sub = str(d.subtitle);
    const handle = str(d.handle, '@content.studio');
    const actions = asStrings(d.actions, ['SAVE', 'SHARE', 'COMMENT']).slice(0, 3);
    const cx = ix + iw / 2;
    if (block.variant === 'split-action') {
      const lw = iw * 0.65;
      parts.push(tspans(wrapLines(title, Math.max(14, lw / (22 * s * 0.56)), 2), ix, iy + ih * 0.38, 28 * s, Math.max(16, 24 * s), bpal.fg, 900, 'start', `font-family="${tFont}"`));
      if (sub) parts.push(tspans(wrapLines(sub, Math.max(14, lw / (15 * s * 0.54)), 2), ix, iy + ih * 0.72, 20 * s, Math.max(12, 15 * s), bpal.body, 500));
      const bw = Math.min(iw * 0.32, 190 * s);
      const bx = ix + iw - bw;
      parts.push(`<rect x="${bx.toFixed(1)}" y="${(iy + ih * 0.28).toFixed(1)}" width="${bw.toFixed(1)}" height="${(46 * s).toFixed(1)}" rx="23" fill="${esc(bpal.fg)}"/>`);
      parts.push(`<text x="${(bx + bw / 2).toFixed(1)}" y="${(iy + ih * 0.28 + 23 * s).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.fg))}" text-anchor="middle" dominant-baseline="middle">${esc(handle)}</text>`);
    } else {
      parts.push(`<text x="${cx.toFixed(1)}" y="${(iy + ih * 0.28).toFixed(1)}" font-size="${Math.max(24, Math.min(34 * s, ih * 0.24)).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" font-family="${tFont}">${esc(title)}</text>`);
      if (sub) parts.push(tspans(wrapLines(sub, Math.max(18, iw / (19 * s * 0.5)), 2), cx, iy + ih * 0.52, 24 * s, Math.max(16, 19.5 * s), bpal.body, 600, 'middle'));
      const pw = Math.min(168 * s, (iw - 32 * s) / Math.max(1, actions.length));
      const startX = cx - (pw * actions.length + 14 * s * (actions.length - 1)) / 2;
      actions.forEach((act, i) => {
        const ax = startX + i * (pw + 14 * s);
        parts.push(`<rect x="${ax.toFixed(1)}" y="${(iy + ih * 0.69).toFixed(1)}" width="${pw.toFixed(1)}" height="${(42 * s).toFixed(1)}" rx="21" fill="${esc(bpal.fg)}" fill-opacity="${i === 0 ? '1' : '0.18'}"/>`);
        parts.push(`<text x="${(ax + pw / 2).toFixed(1)}" y="${(iy + ih * 0.69 + 21.5 * s).toFixed(1)}" font-size="${Math.max(13, 15.5 * s).toFixed(1)}" font-weight="900" fill="${esc(i === 0 ? autoInkFor(bpal.fg) : bpal.fg)}" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.2" font-family="${lFont}">${esc(act.toUpperCase())}</text>`);
      });
    }
  }

  // ---- PROFILE CARD ----
  else if (block.type === 'profile_card') {
    const initials = str(d.initials, 'IN');
    const url = str(d.imageUrl);
    const name = str(d.name);
    const role = str(d.role);
    const bio = str(d.bio);
    const tags = asStrings(d.tags).slice(0, 4);
    const avR = Math.min(48 * s, ih * 0.34);
    const cx = ix + avR;
    const cy = iy + avR + 4 * s;
    if (url) {
      parts.push(renderImageOrPlaceholder(url, cx - avR, cy - avR, avR * 2, avR * 2, avR, 'cover', `${ctx.clipId}-av`, bpal, tokens, s));
    } else {
      parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${avR.toFixed(1)}" fill="${esc(bpal.accent)}"/>`);
      parts.push(`<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${(avR * 0.68).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.accent))}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(initials)}</text>`);
    }
    const tx = cx + avR + 20 * s;
    const tw = Math.max(40, ix + iw - tx);
    parts.push(`<text x="${tx.toFixed(1)}" y="${(iy + 26 * s).toFixed(1)}" font-size="${Math.max(16, 23 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(name)}</text>`);
    if (role) parts.push(`<text x="${tx.toFixed(1)}" y="${(iy + 48 * s).toFixed(1)}" font-size="${Math.max(10.5, 13 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.accent)}" letter-spacing="1.2" font-family="${lFont}">${esc(role.toUpperCase())}</text>`);
    parts.push(tspans(wrapLines(bio, Math.max(14, tw / (15 * s * 0.54)), 3), tx, iy + 78 * s, 21 * s, Math.max(12, 16 * s), bpal.body, 500));
    let px = ix;
    tags.forEach((t) => {
      const pw = t.length * 9 * s + 22 * s;
      if (px + pw > ix + iw) return;
      parts.push(`<rect x="${px.toFixed(1)}" y="${(iy + ih - 32 * s).toFixed(1)}" width="${pw.toFixed(1)}" height="${(26 * s).toFixed(1)}" rx="13" fill="${esc(softTrackColor(bpal, tokens))}"/>`);
      parts.push(`<text x="${(px + pw / 2).toFixed(1)}" y="${(iy + ih - 19 * s).toFixed(1)}" font-size="${Math.max(10, 12 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle">${esc(t)}</text>`);
      px += pw + 8 * s;
    });
  }

  // ---- CHAT DIALOGUE ----
  else if (block.type === 'chat_dialogue') {
    const items = asItems(d.items).slice(0, 4);
    const rh = ih / Math.max(1, items.length);
    items.forEach((it, i) => {
      const ry = iy + i * rh;
      const isRight = i % 2 === 1;
      const bw = Math.min(iw * 0.82, iw - 20 * s);
      const bx = isRight ? ix + iw - bw : ix;
      const bg = isRight ? bpal.accent : softTrackColor(bpal, tokens);
      const fg = isRight ? autoInkFor(bpal.accent) : bpal.fg;
      const bh = Math.max(30, rh - 10 * s);
      parts.push(`<rect x="${bx.toFixed(1)}" y="${(ry + 4 * s).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="16" fill="${esc(bg)}"/>`);
      parts.push(`<text x="${(bx + 16 * s).toFixed(1)}" y="${(ry + bh * 0.34).toFixed(1)}" font-size="${Math.max(10, 12 * s).toFixed(1)}" font-weight="900" fill="${esc(fg)}" opacity="0.8" letter-spacing="1" font-family="${lFont}">${esc((it.title || it.code).toUpperCase())}</text>`);
      parts.push(tspans(wrapLines(it.body, Math.max(12, (bw - 32 * s) / (15 * s * 0.54)), 2), bx + 16 * s, ry + bh * 0.68, 19 * s, Math.max(12, 15 * s), fg, 700));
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

    parts.push(`<text x="${ix.toFixed(1)}" y="${(iy + 20 * s).toFixed(1)}" font-size="${Math.max(14, 16.5 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" letter-spacing="1.6" font-family="${lFont}">${esc(pub.toUpperCase())}</text>`);
    parts.push(`<text x="${(ix + iw).toFixed(1)}" y="${(iy + 20 * s).toFixed(1)}" font-size="${Math.max(13, 15.5 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.muted)}" text-anchor="end" font-family="${lFont}">${esc(date)}</text>`);
    parts.push(`<line x1="${ix.toFixed(1)}" y1="${(iy + 34 * s).toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${(iy + 34 * s).toFixed(1)}" stroke="${esc(bpal.fg)}" stroke-opacity="0.25" stroke-width="1.8"/>`);

    const hSz = Math.max(22, Math.min(31 * s, ih * 0.2));
    const hLines = wrapLines(headline, Math.max(14, iw / (hSz * 0.52)), 2);
    parts.push(tspans(hLines, ix, iy + 36 * s + hSz * 1.15, hSz * 1.2, hSz, bpal.fg, 900, 'start', `font-family="${tFont}"`));
    const exY = iy + 36 * s + hSz * 1.15 + hLines.length * hSz * 1.2 + 8 * s;
    const exSz = Math.max(16, Math.min(20 * s, ih * 0.14));
    if (v === 'highlighted-quote') {
      parts.push(`<rect x="${ix.toFixed(1)}" y="${(exY - 12 * s).toFixed(1)}" width="${iw.toFixed(1)}" height="${Math.max(36, iy + ih - exY + 8 * s).toFixed(1)}" rx="10" fill="${esc(bpal.gold)}" fill-opacity="0.2"/>`);
    }
    parts.push(tspans(wrapLines(excerpt, Math.max(16, (iw - 20 * s) / (exSz * 0.5)), 2), ix + (v === 'highlighted-quote' ? 14 * s : 0), exY + exSz * 0.9, exSz * 1.28, exSz, bpal.body, 600, 'start', `font-family="${lFont}"`));
  }

  return `<defs>${shell.defs}</defs>${shell.svg}<g clip-path="url(#${ctx.clipId})">${parts.join('')}</g>`;
}
