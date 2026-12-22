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
      const ez = Math.max(16, Math.min(20 * s, iw * 0.032));
      if (v === 'badge-kicker') {
        const bw = Math.min(iw * 0.85, Math.max(120 * s, eyebrow.length * ez * 0.72 + 32 * s));
        const bx = isCenter ? ix + (iw - bw) / 2 : ix;
        const bh = ez * 1.75;
        parts.push(`<rect x="${bx.toFixed(1)}" y="${curY.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${(bh / 2).toFixed(1)}" fill="${esc(bpal.accent)}"/>`);
        parts.push(`<text x="${(bx + bw / 2).toFixed(1)}" y="${(curY + bh * 0.66).toFixed(1)}" font-size="${ez.toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(bpal.accent))}" text-anchor="middle" letter-spacing="1.4" font-family="${lFont}">${esc(eyebrow.toUpperCase())}</text>`);
        curY += bh + 14 * s;
      } else {
        curY += ez * 0.92;
        parts.push(`<text x="${tx.toFixed(1)}" y="${curY.toFixed(1)}" font-size="${ez.toFixed(1)}" font-weight="800" fill="${esc(bpal.accent)}" text-anchor="${anchor}" letter-spacing="1.8" font-family="${lFont}">${esc(eyebrow.toUpperCase())}</text>`);
        curY += 10 * s;
        if (v === 'split-rule') {
          parts.push(`<line x1="${ix.toFixed(1)}" y1="${curY.toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${curY.toFixed(1)}" stroke="${esc(bpal.fg)}" stroke-opacity="0.25" stroke-width="2"/>`);
          parts.push(`<rect x="${ix.toFixed(1)}" y="${(curY - 1.5 * s).toFixed(1)}" width="${(72 * s).toFixed(1)}" height="${(4 * s).toFixed(1)}" rx="2" fill="${esc(bpal.accent)}"/>`);
          curY += 14 * s;
        }
      }
    }

    const remH = Math.max(44, iy + ih - curY - (subtitle ? ih * 0.25 : 0));
    const maxTitleSz = Math.min(54 * s, iw * 0.088, remH * 0.72);
    const titleSz = Math.max(24, maxTitleSz);
    const maxLines = ih > 165 * s ? 3 : 2;
    const tLines = wrapLines(title, Math.max(12, iw / (titleSz * 0.54)), maxLines);
    const lh = titleSz * 1.1;
    const topTitleY = curY + titleSz * 0.88;

    if (v === 'highlight-marker') {
      const bw = Math.min(10 * s, 8);
      parts.push(`<rect x="${ix.toFixed(1)}" y="${(curY + 4 * s).toFixed(1)}" width="${bw.toFixed(1)}" height="${(tLines.length * lh).toFixed(1)}" rx="3" fill="${esc(bpal.accent)}"/>`);
      parts.push(tspans(tLines, ix + bw + 16 * s, topTitleY, lh, titleSz, bpal.fg, 900, 'start', `font-family="${tFont}"`));
    } else {
      parts.push(tspans(tLines, tx, topTitleY, lh, titleSz, bpal.fg, 900, anchor, `font-family="${tFont}"`));
    }
    curY = topTitleY + Math.max(0, tLines.length - 1) * lh + Math.max(14, 18 * s);

    if (subtitle && curY < iy + ih - 8 * s) {
      const subSz = Math.max(17, Math.min(25 * s, iw * 0.042));
      const sLines = wrapLines(subtitle, Math.max(18, iw / (subSz * 0.5)), 2);
      parts.push(tspans(sLines, tx, curY + subSz * 0.65, subSz * 1.28, subSz, bpal.body, 500, anchor));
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
      parts.push(`<rect x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" width="${Math.max(6, 9 * s).toFixed(1)}" height="${ih.toFixed(1)}" rx="4.5" fill="${esc(bpal.accent)}"/>`);
      tx = ix + 24 * s;
      tw = Math.max(40, iw - 24 * s);
    } else if (block.variant === 'ticket-notch') {
      parts.push(`<rect x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" width="${iw.toFixed(1)}" height="${ih.toFixed(1)}" rx="10" fill="none" stroke="${esc(bpal.accent)}" stroke-opacity="0.55" stroke-width="1.6" stroke-dasharray="6 5"/>`);
      tx = ix + 18 * s;
      tw = Math.max(40, iw - 36 * s);
    }
    const tz = Math.max(20, Math.min(29 * s, ih * 0.25));
    const tLines = wrapLines(title, Math.max(14, tw / (tz * 0.54)), 2);
    const bz = Math.max(16, Math.min(22 * s, ih * 0.17));
    const bl = body ? wrapLines(body, Math.max(18, tw / (bz * 0.5)), 2) : [];
    const tagH = tag ? 24 * s + 12 * s : 0;
    const totalH = tagH + tLines.length * tz * 1.18 + (bl.length ? 8 * s + bl.length * bz * 1.32 : 0);
    let cy = iy + Math.max(0, (ih - totalH) * 0.48);

    if (tag) {
      const fzTag = Math.max(13, 15.5 * s);
      const bw = Math.min(tw * 0.65, tag.length * fzTag * 0.72 + 24 * s);
      const pillBg = block.variant === 'full-solid' ? bpal.fg : bpal.accent;
      parts.push(`<rect x="${tx.toFixed(1)}" y="${cy.toFixed(1)}" width="${bw.toFixed(1)}" height="${(26 * s).toFixed(1)}" rx="13" fill="${esc(pillBg)}"/>`);
      parts.push(`<text x="${(tx + bw / 2).toFixed(1)}" y="${(cy + 13.5 * s).toFixed(1)}" font-size="${fzTag.toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(pillBg))}" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.2" font-family="${lFont}">${esc(tag.toUpperCase())}</text>`);
      cy += 36 * s;
    }
    parts.push(tspans(tLines, tx, cy + tz * 0.8, tz * 1.18, tz, bpal.fg, 900, 'start', `font-family="${tFont}"`));
    cy += tLines.length * tz * 1.18 + 8 * s;
    if (bl.length) {
      parts.push(tspans(bl, tx, cy + bz * 0.8, bz * 1.32, bz, bpal.body, 500));
    }
  } else if (block.type === 'rich_bullets' || block.type === 'glossary_rows') {
    const heading = str(d.heading);
    const footerNote = str(d.footerNote);
    const items = asItems(d.items).slice(0, 6);
    let cy = iy;
    if (heading) {
      const hz = Math.max(16, 20 * s);
      cy += hz * 0.9;
      parts.push(`<text x="${ix.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${hz.toFixed(1)}" font-weight="800" fill="${esc(bpal.accent)}" letter-spacing="1.4" font-family="${lFont}">${esc(heading.toUpperCase())}</text>`);
      cy += 18 * s;
    }
    const fNoteH = footerNote ? 66 * s : 0;
    const remH = Math.max(60, iy + ih - cy - fNoteH);
    const rowH = remH / Math.max(1, items.length);
    const v = block.variant;
    items.forEach((it, idx) => {
      const ry = cy + idx * rowH;
      const col = idx % 3 === 0 ? bpal.accent : idx % 3 === 1 ? bpal.fg : bpal.secondary;
      if (idx > 0 && (v === 'hairline-ledger' || v === 'dict-headword' || v === 'two-col-ledger')) {
        parts.push(`<line x1="${ix.toFixed(1)}" y1="${ry.toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${ry.toFixed(1)}" stroke="${esc(bpal.border || tokens.palette.hairline)}" stroke-width="1.3"/>`);
      }
      const midY = ry + rowH * 0.42;
      if (block.type === 'glossary_rows' && v === 'two-col-ledger') {
        const lw = iw * 0.3;
        parts.push(`<text x="${ix.toFixed(1)}" y="${(midY - 2 * s).toFixed(1)}" font-size="${Math.max(17, 22 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" font-family="${tFont}">${esc(it.code)}</text>`);
        parts.push(`<text x="${(ix + lw).toFixed(1)}" y="${(midY - 6 * s).toFixed(1)}" font-size="${Math.max(17, 21 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(it.title)}</text>`);
        const bl = wrapLines(it.body, Math.max(14, (iw - lw) / (18 * s * 0.51)), 2);
        parts.push(tspans(bl, ix + lw, midY + 20 * s, 23 * s, Math.max(15, 18 * s), bpal.body, 500));
      } else if (v === 'tab-cards') {
        const ch = Math.max(30, rowH - 10 * s);
        parts.push(`<rect x="${ix.toFixed(1)}" y="${(ry + 3 * s).toFixed(1)}" width="${iw.toFixed(1)}" height="${ch.toFixed(1)}" rx="12" fill="${esc(softTrackColor(bpal, tokens))}" fill-opacity="0.5"/>`);
        parts.push(`<rect x="${ix.toFixed(1)}" y="${(ry + 3 * s).toFixed(1)}" width="${Math.max(62 * s, 56).toFixed(1)}" height="${ch.toFixed(1)}" rx="12" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(ix + Math.max(62 * s, 56) / 2).toFixed(1)}" y="${(ry + 3 * s + ch / 2).toFixed(1)}" font-size="${Math.max(15, 18 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(col))}" text-anchor="middle" dominant-baseline="middle" font-family="${lFont}">${esc(it.code)}</text>`);
        const tx = ix + Math.max(62 * s, 56) + 18 * s;
        parts.push(`<text x="${tx.toFixed(1)}" y="${(ry + ch * 0.42).toFixed(1)}" font-size="${Math.max(17, 21 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(it.title)}</text>`);
        const bl = wrapLines(it.body, Math.max(14, (iw - 90 * s) / (17 * s * 0.52)), 1);
        parts.push(tspans(bl, tx, ry + ch * 0.78, 22 * s, Math.max(14, 17 * s), bpal.body, 500));
      } else {
        let tx = ix;
        if (v === 'numbered-circles') {
          const r = Math.min(20 * s, Math.max(15 * s, rowH * 0.2));
          const cCol = idx === 0 ? bpal.accent : idx === 1 ? bpal.fg : idx === 2 ? bpal.secondary : mixColor(bpal.fg, '#475569', 0.2);
          parts.push(`<circle cx="${(ix + r).toFixed(1)}" cy="${(ry + r + 4 * s).toFixed(1)}" r="${r.toFixed(1)}" fill="${esc(cCol)}"/>`);
          parts.push(`<text x="${(ix + r).toFixed(1)}" y="${(ry + r + 5 * s).toFixed(1)}" font-size="${Math.max(14, r * 0.96).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(cCol))}" text-anchor="middle" dominant-baseline="middle" font-family="${lFont}">${esc(it.code.replace(/^0(?=\d$)/, ''))}</text>`);
          tx = ix + r * 2 + 18 * s;
        } else if (v === 'accent-dots') {
          const r = Math.max(5.5, 7.5 * s);
          parts.push(`<circle cx="${(ix + r).toFixed(1)}" cy="${(ry + 18 * s).toFixed(1)}" r="${r.toFixed(1)}" fill="${esc(col)}"/>`);
          tx = ix + r * 2 + 16 * s;
        } else if (v === 'left-bar-rows') {
          parts.push(`<rect x="${ix.toFixed(1)}" y="${(ry + 6 * s).toFixed(1)}" width="${(6 * s).toFixed(1)}" height="${Math.max(22, rowH - 22 * s).toFixed(1)}" rx="3" fill="${esc(col)}"/>`);
          tx = ix + 18 * s;
        } else if (v === 'icon-prefix' || v === 'dict-headword') {
          const pw = Math.max(48 * s, it.code.length * 11 * s + 20 * s);
          parts.push(`<rect x="${ix.toFixed(1)}" y="${(ry + 6 * s).toFixed(1)}" width="${pw.toFixed(1)}" height="${Math.min(32 * s, rowH * 0.5).toFixed(1)}" rx="7" fill="${esc(mixColor(col, bpal.bg || tokens.palette.canvasBg, 0.84))}"/>`);
          parts.push(`<text x="${(ix + pw / 2).toFixed(1)}" y="${(ry + 6 * s + Math.min(32 * s, rowH * 0.5) / 2).toFixed(1)}" font-size="${Math.max(13, 15 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" text-anchor="middle" dominant-baseline="middle" font-family="${lFont}">${esc(it.code)}</text>`);
          tx = ix + pw + 16 * s;
        } else {
          parts.push(`<text x="${ix.toFixed(1)}" y="${(ry + 28 * s).toFixed(1)}" font-size="${Math.max(18, 26 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" font-family="${lFont}">${esc(it.code)}</text>`);
          tx = ix + 56 * s;
        }
        const availW = Math.max(40, ix + iw - tx);
        const tz = Math.max(19, Math.min(24 * s, rowH * 0.28));
        const bz = Math.max(16, Math.min(20 * s, rowH * 0.22));
        parts.push(`<text x="${tx.toFixed(1)}" y="${(ry + tz * 1.15).toFixed(1)}" font-size="${tz.toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(it.title)}</text>`);
        if (it.body) {
          const bl = wrapLines(it.body, Math.max(16, availW / (bz * 0.5)), 2);
          parts.push(tspans(bl, tx, ry + tz * 1.15 + bz * 1.42, bz * 1.28, bz, bpal.body, 500));
        }
      }
    });
    if (footerNote) {
      const fy = iy + ih - fNoteH + 10 * s;
      parts.push(`<line x1="${ix.toFixed(1)}" y1="${fy.toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${fy.toFixed(1)}" stroke="${esc(bpal.border || tokens.palette.hairline)}" stroke-width="1.3"/>`);
      const fnLines = wrapLines(footerNote, Math.max(20, iw / (17 * s * 0.5)), 2);
      parts.push(tspans(fnLines, ix, fy + 26 * s, 23 * s, Math.max(15, 17.5 * s), bpal.muted, 500));
    }
  } else if (block.type === 'source_strip') {
    const label = str(d.label, 'SOURCES');
    const sources = asStrings(d.sources, ['Primary Sources']);
    const subnote = str(d.subnote);
    const cta = str(d.cta);
    if (block.variant === 'pill-citations') {
      const cy = iy + ih / 2;
      const fz = Math.max(14, Math.min(16 * s, ih * 0.34));
      let px = ix;
      parts.push(`<text x="${px.toFixed(1)}" y="${cy.toFixed(1)}" font-size="${fz.toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" dominant-baseline="middle" letter-spacing="1.2" font-family="${lFont}">${esc(label.toUpperCase())}</text>`);
      px += label.length * fz * 0.72 + 18 * s;
      sources.slice(0, 4).forEach((src) => {
        const text = src.length > 28 ? `${src.slice(0, 26)}…` : src;
        const pw = text.length * fz * 0.58 + 24 * s;
        if (px + pw > ix + iw) return;
        const ph = Math.min(ih * 0.76, fz * 2.2);
        parts.push(`<rect x="${px.toFixed(1)}" y="${(cy - ph / 2).toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="${(ph / 2).toFixed(1)}" fill="${esc(softTrackColor(bpal, tokens))}"/>`);
        parts.push(`<text x="${(px + pw / 2).toFixed(1)}" y="${cy.toFixed(1)}" font-size="${(fz * 0.94).toFixed(1)}" font-weight="700" fill="${esc(bpal.body)}" text-anchor="middle" dominant-baseline="middle">${esc(text)}</text>`);
        px += pw + 10 * s;
      });
    } else if (subnote || cta) {
      // Rich editorial source block matching reference Slide 1 bottom card
      const rows = (subnote ? 1 : 0) + (cta ? 1 : 0) + 1;
      const fz = Math.max(16, Math.min(19.5 * s, ih / (rows * 1.9)));
      const gap = Math.max(24 * s, fz * 1.55);
      const totalH = (rows - 1) * gap + fz;
      let ry = iy + Math.max(fz * 0.85, (ih - totalH) * 0.5 + fz * 0.72);
      parts.push(`<text x="${ix.toFixed(1)}" y="${ry.toFixed(1)}" font-size="${fz.toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" font-family="${lFont}">${esc(`${label}: ${sources.join('; ')}`)}</text>`);
      if (subnote) {
        ry += gap;
        parts.push(`<text x="${ix.toFixed(1)}" y="${ry.toFixed(1)}" font-size="${(fz * 0.94).toFixed(1)}" font-weight="500" fill="${esc(bpal.muted)}" font-family="${lFont}">${esc(subnote)}</text>`);
      }
      if (cta) {
        ry += gap;
        parts.push(`<text x="${ix.toFixed(1)}" y="${ry.toFixed(1)}" font-size="${(fz * 0.98).toFixed(1)}" font-weight="800" fill="${esc(bpal.accent)}" font-family="${lFont}">${esc(cta)}</text>`);
      }
    } else {
      const cy = iy + ih / 2;
      if (block.variant === 'ruled-footer') {
        parts.push(`<line x1="${ix.toFixed(1)}" y1="${(iy + 2).toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${(iy + 2).toFixed(1)}" stroke="${esc(bpal.border || tokens.palette.hairline)}" stroke-width="1.3"/>`);
      }
      const fz = Math.max(14, Math.min(18 * s, ih * 0.36));
      const full = `${label}: ${sources.join(' · ')}`;
      const lines = wrapLines(full, Math.max(22, iw / (fz * 0.52)), 2);
      parts.push(tspans(lines, ix, cy + (lines.length === 1 ? 5 * s : -5 * s), fz * 1.25, fz, bpal.muted, 700, 'start', `font-family="${lFont}"`));
    }
  }

  // 7. CLEAN EDITORIAL DATA TABLE
  else if (block.type === 'data_table') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s, str(d.subtitle));
    parts.push(hd.svg);
    const cols = asStrings(d.columns, ['Metric', 'Before', 'Now', 'Shift']).slice(0, 4);
    const items = asItems(d.items).slice(0, 6);
    const remH = Math.max(90, iy + ih - hd.nextY);
    const headH = Math.min(54 * s, remH * 0.2);
    const rh = Math.max(46, (remH - headH) / Math.max(1, items.length));
    const cw = iw / Math.max(1, cols.length);
    const firstW = cols.length === 4 ? iw * 0.32 : cw;
    const otherW = cols.length === 4 ? (iw - firstW) / 3 : cw;
    const colX = (i: number) => (i === 0 ? ix + 18 * s : ix + firstW + (i - 1) * otherW + otherW / 2);

    parts.push(`<rect x="${ix.toFixed(1)}" y="${hd.nextY.toFixed(1)}" width="${iw.toFixed(1)}" height="${headH.toFixed(1)}" rx="10" fill="${esc(bpal.fg)}"/>`);
    cols.forEach((c, i) => {
      parts.push(`<text x="${colX(i).toFixed(1)}" y="${(hd.nextY + headH * 0.53).toFixed(1)}" font-size="${Math.max(15, 17.5 * s).toFixed(1)}" font-weight="800" fill="${esc(autoInkFor(bpal.fg))}" text-anchor="${i === 0 ? 'start' : 'middle'}" dominant-baseline="middle" letter-spacing="1.0" font-family="${lFont}">${esc(c.toUpperCase())}</text>`);
    });

    items.forEach((it, r) => {
      const ry = hd.nextY + headH + r * rh;
      if (v === 'striped-cards' || (v !== 'ledger-ruled' && r % 2 === 0)) {
        parts.push(`<rect x="${ix.toFixed(1)}" y="${(ry + 4 * s).toFixed(1)}" width="${iw.toFixed(1)}" height="${Math.max(30, rh - 8 * s).toFixed(1)}" rx="10" fill="${esc(track)}" fill-opacity="0.48"/>`);
      } else {
        parts.push(`<line x1="${ix.toFixed(1)}" y1="${(ry + rh).toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${(ry + rh).toFixed(1)}" stroke="${esc(bpal.border || tokens.palette.hairline)}" stroke-width="1.3"/>`);
      }
      const vals = [it.title, ...it.body.split('|').map((x) => x.trim())];
      cols.forEach((_, c) => {
        const val = vals[c] || (c === cols.length - 1 ? it.code : '—');
        const isLast = c === cols.length - 1;
        const cx = colX(c);
        if (isLast) {
          const pw = Math.min(otherW - 14 * s, Math.max(96 * s, val.length * 10.5 * s + 26 * s));
          const ph = Math.min(38 * s, rh * 0.52);
          parts.push(`<rect x="${(cx - pw / 2).toFixed(1)}" y="${(ry + rh / 2 - ph / 2).toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="${(ph / 2).toFixed(1)}" fill="${esc(mixColor(bpal.accent, refBg, 0.86))}"/>`);
          parts.push(`<text x="${cx.toFixed(1)}" y="${(ry + rh * 0.52).toFixed(1)}" font-size="${Math.max(15, 18.5 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" text-anchor="middle" dominant-baseline="middle" font-family="${lFont}">${esc(val.slice(0, 16))}</text>`);
        } else {
          parts.push(`<text x="${cx.toFixed(1)}" y="${(ry + rh * 0.52).toFixed(1)}" font-size="${Math.max(17, (c === 0 ? 21 : 20) * s).toFixed(1)}" font-weight="${c === 0 ? '800' : '600'}" fill="${esc(c === 0 ? bpal.fg : bpal.body)}" text-anchor="${c === 0 ? 'start' : 'middle'}" dominant-baseline="middle" font-family="${c === 0 ? tFont : lFont}">${esc(val.slice(0, 22))}</text>`);
        }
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
        const pw = Math.max(60, cw - 12 * s);
        const ph = Math.min(54 * s, Math.max(40 * s, ih * 0.65));
        parts.push(`<rect x="${bx.toFixed(1)}" y="${(cy - ph / 2).toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="${(ph / 2).toFixed(1)}" fill="${esc(mixColor(col, refBg, 0.86))}" stroke="${esc(col)}" stroke-opacity="0.3" stroke-width="1.2"/>`);
        parts.push(`<circle cx="${(bx + 22 * s).toFixed(1)}" cy="${cy.toFixed(1)}" r="${(7 * s).toFixed(1)}" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(bx + 38 * s).toFixed(1)}" y="${(cy + 1 * s).toFixed(1)}" font-size="${Math.max(15, 17.5 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" dominant-baseline="middle">${esc(it.title.slice(0, 20))}</text>`);
      } else if (v === 'numbered-notes') {
        parts.push(`<text x="${bx.toFixed(1)}" y="${(cy - 8 * s).toFixed(1)}" font-size="${Math.max(15, 17 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" font-family="${lFont}">${esc(it.code)} · ${esc(it.title)}</text>`);
        parts.push(`<text x="${bx.toFixed(1)}" y="${(cy + 16 * s).toFixed(1)}" font-size="${Math.max(13, 15.5 * s).toFixed(1)}" fill="${esc(bpal.muted)}">${esc(it.body.slice(0, 28))}</text>`);
      } else {
        parts.push(`<rect x="${bx.toFixed(1)}" y="${(cy - 9 * s).toFixed(1)}" width="${(18 * s).toFixed(1)}" height="${(18 * s).toFixed(1)}" rx="5" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(bx + 26 * s).toFixed(1)}" y="${(cy + 1 * s).toFixed(1)}" font-size="${Math.max(15, 17.5 * s).toFixed(1)}" font-weight="700" fill="${esc(bpal.fg)}" dominant-baseline="middle">${esc(it.title.slice(0, 22))}</text>`);
      }
    });
  }

  // 9. MINI CARD STACK (3 crisp stacked editorial insight cards)
  else if (block.type === 'mini_card_stack') {
    const items = asItems(d.items).slice(0, 4);
    const n = Math.max(1, items.length);
    const gap = Math.max(12, 16 * s);
    const ch = (ih - gap * (n - 1)) / n;
    const isStripe = v === 'left-accent';
    items.forEach((it, i) => {
      const cy = iy + i * (ch + gap);
      const col = bpal.series[i % bpal.series.length];
      if (!tokens.isDark) {
        parts.push(`<rect x="${ix.toFixed(1)}" y="${(cy + 4 * s).toFixed(1)}" width="${iw.toFixed(1)}" height="${ch.toFixed(1)}" rx="${(18 * s).toFixed(1)}" fill="#0F172A" fill-opacity="0.045"/>`);
        parts.push(`<rect x="${ix.toFixed(1)}" y="${(cy + 2 * s).toFixed(1)}" width="${iw.toFixed(1)}" height="${ch.toFixed(1)}" rx="${(18 * s).toFixed(1)}" fill="#0F172A" fill-opacity="0.03"/>`);
      }
      parts.push(`<rect x="${ix.toFixed(1)}" y="${cy.toFixed(1)}" width="${iw.toFixed(1)}" height="${ch.toFixed(1)}" rx="${(18 * s).toFixed(1)}" fill="${esc(tokens.isDark ? tokens.palette.surfaceBg : '#FFFFFF')}" stroke="${esc(tokens.palette.surfaceBorder)}" stroke-width="1.3"/>`);
      if (isStripe) {
        parts.push(`<rect x="${ix.toFixed(1)}" y="${cy.toFixed(1)}" width="${(7 * s).toFixed(1)}" height="${ch.toFixed(1)}" rx="3.5" fill="${esc(col)}"/>`);
      }
      const px = ix + (isStripe ? 26 * s : 24 * s);
      const pw = iw - (isStripe ? 46 * s : 44 * s);
      const kz = Math.max(14, 17 * s);
      const bz = Math.max(19, Math.min(23 * s, ch * 0.19));
      const bLines = wrapLines(it.body, Math.max(12, pw / (bz * 0.52)), 3);
      const stackH = kz + 14 * s + bLines.length * bz * 1.28;
      const topY = cy + Math.max(18 * s, (ch - stackH) * 0.5);
      parts.push(`<text x="${px.toFixed(1)}" y="${(topY + kz * 0.85).toFixed(1)}" font-size="${kz.toFixed(1)}" font-weight="800" fill="${esc(bpal.accent)}" letter-spacing="1.2" font-family="${lFont}">${esc(it.title.toUpperCase())}</text>`);
      parts.push(tspans(bLines, px, topY + kz + 14 * s + bz * 0.8, bz * 1.28, bz, bpal.fg, 800, 'start', `font-family="${tFont}"`));
    });
  }

  return `<defs>${shell.defs}</defs>${shell.svg}<g clip-path="url(#${ctx.clipId})">${parts.join('')}</g>`;
}
