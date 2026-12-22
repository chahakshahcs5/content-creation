import { esc, fontFamilyFor, tspans, wrapLines } from '@/lib/studio/svg/primitives';
import { autoInkFor, mixColor } from '../looks';
import type { BlockRenderCtx } from './helpers';
import { asItems, asStrings, renderBlockHeading, renderSurfaceShell, softTrackColor, str } from './helpers';

export function renderTypographyBlock(ctx: BlockRenderCtx): string {
  const { block, tokens, bpal, s } = ctx;
  const shell = renderSurfaceShell(ctx);
  const { ix, iy, iw, ih } = shell;
  const tFont = fontFamilyFor('title', tokens);
  const lFont = fontFamilyFor('label', tokens);
  const d = block.data || {};
  const parts: string[] = [];
  const v = block.variant;
  const refBg = bpal.bg || tokens.palette.canvasBg;
  const track = softTrackColor(bpal, tokens);

  if (block.type === 'headline') {
    const eyebrow = str(d.eyebrow);
    const title = str(d.title, 'Headline Goes Here');
    const subtitle = str(d.subtitle);
    const v = block.variant;
    const isCenter = v === 'centered-poster';
    const anchor = isCenter ? 'middle' : 'start';
    const tx = isCenter ? ix + iw / 2 : ix;
    let curY = iy;

    if (eyebrow) {
      const ez = Math.max(13, Math.min(20 * s, iw * 0.032));
      if (v === 'badge-kicker') {
        const bw = Math.min(iw * 0.85, Math.max(100 * s, eyebrow.length * ez * 0.72 + 28 * s));
        const bx = isCenter ? ix + (iw - bw) / 2 : ix;
        const bh = ez * 1.65;
        parts.push(`<rect x="${bx.toFixed(1)}" y="${curY.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${(bh / 2).toFixed(1)}" fill="${esc(bpal.accent)}"/>`);
        parts.push(`<text x="${(bx + bw / 2).toFixed(1)}" y="${(curY + bh * 0.68).toFixed(1)}" font-size="${ez.toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.accent))}" text-anchor="middle" letter-spacing="1.4" font-family="${lFont}">${esc(eyebrow.toUpperCase())}</text>`);
        curY += bh + 12 * s;
      } else {
        curY += ez * 0.9;
        parts.push(`<text x="${tx.toFixed(1)}" y="${curY.toFixed(1)}" font-size="${ez.toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" text-anchor="${anchor}" letter-spacing="1.8" font-family="${lFont}">${esc(eyebrow.toUpperCase())}</text>`);
        curY += 10 * s;
        if (v === 'split-rule') {
          parts.push(`<line x1="${ix.toFixed(1)}" y1="${curY.toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${curY.toFixed(1)}" stroke="${esc(bpal.fg)}" stroke-width="2.4"/>`);
          parts.push(`<line x1="${ix.toFixed(1)}" y1="${(curY + 5 * s).toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${(curY + 5 * s).toFixed(1)}" stroke="${esc(bpal.gold)}" stroke-width="1.2"/>`);
          curY += 14 * s;
        }
      }
    }

    const remH = Math.max(40, iy + ih - curY - (subtitle ? ih * 0.28 : 0));
    const maxTitleSz = Math.min(54 * s, iw * 0.088, remH * 0.65);
    const titleSz = Math.max(22, maxTitleSz);
    const maxLines = ih > 150 * s ? 3 : 2;
    const tLines = wrapLines(title, Math.max(12, iw / (titleSz * 0.56)), maxLines);
    const lh = titleSz * 1.1;
    const topTitleY = curY + titleSz * 0.9;

    if (v === 'highlight-marker') {
      const bw = Math.min(10 * s, 8);
      parts.push(`<rect x="${ix.toFixed(1)}" y="${(curY + 4 * s).toFixed(1)}" width="${bw.toFixed(1)}" height="${(tLines.length * lh).toFixed(1)}" rx="3" fill="${esc(bpal.accent)}"/>`);
      parts.push(tspans(tLines, ix + bw + 16 * s, topTitleY, lh, titleSz, bpal.fg, 900, 'start', `font-family="${tFont}"`));
    } else if (v === 'inverted-band') {
      parts.push(tspans(tLines, tx, topTitleY, lh, titleSz, bpal.fg, 900, anchor, `font-family="${tFont}"`));
    } else {
      parts.push(tspans(tLines, tx, topTitleY, lh, titleSz, bpal.fg, 900, anchor, `font-family="${tFont}"`));
    }
    curY = topTitleY + Math.max(0, tLines.length - 1) * lh + Math.max(10, 14 * s);

    if (subtitle && curY < iy + ih - 12 * s) {
      const subSz = Math.max(14, Math.min(23 * s, iw * 0.04));
      const sLines = wrapLines(subtitle, Math.max(18, iw / (subSz * 0.52)), 2);
      parts.push(tspans(sLines, tx, curY + subSz * 0.72, subSz * 1.28, subSz, bpal.body, 500, anchor));
    }
  } else if (block.type === 'subhead_lead') {
    const label = str(d.label);
    const body = str(d.body);
    let cy = iy;
    if (label) {
      const lz = Math.max(13, 17 * s);
      cy += lz;
      parts.push(`<text x="${ix.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${lz.toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" letter-spacing="1.6" font-family="${lFont}">${esc(label.toUpperCase())}</text>`);
      cy += 12 * s;
    }
    const fz = Math.max(15, Math.min(23 * s, ih * 0.24));
    if (block.variant === 'two-col-summary') {
      const words = body.split(/\s+/);
      const mid = Math.ceil(words.length / 2);
      const colW = (iw - 24 * s) / 2;
      const c1 = wrapLines(words.slice(0, mid).join(' '), Math.max(12, colW / (fz * 0.53)), 5);
      const c2 = wrapLines(words.slice(mid).join(' '), Math.max(12, colW / (fz * 0.53)), 5);
      parts.push(tspans(c1, ix, cy + fz * 0.85, fz * 1.32, fz, bpal.body, 500));
      parts.push(`<line x1="${(ix + colW + 12 * s).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(ix + colW + 12 * s).toFixed(1)}" y2="${(iy + ih).toFixed(1)}" stroke="${esc(bpal.border || tokens.palette.hairline)}" stroke-width="1.2"/>`);
      parts.push(tspans(c2, ix + colW + 24 * s, cy + fz * 0.85, fz * 1.32, fz, bpal.body, 500));
    } else if (block.variant === 'drop-cap-lead' && body.length > 0) {
      const cap = body[0].toUpperCase();
      const capSz = Math.min(72 * s, ih * 0.72);
      parts.push(`<text x="${ix.toFixed(1)}" y="${(cy + capSz * 0.78).toFixed(1)}" font-size="${capSz.toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" font-family="${tFont}">${esc(cap)}</text>`);
      const blines = wrapLines(body.slice(1), Math.max(16, (iw - capSz * 0.78) / (fz * 0.53)), 5);
      parts.push(tspans(blines, ix + capSz * 0.8, cy + fz * 0.9, fz * 1.32, fz, bpal.body, 500));
    } else if (block.variant === 'accent-bar-intro') {
      parts.push(`<rect x="${ix.toFixed(1)}" y="${cy.toFixed(1)}" width="${(6 * s).toFixed(1)}" height="${Math.max(24, iy + ih - cy).toFixed(1)}" rx="3" fill="${esc(bpal.accent)}"/>`);
      const blines = wrapLines(body, Math.max(18, (iw - 22 * s) / (fz * 0.53)), 5);
      parts.push(tspans(blines, ix + 22 * s, cy + fz * 0.9, fz * 1.32, fz, bpal.body, 500));
    } else {
      const blines = wrapLines(body, Math.max(18, iw / (fz * 0.52)), 6);
      parts.push(tspans(blines, ix, cy + fz * 0.9, fz * 1.34, fz, bpal.body, 500));
    }
  } else if (block.type === 'big_numeral') {
    const number = str(d.number, '01');
    const label = str(d.label);
    const numSz = Math.min(ih * 0.76, iw * 0.52, 130 * s);
    const cy = iy + ih * 0.56;
    if (block.variant === 'outline-stroke') {
      parts.push(`<text x="${(ix + iw / 2).toFixed(1)}" y="${cy.toFixed(1)}" font-size="${numSz.toFixed(1)}" font-weight="900" fill="none" stroke="${esc(bpal.accent)}" stroke-width="${Math.max(2, 3.2 * s).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(number)}</text>`);
    } else if (block.variant === 'watermark-bg') {
      parts.push(`<text x="${(ix + iw / 2).toFixed(1)}" y="${(iy + ih * 0.54).toFixed(1)}" font-size="${(numSz * 1.15).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" fill-opacity="0.2" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(number)}</text>`);
      if (label) {
        parts.push(`<text x="${(ix + iw / 2).toFixed(1)}" y="${(iy + ih * 0.56).toFixed(1)}" font-size="${Math.max(16, 22 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" dominant-baseline="middle" letter-spacing="2" font-family="${lFont}">${esc(label.toUpperCase())}</text>`);
      }
    } else if (block.variant === 'pill-index') {
      const r = Math.min(iw, ih) * 0.36;
      parts.push(`<circle cx="${(ix + iw / 2).toFixed(1)}" cy="${(iy + ih * 0.44).toFixed(1)}" r="${r.toFixed(1)}" fill="${esc(bpal.accent)}"/>`);
      parts.push(`<text x="${(ix + iw / 2).toFixed(1)}" y="${(iy + ih * 0.44).toFixed(1)}" font-size="${(r * 0.92).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.accent))}" text-anchor="middle" dominant-baseline="middle" font-family="${tFont}">${esc(number)}</text>`);
    } else {
      parts.push(`<text x="${ix.toFixed(1)}" y="${(iy + ih * (label ? 0.48 : 0.56)).toFixed(1)}" font-size="${numSz.toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" dominant-baseline="middle" font-family="${tFont}">${esc(number)}</text>`);
    }
    if (label && block.variant !== 'watermark-bg') {
      const ax = block.variant === 'solid-monument' ? ix : ix + iw / 2;
      const anc = block.variant === 'solid-monument' ? 'start' : 'middle';
      parts.push(`<text x="${ax.toFixed(1)}" y="${(iy + ih * 0.86).toFixed(1)}" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.muted)}" text-anchor="${anc}" letter-spacing="1.6" font-family="${lFont}">${esc(label.toUpperCase())}</text>`);
    }
  } else if (block.type === 'pull_quote') {
    const quote = str(d.quote);
    const author = str(d.author);
    const role = str(d.role);
    const v = block.variant;
    const qFont = "Georgia, 'Liberation Serif', serif";
    const qSz = Math.max(19, Math.min(34 * s, ih * 0.145, iw * 0.056));

    if (v === 'editorial-ruled') {
      parts.push(`<line x1="${ix.toFixed(1)}" y1="${(iy + 4 * s).toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${(iy + 4 * s).toFixed(1)}" stroke="${esc(bpal.accent)}" stroke-width="3"/>`);
      const qLines = wrapLines(`“${quote}”`, Math.max(16, iw / (qSz * 0.52)), 4);
      const blockH = qLines.length * qSz * 1.32;
      const qStart = iy + Math.max(qSz + 18 * s, (ih - blockH - 46 * s) / 2 + qSz);
      parts.push(tspans(qLines, ix, qStart, qSz * 1.3, qSz, bpal.fg, 600, 'start', `font-family="${qFont}" font-style="italic"`));
      parts.push(`<line x1="${ix.toFixed(1)}" y1="${(iy + ih - 44 * s).toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${(iy + ih - 44 * s).toFixed(1)}" stroke="${esc(bpal.fg)}" stroke-opacity="0.35" stroke-width="1.5"/>`);
      if (author || role) {
        parts.push(`<text x="${ix.toFixed(1)}" y="${(iy + ih - 14 * s).toFixed(1)}" font-size="${Math.max(14, 18 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.accent)}" font-family="${lFont}">${esc([author, role].filter(Boolean).join(' · ').toUpperCase())}</text>`);
      }
    } else if (v === 'speech-slab') {
      const slabH = ih * 0.72;
      const sbg = bpal.isDarkSurface ? mixColor(bpal.bg || tokens.palette.canvasBg, '#FFFFFF', 0.1) : bpal.accent;
      const sfg = autoInkFor(sbg);
      parts.push(`<rect x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" width="${iw.toFixed(1)}" height="${slabH.toFixed(1)}" rx="${(18 * s).toFixed(1)}" fill="${esc(sbg)}"/>`);
      parts.push(`<polygon points="${(ix + 48 * s).toFixed(1)},${(iy + slabH).toFixed(1)} ${(ix + 78 * s).toFixed(1)},${(iy + slabH).toFixed(1)} ${(ix + 40 * s).toFixed(1)},${(iy + slabH + 26 * s).toFixed(1)}" fill="${esc(sbg)}"/>`);
      const qLines = wrapLines(`“${quote}”`, Math.max(14, (iw - 44 * s) / (qSz * 0.54)), 4);
      parts.push(tspans(qLines, ix + 24 * s, iy + Math.max(qSz + 18 * s, slabH * 0.34), qSz * 1.28, qSz * 0.92, sfg, 700, 'start', `font-family="${qFont}"`));
      parts.push(`<text x="${(ix + 96 * s).toFixed(1)}" y="${(iy + slabH + 34 * s).toFixed(1)}" font-size="${Math.max(15, 20 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(author)}${role ? ` — ${esc(role)}` : ''}</text>`);
    } else if (v === 'attribution-side') {
      const leftW = iw * 0.68;
      const qLines = wrapLines(`“${quote}”`, Math.max(14, leftW / (qSz * 0.54)), 5);
      parts.push(tspans(qLines, ix, iy + ih * 0.36, qSz * 1.3, qSz * 0.94, bpal.fg, 600, 'start', `font-family="${qFont}" font-style="italic"`));
      const divX = ix + leftW + 18 * s;
      parts.push(`<line x1="${divX.toFixed(1)}" y1="${(iy + 12 * s).toFixed(1)}" x2="${divX.toFixed(1)}" y2="${(iy + ih - 12 * s).toFixed(1)}" stroke="${esc(bpal.accent)}" stroke-width="3"/>`);
      parts.push(`<text x="${(divX + 18 * s).toFixed(1)}" y="${(iy + ih * 0.45).toFixed(1)}" font-size="${Math.max(15, 20 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(author)}</text>`);
      if (role) {
        const rLines = wrapLines(role, Math.max(10, (iw - leftW - 36 * s) / (15 * s * 0.55)), 3);
        parts.push(tspans(rLines, divX + 18 * s, iy + ih * 0.45 + 26 * s, 21 * s, Math.max(13, 15 * s), bpal.muted, 600));
      }
    } else if (v === 'dark-spotlight') {
      const cx = ix + iw / 2;
      parts.push(`<rect x="${(cx - 38 * s).toFixed(1)}" y="${(iy + 12 * s).toFixed(1)}" width="${(76 * s).toFixed(1)}" height="${(5 * s).toFixed(1)}" rx="2.5" fill="${esc(bpal.gold)}"/>`);
      const qLines = wrapLines(`“${quote}”`, Math.max(14, iw / (qSz * 0.52)), 4);
      parts.push(tspans(qLines, cx, iy + ih * 0.34, qSz * 1.32, qSz, bpal.fg, 700, 'middle', `font-family="${qFont}" font-style="italic"`));
      if (author) {
        parts.push(`<text x="${cx.toFixed(1)}" y="${(iy + ih - 32 * s).toFixed(1)}" font-size="${Math.max(14, 19 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.gold)}" text-anchor="middle" letter-spacing="1.4" font-family="${lFont}">${esc(author.toUpperCase())}</text>`);
      }
      if (role) {
        parts.push(`<text x="${cx.toFixed(1)}" y="${(iy + ih - 10 * s).toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="600" fill="${esc(bpal.muted)}" text-anchor="middle">${esc(role)}</text>`);
      }
    } else {
      // oversized-mark
      parts.push(`<text x="${ix.toFixed(1)}" y="${(iy + Math.min(110 * s, ih * 0.45)).toFixed(1)}" font-size="${Math.min(160 * s, ih * 0.72).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" fill-opacity="0.22" font-family="${qFont}">“</text>`);
      const qLines = wrapLines(quote, Math.max(15, (iw - 14 * s) / (qSz * 0.52)), 4);
      parts.push(tspans(qLines, ix + 10 * s, iy + Math.min(82 * s, ih * 0.38), qSz * 1.3, qSz, bpal.fg, 700, 'start', `font-family="${qFont}" font-style="italic"`));
      if (author || role) {
        parts.push(`<rect x="${(ix + 10 * s).toFixed(1)}" y="${(iy + ih - 44 * s).toFixed(1)}" width="${(44 * s).toFixed(1)}" height="${(4 * s).toFixed(1)}" rx="2" fill="${esc(bpal.accent)}"/>`);
        parts.push(`<text x="${(ix + 64 * s).toFixed(1)}" y="${(iy + ih - 37 * s).toFixed(1)}" font-size="${Math.max(14, 18 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" font-family="${lFont}">${esc(author)}${role ? ` · ${esc(role)}` : ''}</text>`);
      }
    }
  } else if (block.type === 'callout_banner') {
    const tag = str(d.tag);
    const title = str(d.title);
    const body = str(d.body);
    let tx = ix;
    let tw = iw;
    if (block.variant === 'left-stripe') {
      parts.push(`<rect x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" width="${Math.max(5, 8 * s).toFixed(1)}" height="${ih.toFixed(1)}" rx="3" fill="${esc(bpal.accent)}"/>`);
      tx = ix + 22 * s;
      tw = Math.max(40, iw - 22 * s);
    } else if (block.variant === 'ticket-notch') {
      parts.push(`<rect x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" width="${iw.toFixed(1)}" height="${ih.toFixed(1)}" rx="8" fill="none" stroke="${esc(bpal.accent)}" stroke-opacity="0.55" stroke-width="1.6" stroke-dasharray="6 5"/>`);
      tx = ix + 14 * s;
      tw = Math.max(40, iw - 28 * s);
    }
    let cy = iy + 6 * s;
    if (tag) {
      const bz = Math.max(11, 14 * s);
      const bw = Math.min(tw * 0.6, tag.length * bz * 0.72 + 20 * s);
      const pillBg = block.variant === 'full-solid' ? bpal.fg : bpal.accent;
      parts.push(`<rect x="${tx.toFixed(1)}" y="${cy.toFixed(1)}" width="${bw.toFixed(1)}" height="${(bz * 1.65).toFixed(1)}" rx="${(bz * 0.8).toFixed(1)}" fill="${esc(pillBg)}"/>`);
      parts.push(`<text x="${(tx + bw / 2).toFixed(1)}" y="${(cy + bz * 1.16).toFixed(1)}" font-size="${bz.toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(pillBg))}" text-anchor="middle" letter-spacing="1.2" font-family="${lFont}">${esc(tag.toUpperCase())}</text>`);
      cy += bz * 1.65 + 12 * s;
    }
    const tz = Math.max(16, Math.min(24 * s, ih * 0.3));
    const tLines = wrapLines(title, Math.max(14, tw / (tz * 0.56)), 2);
    parts.push(tspans(tLines, tx, cy + tz * 0.8, tz * 1.18, tz, bpal.fg, 900, 'start', `font-family="${tFont}"`));
    cy += tLines.length * tz * 1.18 + 6 * s;
    if (body && cy < iy + ih - 8 * s) {
      const bz = Math.max(13, Math.min(18 * s, ih * 0.2));
      const bl = wrapLines(body, Math.max(18, tw / (bz * 0.53)), 2);
      parts.push(tspans(bl, tx, cy + bz * 0.78, bz * 1.26, bz, bpal.body, 500));
    }
  } else if (block.type === 'rich_bullets' || block.type === 'glossary_rows') {
    const heading = str(d.heading);
    const items = asItems(d.items).slice(0, 6);
    let cy = iy;
    if (heading) {
      const hz = Math.max(14, 19 * s);
      cy += hz * 0.9;
      parts.push(`<text x="${ix.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${hz.toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" letter-spacing="1.5" font-family="${lFont}">${esc(heading.toUpperCase())}</text>`);
      cy += 14 * s;
    }
    const remH = Math.max(40, iy + ih - cy);
    const rowH = remH / Math.max(1, items.length);
    const v = block.variant;
    items.forEach((it, idx) => {
      const ry = cy + idx * rowH;
      const col = idx % 2 === 0 ? bpal.accent : bpal.secondary;
      if (idx > 0 && (v === 'hairline-ledger' || v === 'dict-headword' || v === 'two-col-ledger')) {
        parts.push(`<line x1="${ix.toFixed(1)}" y1="${ry.toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${ry.toFixed(1)}" stroke="${esc(bpal.border || tokens.palette.hairline)}" stroke-width="1.3"/>`);
      }
      const midY = ry + rowH * 0.48;
      if (block.type === 'glossary_rows' && v === 'two-col-ledger') {
        const lw = iw * 0.3;
        parts.push(`<text x="${ix.toFixed(1)}" y="${(midY - 2 * s).toFixed(1)}" font-size="${Math.max(15, 21 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" font-family="${tFont}">${esc(it.code)}</text>`);
        parts.push(`<text x="${(ix + lw).toFixed(1)}" y="${(midY - 6 * s).toFixed(1)}" font-size="${Math.max(14, 19 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(it.title)}</text>`);
        const bl = wrapLines(it.body, Math.max(14, (iw - lw) / (16 * s * 0.54)), 2);
        parts.push(tspans(bl, ix + lw, midY + 18 * s, 21 * s, Math.max(12, 16 * s), bpal.body, 500));
      } else if (v === 'tab-cards') {
        const ch = Math.max(24, rowH - 8 * s);
        parts.push(`<rect x="${ix.toFixed(1)}" y="${(ry + 2 * s).toFixed(1)}" width="${iw.toFixed(1)}" height="${ch.toFixed(1)}" rx="10" fill="${esc(softTrackColor(bpal, tokens))}" fill-opacity="0.5"/>`);
        parts.push(`<rect x="${ix.toFixed(1)}" y="${(ry + 2 * s).toFixed(1)}" width="${Math.max(58 * s, 54).toFixed(1)}" height="${ch.toFixed(1)}" rx="10" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(ix + Math.max(58 * s, 54) / 2).toFixed(1)}" y="${(ry + 2 * s + ch / 2).toFixed(1)}" font-size="${Math.max(13, 16 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(col))}" text-anchor="middle" dominant-baseline="middle" font-family="${lFont}">${esc(it.code)}</text>`);
        const tx = ix + Math.max(58 * s, 54) + 16 * s;
        parts.push(`<text x="${tx.toFixed(1)}" y="${(ry + ch * 0.42).toFixed(1)}" font-size="${Math.max(14, 19 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(it.title)}</text>`);
        const bl = wrapLines(it.body, Math.max(14, (iw - 84 * s) / (15 * s * 0.54)), 1);
        parts.push(tspans(bl, tx, ry + ch * 0.78, 19 * s, Math.max(12, 15 * s), bpal.body, 500));
      } else {
        let tx = ix;
        if (v === 'numbered-circles') {
          const r = Math.min(20 * s, rowH * 0.3);
          parts.push(`<circle cx="${(ix + r).toFixed(1)}" cy="${midY.toFixed(1)}" r="${r.toFixed(1)}" fill="${esc(col)}"/>`);
          parts.push(`<text x="${(ix + r).toFixed(1)}" y="${midY.toFixed(1)}" font-size="${Math.max(11, r * 0.92).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(col))}" text-anchor="middle" dominant-baseline="middle" font-family="${lFont}">${esc(it.code)}</text>`);
          tx = ix + r * 2 + 16 * s;
        } else if (v === 'accent-dots') {
          const r = Math.max(5, 7 * s);
          parts.push(`<circle cx="${(ix + r).toFixed(1)}" cy="${(ry + rowH * 0.36).toFixed(1)}" r="${r.toFixed(1)}" fill="${esc(col)}"/>`);
          tx = ix + r * 2 + 14 * s;
        } else if (v === 'left-bar-rows') {
          parts.push(`<rect x="${ix.toFixed(1)}" y="${(ry + 8 * s).toFixed(1)}" width="${(6 * s).toFixed(1)}" height="${Math.max(16, rowH - 16 * s).toFixed(1)}" rx="3" fill="${esc(col)}"/>`);
          tx = ix + 18 * s;
        } else if (v === 'icon-prefix' || v === 'dict-headword') {
          const pw = Math.max(46 * s, it.code.length * 10 * s + 18 * s);
          parts.push(`<rect x="${ix.toFixed(1)}" y="${(ry + 10 * s).toFixed(1)}" width="${pw.toFixed(1)}" height="${Math.min(28 * s, rowH * 0.52).toFixed(1)}" rx="6" fill="${esc(mixColor(col, bpal.bg || tokens.palette.canvasBg, 0.82))}"/>`);
          parts.push(`<text x="${(ix + pw / 2).toFixed(1)}" y="${(ry + 10 * s + Math.min(28 * s, rowH * 0.52) / 2).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" text-anchor="middle" dominant-baseline="middle" font-family="${lFont}">${esc(it.code)}</text>`);
          tx = ix + pw + 14 * s;
        } else {
          parts.push(`<text x="${ix.toFixed(1)}" y="${(ry + rowH * 0.44).toFixed(1)}" font-size="${Math.max(16, 26 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" font-family="${lFont}">${esc(it.code)}</text>`);
          tx = ix + 56 * s;
        }
        const availW = Math.max(40, ix + iw - tx);
        const tz = Math.max(15, Math.min(22 * s, rowH * 0.34));
        const bz = Math.max(13, Math.min(18 * s, rowH * 0.25));
        parts.push(`<text x="${tx.toFixed(1)}" y="${(ry + Math.max(tz + 4 * s, rowH * 0.38)).toFixed(1)}" font-size="${tz.toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(it.title)}</text>`);
        if (it.body) {
          const bl = wrapLines(it.body, Math.max(16, availW / (bz * 0.52)), 2);
          parts.push(tspans(bl, tx, ry + Math.max(tz + 4 * s, rowH * 0.38) + bz * 1.25, bz * 1.22, bz, bpal.body, 500));
        }
      }
    });
  } else if (block.type === 'source_strip') {
    const label = str(d.label, 'SOURCES');
    const sources = asStrings(d.sources, ['Primary Sources']);
    const cy = iy + ih / 2;
    if (block.variant === 'pill-citations') {
      const fz = Math.max(11, Math.min(14 * s, ih * 0.36));
      let px = ix;
      parts.push(`<text x="${px.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${fz.toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" dominant-baseline="middle" letter-spacing="1.2" font-family="${lFont}">${esc(label.toUpperCase())}</text>`);
      px += label.length * fz * 0.72 + 16 * s;
      sources.slice(0, 4).forEach((src) => {
        const text = src.length > 26 ? `${src.slice(0, 24)}…` : src;
        const pw = text.length * fz * 0.58 + 20 * s;
        if (px + pw > ix + iw) return;
        const ph = Math.min(ih * 0.76, fz * 2.1);
        parts.push(`<rect x="${px.toFixed(1)}" y="${(cy - ph / 2).toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="${(ph / 2).toFixed(1)}" fill="${esc(softTrackColor(bpal, tokens))}"/>`);
        parts.push(`<text x="${(px + pw / 2).toFixed(1)}" y="${cy.toFixed(1)}" font-size="${(fz * 0.92).toFixed(1)}" font-weight="700" fill="${esc(bpal.body)}" text-anchor="middle" dominant-baseline="middle">${esc(text)}</text>`);
        px += pw + 8 * s;
      });
    } else {
      if (block.variant === 'ruled-footer') {
        parts.push(`<line x1="${ix.toFixed(1)}" y1="${(iy + 2).toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${(iy + 2).toFixed(1)}" stroke="${esc(bpal.border || tokens.palette.hairline)}" stroke-width="1.3"/>`);
      }
      const fz = Math.max(11, Math.min(15 * s, ih * 0.36));
      const full = `${label}: ${sources.join(' · ')}`;
      const lines = wrapLines(full, Math.max(22, iw / (fz * 0.53)), 2);
      parts.push(tspans(lines, ix, cy + (lines.length === 1 ? 4 * s : -4 * s), fz * 1.25, fz, bpal.muted, 600, 'start', `font-family="${lFont}"`));
    }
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

  return `<defs>${shell.defs}</defs>${shell.svg}<g clip-path="url(#${ctx.clipId})">${parts.join('')}</g>`;
}
