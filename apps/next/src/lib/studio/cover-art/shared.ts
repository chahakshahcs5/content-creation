import type { KeywordSlug, StudioPayload } from '@/types/studio';
import type { ResolvedThemeTokens } from '../themes';
import type { Pal } from './vibe';

export function esc(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function trunc(text: unknown, maxLen: number): string {
  const s = String(text ?? '').trim().replace(/\s+/g, ' ');
  if (s.length <= maxLen) return s;
  return `${s.slice(0, Math.max(4, maxLen - 1)).trimEnd()}…`;
}

export type CoverArtVariant = 'classic' | 'masthead' | 'monograph' | 'blueprint';

export interface ArtCtx {
  cx: number;
  cy: number;
  bw: number;
  bh: number;
  bx: number;
  by: number;
  u: number;
  s: number;
  pal: Pal;
  gold: string;
  rc: (rx: number, ry: number, rw: number, rh: number, fill?: string, stroke?: string, sw?: number, r?: number, op?: number) => string;
  cr: (ccx: number, ccy: number, rad: number, fill?: string, stroke?: string, sw?: number, op?: number) => string;
  ln: (x1: number, y1: number, x2: number, y2: number, stroke?: string, sw?: number, op?: number, dash?: string) => string;
  gl: (txtStr: string, tx: number, ty: number, sz: number, fill?: string, op?: number, serif?: boolean) => string;
  pg: (pts: Array<[number, number]>, fill?: string, stroke?: string, sw?: number, op?: number) => string;
  pl: (pts: Array<[number, number]>, stroke?: string, sw?: number, op?: number, dash?: string) => string;
}

