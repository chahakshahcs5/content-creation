import { esc, fontFamilyFor, tspans, wrapLines } from '@/lib/studio/svg/primitives';
import { autoInkFor } from '../looks';
import type { BlockRenderCtx } from './helpers';
import { asBars, asItems, asStrings, renderBlockHeading, renderMiniIcon, renderSurfaceShell, softTrackColor, str } from './helpers';

export function renderStructureOrFlairBlock(ctx: BlockRenderCtx): string {
  const { block, tokens, bpal, s } = ctx;
  const shell = renderSurfaceShell(ctx);
  const { ix, iy, iw, ih } = shell;
  const tFont = fontFamilyFor('title', tokens);
  const lFont = fontFamilyFor('label', tokens);
  const d = block.data || {};
  const parts: string[] = [];
  const v = block.variant;

  if (block.type === 'icon_grid') {
    const items = asItems(d.items).slice(0, 6);
    const cols = items.length <= 2 ? items.length : items.length === 3 ? 3 : 2;
    const rows = Math.max(1, Math.ceil(items.length / cols));
    const gap = 12 * s;
    const cw = (iw - gap * (cols - 1)) / cols;
    const ch = (ih - gap * (rows - 1)) / rows;
    items.forEach((it, i) => {
      const bx = ix + (i % cols) * (cw + gap);
      const by = iy + Math.floor(i / cols) * (ch + gap);
      const col = bpal.series[i % bpal.series.length];
      if (block.variant === 'tile-badges') {
        parts.push(`<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="14" fill="${esc(softTrackColor(bpal, tokens))}" fill-opacity="0.5"/>`);
      }
      const r = Math.min(20 * s, ch * 0.28);
      if (block.variant === 'circular-emblems') {
        parts.push(`<circle cx="${(bx + cw / 2).toFixed(1)}" cy="${(by + r + 10 * s).toFixed(1)}" r="${r.toFixed(1)}" fill="${esc(col)}"/>`);
        parts.push(renderMiniIcon(it.code || it.title, bx + cw / 2, by + r + 10 * s, r * 0.9, autoInkFor(col)));
        parts.push(`<text x="${(bx + cw / 2).toFixed(1)}" y="${(by + r * 2 + 28 * s).toFixed(1)}" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" text-anchor="middle" font-family="${tFont}">${esc(it.title)}</text>`);
        parts.push(`<text x="${(bx + cw / 2).toFixed(1)}" y="${(by + r * 2 + 48 * s).toFixed(1)}" font-size="${Math.max(11, 13.5 * s).toFixed(1)}" font-weight="600" fill="${esc(bpal.muted)}" text-anchor="middle">${esc(it.body.slice(0, 26))}</text>`);
      } else {
        parts.push(renderMiniIcon(it.code || it.title, bx + 22 * s, by + ch / 2, r * 0.95, col));
        parts.push(`<text x="${(bx + 52 * s).toFixed(1)}" y="${(by + ch * 0.4).toFixed(1)}" font-size="${Math.max(13, 18 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.fg)}" font-family="${tFont}">${esc(it.title)}</text>`);
        parts.push(`<text x="${(bx + 52 * s).toFixed(1)}" y="${(by + ch * 0.7).toFixed(1)}" font-size="${Math.max(11, 14 * s).toFixed(1)}" font-weight="600" fill="${esc(bpal.muted)}">${esc(it.body.slice(0, 28))}</text>`);
      }
    });
  } else if (block.type === 'badge_row') {
    const tags = asStrings(d.tags, ['TAG ONE', 'TAG TWO']).slice(0, 6);
    const fz = Math.max(11, Math.min(14 * s, ih * 0.34));
    const ph = Math.min(ih * 0.78, fz * 2.25);
    const cy = iy + ih / 2;
    let px = ix;
    tags.forEach((tag, i) => {
      const col = bpal.series[i % bpal.series.length];
      const pw = Math.max(66 * s, tag.length * fz * 0.68 + (block.variant === 'dot-status' ? 34 * s : block.variant === 'skewed-stickers' ? 34 * s : 24 * s));
      if (px + pw > ix + iw) return;
      if (block.variant === 'outline-tags') {
        parts.push(`<rect x="${px.toFixed(1)}" y="${(cy - ph / 2).toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="${(ph / 2).toFixed(1)}" fill="none" stroke="${esc(col)}" stroke-width="2"/>`);
        parts.push(`<text x="${(px + pw / 2).toFixed(1)}" y="${cy.toFixed(1)}" font-size="${fz.toFixed(1)}" font-weight="900" fill="${esc(col)}" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.1" font-family="${lFont}">${esc(tag.toUpperCase())}</text>`);
      } else if (block.variant === 'dot-status') {
        parts.push(`<rect x="${px.toFixed(1)}" y="${(cy - ph / 2).toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="${(ph / 2).toFixed(1)}" fill="${esc(softTrackColor(bpal, tokens))}"/>`);
        parts.push(`<circle cx="${(px + 14 * s).toFixed(1)}" cy="${cy.toFixed(1)}" r="${(4.5 * s).toFixed(1)}" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(px + 24 * s).toFixed(1)}" y="${cy.toFixed(1)}" font-size="${fz.toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" dominant-baseline="middle" letter-spacing="0.9" font-family="${lFont}">${esc(tag.toUpperCase())}</text>`);
      } else if (block.variant === 'skewed-stickers') {
        parts.push(`<g transform="translate(${(px + pw / 2).toFixed(1)} ${cy.toFixed(1)}) skewX(-10)"><rect x="${(-pw / 2).toFixed(1)}" y="${(-ph / 2).toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="6" fill="${esc(col)}"/></g>`);
        parts.push(`<text x="${(px + pw / 2).toFixed(1)}" y="${cy.toFixed(1)}" font-size="${fz.toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(col))}" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.1" font-family="${lFont}">${esc(tag.toUpperCase())}</text>`);
      } else {
        parts.push(`<rect x="${px.toFixed(1)}" y="${(cy - ph / 2).toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="${(ph / 2).toFixed(1)}" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(px + pw / 2).toFixed(1)}" y="${cy.toFixed(1)}" font-size="${fz.toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(col))}" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.1" font-family="${lFont}">${esc(tag.toUpperCase())}</text>`);
      }
      px += pw + 10 * s;
    });
  } else if (block.type === 'rating_meter') {
    const hd = renderBlockHeading(str(d.heading), ix, iy, iw, tokens, bpal, s);
    parts.push(hd.svg);
    const bars = asBars(d.bars).slice(0, 5);
    const rh = Math.max(26, (iy + ih - hd.nextY) / Math.max(1, bars.length));
    bars.forEach((b, i) => {
      const ry = hd.nextY + i * rh;
      const filled = Math.max(1, Math.min(5, Math.round(b.pct / 20)));
      const col = bpal.series[i % bpal.series.length];
      parts.push(`<text x="${ix.toFixed(1)}" y="${(ry + rh / 2).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="800" fill="${esc(bpal.fg)}" dominant-baseline="middle">${esc(b.label)}</text>`);
      const rx = ix + iw - 120 * s;
      if (block.variant === 'numeric-badge') {
        parts.push(`<rect x="${(ix + iw - 68 * s).toFixed(1)}" y="${(ry + rh * 0.22).toFixed(1)}" width="${(68 * s).toFixed(1)}" height="${(rh * 0.56).toFixed(1)}" rx="8" fill="${esc(col)}"/>`);
        parts.push(`<text x="${(ix + iw - 34 * s).toFixed(1)}" y="${(ry + rh / 2).toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="900" fill="${esc(autoInkFor(col))}" text-anchor="middle" dominant-baseline="middle">${esc(b.display)}</text>`);
      } else if (block.variant === 'heat-bar') {
        for (let k = 0; k < 5; k++) {
          parts.push(`<rect x="${(rx + k * 24 * s).toFixed(1)}" y="${(ry + rh / 2 - 7 * s).toFixed(1)}" width="${(20 * s).toFixed(1)}" height="${(14 * s).toFixed(1)}" rx="3" fill="${esc(k < filled ? col : softTrackColor(bpal, tokens))}"/>`);
        }
      } else if (block.variant === 'star-row') {
        for (let k = 0; k < 5; k++) {
          parts.push(`<text x="${(rx + k * 24 * s + 8 * s).toFixed(1)}" y="${(ry + rh / 2).toFixed(1)}" font-size="${Math.max(16, 21 * s).toFixed(1)}" fill="${esc(k < filled ? bpal.gold : softTrackColor(bpal, tokens))}" text-anchor="middle" dominant-baseline="middle">★</text>`);
        }
      } else {
        for (let k = 0; k < 5; k++) {
          parts.push(`<circle cx="${(rx + k * 24 * s + 8 * s).toFixed(1)}" cy="${(ry + rh / 2).toFixed(1)}" r="${Math.max(6, 7.5 * s).toFixed(1)}" fill="${esc(k < filled ? col : softTrackColor(bpal, tokens))}"/>`);
        }
      }
    });
  } else if (block.type === 'divider_rule') {
    const label = str(d.label);
    const midY = iy + ih / 2;
    const v = block.variant;
    if (v === 'double-broadsheet') {
      parts.push(`<line x1="${ix.toFixed(1)}" y1="${(midY - 3).toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${(midY - 3).toFixed(1)}" stroke="${esc(bpal.fg)}" stroke-width="2.4"/>`);
      parts.push(`<line x1="${ix.toFixed(1)}" y1="${(midY + 3).toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${(midY + 3).toFixed(1)}" stroke="${esc(bpal.accent)}" stroke-width="1.2"/>`);
    } else if (v === 'dashed-spec') {
      parts.push(`<line x1="${ix.toFixed(1)}" y1="${midY.toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${midY.toFixed(1)}" stroke="${esc(bpal.accent)}" stroke-width="2" stroke-dasharray="9 6"/>`);
    } else if (v === 'gradient-fade') {
      parts.push(`<rect x="${ix.toFixed(1)}" y="${(midY - 2).toFixed(1)}" width="${(iw * 0.5).toFixed(1)}" height="4" rx="2" fill="${esc(bpal.accent)}"/>`);
      parts.push(`<rect x="${(ix + iw * 0.5).toFixed(1)}" y="${(midY - 2).toFixed(1)}" width="${(iw * 0.5).toFixed(1)}" height="4" rx="2" fill="${esc(bpal.secondary)}"/>`);
    } else if (v === 'dotted-leader') {
      parts.push(`<line x1="${ix.toFixed(1)}" y1="${midY.toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${midY.toFixed(1)}" stroke="${esc(bpal.accent)}" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 11"/>`);
    } else {
      parts.push(`<line x1="${ix.toFixed(1)}" y1="${midY.toFixed(1)}" x2="${(ix + iw).toFixed(1)}" y2="${midY.toFixed(1)}" stroke="${esc(bpal.border || tokens.palette.hairline)}" stroke-width="1.8"/>`);
    }
    if (label) {
      const lw = label.length * 8.5 * s + 24 * s;
      parts.push(`<rect x="${(ix + iw / 2 - lw / 2).toFixed(1)}" y="${(midY - 12 * s).toFixed(1)}" width="${lw.toFixed(1)}" height="${(24 * s).toFixed(1)}" rx="12" fill="${esc(bpal.bg || tokens.palette.canvasBg)}"/>`);
      parts.push(`<text x="${(ix + iw / 2).toFixed(1)}" y="${midY.toFixed(1)}" font-size="${Math.max(10, 12 * s).toFixed(1)}" font-weight="900" fill="${esc(bpal.accent)}" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.4" font-family="${lFont}">${esc(label.toUpperCase())}</text>`);
    }
  } else if (block.type === 'spacer') {
    if (block.variant === 'subtle-grid') {
      const step = Math.max(18, 28 * s);
      for (let gx = ix + step / 2; gx < ix + iw; gx += step) {
        for (let gy = iy + step / 2; gy < iy + ih; gy += step) {
          parts.push(`<circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="1.5" fill="${esc(bpal.muted)}" fill-opacity="0.28"/>`);
        }
      }
    }
  } else if (block.type === 'accent_shape') {
    const v = block.variant;
    if (v === 'corner-rings') {
      const r = Math.min(iw, ih) * 0.42;
      const cx = ix + iw / 2;
      const cy = iy + ih / 2;
      [1, 0.72, 0.44].forEach((f, i) => {
        parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * f).toFixed(1)}" fill="none" stroke="${esc(bpal.series[i])}" stroke-width="${(3.5 - i * 0.6).toFixed(1)}" stroke-opacity="0.7"/>`);
      });
    } else if (v === 'dot-burst') {
      const cols = 6;
      const rows = 4;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const dx = ix + ((c + 0.5) / cols) * iw;
          const dy = iy + ((r + 0.5) / rows) * ih;
          parts.push(`<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="${Math.max(3, 4.8 * s).toFixed(1)}" fill="${esc((r + c) % 2 === 0 ? bpal.accent : bpal.secondary)}" fill-opacity="0.65"/>`);
        }
      }
    } else if (v === 'ribbon-strip') {
      parts.push(`<rect x="${ix.toFixed(1)}" y="${(iy + ih * 0.36).toFixed(1)}" width="${iw.toFixed(1)}" height="${(10 * s).toFixed(1)}" rx="5" fill="${esc(bpal.accent)}"/>`);
      parts.push(`<rect x="${(ix + iw * 0.14).toFixed(1)}" y="${(iy + ih * 0.56).toFixed(1)}" width="${(iw * 0.72).toFixed(1)}" height="${(10 * s).toFixed(1)}" rx="5" fill="${esc(bpal.secondary)}"/>`);
    } else {
      for (let k = 0; k < 5; k++) {
        const sx = ix + k * (iw / 5);
        parts.push(`<line x1="${sx.toFixed(1)}" y1="${(iy + ih).toFixed(1)}" x2="${(sx + ih * 0.6).toFixed(1)}" y2="${iy.toFixed(1)}" stroke="${esc(k % 2 === 0 ? bpal.accent : bpal.secondary)}" stroke-width="${Math.max(5, 8 * s).toFixed(1)}" stroke-linecap="round" stroke-opacity="0.72"/>`);
      }
    }
    const label = str(d.label);
    if (label) {
      parts.push(tspans(wrapLines(label, 18, 1), ix + iw / 2, iy + ih / 2, 16 * s, Math.max(10, 12 * s), bpal.fg, 900, 'middle', `font-family="${lFont}"`));
    }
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
