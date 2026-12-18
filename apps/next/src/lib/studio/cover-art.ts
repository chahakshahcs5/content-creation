import type { KeywordSlug, StudioPayload } from '@/types/studio';
import type { ResolvedThemeTokens } from './themes';

type Pal = ResolvedThemeTokens['palette'];

export type CoverComposition =
  | 'hero-editorial'
  | 'color-clash'
  | 'monument-stat'
  | 'centered-serif'
  | 'kinetic-track'
  | 'tactile-cards';

export interface KeywordVibeSpec {
  badgeTag: string;
  serifTitle: boolean;
  composition: CoverComposition;
  decor:
    | 'chapters'
    | 'lexicon'
    | 'blueprint'
    | 'clouds'
    | 'broadsheet'
    | 'az-index'
    | 'watermark-q'
    | 'perforated'
    | 'chart-grid'
    | 'waffle-ticks'
    | 'crosshair'
    | 'wire-seal'
    | 'myth-split'
    | 'audit-reticle'
    | 'caliper'
    | 'tension-slash'
    | 'podium-lines'
    | 'versus-split'
    | 'ruler-spine'
    | 'curtain-shift'
    | 'slope-frame'
    | 'horizon-rays'
    | 'radar-corner'
    | 'ripple-corner'
    | 'target-halo'
    | 'ticker-wedges'
    | 'folder-tab'
    | 'portrait-frame'
    | 'quote-marks'
    | 'rebuttal-stripes'
    | 'depth-strata'
    | 'gazette-pediment'
    | 'ledger-rules'
    | 'receipt-edges'
    | 'clipboard-ring'
    | 'meridians'
    | 'arcade-quiz';
}

export const KEYWORD_VIBE_META: Record<KeywordSlug, KeywordVibeSpec> = {
  explainer: { badgeTag: 'FIELD GUIDE', serifTitle: false, composition: 'hero-editorial', decor: 'chapters' },
  'what-is-this': { badgeTag: 'DEFINITION', serifTitle: true, composition: 'hero-editorial', decor: 'lexicon' },
  'how-it-works': { badgeTag: 'MECHANISM', serifTitle: false, composition: 'kinetic-track', decor: 'blueprint' },
  simplified: { badgeTag: 'ZERO JARGON', serifTitle: false, composition: 'tactile-cards', decor: 'clouds' },
  knowledge: { badgeTag: 'ARCHIVE BRIEF', serifTitle: true, composition: 'centered-serif', decor: 'broadsheet' },
  glossary: { badgeTag: 'A–Z GLOSSARY', serifTitle: false, composition: 'tactile-cards', decor: 'az-index' },
  faq: { badgeTag: 'Q & A', serifTitle: false, composition: 'tactile-cards', decor: 'watermark-q' },
  'cheat-sheet': { badgeTag: '1-PAGE CHEAT SHEET', serifTitle: false, composition: 'tactile-cards', decor: 'perforated' },
  data: { badgeTag: 'DATA PLATE', serifTitle: false, composition: 'monument-stat', decor: 'chart-grid' },
  statistics: { badgeTag: 'OFFICIAL STATS', serifTitle: false, composition: 'monument-stat', decor: 'waffle-ticks' },
  analytical: { badgeTag: 'CAUSAL ANALYSIS', serifTitle: false, composition: 'kinetic-track', decor: 'crosshair' },
  facts: { badgeTag: 'VERIFIED FACTS', serifTitle: false, composition: 'hero-editorial', decor: 'wire-seal' },
  'myth-vs-fact': { badgeTag: 'MYTH VS FACT', serifTitle: false, composition: 'color-clash', decor: 'myth-split' },
  'fact-check': { badgeTag: 'FACT CHECK', serifTitle: false, composition: 'monument-stat', decor: 'audit-reticle' },
  'one-number-decoded': { badgeTag: 'NUMBER DECODED', serifTitle: false, composition: 'monument-stat', decor: 'caliper' },
  paradox: { badgeTag: 'PARADOX', serifTitle: true, composition: 'monument-stat', decor: 'tension-slash' },
  'ranking-top-n': { badgeTag: 'TOP RANKING', serifTitle: false, composition: 'monument-stat', decor: 'podium-lines' },
  comparison: { badgeTag: 'SIDE-BY-SIDE', serifTitle: false, composition: 'color-clash', decor: 'versus-split' },
  timeline: { badgeTag: 'CHRONOLOGY', serifTitle: true, composition: 'kinetic-track', decor: 'ruler-spine' },
  'before-after': { badgeTag: 'BEFORE / AFTER', serifTitle: false, composition: 'color-clash', decor: 'curtain-shift' },
  'then-vs-now': { badgeTag: 'THEN VS NOW', serifTitle: true, composition: 'kinetic-track', decor: 'slope-frame' },
  roadmap: { badgeTag: 'ROADMAP', serifTitle: false, composition: 'kinetic-track', decor: 'horizon-rays' },
  'state-of-play': { badgeTag: 'LIVE SNAPSHOT', serifTitle: false, composition: 'kinetic-track', decor: 'radar-corner' },
  insights: { badgeTag: 'STRATEGIC READ', serifTitle: true, composition: 'centered-serif', decor: 'ripple-corner' },
  'why-it-matters': { badgeTag: 'DAILY IMPACT', serifTitle: true, composition: 'centered-serif', decor: 'target-halo' },
  'winners-losers': { badgeTag: 'WINNERS & LOSERS', serifTitle: false, composition: 'color-clash', decor: 'ticker-wedges' },
  'case-study': { badgeTag: 'CASE DOSSIER', serifTitle: true, composition: 'centered-serif', decor: 'folder-tab' },
  profile: { badgeTag: 'PROFILE', serifTitle: true, composition: 'centered-serif', decor: 'portrait-frame' },
  quote: { badgeTag: 'PRIMARY QUOTE', serifTitle: true, composition: 'centered-serif', decor: 'quote-marks' },
  counterpoint: { badgeTag: 'COUNTERPOINT', serifTitle: true, composition: 'color-clash', decor: 'rebuttal-stripes' },
  'deep-dive': { badgeTag: 'DEEP DIVE', serifTitle: true, composition: 'centered-serif', decor: 'depth-strata' },
  'policy-primer': { badgeTag: 'POLICY PRIMER', serifTitle: true, composition: 'hero-editorial', decor: 'gazette-pediment' },
  'budget-breakdown': { badgeTag: 'BUDGET LEDGER', serifTitle: false, composition: 'monument-stat', decor: 'ledger-rules' },
  'cost-of-x': { badgeTag: 'PRICE RECEIPT', serifTitle: false, composition: 'monument-stat', decor: 'receipt-edges' },
  checklist: { badgeTag: 'AUDIT CHECKLIST', serifTitle: false, composition: 'tactile-cards', decor: 'clipboard-ring' },
  map: { badgeTag: 'GEO MAP', serifTitle: false, composition: 'kinetic-track', decor: 'meridians' },
  quiz: { badgeTag: 'QUIZ CHALLENGE', serifTitle: false, composition: 'tactile-cards', decor: 'arcade-quiz' },
};

export function getKeywordVibe(slug: KeywordSlug | string): KeywordVibeSpec {
  return (
    KEYWORD_VIBE_META[slug as KeywordSlug] || {
      badgeTag: String(slug || 'BRIEF').toUpperCase(),
      serifTitle: false,
      composition: 'hero-editorial',
      decor: 'chapters',
    }
  );
}

export const KEYWORD_EDITION_BADGES: Record<
  KeywordSlug,
  { masthead: string; monograph: string; blueprint: string }
> = {
  explainer: { masthead: 'WALKTHROUGH EDITION', monograph: 'PLAIN BRIEF', blueprint: 'MECHANISM PLATE' },
  'what-is-this': { masthead: 'CORE DEFINITION', monograph: 'SPECIMEN BRIEF', blueprint: 'TAXONOMY PLATE' },
  'how-it-works': { masthead: 'FLOW ENGINE', monograph: 'PIPELINE SPEC', blueprint: 'SYSTEM BLUEPRINT' },
  simplified: { masthead: 'PLAIN ENGLISH', monograph: 'DISTILLED VIEW', blueprint: 'EVERYDAY ANALOGY' },
  knowledge: { masthead: 'ARCHIVE BRIEF', monograph: 'FOUNDATION', blueprint: 'CORE PILLARS' },
  glossary: { masthead: 'A–Z DIRECTORY', monograph: 'TERM DECODER', blueprint: 'LEXICON GRID' },
  faq: { masthead: 'TOP QUESTIONS', monograph: 'DIRECT ANSWERS', blueprint: 'DOUBT CLEARING' },
  'cheat-sheet': { masthead: 'RAPID SUMMARY', monograph: 'HIGH-DENSITY', blueprint: 'MASTER MATRIX' },
  data: { masthead: 'EVIDENCE REPORT', monograph: 'CHART ARCHIVE', blueprint: 'AXIS SPECIMEN' },
  statistics: { masthead: 'AGGREGATE STATS', monograph: 'SAMPLE CENSUS', blueprint: 'CENSUS GRID' },
  analytical: { masthead: 'FACTOR ANALYSIS', monograph: 'ROOT CAUSE', blueprint: 'DRIVER TREE' },
  facts: { masthead: 'VERIFIED RECORD', monograph: 'ZERO OPINION', blueprint: 'CLAIM LEDGER' },
  'myth-vs-fact': { masthead: 'FACT OVER MYTH', monograph: 'MYTH BUSTED', blueprint: 'TRUTH AUDIT' },
  'fact-check': { masthead: 'CLAIM VERDICT', monograph: 'PRIMARY DATA', blueprint: 'SOURCE TRACE' },
  'one-number-decoded': { masthead: 'FIGURE UNPACKED', monograph: 'DEEP DISSECT', blueprint: 'NUMERATOR / DENOM' },
  paradox: { masthead: 'DUAL REALITY', monograph: 'TENSION STUDY', blueprint: 'OPPOSING VECTORS' },
  'ranking-top-n': { masthead: 'ORDERED RANK', monograph: 'APEX TIER', blueprint: 'TIER MATRIX' },
  comparison: { masthead: 'REGIME AUDIT', monograph: 'DUAL BENCHMARK', blueprint: 'FEATURE GRID' },
  timeline: { masthead: 'ERA CHRONICLE', monograph: 'DECADE ARCHIVE', blueprint: 'DATE SPINE PLATE' },
  'before-after': { masthead: 'TWO STATES', monograph: 'STATE CHANGE', blueprint: 'DELTA SPEC' },
  'then-vs-now': { masthead: 'LONG HORIZON', monograph: 'EPOCH SHIFT', blueprint: 'LONG-TERM DELTA' },
  roadmap: { masthead: 'FUTURE TARGETS', monograph: '2026+ OUTLOOK', blueprint: 'TARGET GATES' },
  'state-of-play': { masthead: 'LIVE BRIEFING', monograph: "TODAY'S REALITY", blueprint: 'SYSTEM SNAPSHOT' },
  insights: { masthead: 'SECOND-ORDER READ', monograph: 'STRATEGIC LENS', blueprint: 'CAUSAL DEPTH' },
  'why-it-matters': { masthead: 'REAL-WORLD STAKES', monograph: 'EVERYDAY LENS', blueprint: 'IMPACT PATH' },
  'winners-losers': { masthead: 'WHO GAINS / PAYS', monograph: 'ASYMMETRY', blueprint: 'STAKEHOLDER MAP' },
  'case-study': { masthead: 'CASE REPORT', monograph: 'SINGLE LENS', blueprint: 'ANATOMY OF ONE' },
  profile: { masthead: 'INSTITUTIONAL BIO', monograph: 'ENTITY DOSSIER', blueprint: 'STRUCTURE BRIEF' },
  quote: { masthead: 'PRIMARY RECORD', monograph: 'ON THE RECORD', blueprint: 'SOURCE VERBATIM' },
  counterpoint: { masthead: 'CONTRARY THESIS', monograph: 'STRESS TEST', blueprint: 'OBJECTION MAP' },
  'deep-dive': { masthead: 'EXHAUSTIVE BRIEF', monograph: 'FULL ANALYSIS', blueprint: 'STRATA SECTION' },
  'policy-primer': { masthead: 'LAW & SCHEME', monograph: 'POLICY FRAMEWORK', blueprint: 'ELIGIBILITY GATE' },
  'budget-breakdown': { masthead: 'ALLOCATION LEDGER', monograph: 'WHERE MONEY GOES', blueprint: 'FISCAL SANKEY' },
  'cost-of-x': { masthead: 'TRUE PRICE TAG', monograph: 'HIDDEN COSTS', blueprint: 'UNIT ECONOMICS' },
  checklist: { masthead: 'VERIFY BEFORE', monograph: 'STEP VERIFY', blueprint: 'AUDIT PROTOCOL' },
  map: { masthead: 'GEOGRAPHY BRIEF', monograph: 'TERRITORY LENS', blueprint: 'SPATIAL MATRIX' },
  quiz: { masthead: 'SELF TEST', monograph: 'SCORE CHECK', blueprint: 'QUIZ SPECIMEN' },
};

export function getKeywordEditionBadge(slug: KeywordSlug | string, styleKey: string): string {
  const ed = KEYWORD_EDITION_BADGES[slug as KeywordSlug];
  if (ed && (styleKey === 'masthead' || styleKey === 'monograph' || styleKey === 'blueprint')) {
    return ed[styleKey];
  }
  return getKeywordVibe(slug).badgeTag;
}

function esc(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function trunc(text: unknown, maxLen: number): string {
  const s = String(text ?? '').trim().replace(/\s+/g, ' ');
  if (s.length <= maxLen) return s;
  return `${s.slice(0, Math.max(4, maxLen - 1)).trimEnd()}…`;
}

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

export type CoverArtVariant = 'classic' | 'masthead' | 'monograph' | 'blueprint';

interface ArtCtx {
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

function renderMastheadKeywordArt(slug: string, c: ArtCtx): string[] {
  const { cx, cy, bw, bh, bx, by, u, s, pal, gold, rc, cr, ln, gl, pg, pl } = c;
  const shapes: string[] = [];
  switch (slug) {
    case 'explainer': {
      // Accordion z-fold walkthrough panels + continuous flow ribbon
      const pw = bw * 0.25;
      const gap = bw * 0.04;
      const ph = bh * 0.68;
      [0, 1, 2].forEach((i) => {
        const px = bx + bw * 0.1 + i * (pw + gap);
        const py = by + bh * (0.14 + (i % 2 === 1 ? 0.08 : 0));
        shapes.push(rc(px, py, pw, ph, i === 1 ? pal.accent : pal.surfaceBg, pal.accent, i === 1 ? 0 : 2, 12, 0.94));
        shapes.push(rc(px + 12 * s, py + 18 * s, pw - 24 * s, 9 * s, i === 1 ? '#FFFFFF' : pal.accent, 'none', 0, 4, 0.85));
        shapes.push(rc(px + 12 * s, py + 38 * s, (pw - 24 * s) * 0.72, 7 * s, i === 1 ? '#FFFFFF' : pal.hairline, 'none', 0, 3, 0.7));
      });
      shapes.push(ln(bx + bw * 0.16, by + bh * 0.88, bx + bw * 0.84, by + bh * 0.88, pal.secondary, 4 * s, 0.85));
      break;
    }
    case 'what-is-this': {
      // Editorial dictionary headword plaque with focus dot & phonetic rail
      shapes.push(rc(bx + bw * 0.08, by + bh * 0.14, bw * 0.84, bh * 0.72, pal.surfaceBg, pal.accent, 2.4, 14, 0.95));
      shapes.push(rc(bx + bw * 0.15, by + bh * 0.26, bw * 0.28, 16 * s, pal.accent, 'none', 0, 8, 0.92));
      shapes.push(ln(bx + bw * 0.48, by + bh * 0.29, bx + bw * 0.82, by + bh * 0.29, pal.secondary, 4 * s, 0.75, '6 5'));
      shapes.push(ln(bx + bw * 0.15, by + bh * 0.48, bx + bw * 0.85, by + bh * 0.48, pal.hairline, 1.8, 0.9));
      shapes.push(cr(bx + bw * 0.22, by + bh * 0.66, 12 * s, gold, 'none', 0, 0.95));
      shapes.push(rc(bx + bw * 0.32, by + bh * 0.62, bw * 0.5, 10 * s, pal.inkStrong, 'none', 0, 5, 0.75));
      break;
    }
    case 'how-it-works': {
      // Input gate -> central rotor turbine -> output chevron
      const r = u * 0.24;
      shapes.push(rc(bx + bw * 0.06, cy - 22 * s, bw * 0.2, 44 * s, pal.surfaceBg, pal.secondary, 2.4, 10, 0.95));
      shapes.push(ln(bx + bw * 0.26, cy, cx - r, cy, pal.secondary, 4 * s, 0.85));
      shapes.push(cr(cx, cy, r * 1.18, pal.secondary, 'none', 0, 0.14));
      shapes.push(cr(cx, cy, r * 0.84, pal.accent, 'none', 0, 0.95));
      shapes.push(cr(cx, cy, r * 0.34, '#FFFFFF', 'none', 0, 0.96));
      shapes.push(ln(cx + r, cy, bx + bw * 0.88, cy, pal.accent, 5 * s, 0.95));
      shapes.push(pl([[bx + bw * 0.81, cy - 14 * s], [bx + bw * 0.9, cy], [bx + bw * 0.81, cy + 14 * s]], pal.accent, 5 * s, 0.95));
      break;
    }
    case 'simplified': {
      // Tangled curve unraveling smoothly into 1 clean arrow
      shapes.push(pl([[bx + bw * 0.08, cy + 20 * s], [bx + bw * 0.18, cy - 28 * s], [bx + bw * 0.28, cy + 28 * s], [bx + bw * 0.38, cy - 22 * s], [bx + bw * 0.48, cy]], pal.muted, 4.5 * s, 0.65));
      shapes.push(ln(bx + bw * 0.52, cy, bx + bw * 0.9, cy, pal.accent, 7 * s, 0.96));
      shapes.push(pl([[bx + bw * 0.8, cy - 16 * s], [bx + bw * 0.92, cy], [bx + bw * 0.8, cy + 16 * s]], pal.accent, 7 * s, 0.96));
      break;
    }
    case 'knowledge': {
      // Classical library book spines stack + rising sun dome
      const sy = by + bh * 0.82;
      shapes.push(`<path d="M${(cx - bw * 0.28).toFixed(1)} ${(sy - 56 * s).toFixed(1)} A${(bw * 0.28).toFixed(1)} ${(bh * 0.38).toFixed(1)} 0 0 1 ${(cx + bw * 0.28).toFixed(1)} ${(sy - 56 * s).toFixed(1)} Z" fill="${esc(gold)}" fill-opacity="0.26"/>`);
      [0, 1, 2].forEach((i) => {
        const w0 = bw * (0.76 - i * 0.1);
        const ry = sy - (i + 1) * 24 * s;
        shapes.push(rc(cx - w0 * 0.5, ry, w0, 18 * s, i === 2 ? pal.accent : i === 1 ? pal.secondary : pal.surfaceBg, pal.surfaceBorder, 1.5, 6, 0.94));
      });
      break;
    }
    case 'glossary': {
      // Staggered rotary index cards A · B · C
      ['A', 'B', 'C'].forEach((ltr, idx) => {
        const w0 = bw * 0.64;
        const h0 = bh * 0.54;
        const px = bx + bw * 0.1 + idx * bw * 0.1;
        const py = by + bh * 0.12 + idx * bh * 0.11;
        const front = idx === 2;
        shapes.push(rc(px, py, w0, h0, front ? pal.surfaceBg : pal.canvasBgAlt || pal.surfaceBg, front ? pal.accent : pal.surfaceBorder, front ? 2.5 : 1.5, 12, front ? 0.96 : 0.8));
        shapes.push(gl(ltr, px + 28 * s, py + 34 * s, 24 * s, idx === 2 ? pal.accent : pal.secondary, 0.95));
        shapes.push(ln(px + 54 * s, py + 26 * s, px + w0 - 20 * s, py + 26 * s, pal.ink, 4 * s, 0.35));
      });
      break;
    }
    case 'faq': {
      // Staggered 3-row Q -> A dialogue stream
      [
        { x: bx + bw * 0.06, w0: bw * 0.64, col: pal.accent, fill: pal.surfaceBg, tag: '?' },
        { x: bx + bw * 0.28, w0: bw * 0.66, col: pal.secondary, fill: pal.accent, tag: '✓' },
        { x: bx + bw * 0.08, w0: bw * 0.58, col: gold, fill: pal.surfaceBg, tag: '?' },
      ].forEach((b, idx) => {
        const py = by + bh * (0.1 + idx * 0.29);
        const isMid = idx === 1;
        shapes.push(rc(b.x, py, b.w0, bh * 0.22, b.fill, b.col, 2.2, 14, 0.95));
        shapes.push(cr(b.x + 24 * s, py + bh * 0.11, 13 * s, isMid ? '#FFFFFF' : b.col, 'none', 0, 0.92));
        shapes.push(gl(b.tag, b.x + 24 * s, py + bh * 0.11 + 6 * s, 16 * s, isMid ? pal.accent : '#FFFFFF', 0.98));
        shapes.push(ln(b.x + 48 * s, py + bh * 0.11, b.x + b.w0 - 20 * s, py + bh * 0.11, isMid ? '#FFFFFF' : pal.ink, 5 * s, isMid ? 0.85 : 0.35));
      });
      break;
    }
    case 'cheat-sheet': {
      // Folded pocket sheet with dog-ear flap & compact horizontal rule grid
      const cw = bw * 0.72;
      const ch = bh * 0.78;
      const fx = cx - cw * 0.5;
      const fy = cy - ch * 0.5;
      const fold = 34 * s;
      shapes.push(pg([[fx, fy], [fx + cw - fold, fy], [fx + cw, fy + fold], [fx + cw, fy + ch], [fx, fy + ch]], pal.surfaceBg, pal.accent, 2.4, 0.95));
      shapes.push(pg([[fx + cw - fold, fy], [fx + cw - fold, fy + fold], [fx + cw, fy + fold]], pal.accent, 'none', 0, 0.35));
      [0.28, 0.48, 0.68].forEach((f, idx) => {
        shapes.push(rc(fx + 20 * s, fy + ch * f, cw * (idx === 0 ? 0.45 : 0.7), 10 * s, idx === 0 ? pal.accent : pal.secondary, 'none', 0, 5, idx === 0 ? 0.9 : 0.38));
      });
      break;
    }
    case 'data': {
      // Stepped area mountain curve with highlighted apex beacon
      const base = by + bh * 0.82;
      const x0 = bx + bw * 0.1;
      const x3 = bx + bw * 0.9;
      const p1y = by + bh * 0.62;
      const p2y = by + bh * 0.44;
      const p3y = by + bh * 0.22;
      shapes.push(pg([[x0, base], [x0, p1y], [cx - bw * 0.12, p2y], [cx + bw * 0.14, by + bh * 0.52], [x3, p3y], [x3, base]], pal.accent, 'none', 0, 0.18));
      shapes.push(pl([[x0, p1y], [cx - bw * 0.12, p2y], [cx + bw * 0.14, by + bh * 0.52], [x3, p3y]], pal.accent, 5 * s, 0.95));
      shapes.push(cr(x3, p3y, 10 * s, gold, pal.surfaceBg, 3 * s, 1));
      shapes.push(ln(x0, base, x3, base, pal.ink, 2.5 * s, 0.45));
      break;
    }
    case 'statistics': {
      // Segmented census multi-arc gauge
      const rad = u * 0.36;
      const circ = 2 * Math.PI * rad;
      const sw = rad * 0.34;
      shapes.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="none" stroke="${esc(pal.surfaceBorder)}" stroke-width="${sw.toFixed(1)}"/>`);
      shapes.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="${sw.toFixed(1)}" stroke-dasharray="${(circ * 0.46).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`);
      shapes.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-width="${sw.toFixed(1)}" stroke-dasharray="${(circ * 0.28).toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-circ * 0.49).toFixed(1)}" transform="rotate(-90 ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`);
      shapes.push(cr(cx, cy, rad * 0.36, gold, 'none', 0, 0.85));
      break;
    }
    case 'analytical': {
      // Causal waterfall bridge steps (Start + Gain - Drag = Net)
      const w0 = bw * 0.16;
      const gap = bw * 0.05;
      const sx = bx + bw * 0.1;
      const blocks = [
        { y: by + bh * 0.46, h0: bh * 0.36, col: pal.secondary },
        { y: by + bh * 0.26, h0: bh * 0.2, col: '#059669' },
        { y: by + bh * 0.26, h0: bh * 0.12, col: '#DC2626' },
        { y: by + bh * 0.38, h0: bh * 0.44, col: pal.accent },
      ];
      blocks.forEach((b, i) => {
        const rx = sx + i * (w0 + gap);
        shapes.push(rc(rx, b.y, w0, b.h0, b.col, 'none', 0, 8, 0.92));
        if (i < 3) {
          shapes.push(ln(rx + w0, b.y, rx + w0 + gap, b.y, pal.hairline, 2, 0.8, '4 4'));
        }
      });
      break;
    }
    case 'facts': {
      // Stamped archival verification docket with 3 crisp green check bars
      shapes.push(rc(bx + bw * 0.1, by + bh * 0.12, bw * 0.8, bh * 0.76, pal.surfaceBg, pal.secondary, 2.2, 14, 0.95));
      [0.32, 0.52, 0.72].forEach((f) => {
        const ry = by + bh * f;
        shapes.push(cr(bx + bw * 0.22, ry, 11 * s, '#059669', 'none', 0, 0.95));
        shapes.push(ln(bx + bw * 0.32, ry, bx + bw * 0.8, ry, pal.inkStrong, 5 * s, 0.55));
      });
      break;
    }
    case 'myth-vs-fact': {
      // Bold diagonal cleave slicing crossed misconception vs intact truth
      const cw = bw * 0.38;
      const ch = bh * 0.6;
      const ty = cy - ch * 0.5;
      shapes.push(rc(bx + bw * 0.08, ty, cw, ch, '#DC2626', 'none', 0, 12, 0.18));
      shapes.push(ln(bx + bw * 0.12, cy, bx + bw * 0.42, cy, '#DC2626', 6 * s, 0.88));
      shapes.push(ln(cx - 10 * s, by + bh * 0.82, cx + 14 * s, by + bh * 0.18, pal.inkStrong, 5 * s, 0.75));
      shapes.push(rc(bx + bw * 0.54, ty, cw, ch, '#059669', 'none', 0, 12, 0.92));
      shapes.push(pl([[bx + bw * 0.64, cy], [bx + bw * 0.71, cy + 12 * s], [bx + bw * 0.83, cy - 14 * s]], '#FFFFFF', 6 * s, 0.98));
      break;
    }
    case 'fact-check': {
      // Semi-circular verdict dial pointing solidly into verified arc
      const r = Math.min(bw * 0.36, bh * 0.56);
      const vy = by + bh * 0.76;
      shapes.push(`<path d="M${(cx - r).toFixed(1)} ${vy.toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(cx + r).toFixed(1)} ${vy.toFixed(1)}" fill="none" stroke="${esc(pal.surfaceBorder)}" stroke-width="${(18 * s).toFixed(1)}" stroke-linecap="round"/>`);
      shapes.push(`<path d="M${(cx + r * 0.28).toFixed(1)} ${(vy - r * 0.95).toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(cx + r).toFixed(1)} ${vy.toFixed(1)}" fill="none" stroke="#059669" stroke-width="${(18 * s).toFixed(1)}" stroke-linecap="round"/>`);
      shapes.push(ln(cx, vy, cx + r * 0.66, vy - r * 0.62, pal.accent, 6 * s, 0.96));
      shapes.push(cr(cx, vy, 12 * s, pal.inkStrong, pal.surfaceBg, 3 * s, 1));
      break;
    }
    case 'one-number-decoded': {
      // Concentric bullseye core splitting rightward into 2 breakdown rails
      const rx = bx + bw * 0.28;
      shapes.push(cr(rx, cy, u * 0.32, pal.accent, 'none', 0, 0.16));
      shapes.push(cr(rx, cy, u * 0.18, pal.accent, 'none', 0, 0.95));
      shapes.push(pl([[rx + u * 0.18, cy], [cx + bw * 0.04, cy - bh * 0.2], [bx + bw * 0.88, cy - bh * 0.2]], '#059669', 4.5 * s, 0.85));
      shapes.push(pl([[rx + u * 0.18, cy], [cx + bw * 0.04, cy + bh * 0.2], [bx + bw * 0.88, cy + bh * 0.2]], '#DC2626', 4.5 * s, 0.85));
      shapes.push(rc(cx + bw * 0.14, cy - bh * 0.2 - 14 * s, bw * 0.28, 28 * s, pal.surfaceBg, '#059669', 2, 8, 0.95));
      shapes.push(rc(cx + bw * 0.14, cy + bh * 0.2 - 14 * s, bw * 0.28, 28 * s, pal.surfaceBg, '#DC2626', 2, 8, 0.95));
      break;
    }
    case 'paradox': {
      // Angular infinity diamond loop tension (sharp geometric, zero soft rings)
      const dx = bw * 0.34;
      const dy = bh * 0.28;
      shapes.push(pg([[cx, cy], [cx - dx, cy - dy], [cx - dx, cy + dy]], pal.accent, 'none', 0, 0.85));
      shapes.push(pg([[cx, cy], [cx + dx, cy - dy], [cx + dx, cy + dy]], pal.secondary, 'none', 0, 0.85));
      shapes.push(cr(cx, cy, 12 * s, pal.surfaceBg, pal.inkStrong, 3 * s, 1));
      break;
    }
    case 'ranking-top-n': {
      // Horizontal Top-4 leaderboard taper bars + gold crown dot
      [0.82, 0.66, 0.5, 0.34].forEach((wf, idx) => {
        const py = by + bh * (0.14 + idx * 0.2);
        const rw = bw * 0.74 * wf;
        shapes.push(rc(bx + bw * 0.18, py, rw, 18 * s, idx === 0 ? pal.accent : idx === 1 ? pal.secondary : pal.surfaceBorder, 'none', 0, 9, idx === 0 ? 0.96 : 0.82));
        shapes.push(cr(bx + bw * 0.11, py + 9 * s, 8 * s, idx === 0 ? gold : pal.muted, 'none', 0, idx === 0 ? 1 : 0.5));
      });
      break;
    }
    case 'comparison': {
      // Triple vertical scorecard columns with winner highlight bars
      const cw = bw * 0.24;
      const gap = bw * 0.05;
      const sx = cx - (cw * 3 + gap * 2) * 0.5;
      [0, 1, 2].forEach((i) => {
        const px = sx + i * (cw + gap);
        const win = i === 1;
        shapes.push(rc(px, by + bh * 0.14, cw, bh * 0.72, win ? pal.accent : pal.surfaceBg, win ? pal.accent : pal.surfaceBorder, 2, 12, 0.95));
        shapes.push(rc(px + 12 * s, by + bh * 0.24, cw - 24 * s, 10 * s, win ? '#FFFFFF' : pal.secondary, 'none', 0, 5, 0.85));
        shapes.push(rc(px + 12 * s, by + bh * 0.44, cw - 24 * s, 8 * s, win ? '#FFFFFF' : pal.hairline, 'none', 0, 4, 0.7));
      });
      break;
    }
    case 'timeline': {
      // Vertical architectural spine alternating left/right date flagstones
      shapes.push(ln(cx, by + bh * 0.1, cx, by + bh * 0.9, pal.accent, 4 * s, 0.85));
      [0.2, 0.45, 0.7].forEach((yf, idx) => {
        const ny = by + bh * yf;
        const left = idx % 2 === 0;
        const rw = bw * 0.34;
        const rx = left ? cx - rw - 16 * s : cx + 16 * s;
        shapes.push(ln(cx, ny, left ? cx - 16 * s : cx + 16 * s, ny, pal.secondary, 2.5 * s, 0.7));
        shapes.push(rc(rx, ny - 14 * s, rw, 28 * s, idx === 2 ? pal.accent : pal.surfaceBg, pal.surfaceBorder, 1.5, 8, 0.95));
        shapes.push(cr(cx, ny, 9 * s, idx === 2 ? gold : pal.accent, pal.surfaceBg, 2.5 * s, 1));
      });
      break;
    }
    case 'before-after': {
      // Vertical wipe bisecting fractured legacy shards -> solid cohesive monolith
      const cw = bw * 0.34;
      [0, 1, 2].forEach((i) => {
        shapes.push(rc(bx + bw * 0.08, by + bh * (0.18 + i * 0.22), cw * (0.7 + (i % 2) * 0.25), 18 * s, 'none', pal.muted, 2, 6, 0.8));
      });
      shapes.push(ln(cx, by + bh * 0.1, cx, by + bh * 0.9, pal.inkStrong, 3 * s, 0.45, '6 6'));
      shapes.push(rc(bx + bw * 0.58, by + bh * 0.18, cw, bh * 0.64, pal.accent, 'none', 0, 14, 0.94));
      break;
    }
    case 'then-vs-now': {
      // Crossing trajectories anchored between Then & Now vertical bounds
      const x1 = bx + bw * 0.16;
      const x2 = bx + bw * 0.84;
      shapes.push(ln(x1, by + bh * 0.16, x1, by + bh * 0.84, pal.hairline, 2.5, 0.9));
      shapes.push(ln(x2, by + bh * 0.16, x2, by + bh * 0.84, pal.accent, 3, 0.85));
      shapes.push(ln(x1, by + bh * 0.7, x2, by + bh * 0.26, pal.accent, 5.5 * s, 0.96));
      shapes.push(ln(x1, by + bh * 0.32, x2, by + bh * 0.66, pal.secondary, 4 * s, 0.7, '7 5'));
      shapes.push(cr(x2, by + bh * 0.26, 10 * s, gold, '#FFFFFF', 2, 1));
      break;
    }
    case 'roadmap': {
      // 3-lane staggered Gantt bars marching up to target gate line
      const finishX = bx + bw * 0.84;
      shapes.push(ln(finishX, by + bh * 0.12, finishX, by + bh * 0.88, gold, 3 * s, 0.9, '5 5'));
      [
        { x: 0.1, w0: 0.32, col: pal.secondary },
        { x: 0.28, w0: 0.36, col: pal.accent },
        { x: 0.46, w0: 0.38, col: gold },
      ].forEach((b, i) => {
        shapes.push(rc(bx + bw * b.x, by + bh * (0.2 + i * 0.24), bw * b.w0, 22 * s, b.col, 'none', 0, 11, 0.92));
      });
      break;
    }
    case 'state-of-play': {
      // Telemetry status card with live pulse badge & 3 gauge sliders
      shapes.push(rc(bx + bw * 0.1, by + bh * 0.14, bw * 0.8, bh * 0.72, pal.surfaceBg, pal.secondary, 2.2, 14, 0.95));
      shapes.push(cr(bx + bw * 0.2, by + bh * 0.28, 9 * s, '#059669', 'none', 0, 1));
      shapes.push(rc(bx + bw * 0.28, by + bh * 0.23, bw * 0.26, 10 * s, pal.accent, 'none', 0, 5, 0.9));
      [0.46, 0.62, 0.76].forEach((f, idx) => {
        const fw = bw * (0.58 - idx * 0.14);
        shapes.push(rc(bx + bw * 0.18, by + bh * f, bw * 0.62, 10 * s, pal.surfaceBorder, 'none', 0, 5, 0.8));
        shapes.push(rc(bx + bw * 0.18, by + bh * f, fw, 10 * s, idx === 0 ? pal.accent : pal.secondary, 'none', 0, 5, 0.92));
      });
      break;
    }
    case 'insights': {
      // Iceberg depth wedge: small surface peak + deep subsurface triangle
      const waterY = by + bh * 0.38;
      shapes.push(ln(bx + bw * 0.08, waterY, bx + bw * 0.92, waterY, pal.secondary, 2.5 * s, 0.65, '7 5'));
      shapes.push(pg([[cx, by + bh * 0.14], [cx + bw * 0.12, waterY], [cx - bw * 0.12, waterY]], pal.secondary, 'none', 0, 0.88));
      shapes.push(pg([[cx - bw * 0.16, waterY + 6 * s], [cx + bw * 0.16, waterY + 6 * s], [cx + bw * 0.3, by + bh * 0.86], [cx - bw * 0.3, by + bh * 0.86]], pal.accent, 'none', 0, 0.9));
      break;
    }
    case 'why-it-matters': {
      // Central policy core broadcasting impact waves rightward to 3 household circles
      const lx = bx + bw * 0.2;
      shapes.push(rc(lx - 20 * s, cy - 20 * s, 40 * s, 40 * s, pal.accent, 'none', 0, 10, 0.95));
      [0.24, 0.5, 0.76].forEach((yf, idx) => {
        const ty = by + bh * yf;
        shapes.push(ln(lx + 24 * s, cy, bx + bw * 0.76, ty, pal.secondary, 3.5 * s, 0.7));
        shapes.push(cr(bx + bw * 0.8, ty, 13 * s, idx === 1 ? gold : pal.secondary, pal.surfaceBg, 2, 0.96));
      });
      break;
    }
    case 'winners-losers': {
      // Tilted seesaw beam + green upward lift left vs red dip right
      const yL = cy - 24 * s;
      const yR = cy + 24 * s;
      shapes.push(pg([[cx, cy + 4 * s], [cx - 22 * s, cy + 40 * s], [cx + 22 * s, cy + 40 * s]], pal.inkStrong, 'none', 0, 0.65));
      shapes.push(ln(bx + bw * 0.14, yL, bx + bw * 0.86, yR, pal.inkStrong, 5 * s, 0.85));
      shapes.push(rc(bx + bw * 0.14, yL - 44 * s, bw * 0.2, 34 * s, '#059669', 'none', 0, 8, 0.94));
      shapes.push(rc(bx + bw * 0.66, yR - 36 * s, bw * 0.2, 26 * s, '#DC2626', 'none', 0, 8, 0.82));
      break;
    }
    case 'case-study': {
      // Ringed field binder dossier folio + redaction spotlight rules
      const fx = cx - bw * 0.34;
      const fy = cy - bh * 0.38;
      const fw = bw * 0.68;
      const fh = bh * 0.76;
      shapes.push(rc(fx, fy, fw, fh, pal.surfaceBg, pal.accent, 2.5, 14, 0.95));
      shapes.push(rc(fx + fw - 38 * s, fy - 6 * s, 22 * s, 44 * s, pal.accent, 'none', 0, 5, 0.95));
      [0.3, 0.5, 0.7].forEach((f) => {
        shapes.push(cr(fx - 4 * s, fy + fh * f, 7 * s, pal.surfaceBg, pal.accent, 2.5, 1));
      });
      shapes.push(ln(fx + 26 * s, fy + fh * 0.36, fx + fw * 0.76, fy + fh * 0.36, pal.inkStrong, 5 * s, 0.7));
      shapes.push(ln(fx + 26 * s, fy + fh * 0.58, fx + fw * 0.62, fy + fh * 0.58, pal.ink, 4 * s, 0.35));
      break;
    }
    case 'profile': {
      // Editorial institutional portrait emblem + flanking bio lines
      const lw = bw * 0.32;
      const lh = bh * 0.72;
      const px = bx + bw * 0.1;
      const py = cy - lh * 0.5;
      shapes.push(rc(px, py, lw, lh, pal.accent, 'none', 0, 14, 0.92));
      shapes.push(cr(px + lw * 0.5, py + lh * 0.36, u * 0.12, '#FFFFFF', 'none', 0, 0.95));
      shapes.push(`<path d="M${(px + lw * 0.22).toFixed(1)} ${(py + lh * 0.78).toFixed(1)} A${(lw * 0.28).toFixed(1)} ${(lh * 0.22).toFixed(1)} 0 0 1 ${(px + lw * 0.78).toFixed(1)} ${(py + lh * 0.78).toFixed(1)} Z" fill="#FFFFFF" fill-opacity="0.88"/>`);
      [0.34, 0.5, 0.66].forEach((f, i) => {
        shapes.push(ln(bx + bw * 0.48, by + bh * f, bx + bw * (i === 0 ? 0.88 : 0.76), by + bh * f, i === 0 ? pal.inkStrong : pal.hairline, i === 0 ? 6 * s : 4 * s, i === 0 ? 0.8 : 0.9));
      });
      break;
    }
    case 'quote': {
      // Vertical architectural quote bar + clean stacked pull lines + closing mark
      shapes.push(rc(bx + bw * 0.12, by + bh * 0.16, 10 * s, bh * 0.68, pal.accent, 'none', 0, 5, 0.95));
      [0.32, 0.48, 0.64].forEach((f, idx) => {
        shapes.push(ln(bx + bw * 0.2, by + bh * f, bx + bw * (0.86 - idx * 0.14), by + bh * f, idx === 2 ? gold : pal.inkStrong, idx === 2 ? 4 * s : 6 * s, idx === 2 ? 0.9 : 0.72));
      });
      shapes.push(gl('”', bx + bw * 0.84, by + bh * 0.84, u * 0.44, pal.accent, 0.75, true));
      break;
    }
    case 'counterpoint': {
      // Stacked muted consensus bars challenged by bright offset foreground wedge bar
      [0.2, 0.4, 0.76].forEach((f) => {
        shapes.push(rc(bx + bw * 0.1, by + bh * f, bw * 0.68, 16 * s, pal.surfaceBg, pal.surfaceBorder, 1.5, 8, 0.8));
      });
      shapes.push(rc(bx + bw * 0.22, by + bh * 0.52, bw * 0.7, 26 * s, pal.accent, 'none', 0, 12, 0.96));
      break;
    }
    case 'deep-dive': {
      // Bathymetric depth gauge descending down past 4 progressively deeper ocean slabs
      const gx = bx + bw * 0.16;
      shapes.push(ln(gx, by + bh * 0.12, gx, by + bh * 0.88, pal.accent, 3 * s, 0.85));
      [0.18, 0.38, 0.58, 0.78].forEach((f, i) => {
        const y0 = by + bh * f;
        shapes.push(ln(gx - 8 * s, y0, gx + 8 * s, y0, pal.accent, 2.5 * s, 0.9));
        shapes.push(rc(gx + 22 * s, y0 - 11 * s, bw * (0.64 - i * 0.08), 22 * s, pal.accent, 'none', 0, 8, 0.24 + i * 0.24));
      });
      break;
    }
    case 'policy-primer': {
      // Official gazetted statutory folio with circular wax seal & lines
      const cw = bw * 0.66;
      const ch = bh * 0.78;
      const fx = cx - cw * 0.5;
      const fy = cy - ch * 0.5;
      shapes.push(rc(fx, fy, cw, ch, pal.surfaceBg, pal.accent, 2.2, 12, 0.96));
      [0.28, 0.44].forEach((f) => {
        shapes.push(ln(fx + 22 * s, fy + ch * f, fx + cw - 22 * s, fy + ch * f, pal.inkStrong, 4 * s, 0.55));
      });
      shapes.push(cr(fx + cw * 0.72, fy + ch * 0.72, 22 * s, gold, pal.surfaceBg, 2.5, 0.95));
      shapes.push(ln(fx + 22 * s, fy + ch * 0.74, fx + cw * 0.48, fy + ch * 0.74, pal.secondary, 4 * s, 0.8));
      break;
    }
    case 'budget-breakdown': {
      // Continuous segmented budget ribbon split across 4 fiscal tranches + ledger rules
      const rx = bx + bw * 0.08;
      const rw = bw * 0.84;
      const sws = [0.42, 0.26, 0.18, 0.14];
      const cols = [pal.accent, pal.secondary, gold, pal.muted];
      let cur = rx;
      sws.forEach((f, idx) => {
        const seg = rw * f - 4 * s;
        shapes.push(rc(cur, by + bh * 0.24, Math.max(8, seg), 34 * s, cols[idx], 'none', 0, 8, 0.94));
        cur += rw * f;
      });
      [0.58, 0.74].forEach((f) => {
        shapes.push(ln(rx, by + bh * f, rx + rw, by + bh * f, pal.hairline, 2, 0.9));
      });
      break;
    }
    case 'cost-of-x': {
      // Thermal itemized receipt strip with zig-zag top/bottom edge effect & emphasized total bar
      const cw = bw * 0.56;
      const ch = bh * 0.78;
      const fx = cx - cw * 0.5;
      const fy = cy - ch * 0.5;
      shapes.push(rc(fx, fy, cw, ch, pal.surfaceBg, pal.accent, 2.2, 10, 0.96));
      [0.26, 0.44].forEach((f) => {
        shapes.push(ln(fx + 18 * s, fy + ch * f, fx + cw * 0.56, fy + ch * f, pal.ink, 3.5 * s, 0.4));
        shapes.push(ln(fx + cw * 0.68, fy + ch * f, fx + cw - 18 * s, fy + ch * f, pal.secondary, 4 * s, 0.7));
      });
      shapes.push(ln(fx + 18 * s, fy + ch * 0.62, fx + cw - 18 * s, fy + ch * 0.62, pal.hairline, 1.5, 0.9, '5 4'));
      shapes.push(rc(fx + 18 * s, fy + ch * 0.72, cw - 36 * s, 16 * s, pal.accent, 'none', 0, 6, 0.94));
      break;
    }
    case 'checklist': {
      // Staggered active verification queue ending with bright progress track
      [0.18, 0.44, 0.7].forEach((f, idx) => {
        const py = by + bh * f;
        shapes.push(rc(bx + bw * 0.12, py, bw * 0.76, bh * 0.18, pal.surfaceBg, idx < 2 ? pal.secondary : pal.surfaceBorder, 2, 10, 0.95));
        shapes.push(cr(bx + bw * 0.2, py + bh * 0.09, 10 * s, idx < 2 ? pal.secondary : 'none', pal.secondary, 2, idx < 2 ? 0.95 : 1));
        shapes.push(ln(bx + bw * 0.28, py + bh * 0.09, bx + bw * 0.8, py + bh * 0.09, pal.inkStrong, 4 * s, idx < 2 ? 0.65 : 0.28));
      });
      break;
    }
    case 'map': {
      // Latitude / Longitude graticule globe with highlighted pin cluster
      const gr = u * 0.36;
      shapes.push(cr(cx, cy, gr, pal.surfaceBg, pal.secondary, 2.5, 0.95));
      shapes.push(`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(gr * 0.48).toFixed(1)}" ry="${gr.toFixed(1)}" fill="none" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
      shapes.push(`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${gr.toFixed(1)}" ry="${(gr * 0.42).toFixed(1)}" fill="none" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
      shapes.push(cr(cx + gr * 0.32, cy - gr * 0.22, 14 * s, pal.accent, 'none', 0, 0.22));
      shapes.push(cr(cx + gr * 0.32, cy - gr * 0.22, 8 * s, pal.accent, '#FFFFFF', 2, 1));
      break;
    }
    case 'quiz': {
      // Stacked Q-flashcard fanning behind active '?' prompt card
      shapes.push(rc(bx + bw * 0.2, by + bh * 0.14, bw * 0.64, bh * 0.66, pal.secondary, 'none', 0, 14, 0.28));
      shapes.push(rc(bx + bw * 0.14, by + bh * 0.2, bw * 0.64, bh * 0.66, pal.accent, 'none', 0, 14, 0.96));
      shapes.push(gl('?', bx + bw * 0.46, cy + 28 * s, u * 0.46, '#FFFFFF', 0.96));
      break;
    }
    default: {
      shapes.push(rc(bx + bw * 0.16, by + bh * 0.2, bw * 0.68, bh * 0.6, pal.surfaceBg, pal.accent, 2.4, 14, 0.94));
      shapes.push(cr(cx, cy, u * 0.2, pal.accent, 'none', 0, 0.88));
      break;
    }
  }
  return shapes;
}

function renderMonographKeywordArt(slug: string, c: ArtCtx): string[] {
  const { cx, cy, bw, bh, bx, by, u, s, pal, gold, rc, cr, ln, gl, pg, pl } = c;
  const shapes: string[] = [];
  switch (slug) {
    case 'explainer': {
      // Three nested concentric conceptual frames (Core -> Context -> Synthesis)
      [0.86, 0.58, 0.32].forEach((f, i) => {
        const w0 = bw * f;
        const h0 = bh * f;
        shapes.push(rc(cx - w0 * 0.5, cy - h0 * 0.5, w0, h0, i === 2 ? pal.accent : 'none', i === 0 ? pal.secondary : pal.accent, 2.5, 16 - i * 4, i === 2 ? 0.95 : 0.45 + i * 0.22));
      });
      break;
    }
    case 'what-is-this': {
      // Aperture crosshair isolating bright central diamond specimen
      const d = u * 0.24;
      shapes.push(cr(cx, cy, u * 0.38, 'none', pal.secondary, 2, 0.5));
      shapes.push(ln(cx - u * 0.45, cy, cx + u * 0.45, cy, pal.secondary, 1.5, 0.55));
      shapes.push(ln(cx, cy - u * 0.45, cx, cy + u * 0.45, pal.secondary, 1.5, 0.55));
      shapes.push(pg([[cx, cy - d], [cx + d, cy], [cx, cy + d], [cx - d, cy]], pal.accent, '#FFFFFF', 2, 0.96));
      break;
    }
    case 'how-it-works': {
      // Interlocking dual geometric cog circles + stepped horizontal pulse
      const r1 = u * 0.24;
      const r2 = u * 0.18;
      shapes.push(cr(cx - r1 * 0.72, cy, r1, 'none', pal.accent, 8 * s, 0.92));
      shapes.push(cr(cx - r1 * 0.72, cy, r1 * 0.32, pal.accent, 'none', 0, 0.95));
      shapes.push(cr(cx + r1 * 0.86, cy + 8 * s, r2, 'none', gold, 7 * s, 0.9));
      shapes.push(cr(cx + r1 * 0.86, cy + 8 * s, r2 * 0.32, gold, 'none', 0, 0.95));
      break;
    }
    case 'simplified': {
      // Complex outer faceted octagon collapsing to a single calm glowing circle
      const r = u * 0.38;
      const pts: Array<[number, number]> = [];
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      shapes.push(pg(pts, 'none', pal.secondary, 2.5, 0.55));
      shapes.push(cr(cx, cy, u * 0.16, pal.accent, 'none', 0, 0.96));
      break;
    }
    case 'knowledge': {
      // Archival museum seal + vertical tome triad spine bars
      shapes.push(cr(cx, cy - u * 0.1, u * 0.24, pal.accent, gold, 3, 0.92));
      [0, 1, 2].forEach((i) => {
        shapes.push(rc(cx - bw * 0.24 + i * bw * 0.19, cy + u * 0.18, bw * 0.1, 28 * s, i === 1 ? gold : pal.secondary, 'none', 0, 4, 0.9));
      });
      break;
    }
    case 'glossary': {
      // Typographic 'Aa' specimen tile + secondary glyph grid blocks
      shapes.push(rc(bx + bw * 0.14, by + bh * 0.14, bw * 0.38, bh * 0.72, pal.accent, 'none', 0, 12, 0.95));
      shapes.push(gl('Aa', bx + bw * 0.33, cy + 14 * s, u * 0.34, '#FFFFFF', 0.98, true));
      [0, 1, 2].forEach((i) => {
        shapes.push(rc(bx + bw * 0.58, by + bh * (0.18 + i * 0.24), bw * 0.28, 16 * s, i === 0 ? gold : pal.secondary, 'none', 0, 6, 0.85));
      });
      break;
    }
    case 'faq': {
      // Split left '?' ring mirrored cleanly against solid '✓' answer square right
      const s0 = u * 0.48;
      shapes.push(rc(cx - s0 - 12 * s, cy - s0 * 0.5, s0, s0, 'none', pal.secondary, 3, 14, 0.88));
      shapes.push(gl('?', cx - s0 * 0.5 - 12 * s, cy + s0 * 0.22, s0 * 0.62, gold, 0.98));
      shapes.push(rc(cx + 12 * s, cy - s0 * 0.5, s0, s0, pal.accent, 'none', 0, 14, 0.95));
      shapes.push(pl([[cx + s0 * 0.32, cy], [cx + s0 * 0.52, cy + 14 * s], [cx + s0 * 0.82, cy - 16 * s]], '#FFFFFF', 6 * s, 0.98));
      break;
    }
    case 'cheat-sheet': {
      // High-density asymmetric Swiss tile mosaic (pure geometry)
      const g = 8 * s;
      const w0 = bw * 0.76;
      const h0 = bh * 0.76;
      const sx = cx - w0 * 0.5;
      const sy = cy - h0 * 0.5;
      shapes.push(rc(sx, sy, w0 * 0.56 - g, h0 * 0.52 - g, pal.accent, 'none', 0, 10, 0.95));
      shapes.push(rc(sx + w0 * 0.56, sy, w0 * 0.44, h0 * 0.52 - g, gold, 'none', 0, 10, 0.88));
      shapes.push(rc(sx, sy + h0 * 0.52, w0 * 0.36 - g, h0 * 0.48, pal.secondary, 'none', 0, 10, 0.88));
      shapes.push(rc(sx + w0 * 0.36, sy + h0 * 0.52, w0 * 0.64, h0 * 0.48, pal.surfaceBg, pal.surfaceBorder, 2, 10, 0.92));
      break;
    }
    case 'data': {
      // Bilateral butterfly horizontal chart anchored on bright central vertical spine
      shapes.push(ln(cx, by + bh * 0.12, cx, by + bh * 0.88, pal.hairline, 2, 0.8));
      [0.24, 0.44, 0.64, 0.82].forEach((f, idx) => {
        const py = by + bh * f - 8 * s;
        const lw = bw * (0.28 + (idx % 2) * 0.1);
        const rw = bw * (0.36 - idx * 0.05);
        shapes.push(rc(cx - lw - 6 * s, py, lw, 14 * s, pal.secondary, 'none', 0, 7, 0.86));
        shapes.push(rc(cx + 6 * s, py, rw, 14 * s, pal.accent, 'none', 0, 7, 0.94));
      });
      break;
    }
    case 'statistics': {
      // Bell-curve arch path + glowing central median axis line
      const yBase = by + bh * 0.78;
      shapes.push(`<path d="M${(bx + bw * 0.1).toFixed(1)} ${yBase.toFixed(1)} C${(bx + bw * 0.3).toFixed(1)} ${yBase.toFixed(1)} ${(cx - bw * 0.14).toFixed(1)} ${(by + bh * 0.18).toFixed(1)} ${cx.toFixed(1)} ${(by + bh * 0.18).toFixed(1)} C${(cx + bw * 0.14).toFixed(1)} ${(by + bh * 0.18).toFixed(1)} ${(bx + bw * 0.7).toFixed(1)} ${yBase.toFixed(1)} ${(bx + bw * 0.9).toFixed(1)} ${yBase.toFixed(1)} Z" fill="${esc(pal.accent)}" fill-opacity="0.28" stroke="${esc(pal.accent)}" stroke-width="4"/>`);
      shapes.push(ln(cx, by + bh * 0.14, cx, yBase, gold, 3 * s, 0.95, '6 5'));
      shapes.push(ln(bx + bw * 0.08, yBase, bx + bw * 0.92, yBase, pal.secondary, 2.5 * s, 0.8));
      break;
    }
    case 'analytical': {
      // 3x3 correlation synthesis matrix with highlighted glowing diagonal
      const cell = u * 0.23;
      const g = cell * 0.22;
      const sx = cx - (cell * 3 + g * 2) * 0.5;
      const sy = cy - (cell * 3 + g * 2) * 0.5;
      for (let r = 0; r < 3; r++) {
        for (let col = 0; col < 3; col++) {
          const diag = r === col;
          shapes.push(rc(sx + col * (cell + g), sy + r * (cell + g), cell, cell, diag ? pal.accent : pal.secondary, 'none', 0, 8, diag ? 0.96 : 0.28));
        }
      }
      break;
    }
    case 'facts': {
      // Stark hexagonal seal crest centered between twin horizontal baseline rules
      const r = u * 0.34;
      const pts: Array<[number, number]> = [];
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      shapes.push(ln(bx + bw * 0.06, cy, cx - r * 1.15, cy, gold, 3, 0.7));
      shapes.push(ln(cx + r * 1.15, cy, bx + bw * 0.94, cy, gold, 3, 0.7));
      shapes.push(pg(pts, pal.secondary, '#FFFFFF', 2.5, 0.95));
      shapes.push(pl([[cx - r * 0.36, cy], [cx - r * 0.06, cy + r * 0.28], [cx + r * 0.4, cy - r * 0.28]], '#FFFFFF', 6 * s, 0.98));
      break;
    }
    case 'myth-vs-fact': {
      // Stacked misconception block crushed/superseded below by solid glowing fact foundation
      shapes.push(rc(cx - bw * 0.34, by + bh * 0.16, bw * 0.68, bh * 0.24, '#DC2626', 'none', 0, 10, 0.32));
      shapes.push(ln(cx - bw * 0.28, by + bh * 0.28, cx + bw * 0.28, by + bh * 0.28, '#DC2626', 6 * s, 0.9));
      shapes.push(rc(cx - bw * 0.38, by + bh * 0.52, bw * 0.76, bh * 0.32, '#059669', 'none', 0, 12, 0.95));
      shapes.push(pl([[cx - 22 * s, by + bh * 0.68], [cx - 4 * s, by + bh * 0.76], [cx + 26 * s, by + bh * 0.6]], '#FFFFFF', 6 * s, 0.98));
      break;
    }
    case 'fact-check': {
      // Scanner beam cone illuminating bright verified claim segment
      shapes.push(pg([[cx - bw * 0.08, by + bh * 0.14], [cx + bw * 0.08, by + bh * 0.14], [cx + bw * 0.36, by + bh * 0.78], [cx - bw * 0.36, by + bh * 0.78]], gold, 'none', 0, 0.22));
      shapes.push(rc(bx + bw * 0.14, by + bh * 0.64, bw * 0.72, 24 * s, pal.accent, 'none', 0, 12, 0.95));
      shapes.push(cr(cx, by + bh * 0.16, 12 * s, gold, 'none', 0, 1));
      break;
    }
    case 'one-number-decoded': {
      // Isometric-style exploded 3-layer stack dissecting top figure
      [0, 1, 2].forEach((i) => {
        const w0 = bw * 0.58;
        const py = by + bh * (0.16 + i * 0.24);
        shapes.push(rc(cx - w0 * 0.5 + (i - 1) * 14 * s, py, w0, bh * 0.18, i === 0 ? pal.accent : i === 1 ? pal.secondary : gold, 'none', 0, 10, 0.94));
      });
      break;
    }
    case 'paradox': {
      // Sharp X-divergence intersecting at highlighted diamond core
      shapes.push(ln(bx + bw * 0.18, by + bh * 0.18, bx + bw * 0.82, by + bh * 0.82, pal.accent, 8 * s, 0.92));
      shapes.push(ln(bx + bw * 0.18, by + bh * 0.82, bx + bw * 0.82, by + bh * 0.18, pal.secondary, 8 * s, 0.92));
      const d = 18 * s;
      shapes.push(pg([[cx, cy - d], [cx + d, cy], [cx, cy + d], [cx - d, cy]], gold, '#FFFFFF', 2.5, 1));
      break;
    }
    case 'ranking-top-n': {
      // Ascending staircase terraces crowned with bold top diamond crest
      [0.24, 0.44, 0.64, 0.84].forEach((f, idx) => {
        const rx = bx + bw * (0.1 + idx * 0.19);
        const ry = by + bh * (0.86 - f * 0.72);
        const rh = by + bh * 0.86 - ry;
        shapes.push(rc(rx, ry, bw * 0.16, rh, idx === 3 ? pal.accent : pal.secondary, 'none', 0, 8, idx === 3 ? 0.98 : 0.45 + idx * 0.15));
      });
      const ax = bx + bw * 0.75;
      const ay = by + bh * 0.16;
      shapes.push(cr(ax, ay, 11 * s, gold, 'none', 0, 1));
      break;
    }
    case 'comparison': {
      // Paired horizontal A vs B dual-benchmark bars
      [0.24, 0.5, 0.76].forEach((f, i) => {
        const py = by + bh * f;
        shapes.push(rc(bx + bw * 0.12, py - 14 * s, bw * (0.68 - i * 0.14), 11 * s, pal.accent, 'none', 0, 5, 0.94));
        shapes.push(rc(bx + bw * 0.12, py + 2 * s, bw * (0.42 + i * 0.14), 11 * s, pal.secondary, 'none', 0, 5, 0.88));
      });
      break;
    }
    case 'timeline': {
      // Stepped descending chronological cascade blocks joined orthogonally
      [0, 1, 2, 3].forEach((i) => {
        const px = bx + bw * (0.1 + i * 0.21);
        const py = by + bh * (0.14 + i * 0.18);
        shapes.push(rc(px, py, bw * 0.22, 24 * s, i === 3 ? gold : i === 0 ? pal.secondary : pal.accent, 'none', 0, 8, 0.95));
        if (i < 3) {
          shapes.push(ln(px + bw * 0.11, py + 24 * s, px + bw * 0.11, py + bh * 0.18 + 12 * s, pal.hairline, 2.5, 0.85));
        }
      });
      break;
    }
    case 'before-after': {
      // Dual stacked bands: 3 fractured segments above -> 1 unified continuous beam below
      const yTop = by + bh * 0.26;
      const yBot = by + bh * 0.62;
      [0, 1, 2].forEach((i) => {
        shapes.push(rc(bx + bw * (0.12 + i * 0.27), yTop, bw * 0.21, 24 * s, 'none', pal.secondary, 2.5, 8, 0.78));
      });
      shapes.push(rc(bx + bw * 0.12, yBot, bw * 0.76, 30 * s, pal.accent, 'none', 0, 12, 0.96));
      break;
    }
    case 'then-vs-now': {
      // Concentric expanding decade squares (small historical square inside bold present frame)
      shapes.push(rc(cx - u * 0.4, cy - u * 0.4, u * 0.8, u * 0.8, 'none', pal.accent, 4, 18, 0.92));
      shapes.push(rc(cx - u * 0.26, cy - u * 0.26, u * 0.52, u * 0.52, 'none', pal.secondary, 3, 12, 0.68));
      shapes.push(rc(cx - u * 0.12, cy - u * 0.12, u * 0.24, u * 0.24, gold, 'none', 0, 8, 0.96));
      break;
    }
    case 'roadmap': {
      // Ascending upward-right stepped chevron trajectory toward bright north-star dot
      [0, 1, 2].forEach((i) => {
        const px = bx + bw * (0.2 + i * 0.22);
        const py = by + bh * (0.68 - i * 0.2);
        shapes.push(pl([[px - 18 * s, py - 14 * s], [px + 12 * s, py], [px - 18 * s, py + 14 * s]], i === 2 ? gold : pal.accent, 6 * s, 0.55 + i * 0.2));
      });
      shapes.push(cr(bx + bw * 0.82, by + bh * 0.22, 16 * s, gold, '#FFFFFF', 2.5, 1));
      break;
    }
    case 'state-of-play': {
      // Wide horizon baseline bisected cleanly by bold vertical NOW pin
      shapes.push(ln(bx + bw * 0.08, cy, bx + bw * 0.92, cy, pal.secondary, 4 * s, 0.55));
      shapes.push(rc(bx + bw * 0.12, cy - 12 * s, bw * 0.36, 24 * s, pal.accent, 'none', 0, 8, 0.94));
      shapes.push(ln(cx + bw * 0.06, by + bh * 0.14, cx + bw * 0.06, by + bh * 0.86, gold, 5 * s, 0.96));
      shapes.push(cr(cx + bw * 0.06, cy, 14 * s, gold, '#FFFFFF', 3 * s, 1));
      break;
    }
    case 'insights': {
      // Three converging rays entering optical lens circle -> concentrated bright focal beam
      const lx = cx - bw * 0.06;
      [0.22, 0.5, 0.78].forEach((yf) => {
        shapes.push(ln(bx + bw * 0.1, by + bh * yf, lx, cy, pal.secondary, 3.5 * s, 0.7));
      });
      shapes.push(cr(lx, cy, u * 0.2, pal.accent, gold, 3, 0.92));
      shapes.push(ln(lx + u * 0.2, cy, bx + bw * 0.9, cy, gold, 6 * s, 0.98));
      break;
    }
    case 'why-it-matters': {
      // Telescoping nested zoom squares converging on central everyday circle
      [0.82, 0.54].forEach((f, idx) => {
        shapes.push(rc(cx - u * f * 0.45, cy - u * f * 0.45, u * f * 0.9, u * f * 0.9, 'none', idx === 0 ? pal.secondary : pal.accent, 3, 14, 0.55 + idx * 0.3));
      });
      shapes.push(cr(cx, cy, u * 0.16, gold, 'none', 0, 0.98));
      break;
    }
    case 'winners-losers': {
      // Crisp horizontal zero-axis with positive emerald bars above & crimson bars below
      shapes.push(ln(bx + bw * 0.1, cy, bx + bw * 0.9, cy, pal.hairline, 2.5, 0.85));
      [0.22, 0.38].forEach((xf, i) => {
        const h0 = bh * (0.36 - i * 0.1);
        shapes.push(rc(bx + bw * xf, cy - h0, bw * 0.11, h0, '#059669', 'none', 0, 6, 0.94));
      });
      [0.54, 0.7].forEach((xf, i) => {
        const h0 = bh * (0.24 + i * 0.12);
        shapes.push(rc(bx + bw * xf, cy, bw * 0.11, h0, '#DC2626', 'none', 0, 6, 0.88));
      });
      break;
    }
    case 'case-study': {
      // 3x3 field grid spotlighting one highlighted hero subject center tile
      const cell = u * 0.24;
      const g = cell * 0.24;
      const sx = cx - (cell * 3 + g * 2) * 0.5;
      const sy = cy - (cell * 3 + g * 2) * 0.5;
      for (let r = 0; r < 3; r++) {
        for (let col = 0; col < 3; col++) {
          const hit = r === 1 && col === 1;
          shapes.push(rc(sx + col * (cell + g), sy + r * (cell + g), cell, cell, hit ? gold : pal.surfaceBg, hit ? gold : pal.secondary, 2, 8, hit ? 1 : 0.35));
        }
      }
      break;
    }
    case 'profile': {
      // Shield monogram emblem with geometric star/crown inside
      const r = u * 0.34;
      shapes.push(`<path d="M${(cx - r).toFixed(1)} ${(cy - r * 0.8).toFixed(1)} L${(cx + r).toFixed(1)} ${(cy - r * 0.8).toFixed(1)} L${(cx + r).toFixed(1)} ${(cy + r * 0.12).toFixed(1)} Q${cx.toFixed(1)} ${(cy + r * 1.05).toFixed(1)} ${(cx - r).toFixed(1)} ${(cy + r * 0.12).toFixed(1)} Z" fill="${esc(pal.accent)}" fill-opacity="0.92" stroke="${esc(gold)}" stroke-width="2.5"/>`);
      shapes.push(cr(cx, cy - r * 0.12, r * 0.32, gold, 'none', 0, 0.96));
      break;
    }
    case 'quote': {
      // Framed museum plaque with twin top & bottom brass quotation rules
      const w0 = bw * 0.72;
      const h0 = bh * 0.72;
      shapes.push(rc(cx - w0 * 0.5, cy - h0 * 0.5, w0, h0, 'none', gold, 2.5, 10, 0.78));
      shapes.push(gl('“', cx - w0 * 0.28, cy + u * 0.08, u * 0.6, gold, 0.96, true));
      shapes.push(ln(cx - w0 * 0.1, cy - 8 * s, cx + w0 * 0.32, cy - 8 * s, '#FFFFFF', 5 * s, 0.85));
      shapes.push(ln(cx - w0 * 0.1, cy + 16 * s, cx + w0 * 0.22, cy + 16 * s, pal.accent, 5 * s, 0.95));
      break;
    }
    case 'counterpoint': {
      // Broad consensus arc challenged sharply by penetrating accent wedge
      shapes.push(rc(bx + bw * 0.12, cy - bh * 0.26, bw * 0.36, bh * 0.52, pal.secondary, 'none', 0, 12, 0.45));
      shapes.push(pg([[bx + bw * 0.86, cy - bh * 0.3], [bx + bw * 0.86, cy + bh * 0.3], [bx + bw * 0.36, cy]], pal.accent, gold, 2.5, 0.96));
      break;
    }
    case 'deep-dive': {
      // Telescoping descending square arch layers plunging downward cleanly
      [0, 1, 2, 3].forEach((i) => {
        const w0 = bw * (0.8 - i * 0.16);
        const h0 = bh * 0.16;
        shapes.push(rc(cx - w0 * 0.5, by + bh * (0.14 + i * 0.2), w0, h0, pal.accent, 'none', 0, 10, 0.32 + i * 0.22));
      });
      break;
    }
    case 'policy-primer': {
      // Classical civic rotunda dome arch spanning 4 vertical rule columns
      const cw = bw * 0.72;
      const fx = cx - cw * 0.5;
      shapes.push(`<path d="M${fx.toFixed(1)} ${(by + bh * 0.38).toFixed(1)} A${(cw * 0.5).toFixed(1)} ${(bh * 0.28).toFixed(1)} 0 0 1 ${(fx + cw).toFixed(1)} ${(by + bh * 0.38).toFixed(1)} Z" fill="${esc(gold)}" fill-opacity="0.88"/>`);
      [0.1, 0.34, 0.58, 0.82].forEach((xf) => {
        shapes.push(rc(fx + cw * xf, by + bh * 0.42, cw * 0.09, bh * 0.36, pal.accent, 'none', 0, 4, 0.92));
      });
      shapes.push(rc(fx, by + bh * 0.8, cw, 14 * s, pal.secondary, 'none', 0, 5, 0.9));
      break;
    }
    case 'budget-breakdown': {
      // Thick-ring multi-tranche treasury allocation wheel
      const r = u * 0.36;
      const circ = 2 * Math.PI * r;
      shapes.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="${(r * 0.42).toFixed(1)}" stroke-dasharray="${(circ * 0.44).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`);
      shapes.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-width="${(r * 0.42).toFixed(1)}" stroke-dasharray="${(circ * 0.28).toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-circ * 0.45).toFixed(1)}" transform="rotate(-90 ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`);
      shapes.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${esc(gold)}" stroke-width="${(r * 0.42).toFixed(1)}" stroke-dasharray="${(circ * 0.24).toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-circ * 0.74).toFixed(1)}" transform="rotate(-90 ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`);
      break;
    }
    case 'cost-of-x': {
      // Iceberg sticker price above vs 3 stacked hidden-cost blocks below dashed waterline
      const wLine = by + bh * 0.42;
      shapes.push(rc(cx - bw * 0.16, by + bh * 0.14, bw * 0.32, bh * 0.22, gold, 'none', 0, 8, 0.96));
      shapes.push(ln(bx + bw * 0.1, wLine, bx + bw * 0.9, wLine, pal.secondary, 2.5 * s, 0.75, '7 5'));
      [0.48, 0.68].forEach((yf, i) => {
        const w0 = bw * (0.56 + i * 0.14);
        shapes.push(rc(cx - w0 * 0.5, by + bh * yf, w0, bh * 0.15, pal.accent, 'none', 0, 8, 0.72 + i * 0.2));
      });
      break;
    }
    case 'checklist': {
      // 2x2 rounded verification stamp squares (3 checked bright + 1 pending outline)
      const sz = u * 0.34;
      const g = 14 * s;
      const sx = cx - (sz * 2 + g) * 0.5;
      const sy = cy - (sz * 2 + g) * 0.5;
      [0, 1, 2, 3].forEach((i) => {
        const px = sx + (i % 2) * (sz + g);
        const py = sy + Math.floor(i / 2) * (sz + g);
        const done = i < 3;
        shapes.push(rc(px, py, sz, sz, done ? pal.accent : 'none', done ? pal.accent : pal.secondary, 3, 12, done ? 0.94 : 0.85));
        if (done) {
          shapes.push(pl([[px + sz * 0.28, py + sz * 0.52], [px + sz * 0.44, py + sz * 0.68], [px + sz * 0.74, py + sz * 0.32]], '#FFFFFF', 4.5 * s, 0.98));
        }
      });
      break;
    }
    case 'map': {
      // Regional hexagonal tessellation grid highlighting active cluster
      const hr = u * 0.15;
      const centers = [
        [cx - hr * 1.8, cy],
        [cx, cy - hr * 1.05],
        [cx, cy + hr * 1.05],
        [cx + hr * 1.8, cy],
      ];
      centers.forEach(([hx, hy], idx) => {
        const pts: Array<[number, number]> = [];
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          pts.push([hx + Math.cos(a) * hr, hy + Math.sin(a) * hr]);
        }
        shapes.push(pg(pts, idx === 1 ? pal.accent : idx === 3 ? gold : pal.secondary, '#FFFFFF', 2, idx === 1 ? 0.98 : 0.42));
      });
      break;
    }
    case 'quiz': {
      // High-contrast segmented arcade wheel surrounding central '?' disk
      const r = u * 0.38;
      const circ = 2 * Math.PI * r;
      [0, 1, 2, 3].forEach((i) => {
        const col = i === 0 ? gold : i % 2 === 1 ? pal.accent : pal.secondary;
        shapes.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${esc(col)}" stroke-width="${(16 * s).toFixed(1)}" stroke-dasharray="${(circ * 0.21).toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-circ * i * 0.25).toFixed(1)}" transform="rotate(-90 ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`);
      });
      shapes.push(cr(cx, cy, r * 0.46, pal.accent, 'none', 0, 0.95));
      shapes.push(gl('?', cx, cy + r * 0.18, r * 0.56, '#FFFFFF', 0.98));
      break;
    }
    default: {
      shapes.push(cr(cx, cy, u * 0.34, 'none', gold, 3, 0.8));
      shapes.push(cr(cx, cy, u * 0.18, pal.accent, 'none', 0, 0.95));
      break;
    }
  }
  return shapes;
}

function renderBlueprintKeywordArt(slug: string, c: ArtCtx): string[] {
  const { cx, cy, bw, bh, bx, by, u, s, pal, gold, rc, cr, ln, gl, pg, pl } = c;
  const shapes: string[] = [];
  switch (slug) {
    case 'explainer': {
      // 3 interlocking structural concept nodes with orthogonal callout rules
      [0, 1, 2].forEach((i) => {
        const rx = bx + bw * (0.08 + i * 0.3);
        const ry = by + bh * (i === 1 ? 0.2 : 0.48);
        shapes.push(rc(rx, ry, bw * 0.24, bh * 0.32, i === 1 ? pal.accent : pal.surfaceBg, pal.accent, 2.2, 10, 0.95));
        if (i < 2) {
          shapes.push(ln(rx + bw * 0.24, ry + bh * 0.16, rx + bw * 0.3, by + bh * (i === 0 ? 0.36 : 0.64), pal.secondary, 3 * s, 0.85));
        }
      });
      break;
    }
    case 'what-is-this': {
      // Venn boundary plate separating What It Is (solid circle) vs Adjacent Noise (dashed circle)
      const r = u * 0.32;
      shapes.push(cr(cx - r * 0.48, cy, r, pal.accent, pal.accent, 2.5, 0.22));
      shapes.push(cr(cx - r * 0.48, cy, r * 0.52, pal.accent, 'none', 0, 0.92));
      shapes.push(`<circle cx="${(cx + r * 0.52).toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-width="2.5" stroke-dasharray="8 6"/>`);
      break;
    }
    case 'how-it-works': {
      // Orthogonal 2x2 routed circuit nodes connected by crisp PCB traces
      const cw = bw * 0.24;
      const ch = bh * 0.26;
      const pts: Array<[number, number]> = [
        [bx + bw * 0.14, by + bh * 0.18],
        [bx + bw * 0.62, by + bh * 0.18],
        [bx + bw * 0.62, by + bh * 0.56],
        [bx + bw * 0.14, by + bh * 0.56],
      ];
      shapes.push(pl([[pts[0][0] + cw, pts[0][1] + ch * 0.5], [pts[1][0], pts[1][1] + ch * 0.5], [pts[1][0] + cw * 0.5, pts[1][1] + ch], [pts[2][0] + cw * 0.5, pts[2][1]], [pts[3][0] + cw, pts[3][1] + ch * 0.5]], pal.accent, 3.5 * s, 0.85));
      pts.forEach(([px, py], i) => {
        shapes.push(rc(px, py, cw, ch, i === 2 ? pal.accent : pal.surfaceBg, pal.secondary, 2, 8, 0.96));
      });
      break;
    }
    case 'simplified': {
      // Arch bridge linking dense lattice box left to single pure orb right
      shapes.push(rc(bx + bw * 0.08, cy - 26 * s, bw * 0.26, 52 * s, pal.surfaceBg, pal.muted, 2, 8, 0.9));
      shapes.push(`<path d="M${(bx + bw * 0.34).toFixed(1)} ${cy.toFixed(1)} Q${cx.toFixed(1)} ${(by + bh * 0.14).toFixed(1)} ${(bx + bw * 0.78).toFixed(1)} ${cy.toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="${(4.5 * s).toFixed(1)}"/>`);
      shapes.push(cr(bx + bw * 0.82, cy, 22 * s, pal.accent, 'none', 0, 0.96));
      break;
    }
    case 'knowledge': {
      // Architectural 3-pillar foundation holding unified keystone arch above
      shapes.push(rc(bx + bw * 0.14, by + bh * 0.16, bw * 0.72, 24 * s, gold, 'none', 0, 8, 0.92));
      [0.18, 0.44, 0.7].forEach((xf, i) => {
        shapes.push(rc(bx + bw * xf, by + bh * 0.34, bw * 0.12, bh * 0.44, i === 1 ? pal.accent : pal.surfaceBg, pal.secondary, 2, 6, 0.95));
      });
      shapes.push(rc(bx + bw * 0.12, by + bh * 0.8, bw * 0.76, 12 * s, pal.secondary, 'none', 0, 4, 0.88));
      break;
    }
    case 'glossary': {
      // Cross-reference taxonomy tree branching from 1 parent headword node to 3 terms
      const lx = bx + bw * 0.14;
      [0.24, 0.5, 0.76].forEach((yf, i) => {
        const ty = by + bh * yf;
        shapes.push(ln(lx + 42 * s, cy, bx + bw * 0.54, ty, pal.secondary, 2.5 * s, 0.75));
        shapes.push(rc(bx + bw * 0.54, ty - 14 * s, bw * 0.34, 28 * s, pal.surfaceBg, i === 0 ? pal.accent : pal.surfaceBorder, 2, 8, 0.95));
      });
      shapes.push(rc(lx - 14 * s, cy - 22 * s, 68 * s, 44 * s, pal.accent, 'none', 0, 10, 0.96));
      break;
    }
    case 'faq': {
      // '?' origin diamond branching right to 3 clean resolved checklist dots
      const lx = bx + bw * 0.2;
      [0.24, 0.5, 0.76].forEach((yf) => {
        const ty = by + bh * yf;
        shapes.push(ln(lx + 24 * s, cy, bx + bw * 0.54, ty, pal.accent, 2.5 * s, 0.7));
        shapes.push(rc(bx + bw * 0.54, ty - 12 * s, bw * 0.34, 24 * s, pal.surfaceBg, pal.secondary, 2, 10, 0.95));
      });
      shapes.push(cr(lx, cy, 24 * s, pal.accent, 'none', 0, 0.96));
      shapes.push(gl('?', lx, cy + 10 * s, 26 * s, '#FFFFFF', 0.98));
      break;
    }
    case 'cheat-sheet': {
      // Perforated 3x2 index pegboard matrix with top punch holes
      const cols = 3;
      const rows = 2;
      const cw = (bw * 0.8 - 20 * s) / cols;
      const ch = (bh * 0.72 - 12 * s) / rows;
      const sx = bx + bw * 0.1;
      const sy = by + bh * 0.18;
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const hit = r === 0 && col === 0;
          shapes.push(rc(sx + col * (cw + 10 * s), sy + r * (ch + 12 * s), cw, ch, hit ? pal.accent : pal.surfaceBg, pal.surfaceBorder, 1.8, 10, 0.95));
        }
      }
      break;
    }
    case 'data': {
      // Precision XY quadrant axis with proportional scatter bubbles
      const axX = bx + bw * 0.16;
      const axY = by + bh * 0.82;
      shapes.push(ln(axX, by + bh * 0.14, axX, axY, pal.inkStrong, 2.5, 0.6));
      shapes.push(ln(axX, axY, bx + bw * 0.88, axY, pal.inkStrong, 2.5, 0.6));
      [
        [0.32, 0.64, 12, pal.secondary],
        [0.48, 0.44, 16, pal.accent],
        [0.64, 0.56, 10, gold],
        [0.78, 0.28, 22, pal.accent],
      ].forEach(([xf, yf, rad, col]) => {
        shapes.push(cr(bx + bw * Number(xf), by + bh * Number(yf), Number(rad) * s, String(col), pal.surfaceBg, 2, 0.9));
      });
      break;
    }
    case 'statistics': {
      // Grouped survey dot-plot rows (4 horizontal metric rows with bead ratings)
      [0.24, 0.42, 0.6, 0.78].forEach((yf, r) => {
        const py = by + bh * yf;
        shapes.push(ln(bx + bw * 0.12, py, bx + bw * 0.88, py, pal.hairline, 2, 0.7));
        const active = 5 - (r % 3);
        for (let i = 0; i < 6; i++) {
          shapes.push(cr(bx + bw * (0.22 + i * 0.11), py, 8 * s, i < active ? (r === 0 ? pal.accent : pal.secondary) : pal.surfaceBorder, 'none', 0, 0.94));
        }
      });
      break;
    }
    case 'analytical': {
      // Ishikawa causal bone diagram converging rightward to outcome octagon
      const spineX1 = bx + bw * 0.1;
      const spineX2 = bx + bw * 0.74;
      shapes.push(ln(spineX1, cy, spineX2, cy, pal.accent, 4 * s, 0.9));
      [0.26, 0.5].forEach((xf) => {
        const sx = bx + bw * xf;
        shapes.push(ln(sx - 28 * s, by + bh * 0.2, sx, cy, pal.secondary, 3 * s, 0.85));
        shapes.push(ln(sx - 28 * s, by + bh * 0.8, sx, cy, gold, 3 * s, 0.85));
      });
      shapes.push(rc(spineX2, cy - 22 * s, 44 * s, 44 * s, pal.accent, 'none', 0, 10, 0.96));
      break;
    }
    case 'facts': {
      // Indexed numbered claim rows each anchored with verified shield dot
      [0.24, 0.5, 0.76].forEach((yf) => {
        const py = by + bh * yf;
        shapes.push(rc(bx + bw * 0.1, py - 14 * s, bw * 0.8, 28 * s, pal.surfaceBg, pal.secondary, 1.8, 8, 0.95));
        shapes.push(cr(bx + bw * 0.18, py, 8 * s, '#059669', 'none', 0, 1));
        shapes.push(ln(bx + bw * 0.26, py, bx + bw * 0.82, py, pal.ink, 4 * s, 0.45));
      });
      break;
    }
    case 'myth-vs-fact': {
      // Filter aperture gate: false circles blocked on left, truth passes straight through center gate
      shapes.push(ln(cx, by + bh * 0.12, cx, by + bh * 0.36, pal.inkStrong, 4 * s, 0.7));
      shapes.push(ln(cx, by + bh * 0.64, cx, by + bh * 0.88, pal.inkStrong, 4 * s, 0.7));
      shapes.push(cr(bx + bw * 0.24, by + bh * 0.26, 12 * s, '#DC2626', 'none', 0, 0.85));
      shapes.push(ln(bx + bw * 0.18, cy, bx + bw * 0.82, cy, '#059669', 6 * s, 0.96));
      shapes.push(pl([[bx + bw * 0.74, cy - 12 * s], [bx + bw * 0.84, cy], [bx + bw * 0.74, cy + 12 * s]], '#059669', 6 * s, 0.96));
      break;
    }
    case 'fact-check': {
      // One highlighted assertion block linked back via dotted trace lines to 3 source squares
      shapes.push(rc(bx + bw * 0.08, cy - 22 * s, bw * 0.34, 44 * s, pal.accent, 'none', 0, 10, 0.96));
      [0.24, 0.5, 0.76].forEach((yf) => {
        const py = by + bh * yf;
        shapes.push(ln(bx + bw * 0.42, cy, bx + bw * 0.68, py, pal.secondary, 2.5 * s, 0.75, '5 4'));
        shapes.push(rc(bx + bw * 0.68, py - 12 * s, bw * 0.2, 24 * s, pal.surfaceBg, '#059669', 2, 6, 0.95));
      });
      break;
    }
    case 'one-number-decoded': {
      // Precision Fraction / Denominator Specimen: Bold numerator bar over fraction line & 2 split denominator bars
      shapes.push(rc(bx + bw * 0.22, by + bh * 0.18, bw * 0.56, 30 * s, pal.accent, 'none', 0, 10, 0.96));
      shapes.push(ln(bx + bw * 0.12, cy, bx + bw * 0.88, cy, pal.inkStrong, 4 * s, 0.85));
      shapes.push(rc(bx + bw * 0.18, cy + bh * 0.16, bw * 0.3, 24 * s, '#059669', 'none', 0, 8, 0.88));
      shapes.push(rc(bx + bw * 0.52, cy + bh * 0.16, bw * 0.3, 24 * s, pal.secondary, 'none', 0, 8, 0.88));
      break;
    }
    case 'paradox': {
      // Symmetrical opposing triangular peaks rising above and falling below flat fulcrum rail
      shapes.push(ln(bx + bw * 0.1, cy, bx + bw * 0.9, cy, pal.inkStrong, 3, 0.75));
      shapes.push(pg([[bx + bw * 0.2, cy], [bx + bw * 0.36, by + bh * 0.16], [bx + bw * 0.52, cy]], pal.accent, 'none', 0, 0.92));
      shapes.push(pg([[bx + bw * 0.48, cy], [bx + bw * 0.64, by + bh * 0.84], [bx + bw * 0.8, cy]], pal.secondary, 'none', 0, 0.92));
      break;
    }
    case 'ranking-top-n': {
      // Clean 4-slice stepped hierarchy pyramid plate
      [0.24, 0.44, 0.64, 0.84].forEach((wf, i) => {
        const py = by + bh * (0.14 + i * 0.19);
        const rw = bw * 0.78 * wf;
        shapes.push(rc(cx - rw * 0.5, py, rw, 20 * s, i === 0 ? gold : i === 1 ? pal.accent : pal.secondary, 'none', 0, 8, i < 2 ? 0.96 : 0.72 - i * 0.1));
      });
      break;
    }
    case 'comparison': {
      // 3x3 comparative matrix grid highlighting column winners
      const cw = bw * 0.22;
      const g = 10 * s;
      const sx = cx - (cw * 3 + g * 2) * 0.5;
      [0, 1, 2].forEach((r) => {
        [0, 1, 2].forEach((col) => {
          const py = by + bh * (0.18 + r * 0.24);
          const hit = (r + col) % 2 === 0;
          shapes.push(rc(sx + col * (cw + g), py, cw, 20 * s, hit ? (col === 0 ? pal.accent : pal.secondary) : pal.surfaceBg, pal.surfaceBorder, 1.5, 6, 0.94));
        });
      });
      break;
    }
    case 'timeline': {
      // Graduated precision ruler rail with 4 vertical inflection ticks and capped marker dot
      const yR = by + bh * 0.66;
      shapes.push(ln(bx + bw * 0.1, yR, bx + bw * 0.9, yR, pal.inkStrong, 3 * s, 0.85));
      [0.2, 0.4, 0.62, 0.84].forEach((xf, idx) => {
        const tx = bx + bw * xf;
        const h0 = bh * (0.18 + (idx % 2 === 1 ? 0.26 : 0.12) + (idx === 3 ? 0.14 : 0));
        shapes.push(ln(tx, yR, tx, yR - h0, idx === 3 ? pal.accent : pal.secondary, 4 * s, 0.92));
        shapes.push(cr(tx, yR - h0, idx === 3 ? 11 * s : 7 * s, idx === 3 ? gold : pal.accent, pal.surfaceBg, 2, 1));
      });
      break;
    }
    case 'before-after': {
      // Diagonal transition frame morphing wireframe corner to solid accent polygon
      shapes.push(rc(bx + bw * 0.12, by + bh * 0.16, bw * 0.76, bh * 0.68, pal.surfaceBg, pal.surfaceBorder, 2, 14, 0.92));
      shapes.push(pg([[bx + bw * 0.12, by + bh * 0.84], [bx + bw * 0.88, by + bh * 0.16], [bx + bw * 0.88, by + bh * 0.84]], pal.accent, 'none', 0, 0.9));
      break;
    }
    case 'then-vs-now': {
      // Twin-axis precision slopegraph showing 3 clean metric trajectories
      const lx = bx + bw * 0.2;
      const rx = bx + bw * 0.8;
      shapes.push(ln(lx, by + bh * 0.14, lx, by + bh * 0.86, pal.hairline, 2.5, 0.9));
      shapes.push(ln(rx, by + bh * 0.14, rx, by + bh * 0.86, pal.accent, 3, 0.9));
      [
        [0.68, 0.22, pal.accent],
        [0.44, 0.42, gold],
        [0.26, 0.72, pal.secondary],
      ].forEach(([y1f, y2f, col]) => {
        shapes.push(ln(lx, by + bh * Number(y1f), rx, by + bh * Number(y2f), String(col), 4.5 * s, 0.9));
        shapes.push(cr(lx, by + bh * Number(y1f), 6 * s, String(col), 'none', 0, 1));
        shapes.push(cr(rx, by + bh * Number(y2f), 8 * s, String(col), '#FFFFFF', 2, 1));
      });
      break;
    }
    case 'roadmap': {
      // Dual-track checkpoint gates converging on finish flag banner
      [0.34, 0.66].forEach((yf, row) => {
        const py = by + bh * yf;
        shapes.push(ln(bx + bw * 0.12, py, bx + bw * 0.86, py, row === 0 ? pal.accent : pal.secondary, 3.5 * s, 0.85));
        [0.24, 0.52, 0.8].forEach((xf, idx) => {
          shapes.push(cr(bx + bw * xf, py, idx === 2 ? 11 * s : 8 * s, idx === 2 ? gold : pal.surfaceBg, row === 0 ? pal.accent : pal.secondary, 3, 1));
        });
      });
      break;
    }
    case 'state-of-play': {
      // Quad-sector diagnostic dial with highlighted live active quadrant
      const r = u * 0.36;
      shapes.push(cr(cx, cy, r, pal.surfaceBg, pal.surfaceBorder, 2.2, 0.95));
      shapes.push(`<path d="M${cx.toFixed(1)} ${cy.toFixed(1)} L${cx.toFixed(1)} ${(cy - r).toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(cx + r).toFixed(1)} ${cy.toFixed(1)} Z" fill="${esc(pal.accent)}" fill-opacity="0.92"/>`);
      shapes.push(ln(cx - r, cy, cx + r, cy, pal.hairline, 1.8, 0.9));
      shapes.push(ln(cx, cy - r, cx, cy + r, pal.hairline, 1.8, 0.9));
      break;
    }
    case 'insights': {
      // 3-domino causal step chain reaction (Order 1 -> 2 -> 3)
      [0, 1, 2].forEach((i) => {
        const rx = bx + bw * (0.14 + i * 0.28);
        const rw = bw * 0.16;
        shapes.push(rc(rx, by + bh * (0.28 - i * 0.06), rw, bh * (0.48 + i * 0.08), i === 2 ? pal.accent : i === 1 ? pal.secondary : pal.surfaceBg, pal.accent, 2, 10, 0.95));
      });
      break;
    }
    case 'why-it-matters': {
      // Dual expanding beam arcs linking origin block to daily horizon strip
      shapes.push(pg([[bx + bw * 0.14, cy], [bx + bw * 0.84, by + bh * 0.18], [bx + bw * 0.84, by + bh * 0.82]], pal.accent, 'none', 0, 0.18));
      shapes.push(cr(bx + bw * 0.14, cy, 16 * s, pal.accent, 'none', 0, 0.96));
      [0.24, 0.5, 0.76].forEach((yf) => {
        shapes.push(cr(bx + bw * 0.84, by + bh * yf, 9 * s, gold, 'none', 0, 0.95));
      });
      break;
    }
    case 'winners-losers': {
      // Opposing bold green UP triangle & crimson DOWN wedge
      shapes.push(pg([[cx - bw * 0.22, by + bh * 0.18], [cx - bw * 0.04, by + bh * 0.74], [cx - bw * 0.4, by + bh * 0.74]], '#059669', 'none', 0, 0.9));
      shapes.push(pg([[cx + bw * 0.04, by + bh * 0.26], [cx + bw * 0.4, by + bh * 0.26], [cx + bw * 0.22, by + bh * 0.82]], '#DC2626', 'none', 0, 0.82));
      break;
    }
    case 'case-study': {
      // Architectural corner caliper extracting 1 focal specimen block cleanly out of roster
      shapes.push(rc(bx + bw * 0.14, by + bh * 0.16, bw * 0.72, bh * 0.68, pal.surfaceBg, pal.surfaceBorder, 2, 12, 0.9));
      const sw = bw * 0.36;
      const sh = bh * 0.34;
      shapes.push(rc(cx - sw * 0.5, cy - sh * 0.5, sw, sh, pal.accent, 'none', 0, 10, 0.96));
      shapes.push(rc(cx - sw * 0.5 + 12 * s, cy - 4 * s, sw - 24 * s, 8 * s, '#FFFFFF', 'none', 0, 4, 0.9));
      break;
    }
    case 'profile': {
      // Executive org-chart hierarchy: apex seal branching cleanly to 3 pillar nodes
      shapes.push(rc(cx - bw * 0.14, by + bh * 0.14, bw * 0.28, 28 * s, pal.accent, 'none', 0, 8, 0.96));
      [0.2, 0.5, 0.8].forEach((xf, i) => {
        const px = bx + bw * xf;
        shapes.push(ln(cx, by + bh * 0.28, px, by + bh * 0.6, pal.secondary, 2.5 * s, 0.8));
        shapes.push(rc(px - bw * 0.11, by + bh * 0.6, bw * 0.22, bh * 0.24, pal.surfaceBg, i === 1 ? pal.accent : pal.secondary, 2, 8, 0.95));
      });
      break;
    }
    case 'quote': {
      // Bold primary quotation slab anchored by official circular attribution seal underneath
      shapes.push(rc(bx + bw * 0.1, by + bh * 0.16, bw * 0.8, bh * 0.44, pal.surfaceBg, pal.accent, 2.2, 12, 0.96));
      shapes.push(ln(bx + bw * 0.18, by + bh * 0.32, bx + bw * 0.82, by + bh * 0.32, pal.inkStrong, 5 * s, 0.7));
      shapes.push(ln(bx + bw * 0.18, by + bh * 0.46, bx + bw * 0.64, by + bh * 0.46, pal.ink, 4 * s, 0.35));
      shapes.push(cr(bx + bw * 0.2, by + bh * 0.76, 16 * s, gold, 'none', 0, 0.95));
      shapes.push(ln(bx + bw * 0.28, by + bh * 0.76, bx + bw * 0.68, by + bh * 0.76, pal.accent, 4 * s, 0.85));
      break;
    }
    case 'counterpoint': {
      // Straight flat consensus trajectory interrupted by sharply diverging rebuttal fork
      shapes.push(ln(bx + bw * 0.1, by + bh * 0.72, bx + bw * 0.88, by + bh * 0.72, pal.muted, 4 * s, 0.65, '8 6'));
      shapes.push(pl([[bx + bw * 0.1, by + bh * 0.72], [cx, by + bh * 0.72], [bx + bw * 0.86, by + bh * 0.2]], pal.accent, 6 * s, 0.96));
      shapes.push(cr(bx + bw * 0.86, by + bh * 0.2, 10 * s, gold, 'none', 0, 1));
      break;
    }
    case 'deep-dive': {
      // Cross-section strata blocks sliced diagonally by clear fault axis
      [0.18, 0.4, 0.62].forEach((yf, i) => {
        shapes.push(rc(bx + bw * 0.12, by + bh * yf, bw * 0.76, 20 * s, i === 2 ? pal.accent : i === 1 ? pal.secondary : pal.surfaceBg, pal.surfaceBorder, 1.5, 6, 0.9));
      });
      shapes.push(ln(bx + bw * 0.36, by + bh * 0.12, bx + bw * 0.64, by + bh * 0.88, gold, 4.5 * s, 0.95));
      break;
    }
    case 'policy-primer': {
      // Three-pillar statutory gate frame (Scope | Eligibility | Process)
      [0, 1, 2].forEach((i) => {
        const rx = bx + bw * (0.1 + i * 0.28);
        shapes.push(rc(rx, by + bh * 0.24, bw * 0.24, bh * 0.58, i === 1 ? pal.accent : pal.surfaceBg, pal.accent, 2, 10, 0.95));
        shapes.push(rc(rx + 12 * s, by + bh * 0.34, bw * 0.24 - 24 * s, 10 * s, i === 1 ? '#FFFFFF' : gold, 'none', 0, 5, 0.9));
      });
      shapes.push(ln(bx + bw * 0.1, by + bh * 0.14, bx + bw * 0.9, by + bh * 0.14, pal.inkStrong, 4 * s, 0.7));
      break;
    }
    case 'budget-breakdown': {
      // Stepped Sankey fiscal allocation split: 1 left trunk fanning out to 3 distinct right allocations
      shapes.push(rc(bx + bw * 0.08, by + bh * 0.28, bw * 0.2, bh * 0.44, pal.accent, 'none', 0, 10, 0.95));
      [0.24, 0.5, 0.76].forEach((yf, i) => {
        const ty = by + bh * yf;
        shapes.push(ln(bx + bw * 0.28, cy, bx + bw * 0.58, ty, i === 0 ? pal.accent : i === 1 ? pal.secondary : gold, (6 - i) * s, 0.88));
        shapes.push(rc(bx + bw * 0.58, ty - 14 * s, bw * (0.3 - i * 0.04), 28 * s, i === 0 ? pal.accent : i === 1 ? pal.secondary : gold, 'none', 0, 8, 0.94));
      });
      break;
    }
    case 'cost-of-x': {
      // Unit economics compound cost stack (Base + Overhead + Hidden = Headline Price)
      const cols = [pal.secondary, gold, pal.accent];
      [0.54, 0.36, 0.18].forEach((yf, i) => {
        shapes.push(rc(bx + bw * 0.16, by + bh * yf, bw * 0.34, 22 * s, cols[i], 'none', 0, 6, 0.92));
      });
      shapes.push(ln(bx + bw * 0.54, cy, bx + bw * 0.62, cy, pal.inkStrong, 4 * s, 0.8));
      shapes.push(rc(bx + bw * 0.66, by + bh * 0.18, bw * 0.22, bh * 0.64, pal.accent, 'none', 0, 10, 0.96));
      break;
    }
    case 'checklist': {
      // Vertical verification spine with branching horizontal audit sign-off bars
      const vx = bx + bw * 0.2;
      shapes.push(ln(vx, by + bh * 0.16, vx, by + bh * 0.84, pal.secondary, 3.5 * s, 0.85));
      [0.24, 0.5, 0.76].forEach((yf, i) => {
        const py = by + bh * yf;
        shapes.push(cr(vx, py, 11 * s, i < 2 ? '#059669' : pal.surfaceBg, pal.secondary, 2.5, 1));
        shapes.push(rc(vx + 22 * s, py - 12 * s, bw * (0.64 - i * 0.1), 24 * s, pal.surfaceBg, pal.surfaceBorder, 1.8, 8, 0.95));
      });
      break;
    }
    case 'map': {
      // Survey sector N/E/S/W compass cross linking 3 spatial hub beacons
      shapes.push(ln(cx, by + bh * 0.12, cx, by + bh * 0.88, pal.hairline, 2, 0.85));
      shapes.push(ln(bx + bw * 0.12, cy, bx + bw * 0.88, cy, pal.hairline, 2, 0.85));
      const p1: [number, number] = [bx + bw * 0.28, by + bh * 0.34];
      const p2: [number, number] = [bx + bw * 0.66, by + bh * 0.28];
      const p3: [number, number] = [bx + bw * 0.62, by + bh * 0.68];
      shapes.push(pl([p1, p2, p3], pal.accent, 3 * s, 0.85, '6 4'));
      [p1, p2, p3].forEach(([px, py], i) => {
        shapes.push(cr(px, py, 14 * s, i === 1 ? pal.accent : pal.secondary, 'none', 0, 0.22));
        shapes.push(cr(px, py, 8 * s, i === 1 ? pal.accent : pal.secondary, '#FFFFFF', 2, 1));
      });
      break;
    }
    case 'quiz': {
      // Precision OMR Optical Answer Bubble Sheet Grid (4 rows x 4 bubbles with filled selection)
      [0.24, 0.42, 0.6, 0.78].forEach((yf, r) => {
        const py = by + bh * yf;
        const pick = (r + 1) % 4;
        for (let c0 = 0; c0 < 4; c0++) {
          const hit = c0 === pick;
          shapes.push(cr(bx + bw * (0.24 + c0 * 0.17), py, 11 * s, hit ? pal.accent : pal.surfaceBg, hit ? pal.accent : pal.surfaceBorder, 2.2, 0.96));
        }
      });
      break;
    }
    default: {
      shapes.push(rc(bx + bw * 0.16, by + bh * 0.2, bw * 0.68, bh * 0.6, pal.surfaceBg, pal.accent, 2, 12, 0.95));
      shapes.push(cr(cx, cy, u * 0.16, pal.accent, 'none', 0, 0.95));
      break;
    }
  }
  return shapes;
}

export function renderCoverAbstractArt(opts: {
  slug?: KeywordSlug | string;
  composition: CoverComposition;
  variant?: CoverArtVariant;
  x: number;
  y: number;
  w: number;
  h: number;
  pal: Pal;
  s: number;
  opacity?: number;
}): string {
  const { slug = 'explainer', variant = 'classic', x, y, w, h, pal, s, opacity = 1 } = opts;
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const bw = Math.max(60, Math.min(w * 0.88, 520 * s));
  const bh = Math.max(60, Math.min(h * 0.88, 340 * s));
  const bx = cx - bw * 0.5;
  const by = cy - bh * 0.5;
  const u = Math.min(bw, bh);
  const gold = pal.gold || pal.accent;
  const shapes: string[] = [];

  const rc = (rx: number, ry: number, rw: number, rh: number, fill = pal.surfaceBg, stroke = pal.surfaceBorder, sw = 2, r = 12, op = 1) =>
    `<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${Math.max(1, rw).toFixed(1)}" height="${Math.max(1, rh).toFixed(1)}" rx="${r}" fill="${esc(fill)}" fill-opacity="${op}" stroke="${stroke === 'none' ? 'none' : esc(stroke)}" stroke-width="${stroke === 'none' ? 0 : sw}"/>`;
  const cr = (ccx: number, ccy: number, rad: number, fill = pal.accent, stroke = 'none', sw = 0, op = 1) =>
    `<circle cx="${ccx.toFixed(1)}" cy="${ccy.toFixed(1)}" r="${Math.max(1, rad).toFixed(1)}" fill="${fill === 'none' ? 'none' : esc(fill)}" fill-opacity="${fill === 'none' ? 1 : op}" stroke="${stroke === 'none' ? 'none' : esc(stroke)}" stroke-width="${sw}"/>`;
  const ln = (x1: number, y1: number, x2: number, y2: number, stroke = pal.accent, sw = 4, op = 1, dash = '') =>
    `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${esc(stroke)}" stroke-opacity="${op}" stroke-width="${sw}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const gl = (txtStr: string, tx: number, ty: number, sz: number, fill = pal.accent, op = 1, serif = false) =>
    `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-size="${sz.toFixed(1)}" font-weight="900" fill="${esc(fill)}" fill-opacity="${op}" text-anchor="middle" font-family="${serif ? 'Georgia, serif' : 'Segoe UI, sans-serif'}">${esc(txtStr)}</text>`;
  const pg = (pts: Array<[number, number]>, fill = pal.accent, stroke = 'none', sw = 0, op = 1) =>
    `<polygon points="${pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ')}" fill="${fill === 'none' ? 'none' : esc(fill)}" fill-opacity="${op}" stroke="${stroke === 'none' ? 'none' : esc(stroke)}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  const pl = (pts: Array<[number, number]>, stroke = pal.accent, sw = 4, op = 1, dash = '') =>
    `<polyline points="${pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ')}" fill="none" stroke="${esc(stroke)}" stroke-opacity="${op}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;

  if (variant !== 'classic') {
    const ctx: ArtCtx = { cx, cy, bw, bh, bx, by, u, s, pal, gold, rc, cr, ln, gl, pg, pl };
    const altShapes =
      variant === 'masthead'
        ? renderMastheadKeywordArt(slug, ctx)
        : variant === 'monograph'
        ? renderMonographKeywordArt(slug, ctx)
        : renderBlueprintKeywordArt(slug, ctx);
    const out = altShapes.join('');
    return opacity < 1 ? `<g opacity="${opacity.toFixed(2)}">${out}</g>` : out;
  }

  switch (slug) {
    case 'explainer': {
      // Cascading open chapter sheets + crisp multi-tone bookmark tabs
      [0, 1, 2].forEach((i) => {
        const px = bx + i * bw * 0.08;
        const py = by + i * bh * 0.09;
        const pw = bw * 0.78;
        const ph = bh * 0.78;
        const isFront = i === 2;
        const sheetStroke = isFront ? pal.accent : (i === 1 ? gold : pal.secondary);
        shapes.push(rc(px, py, pw, ph, isFront ? pal.surfaceBg : pal.canvasBgAlt || pal.surfaceBg, sheetStroke, isFront ? 2.6 : 2.0, 16, isFront ? 0.97 : 0.78));
        if (isFront) {
          shapes.push(rc(px + pw - 22 * s, py + 22 * s, 32 * s, 42 * s, pal.accent, 'none', 0, 8, 0.96));
          shapes.push(rc(px + pw - 22 * s, py + 72 * s, 32 * s, 34 * s, gold, 'none', 0, 8, 0.94));
          shapes.push(rc(px + 24 * s, py + 28 * s, pw * 0.44, 12 * s, pal.accent, 'none', 0, 6, 0.9));
          shapes.push(rc(px + 24 * s + pw * 0.48, py + 28 * s, pw * 0.2, 12 * s, gold, 'none', 0, 6, 0.88));
          shapes.push(rc(px + 24 * s, py + 56 * s, pw * 0.68, 9 * s, pal.hairline, 'none', 0, 4, 0.9));
          shapes.push(rc(px + 24 * s, py + 76 * s, pw * 0.56, 9 * s, pal.secondary, 'none', 0, 4, 0.72));
        }
      });
      break;
    }
    case 'what-is-this': {
      // Lexicon editorial square brackets [  core  ]
      const k = bw * 0.12;
      const m = bh * 0.16;
      const pathAttr = `fill="none" stroke="${esc(pal.accent)}" stroke-width="${(6 * s).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"`;
      shapes.push(`<polyline points="${(bx + k * 1.5).toFixed(1)},${(by + m).toFixed(1)} ${(bx + k * 0.5).toFixed(1)},${(by + m).toFixed(1)} ${(bx + k * 0.5).toFixed(1)},${(by + bh - m).toFixed(1)} ${(bx + k * 1.5).toFixed(1)},${(by + bh - m).toFixed(1)}" ${pathAttr}/>`);
      shapes.push(`<polyline points="${(bx + bw - k * 1.5).toFixed(1)},${(by + m).toFixed(1)} ${(bx + bw - k * 0.5).toFixed(1)},${(by + m).toFixed(1)} ${(bx + bw - k * 0.5).toFixed(1)},${(by + bh - m).toFixed(1)} ${(bx + bw - k * 1.5).toFixed(1)},${(by + bh - m).toFixed(1)}" ${pathAttr}/>`);
      shapes.push(cr(cx, cy - u * 0.08, u * 0.22, pal.secondary, 'none', 0, 0.22));
      shapes.push(cr(cx, cy - u * 0.08, u * 0.11, pal.accent, 'none', 0, 0.92));
      shapes.push(rc(cx - bw * 0.24, cy + u * 0.24, bw * 0.48, 8 * s, pal.inkStrong, 'none', 0, 4, 0.75));
      break;
    }
    case 'how-it-works': {
      // 3-node stepped mechanism chain
      const r = u * 0.13;
      const yMid = cy;
      const xs = [bx + bw * 0.16, cx, bx + bw * 0.84];
      shapes.push(ln(xs[0], yMid, xs[2], yMid, pal.secondary, 4 * s, 0.45, '8 8'));
      xs.forEach((nx, i) => {
        const col = i === 1 ? pal.accent : i === 2 ? gold : pal.secondary;
        shapes.push(cr(nx, yMid, r * 1.42, col, 'none', 0, 0.16));
        shapes.push(cr(nx, yMid, r, i === 1 ? pal.accent : pal.surfaceBg, col, 3 * s, 1));
        shapes.push(cr(nx, yMid, r * 0.38, i === 1 ? '#FFFFFF' : col, 'none', 0, 0.95));
      });
      break;
    }
    case 'simplified': {
      // Converging clarity funnel: 3 steps tapering down to one crisp core orb
      [0.86, 0.62, 0.38].forEach((wf, idx) => {
        const rw = bw * wf;
        const ry = by + bh * (0.14 + idx * 0.22);
        shapes.push(rc(cx - rw / 2, ry, rw, 20 * s, idx === 2 ? pal.accent : pal.secondary, 'none', 0, 10, 0.28 + idx * 0.28));
      });
      shapes.push(cr(cx, by + bh * 0.84, 16 * s, pal.accent, 'none', 0, 0.96));
      break;
    }
    case 'knowledge': {
      // Classic open twin-page book silhouette
      const pw = bw * 0.42;
      const ph = bh * 0.72;
      const top = by + bh * 0.14;
      shapes.push(rc(cx - pw - 4 * s, top, pw, ph, pal.surfaceBg, pal.accent, 2.2, 10, 0.92));
      shapes.push(rc(cx + 4 * s, top, pw, ph, pal.surfaceBg, pal.accent, 2.2, 10, 0.92));
      shapes.push(ln(cx, top - 6 * s, cx, top + ph + 6 * s, pal.accent, 3 * s, 0.8));
      [0.24, 0.42, 0.6].forEach((f) => {
        shapes.push(ln(cx - pw + 18 * s, top + ph * f, cx - 18 * s, top + ph * f, pal.ink, 3 * s, 0.3));
        shapes.push(ln(cx + 18 * s, top + ph * f, cx + pw - 18 * s, top + ph * f, pal.ink, 3 * s, 0.3));
      });
      break;
    }
    case 'glossary': {
      // A-Z stacked lexicon index cards with color edge tabs
      [0, 1, 2].forEach((i) => {
        const ry = by + bh * (0.16 + i * 0.24);
        const rw = bw * 0.84;
        shapes.push(rc(cx - rw / 2, ry, rw, bh * 0.18, pal.surfaceBg, pal.surfaceBorder, 1.5, 10, 0.94));
        shapes.push(rc(cx + rw / 2 - 46 * s, ry + 6 * s, 38 * s, bh * 0.18 - 12 * s, i === 0 ? pal.accent : i === 1 ? pal.secondary : gold, 'none', 0, 6, 0.88));
        shapes.push(ln(cx - rw / 2 + 18 * s, ry + bh * 0.09, cx + rw * 0.16, ry + bh * 0.09, pal.ink, 4 * s, 0.35));
      });
      break;
    }
    case 'faq': {
      // Dual Q&A speech dialogue plates + bold '?'
      const cw = bw * 0.58;
      const ch = bh * 0.46;
      shapes.push(rc(bx + bw * 0.06, by + bh * 0.1, cw, ch, pal.accent, 'none', 0, 18, 0.92));
      shapes.push(gl('?', bx + bw * 0.06 + cw * 0.5, by + bh * 0.1 + ch * 0.7, ch * 0.68, '#FFFFFF', 0.96));
      shapes.push(rc(bx + bw * 0.36, by + bh * 0.46, cw, ch, pal.surfaceBg, pal.secondary, 2.5, 18, 0.96));
      shapes.push(ln(bx + bw * 0.44, by + bh * 0.65, bx + bw * 0.84, by + bh * 0.65, pal.secondary, 5 * s, 0.8));
      shapes.push(ln(bx + bw * 0.44, by + bh * 0.76, bx + bw * 0.72, by + bh * 0.76, pal.ink, 4 * s, 0.35));
      break;
    }
    case 'cheat-sheet': {
      // Perforated 2x2 quick-reference blueprint sheet
      shapes.push(`<rect x="${(bx + 12 * s).toFixed(1)}" y="${(by + 12 * s).toFixed(1)}" width="${(bw - 24 * s).toFixed(1)}" height="${(bh - 24 * s).toFixed(1)}" rx="16" fill="${esc(pal.surfaceBg)}" fill-opacity="0.9" stroke="${esc(pal.accent)}" stroke-width="2.2" stroke-dasharray="10 6"/>`);
      const cw = (bw - 64 * s) * 0.5;
      const ch = (bh - 64 * s) * 0.5;
      [0, 1, 2, 3].forEach((i) => {
        const qx = bx + 26 * s + (i % 2) * (cw + 12 * s);
        const qy = by + 26 * s + Math.floor(i / 2) * (ch + 12 * s);
        shapes.push(rc(qx, qy, cw, ch, i === 0 ? pal.accent : pal.canvasBgAlt || pal.surfaceBg, pal.surfaceBorder, 1.4, 10, i === 0 ? 0.86 : 0.9));
      });
      break;
    }
    case 'data': {
      // Minimal ascending bar chart silhouette + axis rule (no numbers)
      const baseY = by + bh * 0.84;
      const leftX = bx + bw * 0.12;
      const bWidth = (bw * 0.72) / 5.4;
      const gapX = bWidth * 0.42;
      shapes.push(ln(leftX, by + bh * 0.16, leftX, baseY, pal.ink, 3 * s, 0.45));
      shapes.push(ln(leftX, baseY, bx + bw * 0.88, baseY, pal.ink, 3 * s, 0.45));
      [0.36, 0.62, 0.88, 0.54].forEach((hf, idx) => {
        const barH = bh * 0.62 * hf;
        const rx = leftX + 20 * s + idx * (bWidth + gapX);
        shapes.push(rc(rx, baseY - barH, bWidth, barH, idx === 2 ? pal.accent : pal.secondary, 'none', 0, 8, idx === 2 ? 0.94 : 0.65));
      });
      break;
    }
    case 'statistics': {
      // 5x3 proportional survey matrix waffle grid
      const cols = 5;
      const rows = 3;
      const cell = Math.min((bw * 0.78) / cols, (bh * 0.78) / rows) * 0.74;
      const gap = cell * 0.35;
      const gx0 = cx - (cols * cell + (cols - 1) * gap) * 0.5;
      const gy0 = cy - (rows * cell + (rows - 1) * gap) * 0.5;
      let k = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const hit = k < 9;
          shapes.push(rc(gx0 + c * (cell + gap), gy0 + r * (cell + gap), cell, cell, hit ? (k < 5 ? pal.accent : pal.secondary) : pal.surfaceBg, pal.surfaceBorder, 1.4, 8, hit ? 0.9 : 0.85));
          k++;
        }
      }
      break;
    }
    case 'analytical': {
      // Precision crosshair + causal converging nodes
      shapes.push(ln(cx, by + 12 * s, cx, by + bh - 12 * s, pal.accent, 2 * s, 0.35, '6 6'));
      shapes.push(ln(bx + 16 * s, cy, bx + bw - 16 * s, cy, pal.accent, 2 * s, 0.35, '6 6'));
      const lx = bx + bw * 0.18;
      const rx = bx + bw * 0.82;
      [0.24, 0.5, 0.76].forEach((yf, idx) => {
        const ty = by + bh * yf;
        shapes.push(ln(lx, cy, rx, ty, idx === 0 ? pal.accent : pal.secondary, 3.5 * s, 0.75));
        shapes.push(cr(rx, ty, 11 * s, idx === 0 ? pal.accent : pal.secondary, 'none', 0, 0.92));
      });
      shapes.push(cr(lx, cy, 18 * s, pal.accent, pal.surfaceBg, 3 * s, 1));
      break;
    }
    case 'facts': {
      // Verification seal medallion + bold polyline checkmark
      shapes.push(cr(cx, cy, u * 0.42, pal.secondary, 'none', 0, 0.14));
      shapes.push(cr(cx, cy, u * 0.33, pal.surfaceBg, pal.secondary, 3.5 * s, 0.96));
      shapes.push(`<polyline points="${(cx - u * 0.14).toFixed(1)},${(cy + u * 0.01).toFixed(1)} ${(cx - u * 0.03).toFixed(1)},${(cy + u * 0.13).toFixed(1)} ${(cx + u * 0.16).toFixed(1)},${(cy - u * 0.12).toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-width="${(7.5 * s).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`);
      break;
    }
    case 'myth-vs-fact': {
      // Two stark contrast verdict slabs: '✕' Myth vs '✓' Fact (zero circles!)
      const cw = (bw - 28 * s) * 0.48;
      const ch = bh * 0.68;
      const ty = cy - ch * 0.5;
      const lx = cx - cw - 12 * s;
      const rx = cx + 12 * s;
      shapes.push(rc(lx, ty, cw, ch, '#DC2626', 'none', 0, 16, 0.16));
      shapes.push(ln(lx + cw * 0.32, ty + ch * 0.32, lx + cw * 0.68, ty + ch * 0.68, '#DC2626', 6 * s, 0.85));
      shapes.push(ln(lx + cw * 0.68, ty + ch * 0.32, lx + cw * 0.32, ty + ch * 0.68, '#DC2626', 6 * s, 0.85));
      shapes.push(rc(rx, ty, cw, ch, '#059669', 'none', 0, 16, 0.22));
      shapes.push(`<polyline points="${(rx + cw * 0.28).toFixed(1)},${(cy + 2 * s).toFixed(1)} ${(rx + cw * 0.44).toFixed(1)},${(cy + 18 * s).toFixed(1)} ${(rx + cw * 0.74).toFixed(1)},${(cy - 18 * s).toFixed(1)}" fill="none" stroke="#059669" stroke-width="${(6.5 * s).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`);
      break;
    }
    case 'fact-check': {
      // Inspecting magnifying lens over verified statement strip
      shapes.push(rc(bx + bw * 0.08, cy - 22 * s, bw * 0.72, 44 * s, pal.surfaceBg, pal.surfaceBorder, 2, 12, 0.92));
      shapes.push(cr(cx - bw * 0.06, cy, u * 0.3, pal.accent, 'none', 0, 0.14));
      shapes.push(cr(cx - bw * 0.06, cy, u * 0.3, 'none', pal.accent, 5 * s, 0.95));
      shapes.push(ln(cx - bw * 0.06 + u * 0.21, cy + u * 0.21, cx + u * 0.34, cy + u * 0.42, pal.accent, 9 * s, 0.95));
      break;
    }
    case 'one-number-decoded': {
      // Optical prism splitting 1 core beam into 3 decoded rays
      const px = cx - bw * 0.06;
      const d = u * 0.32;
      shapes.push(ln(bx + 14 * s, cy, px - d * 0.5, cy, pal.accent, 6 * s, 0.9));
      shapes.push(`<polygon points="${px.toFixed(1)},${(cy - d).toFixed(1)} ${(px + d * 0.85).toFixed(1)},${(cy + d * 0.65).toFixed(1)} ${(px - d * 0.85).toFixed(1)},${(cy + d * 0.65).toFixed(1)}" fill="${esc(pal.surfaceBg)}" fill-opacity="0.92" stroke="${esc(pal.accent)}" stroke-width="${(3 * s).toFixed(1)}"/>`);
      [-0.28, 0, 0.28].forEach((dy, idx) => {
        shapes.push(ln(px + d * 0.45, cy + dy * d * 0.4, bx + bw - 16 * s, cy + dy * bh * 0.88, idx === 0 ? pal.accent : idx === 1 ? pal.secondary : gold, 4.5 * s, 0.9));
      });
      break;
    }
    case 'paradox': {
      // Two stark opposing arrow blocks locked in symmetrical tension
      const aw = bw * 0.64;
      const ah = 28 * s;
      const yTop = cy - bh * 0.2;
      const yBot = cy + bh * 0.2;
      shapes.push(ln(cx - aw * 0.45, yTop, cx + aw * 0.45, yTop, pal.accent, ah * 0.45, 0.9));
      shapes.push(`<polygon points="${(cx - aw * 0.55).toFixed(1)},${yTop.toFixed(1)} ${(cx - aw * 0.32).toFixed(1)},${(yTop - 22 * s).toFixed(1)} ${(cx - aw * 0.32).toFixed(1)},${(yTop + 22 * s).toFixed(1)}" fill="${esc(pal.accent)}"/>`);
      shapes.push(ln(cx - aw * 0.45, yBot, cx + aw * 0.45, yBot, pal.secondary, ah * 0.45, 0.9));
      shapes.push(`<polygon points="${(cx + aw * 0.55).toFixed(1)},${yBot.toFixed(1)} ${(cx + aw * 0.32).toFixed(1)},${(yBot - 22 * s).toFixed(1)} ${(cx + aw * 0.32).toFixed(1)},${(yBot + 22 * s).toFixed(1)}" fill="${esc(pal.secondary)}"/>`);
      shapes.push(ln(cx, by + bh * 0.14, cx, by + bh * 0.86, pal.hairline, 2 * s, 0.65, '6 6'));
      break;
    }
    case 'ranking-top-n': {
      // Classic 3-tier asymmetric winner podium (#2, #1 peak, #3)
      const pw = bw * 0.24;
      const gap = bw * 0.04;
      const sx = cx - (pw * 3 + gap * 2) * 0.5;
      const baseY = by + bh * 0.86;
      [
        { hFrac: 0.52, col: pal.secondary, op: 0.72 },
        { hFrac: 0.78, col: pal.accent, op: 0.96 },
        { hFrac: 0.38, col: pal.surfaceBg, op: 0.94 },
      ].forEach((b, i) => {
        const ph = bh * b.hFrac;
        const px = sx + i * (pw + gap);
        shapes.push(rc(px, baseY - ph, pw, ph, b.col, pal.surfaceBorder, 1.8, 12, b.op));
        if (i === 1) {
          shapes.push(cr(px + pw * 0.5, baseY - ph - 22 * s, 11 * s, gold, 'none', 0, 0.96));
        }
      });
      break;
    }
    case 'comparison': {
      // Twin tall side-by-side vertical cards connected by balance beam (no wedding rings!)
      const cw = bw * 0.36;
      const ch = bh * 0.68;
      const top = by + bh * 0.22;
      shapes.push(rc(cx - cw - 16 * s, top, cw, ch, pal.surfaceBg, pal.accent, 2.5, 14, 0.95));
      shapes.push(rc(cx + 16 * s, top, cw, ch, pal.surfaceBg, pal.secondary, 2.5, 14, 0.95));
      shapes.push(ln(cx - cw * 0.7, top - 16 * s, cx + cw * 0.7, top - 16 * s, pal.inkStrong, 4 * s, 0.75));
      shapes.push(cr(cx, top - 16 * s, 8 * s, gold, 'none', 0, 1));
      shapes.push(rc(cx - cw - 2 * s, top + 20 * s, cw - 28 * s, 10 * s, pal.accent, 'none', 0, 5, 0.85));
      shapes.push(rc(cx + 30 * s, top + 20 * s, cw - 28 * s, 10 * s, pal.secondary, 'none', 0, 5, 0.85));
      break;
    }
    case 'timeline': {
      // Vertical chronology rail with 4 staggered left/right dated milestone bars
      const x1 = bx + bw * 0.14;
      const x2 = bx + bw * 0.86;
      shapes.push(ln(x1, cy, x2, cy, pal.accent, 4 * s, 0.85));
      [0, 0.33, 0.66, 1].forEach((f, idx) => {
        const mx = x1 + (x2 - x1) * f;
        const up = idx % 2 === 0;
        const tickY = up ? cy - 42 * s : cy + 42 * s;
        shapes.push(ln(mx, cy, mx, tickY, pal.secondary, 2.5 * s, 0.6));
        shapes.push(rc(mx - 28 * s, up ? tickY - 18 * s : tickY + 4 * s, 56 * s, 14 * s, idx === 3 ? pal.accent : pal.surfaceBg, pal.surfaceBorder, 1.4, 7, 0.92));
        shapes.push(cr(mx, cy, idx === 3 ? 13 * s : 9 * s, idx === 3 ? pal.accent : pal.secondary, pal.surfaceBg, 2.5 * s, 1));
      });
      break;
    }
    case 'before-after': {
      // Dashed wireframe ghost card -> transform arrow -> solid crisp block
      const cw = bw * 0.32;
      const ch = bh * 0.62;
      const ty = cy - ch * 0.5;
      shapes.push(`<rect x="${(bx + bw * 0.08).toFixed(1)}" y="${ty.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="14" fill="none" stroke="${esc(pal.muted)}" stroke-width="2.5" stroke-dasharray="9 6"/>`);
      shapes.push(ln(cx - 24 * s, cy, cx + 22 * s, cy, pal.accent, 5 * s, 0.95));
      shapes.push(`<polyline points="${(cx + 10 * s).toFixed(1)},${(cy - 12 * s).toFixed(1)} ${(cx + 24 * s).toFixed(1)},${cy.toFixed(1)} ${(cx + 10 * s).toFixed(1)},${(cy + 12 * s).toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="${(5 * s).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`);
      shapes.push(rc(bx + bw * 0.6, ty, cw, ch, pal.accent, 'none', 0, 14, 0.9));
      break;
    }
    case 'then-vs-now': {
      // Rising horizon contrast: small historical plinth -> tall surging modern column + trend slope
      const baseY = by + bh * 0.84;
      const lx = bx + bw * 0.18;
      const rx = bx + bw * 0.62;
      const cw = bw * 0.22;
      shapes.push(rc(lx, baseY - bh * 0.26, cw, bh * 0.26, pal.surfaceBg, pal.surfaceBorder, 2, 10, 0.88));
      shapes.push(rc(rx, baseY - bh * 0.72, cw, bh * 0.72, pal.accent, 'none', 0, 10, 0.92));
      shapes.push(ln(lx + cw * 0.5, baseY - bh * 0.34, rx + cw * 0.5, baseY - bh * 0.78, gold, 4.5 * s, 0.95));
      shapes.push(cr(rx + cw * 0.5, baseY - bh * 0.78, 9 * s, gold, 'none', 0, 1));
      break;
    }
    case 'roadmap': {
      // Sweeping multi-stage rising curve with glowing future beacon
      const x1 = bx + bw * 0.12;
      const y1 = by + bh * 0.78;
      const x2 = bx + bw * 0.88;
      const y2 = by + bh * 0.22;
      shapes.push(`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} C${(bx + bw * 0.44).toFixed(1)} ${y1.toFixed(1)} ${(bx + bw * 0.56).toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="${(5.5 * s).toFixed(1)}" stroke-linecap="round"/>`);
      [
        { px: x1, py: y1, r: 10 * s, col: pal.secondary },
        { px: cx, py: cy, r: 14 * s, col: pal.accent },
        { px: x2, py: y2, r: 16 * s, col: gold },
      ].forEach((pt) => {
        shapes.push(cr(pt.px, pt.py, pt.r * 1.6, pt.col, 'none', 0, 0.2));
        shapes.push(cr(pt.px, pt.py, pt.r, pt.col, 'none', 0, 1));
      });
      break;
    }
    case 'state-of-play': {
      // Live concentric radar sweep + center beacon dot
      [0.44, 0.3, 0.16].forEach((f, idx) => {
        shapes.push(cr(cx, cy, u * f, 'none', idx === 0 ? pal.secondary : pal.accent, 2 * s, 0.28 + idx * 0.2));
      });
      shapes.push(ln(cx, cy, cx + u * 0.32, cy - u * 0.26, pal.secondary, 4 * s, 0.9));
      shapes.push(cr(cx, cy, 10 * s, pal.accent, '#FFFFFF', 2 * s, 1));
      break;
    }
    case 'insights': {
      // Converging stacked analytical prism chevrons (>>> second-order depth)
      [0, 1, 2].forEach((i) => {
        const ox = bx + bw * (0.2 + i * 0.22);
        const hHalf = bh * 0.28;
        shapes.push(`<polyline points="${ox.toFixed(1)},${(cy - hHalf).toFixed(1)} ${(ox + bw * 0.16).toFixed(1)},${cy.toFixed(1)} ${ox.toFixed(1)},${(cy + hHalf).toFixed(1)}" fill="none" stroke="${esc(i === 2 ? pal.accent : pal.secondary)}" stroke-width="${(6 * s).toFixed(1)}" stroke-opacity="${0.4 + i * 0.28}" stroke-linecap="round" stroke-linejoin="round"/>`);
      });
      break;
    }
    case 'why-it-matters': {
      // Core radiating outward ripples into daily impact
      [0.42, 0.28, 0.16].forEach((f, i) => {
        shapes.push(cr(cx, cy, u * f, i === 2 ? pal.accent : 'none', pal.accent, 2.5 * s, i === 2 ? 0.95 : 0.25 + i * 0.22));
      });
      break;
    }
    case 'winners-losers': {
      // Contrasting Upward Winner Peak vs Downward Loser Wedge
      const uw = bw * 0.28;
      const uh = bh * 0.56;
      const lx = cx - bw * 0.24;
      const rx = cx + bw * 0.24;
      shapes.push(`<polygon points="${lx.toFixed(1)},${(cy - uh * 0.55).toFixed(1)} ${(lx + uw * 0.5).toFixed(1)},${(cy + uh * 0.35).toFixed(1)} ${(lx - uw * 0.5).toFixed(1)},${(cy + uh * 0.35).toFixed(1)}" fill="#059669" fill-opacity="0.88"/>`);
      shapes.push(`<polygon points="${(rx - uw * 0.5).toFixed(1)},${(cy - uh * 0.35).toFixed(1)} ${(rx + uw * 0.5).toFixed(1)},${(cy - uh * 0.35).toFixed(1)} ${rx.toFixed(1)},${(cy + uh * 0.55).toFixed(1)}" fill="#DC2626" fill-opacity="0.72"/>`);
      shapes.push(ln(cx - bw * 0.4, cy + 4 * s, cx + bw * 0.4, cy - 4 * s, pal.inkStrong, 3.5 * s, 0.55));
      break;
    }
    case 'case-study': {
      // Crisp Dossier File Folder with upper index tab & spine rules
      const fw = bw * 0.82;
      const fh = bh * 0.72;
      const fx = cx - fw * 0.5;
      const fy = cy - fh * 0.5 + 10 * s;
      shapes.push(`<path d="M${fx.toFixed(1)} ${(fy + 16 * s).toFixed(1)} L${fx.toFixed(1)} ${(fy - 14 * s).toFixed(1)} L${(fx + fw * 0.32).toFixed(1)} ${(fy - 14 * s).toFixed(1)} L${(fx + fw * 0.4).toFixed(1)} ${fy.toFixed(1)} L${(fx + fw).toFixed(1)} ${fy.toFixed(1)} L${(fx + fw).toFixed(1)} ${(fy + fh).toFixed(1)} L${fx.toFixed(1)} ${(fy + fh).toFixed(1)} Z" fill="${esc(pal.surfaceBg)}" fill-opacity="0.95" stroke="${esc(pal.accent)}" stroke-width="2.5"/>`);
      shapes.push(rc(fx + 22 * s, fy + 24 * s, fw * 0.35, 10 * s, pal.accent, 'none', 0, 5, 0.9));
      shapes.push(ln(fx + 22 * s, fy + 56 * s, fx + fw * 0.76, fy + 56 * s, pal.ink, 4 * s, 0.3));
      shapes.push(ln(fx + 22 * s, fy + 78 * s, fx + fw * 0.58, fy + 78 * s, pal.ink, 4 * s, 0.22));
      break;
    }
    case 'profile': {
      // Editorial institutional / person crest silhouette framed vertically
      const pw = bw * 0.58;
      const ph = bh * 0.84;
      shapes.push(rc(cx - pw * 0.5, cy - ph * 0.5, pw, ph, pal.surfaceBg, pal.accent, 2.5, 16, 0.95));
      shapes.push(cr(cx, cy - ph * 0.14, u * 0.15, pal.accent, 'none', 0, 0.88));
      shapes.push(`<path d="M${(cx - pw * 0.28).toFixed(1)} ${(cy + ph * 0.28).toFixed(1)} A${(pw * 0.28).toFixed(1)} ${(ph * 0.22).toFixed(1)} 0 0 1 ${(cx + pw * 0.28).toFixed(1)} ${(cy + ph * 0.28).toFixed(1)} Z" fill="${esc(pal.secondary)}" fill-opacity="0.72"/>`);
      break;
    }
    case 'quote': {
      // Monumental architectural quote marks anchoring attribution rules
      shapes.push(gl('“', cx - bw * 0.16, cy + u * 0.18, u * 0.82, pal.accent, 0.85, true));
      shapes.push(ln(cx - bw * 0.1, cy + u * 0.28, cx + bw * 0.32, cy + u * 0.28, pal.inkStrong, 5 * s, 0.65));
      shapes.push(ln(cx - bw * 0.1, cy + u * 0.38, cx + bw * 0.18, cy + u * 0.38, gold, 4 * s, 0.85));
      break;
    }
    case 'counterpoint': {
      // Stacked thesis stripes cleaved diagonally by sharp counter-argument slash
      [0.24, 0.42, 0.6, 0.78].forEach((f, i) => {
        shapes.push(rc(bx + bw * 0.12, by + bh * f - 7 * s, bw * 0.76, 14 * s, i % 2 === 0 ? pal.surfaceBg : pal.secondary, pal.surfaceBorder, 1.2, 7, 0.82));
      });
      shapes.push(ln(cx + bw * 0.22, by + bh * 0.1, cx - bw * 0.22, by + bh * 0.9, pal.accent, 10 * s, 0.96));
      break;
    }
    case 'deep-dive': {
      // Descending ocean-depth strata bands deepening progressively
      [0.18, 0.38, 0.58, 0.78].forEach((f, i) => {
        shapes.push(rc(bx + bw * (0.06 + i * 0.05), by + bh * f - 14 * s, bw * (0.88 - i * 0.1), 28 * s, pal.accent, 'none', 0, 12, 0.24 + i * 0.22));
      });
      break;
    }
    case 'policy-primer': {
      // Classical civic colonnade pediment + 3 pillars + foundation step
      const cw = bw * 0.78;
      const fx = cx - cw * 0.5;
      const top = by + bh * 0.12;
      const base = by + bh * 0.84;
      shapes.push(`<polygon points="${cx.toFixed(1)},${top.toFixed(1)} ${(fx + cw).toFixed(1)},${(top + bh * 0.22).toFixed(1)} ${fx.toFixed(1)},${(top + bh * 0.22).toFixed(1)}" fill="${esc(pal.accent)}" fill-opacity="0.85"/>`);
      [0.16, 0.45, 0.74].forEach((xf) => {
        shapes.push(rc(fx + cw * xf, top + bh * 0.24, cw * 0.1, bh * 0.44, pal.surfaceBg, pal.accent, 2, 4, 0.94));
      });
      shapes.push(rc(fx, base - 14 * s, cw, 18 * s, pal.secondary, 'none', 0, 6, 0.88));
      break;
    }
    case 'budget-breakdown': {
      // Clean proportional fiscal treemap mosaic (zero numbers!)
      const gap = 8 * s;
      const leftW = bw * 0.5 - gap;
      const rightW = bw * 0.5;
      shapes.push(rc(bx, by + 10 * s, leftW, bh - 20 * s, pal.accent, 'none', 0, 12, 0.88));
      shapes.push(rc(bx + leftW + gap, by + 10 * s, rightW, (bh - 20 * s) * 0.48 - gap, pal.secondary, 'none', 0, 12, 0.82));
      const yLow = by + 10 * s + (bh - 20 * s) * 0.48;
      const hLow = (bh - 20 * s) * 0.52;
      shapes.push(rc(bx + leftW + gap, yLow, rightW * 0.55 - gap, hLow, gold, 'none', 0, 12, 0.88));
      shapes.push(rc(bx + leftW + gap + rightW * 0.55, yLow, rightW * 0.45, hLow, pal.surfaceBg, pal.surfaceBorder, 1.8, 12, 0.95));
      break;
    }
    case 'cost-of-x': {
      // Price tag / receipt silhouette with punch ring & horizontal price bands
      const tw = bw * 0.56;
      const th = bh * 0.82;
      const tx = cx - tw * 0.5;
      const ty = cy - th * 0.5;
      const chm = 28 * s;
      shapes.push(`<polygon points="${(tx + chm).toFixed(1)},${ty.toFixed(1)} ${(tx + tw - chm).toFixed(1)},${ty.toFixed(1)} ${(tx + tw).toFixed(1)},${(ty + chm).toFixed(1)} ${(tx + tw).toFixed(1)},${(ty + th).toFixed(1)} ${tx.toFixed(1)},${(ty + th).toFixed(1)} ${tx.toFixed(1)},${(ty + chm).toFixed(1)}" fill="${esc(pal.surfaceBg)}" fill-opacity="0.96" stroke="${esc(pal.accent)}" stroke-width="2.5"/>`);
      shapes.push(cr(cx, ty + 28 * s, 9 * s, pal.canvasBg, pal.accent, 2.5 * s, 1));
      [0.44, 0.62, 0.78].forEach((f, i) => {
        shapes.push(rc(tx + 22 * s, ty + th * f, tw - 44 * s, 12 * s, i === 2 ? pal.accent : pal.secondary, 'none', 0, 6, i === 2 ? 0.9 : 0.45));
      });
      break;
    }
    case 'checklist': {
      // Clipboard with 3 crisp rounded check-boxes + checkmarks
      const cw = bw * 0.64;
      const ch = bh * 0.84;
      const fx = cx - cw * 0.5;
      const fy = cy - ch * 0.5 + 8 * s;
      shapes.push(rc(fx, fy, cw, ch, pal.surfaceBg, pal.surfaceBorder, 2, 16, 0.95));
      shapes.push(rc(cx - cw * 0.24, fy - 12 * s, cw * 0.48, 22 * s, pal.accent, 'none', 0, 10, 0.95));
      [0.26, 0.5, 0.74].forEach((f, idx) => {
        const ry = fy + ch * f;
        shapes.push(rc(fx + 20 * s, ry - 11 * s, 22 * s, 22 * s, idx < 2 ? pal.secondary : 'none', pal.secondary, 2.2, 6, idx < 2 ? 0.92 : 1));
        shapes.push(ln(fx + 54 * s, ry, fx + cw - 22 * s, ry, pal.ink, 4 * s, idx < 2 ? 0.42 : 0.22));
      });
      break;
    }
    case 'map': {
      // Stylized territory map frame + dashed route trajectory + 3 map pins
      const mw = bw * 0.8;
      const mh = bh * 0.76;
      const mx = cx - mw * 0.5;
      const my = cy - mh * 0.5;
      shapes.push(rc(mx, my, mw, mh, pal.surfaceBg, pal.secondary, 2.2, 18, 0.94));
      shapes.push(`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(mw * 0.38).toFixed(1)}" ry="${(mh * 0.22).toFixed(1)}" fill="none" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
      const p1x = mx + mw * 0.22;
      const p1y = my + mh * 0.66;
      const p2x = cx;
      const p2y = my + mh * 0.34;
      const p3x = mx + mw * 0.78;
      const p3y = my + mh * 0.54;
      shapes.push(`<path d="M${p1x.toFixed(1)} ${p1y.toFixed(1)} Q${cx.toFixed(1)} ${my.toFixed(1)} ${p3x.toFixed(1)} ${p3y.toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="3" stroke-dasharray="6 5"/>`);
      [
        [p1x, p1y, pal.secondary],
        [p2x, p2y, pal.accent],
        [p3x, p3y, gold],
      ].forEach(([px0, py0, col]) => {
        shapes.push(cr(Number(px0), Number(py0), 14 * s, String(col), 'none', 0, 0.22));
        shapes.push(cr(Number(px0), Number(py0), 8 * s, String(col), '#FFFFFF', 2, 1));
      });
      break;
    }
    case 'quiz': {
      // 2x2 A/B/C/D answer option cards with glowing highlighted pick
      const gw = bw * 0.72;
      const gh = bh * 0.76;
      const gx = cx - gw * 0.5;
      const gy = cy - gh * 0.5;
      const cw = (gw - 14 * s) * 0.5;
      const ch = (gh - 14 * s) * 0.5;
      [0, 1, 2, 3].forEach((i) => {
        const qx = gx + (i % 2) * (cw + 14 * s);
        const qy = gy + Math.floor(i / 2) * (ch + 14 * s);
        const hit = i === 1;
        shapes.push(rc(qx, qy, cw, ch, hit ? pal.accent : pal.surfaceBg, hit ? pal.accent : pal.surfaceBorder, 2, 14, hit ? 0.95 : 0.92));
        if (hit) {
          shapes.push(gl('?', qx + cw * 0.5, qy + ch * 0.68, ch * 0.56, '#FFFFFF', 0.96));
        } else {
          shapes.push(cr(qx + cw * 0.5, qy + ch * 0.5, 9 * s, pal.hairline, 'none', 0, 0.85));
        }
      });
      break;
    }
    default: {
      // Architectural layered arch emblem
      shapes.push(cr(cx + u * 0.16, cy - u * 0.14, u * 0.24, pal.secondary, 'none', 0, 0.35));
      shapes.push(rc(cx - u * 0.32, cy - u * 0.24, u * 0.56, u * 0.68, pal.accent, 'none', 0, u * 0.28, 0.76));
      shapes.push(rc(cx - u * 0.12, cy + u * 0.04, u * 0.44, u * 0.38, pal.surfaceBg, pal.surfaceBorder, 2, u * 0.18, 0.88));
      shapes.push(cr(cx + u * 0.1, cy + u * 0.23, 14 * s, gold, 'none', 0, 1));
      break;
    }
  }

  return opacity < 1 ? `<g opacity="${opacity.toFixed(2)}">${shapes.join('')}</g>` : shapes.join('');
}

export function renderKeywordCoverArt(opts: {
  payload: StudioPayload;
  x: number;
  y: number;
  w: number;
  h: number;
  pal: Pal;
  s: number;
}): string {
  const { payload, x, y, w, h, pal, s } = opts;
  const slug = payload.keywordSlug;
  const info = payload.infographic;
  const pillars = info?.pillars || [];
  const steps = info?.steps || [];
  const bars = info?.bars || [];
  const leftCol = info?.leftColumn || { heading: 'Legacy', points: [] };
  const rightCol = info?.rightColumn || { heading: 'Target', points: [] };
  const heroM = info?.heroMetric || { value: payload.cover?.metrics?.[0]?.value || '100%', label: payload.topic };
  const cx = x + w / 2;
  const cy = y + h / 2;
  const gap = Math.max(8, 12 * s);
  const f1 = Math.max(14, 19 * s);
  const f2 = Math.max(16, 23 * s);
  const f0 = Math.max(13, 17 * s);

  const card = (
    rx: number,
    ry: number,
    rw: number,
    rh: number,
    fill = pal.surfaceBg,
    stroke = pal.surfaceBorder,
    sw = 1.8,
    radius = 14
  ) =>
    `<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" rx="${radius}" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}"/>`;

  const txt = (
    content: string,
    tx: number,
    ty: number,
    sz: number,
    fill = pal.ink,
    wt = 700,
    anchor: 'start' | 'middle' | 'end' = 'start',
    serif = false
  ) =>
    `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-size="${sz.toFixed(1)}" font-weight="${wt}" fill="${esc(fill)}" text-anchor="${anchor}" font-family="${
      serif ? "Georgia, 'Times New Roman', serif" : 'Segoe UI, system-ui, sans-serif'
    }">${esc(content)}</text>`;

  switch (slug) {
    case 'explainer': {
      const items = (steps.length ? steps : pillars).slice(0, 3);
      const rh = (h - gap * 2) / 3;
      return items
        .map((it, i) => {
          const ry = y + i * (rh + gap);
          const ox = x + i * (14 * s);
          const rw = w - i * (14 * s);
          const isMid = i === 1;
          return [
            i > 0
              ? `<line x1="${(x + 30 * s).toFixed(1)}" y1="${(ry - gap).toFixed(1)}" x2="${(ox + 30 * s).toFixed(1)}" y2="${ry.toFixed(1)}" stroke="${esc(pal.accent)}" stroke-width="2.5"/>`
              : '',
            card(ox, ry, rw, rh, isMid ? pal.accent : pal.surfaceBg, isMid ? pal.accent : pal.surfaceBorder),
            `<circle cx="${(ox + 30 * s).toFixed(1)}" cy="${(ry + rh / 2).toFixed(1)}" r="${(17 * s).toFixed(1)}" fill="${esc(isMid ? '#FFFFFF' : pal.accent)}"/>`,
            txt(it.code || `0${i + 1}`, ox + 30 * s, ry + rh / 2 + 6 * s, f1, isMid ? pal.accent : '#FFFFFF', 900, 'middle'),
            txt(trunc(it.title, Math.floor((rw - 72 * s) / (f2 * 0.56))), ox + 58 * s, ry + rh * 0.44, f2, isMid ? '#FFFFFF' : pal.inkStrong, 800),
            txt(trunc(it.body, Math.floor((rw - 72 * s) / (f0 * 0.52))), ox + 58 * s, ry + rh * 0.77, f0, isMid ? '#FFFFFF' : pal.muted, 500),
          ].join('');
        })
        .join('');
    }

    case 'what-is-this': {
      const items = pillars.slice(0, 3);
      const out: string[] = [
        card(x, y, w, h, pal.surfaceBg, pal.accent, 2.2, 18),
        `<rect x="${(x + 18 * s).toFixed(1)}" y="${(y + 14 * s).toFixed(1)}" width="${(182 * s).toFixed(1)}" height="${(30 * s).toFixed(1)}" rx="15" fill="${esc(pal.accent)}"/>`,
        txt('NOUN / CONCEPT', x + 109 * s, y + 34 * s, f0, '#FFFFFF', 900, 'middle'),
        txt(trunc(`/${payload.keywordName.toLowerCase()}/`, 22), x + w - 18 * s, y + 36 * s, f1, pal.muted, 600, 'end', true),
        `<line x1="${(x + 18 * s).toFixed(1)}" y1="${(y + 56 * s).toFixed(1)}" x2="${(x + w - 18 * s).toFixed(1)}" y2="${(y + 56 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`,
      ];
      const rowH = (h - 70 * s) / Math.max(1, items.length);
      items.forEach((p, idx) => {
        const ry = y + 62 * s + idx * rowH;
        out.push(`<circle cx="${(x + 28 * s).toFixed(1)}" cy="${(ry + rowH * 0.45).toFixed(1)}" r="${(6 * s).toFixed(1)}" fill="${esc(pal.secondary)}"/>`);
        out.push(txt(trunc(`${p.title}: ${p.body}`, Math.floor((w - 58 * s) / (f1 * 0.52))), x + 46 * s, ry + rowH * 0.52, f1, pal.ink, 600));
      });
      return out.join('');
    }

    case 'how-it-works': {
      const items = (steps.length ? steps : pillars).slice(0, 4);
      const cw = (w - gap * 3) / 4;
      const nh = Math.min(h * 0.72, 165 * s);
      const ny = cy - nh / 2;
      return items
        .map((st, idx) => {
          const nx = x + idx * (cw + gap);
          const isFinal = idx === items.length - 1;
          const arrow =
            idx < items.length - 1
              ? `<line x1="${(nx + cw).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(nx + cw + gap).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${esc(pal.accent)}" stroke-width="3"/>`
              : '';
          return [
            arrow,
            card(nx, ny, cw, nh, isFinal ? pal.accent : pal.surfaceBg, isFinal ? pal.accent : pal.secondary, 2, 14),
            `<circle cx="${(nx + cw / 2).toFixed(1)}" cy="${(ny + 28 * s).toFixed(1)}" r="${(14 * s).toFixed(1)}" fill="${esc(isFinal ? '#FFFFFF' : pal.accent)}"/>`,
            txt(String(idx + 1), nx + cw / 2, ny + 33 * s, f1 * 0.9, isFinal ? pal.accent : '#FFFFFF', 900, 'middle'),
            txt(trunc(st.title, Math.max(8, Math.floor(cw / (f1 * 0.6)))), nx + cw / 2, ny + nh * 0.62, f1 * 0.95, isFinal ? '#FFFFFF' : pal.inkStrong, 800, 'middle'),
            txt(trunc(st.tag || 'STEP', 9), nx + cw / 2, ny + nh * 0.84, f0, isFinal ? '#FFFFFF' : pal.muted, 700, 'middle'),
          ].join('');
        })
        .join('');
    }

    case 'simplified': {
      const items = pillars.slice(0, 3);
      return [
        `<rect x="${(x + 14 * s).toFixed(1)}" y="${(y + 12 * s).toFixed(1)}" width="${(w - 28 * s).toFixed(1)}" height="${(h - 24 * s).toFixed(1)}" rx="24" fill="${esc(pal.secondary)}" fill-opacity="0.16" transform="rotate(-1.8 ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`,
        card(x + 10 * s, y + 6 * s, w - 20 * s, h - 12 * s, pal.surfaceBg, pal.accent, 2.2, 22),
        txt('EXPLAINED WITH ZERO JARGON', cx, y + 34 * s, f1 * 0.85, pal.accent, 900, 'middle'),
        ...items.map((p, idx) => {
          const bw = (w - 56 * s - gap * 2) / 3;
          const bx = x + 28 * s + idx * (bw + gap);
          const by = y + 48 * s;
          const bh = h - 68 * s;
          return [
            card(bx, by, bw, bh, pal.canvasBgAlt || pal.canvasBg, pal.surfaceBorder, 1.5, 16),
            txt(`0${idx + 1}`, bx + bw / 2, by + bh * 0.36, f2 * 1.4, pal.accent, 900, 'middle'),
            txt(trunc(p.title, Math.max(10, Math.floor(bw / (f1 * 0.56)))), bx + bw / 2, by + bh * 0.72, f1 * 0.9, pal.inkStrong, 700, 'middle'),
          ].join('');
        }),
      ].join('');
    }

    case 'knowledge': {
      const items = pillars.slice(0, 2);
      const cw = (w - gap) / 2;
      const initial = (payload.topic || 'K').trim().charAt(0).toUpperCase() || 'K';
      return [
        card(x, y, w, h, pal.surfaceBg, pal.ink, 2, 10),
        `<rect x="${(x + 16 * s).toFixed(1)}" y="${(y + 16 * s).toFixed(1)}" width="${(48 * s).toFixed(1)}" height="${(48 * s).toFixed(1)}" rx="6" fill="${esc(pal.accent)}"/>`,
        txt(initial, x + 40 * s, y + 50 * s, 30 * s, '#FFFFFF', 900, 'middle', true),
        txt('EVERGREEN FOUNDATION BRIEF', x + 78 * s, y + 36 * s, f1 * 0.9, pal.accent, 900),
        txt(trunc(heroM.label, 38), x + 78 * s, y + 56 * s, f1 * 0.9, pal.muted, 600, 'start', true),
        ...items.map((p, idx) => {
          const bx = x + 16 * s + idx * ((w - 40 * s) / 2 + 8 * s);
          const bw = (w - 40 * s) / 2;
          const by = y + 76 * s;
          return [
            card(bx, by, bw, h - 92 * s, pal.canvasBg, pal.hairline, 1.2, 8),
            txt(trunc(p.title, Math.floor(bw / (f1 * 0.55))), bx + 12 * s, by + 26 * s, f1, pal.inkStrong, 800, 'start', true),
            txt(trunc(p.body, Math.floor(bw / (f1 * 0.45))), bx + 12 * s, by + 50 * s, f1 * 0.86, pal.body, 500),
          ].join('');
        }),
      ].join('');
    }

    case 'glossary': {
      const items = pillars.slice(0, 4);
      const cw = (w - gap) / 2;
      const ch = (h - gap) / 2;
      const letters = ['A', 'B', 'C', 'D'];
      return items
        .map((p, idx) => {
          const bx = x + (idx % 2) * (cw + gap);
          const by = y + Math.floor(idx / 2) * (ch + gap);
          return [
            card(bx, by, cw, ch, pal.surfaceBg, pal.surfaceBorder, 1.8, 14),
            `<rect x="${(bx + 12 * s).toFixed(1)}" y="${(by + 12 * s).toFixed(1)}" width="${(26 * s).toFixed(1)}" height="${(26 * s).toFixed(1)}" rx="6" fill="${esc(idx % 2 === 0 ? pal.accent : pal.secondary)}"/>`,
            txt(letters[idx] || 'G', bx + 25 * s, by + 30 * s, f1 * 0.95, '#FFFFFF', 900, 'middle'),
            txt(trunc(p.title, Math.floor((cw - 56 * s) / (f1 * 0.54))), bx + 46 * s, by + 30 * s, f1, pal.inkStrong, 800),
            txt(trunc(p.body, Math.floor((cw - 24 * s) / (f1 * 0.46))), bx + 12 * s, by + ch * 0.72, f1 * 0.84, pal.muted, 500),
          ].join('');
        })
        .join('');
    }

    case 'faq': {
      const q1 = pillars[0]?.title || 'How does this actually work?';
      const a1 = pillars[0]?.body || heroM.label;
      const q2 = pillars[1]?.title || 'What should I verify first?';
      const bH = (h - gap * 2) / 3;
      return [
        card(x, y, w * 0.82, bH, pal.surfaceBg, pal.accent, 2, 18),
        txt('Q1:', x + 16 * s, y + bH * 0.58, f2, pal.accent, 900),
        txt(trunc(q1.endsWith('?') ? q1 : `${q1}?`, Math.floor((w * 0.74) / (f1 * 0.52))), x + 52 * s, y + bH * 0.58, f1, pal.inkStrong, 700),
        card(x + w * 0.14, y + bH + gap, w * 0.86, bH, pal.accent, pal.accent, 2, 18),
        txt('A:', x + w * 0.14 + 16 * s, y + bH + gap + bH * 0.58, f2, '#FFFFFF', 900),
        txt(trunc(a1, Math.floor((w * 0.74) / (f1 * 0.5))), x + w * 0.14 + 44 * s, y + bH + gap + bH * 0.58, f1, '#FFFFFF', 600),
        card(x, y + (bH + gap) * 2, w * 0.76, bH, pal.surfaceBg, pal.surfaceBorder, 1.5, 18),
        txt('Q2:', x + 16 * s, y + (bH + gap) * 2 + bH * 0.58, f2, pal.secondary, 900),
        txt(trunc(q2.endsWith('?') ? q2 : `${q2}?`, Math.floor((w * 0.66) / (f1 * 0.52))), x + 52 * s, y + (bH + gap) * 2 + bH * 0.58, f1, pal.ink, 700),
      ].join('');
    }

    case 'cheat-sheet': {
      const items = pillars.slice(0, 4);
      const cw = (w - 28 * s - gap) / 2;
      const ch = (h - 46 * s - gap) / 2;
      return [
        card(x, y, w, h, pal.surfaceBg, pal.accent, 2, 14),
        `<polygon points="${(x + w - 34 * s).toFixed(1)},${y.toFixed(1)} ${(x + w).toFixed(1)},${(y + 34 * s).toFixed(1)} ${(x + w - 34 * s).toFixed(1)},${(y + 34 * s).toFixed(1)}" fill="${esc(pal.accent)}" fill-opacity="0.3"/>`,
        txt('ONE-PAGE REFERENCE MATRIX', x + 16 * s, y + 26 * s, f1 * 0.85, pal.accent, 900),
        ...items.map((p, idx) => {
          const bx = x + 14 * s + (idx % 2) * (cw + gap);
          const by = y + 38 * s + Math.floor(idx / 2) * (ch + gap);
          return [
            card(bx, by, cw, ch, pal.canvasBg, pal.hairline, 1.2, 8),
            txt(trunc(p.title, Math.floor((cw - 18 * s) / (f1 * 0.52))), bx + 10 * s, by + ch * 0.44, f1 * 0.92, pal.inkStrong, 800),
            txt(trunc(p.body, Math.floor((cw - 18 * s) / (f1 * 0.46))), bx + 10 * s, by + ch * 0.78, f1 * 0.8, pal.muted, 500),
          ].join('');
        }),
      ].join('');
    }

    case 'data': {
      const vals = (bars.length ? bars : [{ label: 'Q1', pct: 38, display: '38%' }, { label: 'Q2', pct: 56, display: '56%' }, { label: 'Q3', pct: 74, display: '74%' }, { label: 'Q4', pct: 95, display: '95%' }]).slice(0, 4);
      const baseY = y + h * 0.82;
      const maxH = h * 0.58;
      const colW = (w - 40 * s) / vals.length;
      const pts: string[] = [];
      const barParts = vals.map((b, i) => {
        const bw = Math.min(54 * s, colW * 0.58);
        const bx = x + 20 * s + i * colW + (colW - bw) / 2;
        const pct = Math.max(15, Math.min(100, b.pct || 50)) / 100;
        const bh = maxH * pct;
        pts.push(`${(bx + bw / 2).toFixed(1)},${(baseY - bh - 10 * s).toFixed(1)}`);
        return [
          `<rect x="${bx.toFixed(1)}" y="${(baseY - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="7" fill="${esc(i === vals.length - 1 ? pal.accent : pal.secondary)}" fill-opacity="${i === vals.length - 1 ? 1 : 0.65}"/>`,
          txt(trunc(b.display, 10), bx + bw / 2, baseY - bh - 16 * s, f1 * 0.88, pal.inkStrong, 900, 'middle'),
          txt(trunc(b.label, 11), bx + bw / 2, baseY + 20 * s, f0, pal.muted, 600, 'middle'),
        ].join('');
      });
      return [
        card(x, y, w, h, pal.surfaceBg, pal.surfaceBorder, 1.8, 16),
        `<line x1="${(x + 18 * s).toFixed(1)}" y1="${baseY.toFixed(1)}" x2="${(x + w - 18 * s).toFixed(1)}" y2="${baseY.toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="2"/>`,
        barParts.join(''),
        `<polyline points="${pts.join(' ')}" fill="none" stroke="${esc(pal.inkStrong)}" stroke-width="2.5" stroke-dasharray="5 4"/>`,
      ].join('');
    }

    case 'statistics': {
      const pct = Math.max(12, Math.min(96, bars[0]?.pct || 72));
      const filled = Math.round((pct / 100) * 40);
      const dots: string[] = [];
      const gw = w * 0.52;
      const cellX = gw / 10;
      const cellY = (h - 32 * s) / 4;
      for (let i = 0; i < 40; i++) {
        const dx = x + 18 * s + (i % 10) * cellX + cellX * 0.4;
        const dy = y + 18 * s + Math.floor(i / 10) * cellY + cellY * 0.45;
        dots.push(`<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="${(Math.min(cellX, cellY) * 0.32).toFixed(1)}" fill="${esc(i < filled ? pal.accent : pal.surfaceBorder)}"/>`);
      }
      const rx = x + w * 0.76;
      const rr = Math.min(w * 0.16, h * 0.32);
      return [
        card(x, y, w, h, pal.surfaceBg, pal.surfaceBorder, 1.8, 16),
        dots.join(''),
        `<circle cx="${rx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rr.toFixed(1)}" fill="none" stroke="${esc(pal.surfaceBorder)}" stroke-width="${(12 * s).toFixed(1)}"/>`,
        `<circle cx="${rx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rr.toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-width="${(12 * s).toFixed(1)}" stroke-dasharray="${((2 * Math.PI * rr * pct) / 100).toFixed(1)} ${(2 * Math.PI * rr).toFixed(1)}" transform="rotate(-90 ${rx.toFixed(1)} ${cy.toFixed(1)})"/>`,
        txt(trunc(heroM.value, 9), rx, cy + 6 * s, f2 * 1.15, pal.inkStrong, 900, 'middle'),
      ].join('');
    }

    case 'analytical': {
      const s1 = steps[0]?.title || 'Primary Driver';
      const s2 = steps[1]?.title || 'Structural Shift';
      const lx = x;
      const lw = w * 0.42;
      const rx = x + w * 0.58;
      const rw = w * 0.42;
      return [
        `<path d="M${(lx + lw).toFixed(1)} ${(y + h * 0.25).toFixed(1)} L${cx.toFixed(1)} ${cy.toFixed(1)} L${rx.toFixed(1)} ${cy.toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="3"/>`,
        `<path d="M${(lx + lw).toFixed(1)} ${(y + h * 0.75).toFixed(1)} L${cx.toFixed(1)} ${cy.toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-width="3"/>`,
        card(lx, y + 6 * s, lw, h * 0.4, pal.surfaceBg, pal.accent, 1.8, 12),
        txt('DRIVER A', lx + 12 * s, y + 26 * s, f1 * 0.78, pal.accent, 900),
        txt(trunc(s1, Math.floor(lw / (f1 * 0.55))), lx + 12 * s, y + h * 0.29, f1 * 0.92, pal.inkStrong, 700),
        card(lx, y + h * 0.54, lw, h * 0.4, pal.surfaceBg, pal.secondary, 1.8, 12),
        txt('DRIVER B', lx + 12 * s, y + h * 0.54 + 20 * s, f1 * 0.78, pal.secondary, 900),
        txt(trunc(s2, Math.floor(lw / (f1 * 0.55))), lx + 12 * s, y + h * 0.83, f1 * 0.92, pal.inkStrong, 700),
        card(rx, y + h * 0.18, rw, h * 0.64, pal.accent, pal.accent, 2, 16),
        txt('NET OUTCOME', rx + rw / 2, y + h * 0.38, f1 * 0.8, '#FFFFFF', 800, 'middle'),
        txt(trunc(heroM.value, 12), rx + rw / 2, y + h * 0.62, f2 * 1.4, '#FFFFFF', 900, 'middle'),
      ].join('');
    }

    case 'facts': {
      const items = pillars.slice(0, 3);
      const rh = (h - gap * 2) / 3;
      return items
        .map((it, i) => {
          const ry = y + i * (rh + gap);
          return [
            card(x, ry, w, rh, pal.surfaceBg, pal.secondary, 1.6, 12),
            `<circle cx="${(x + 26 * s).toFixed(1)}" cy="${(ry + rh / 2).toFixed(1)}" r="${(13 * s).toFixed(1)}" fill="#059669"/>`,
            txt('✓', x + 26 * s, ry + rh / 2 + 5 * s, f1, '#FFFFFF', 900, 'middle'),
            txt(trunc(it.title, Math.floor((w - 60 * s) / (f1 * 0.55))), x + 48 * s, ry + rh * 0.46, f1, pal.inkStrong, 800),
            txt(trunc(it.body, Math.floor((w - 60 * s) / (f1 * 0.48))), x + 48 * s, ry + rh * 0.78, f1 * 0.86, pal.muted, 500),
          ].join('');
        })
        .join('');
    }

    case 'myth-vs-fact': {
      const myth = leftCol.points[0] || pillars[0]?.title || 'Common misconception';
      const fact = rightCol.points[0] || pillars[1]?.title || 'Verified reality';
      const bw = (w - gap) / 2;
      return [
        card(x, y, bw, h, pal.surfaceBg, '#EF4444', 2.4, 16),
        `<rect x="${(x + 12 * s).toFixed(1)}" y="${(y + 12 * s).toFixed(1)}" width="${(96 * s).toFixed(1)}" height="${(28 * s).toFixed(1)}" rx="14" fill="#EF4444"/>`,
        txt('✗ MYTH', x + 60 * s, y + 31 * s, f0, '#FFFFFF', 900, 'middle'),
        txt(trunc(myth, Math.floor((bw - 24 * s) / (f1 * 0.54))), x + 14 * s, y + h * 0.56, f1, pal.inkStrong, 700),
        `<line x1="${(x + 14 * s).toFixed(1)}" y1="${(y + h * 0.54).toFixed(1)}" x2="${(x + bw - 14 * s).toFixed(1)}" y2="${(y + h * 0.54).toFixed(1)}" stroke="#EF4444" stroke-opacity="0.55" stroke-width="2"/>`,
        card(x + bw + gap, y, bw, h, pal.surfaceBg, '#10B981', 2.4, 16),
        `<rect x="${(x + bw + gap + 12 * s).toFixed(1)}" y="${(y + 12 * s).toFixed(1)}" width="${(96 * s).toFixed(1)}" height="${(28 * s).toFixed(1)}" rx="14" fill="#059669"/>`,
        txt('✓ FACT', x + bw + gap + 60 * s, y + 31 * s, f0, '#FFFFFF', 900, 'middle'),
        txt(trunc(fact, Math.floor((bw - 24 * s) / (f1 * 0.52))), x + bw + gap + 14 * s, y + h * 0.56, f1, pal.inkStrong, 800),
      ].join('');
    }

    case 'fact-check': {
      const r = Math.min(w * 0.36, h * 0.62);
      const gx = cx;
      const gy = y + h * 0.72;
      return [
        card(x, y, w, h, pal.surfaceBg, pal.accent, 2, 16),
        `<path d="M${(gx - r).toFixed(1)} ${gy.toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(gx + r).toFixed(1)} ${gy.toFixed(1)}" fill="none" stroke="${esc(pal.surfaceBorder)}" stroke-width="${(18 * s).toFixed(1)}" stroke-linecap="round"/>`,
        `<path d="M${(gx + r * 0.3).toFixed(1)} ${(gy - r * 0.94).toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(gx + r).toFixed(1)} ${gy.toFixed(1)}" fill="none" stroke="#10B981" stroke-width="${(18 * s).toFixed(1)}" stroke-linecap="round"/>`,
        `<line x1="${gx.toFixed(1)}" y1="${gy.toFixed(1)}" x2="${(gx + r * 0.62).toFixed(1)}" y2="${(gy - r * 0.58).toFixed(1)}" stroke="${esc(pal.accent)}" stroke-width="5" stroke-linecap="round"/>`,
        `<circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="${(9 * s).toFixed(1)}" fill="${esc(pal.inkStrong)}"/>`,
        txt('CLAIM AUDIT: VERIFIED', gx, y + h * 0.9, f1, '#059669', 900, 'middle'),
      ].join('');
    }

    case 'one-number-decoded': {
      const topH = h * 0.54;
      const lowH = h - topH - gap;
      const cw = (w - gap) / 2;
      return [
        card(x, y, w, topH, pal.accent, pal.accent, 2, 16),
        txt(trunc(heroM.value, 14), cx, y + topH * 0.62, Math.max(30, 52 * s), '#FFFFFF', 900, 'middle'),
        txt(trunc(heroM.label, 42), cx, y + topH * 0.86, f1 * 0.85, '#FFFFFF', 600, 'middle'),
        card(x, y + topH + gap, cw, lowH, pal.surfaceBg, '#10B981', 1.8, 12),
        txt('WHAT IT COUNTS', x + 12 * s, y + topH + gap + 22 * s, f1 * 0.78, '#059669', 900),
        txt(trunc(leftCol.points[0] || 'Official base figure', Math.floor((cw - 24 * s) / (f1 * 0.5))), x + 12 * s, y + topH + gap + lowH * 0.72, f1 * 0.9, pal.ink, 600),
        card(x + cw + gap, y + topH + gap, cw, lowH, pal.surfaceBg, '#EF4444', 1.8, 12),
        txt('WHAT IT HIDES', x + cw + gap + 12 * s, y + topH + gap + 22 * s, f1 * 0.78, '#EF4444', 900),
        txt(trunc(rightCol.points[0] || 'Unmeasured caveats', Math.floor((cw - 24 * s) / (f1 * 0.5))), x + cw + gap + 12 * s, y + topH + gap + lowH * 0.72, f1 * 0.9, pal.ink, 600),
      ].join('');
    }

    case 'paradox': {
      const b1 = bars[0] || { label: 'Metric A', display: '92%' };
      const b2 = bars[1] || { label: 'Metric B', display: '18%' };
      const cw = w * 0.42;
      return [
        card(x, y + 10 * s, cw, h - 20 * s, pal.surfaceBg, pal.secondary, 2.2, 16),
        txt(trunc(b1.display, 10), x + cw / 2, y + h * 0.48, f2 * 1.6, pal.secondary, 900, 'middle'),
        txt(trunc(b1.label, 18), x + cw / 2, y + h * 0.74, f1 * 0.85, pal.body, 700, 'middle'),
        `<polygon points="${cx.toFixed(1)},${(cy - 26 * s).toFixed(1)} ${(cx + 26 * s).toFixed(1)},${cy.toFixed(1)} ${cx.toFixed(1)},${(cy + 26 * s).toFixed(1)} ${(cx - 26 * s).toFixed(1)},${cy.toFixed(1)}" fill="${esc(pal.accent)}"/>`,
        txt('VS', cx, cy + 5 * s, f1 * 0.88, '#FFFFFF', 900, 'middle'),
        card(x + w - cw, y + 10 * s, cw, h - 20 * s, pal.surfaceBg, pal.accent, 2.2, 16),
        txt(trunc(b2.display, 10), x + w - cw / 2, y + h * 0.48, f2 * 1.6, pal.accent, 900, 'middle'),
        txt(trunc(b2.label, 18), x + w - cw / 2, y + h * 0.74, f1 * 0.85, pal.body, 700, 'middle'),
      ].join('');
    }

    case 'ranking-top-n': {
      const items = (bars.length ? bars : pillars.map((p, i) => ({ label: p.title, display: `#${i + 1}`, pct: 90 - i * 18 }))).slice(0, 3);
      const order = [1, 0, 2]; // #2 left, #1 tall center, #3 right
      const pw = (w - gap * 2) / 3;
      const base = y + h * 0.9;
      return order
        .map((rankIdx, slot) => {
          const item = items[rankIdx] || items[0];
          const px = x + slot * (pw + gap);
          const ph = h * (rankIdx === 0 ? 0.72 : rankIdx === 1 ? 0.54 : 0.4);
          const isWin = rankIdx === 0;
          return [
            `<rect x="${px.toFixed(1)}" y="${(base - ph).toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="12" fill="${esc(isWin ? pal.accent : pal.surfaceBg)}" stroke="${esc(isWin ? pal.accent : pal.surfaceBorder)}" stroke-width="2"/>`,
            txt(`#${rankIdx + 1}`, px + pw / 2, base - ph + 28 * s, f2 * 1.25, isWin ? '#FFFFFF' : pal.accent, 900, 'middle'),
            txt(trunc(item?.label || '', Math.floor(pw / (f1 * 0.56))), px + pw / 2, base - 16 * s, f1 * 0.82, isWin ? '#FFFFFF' : pal.inkStrong, 700, 'middle'),
          ].join('');
        })
        .join('');
    }

    case 'comparison': {
      const bw = (w - gap) / 2;
      return [
        card(x, y, bw, h, pal.surfaceBg, pal.accent, 2, 16),
        txt(trunc(leftCol.heading, 18), x + 14 * s, y + 30 * s, f1, pal.accent, 900),
        txt(trunc(leftCol.points[0] || pillars[0]?.title, Math.floor((bw - 24 * s) / (f1 * 0.52))), x + 14 * s, y + h * 0.58, f1 * 0.9, pal.ink, 600),
        txt(trunc(leftCol.points[1] || '', Math.floor((bw - 24 * s) / (f1 * 0.52))), x + 14 * s, y + h * 0.8, f1 * 0.86, pal.muted, 500),
        card(x + bw + gap, y, bw, h, pal.surfaceBg, pal.secondary, 2, 16),
        txt(trunc(rightCol.heading, 18), x + bw + gap + 14 * s, y + 30 * s, f1, pal.secondary, 900),
        txt(trunc(rightCol.points[0] || pillars[1]?.title, Math.floor((bw - 24 * s) / (f1 * 0.52))), x + bw + gap + 14 * s, y + h * 0.58, f1 * 0.9, pal.ink, 600),
        txt(trunc(rightCol.points[1] || '', Math.floor((bw - 24 * s) / (f1 * 0.52))), x + bw + gap + 14 * s, y + h * 0.8, f1 * 0.86, pal.muted, 500),
        `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(17 * s).toFixed(1)}" fill="${esc(pal.inkStrong)}"/>`,
        txt('VS', cx, cy + 5 * s, f1 * 0.85, '#FFFFFF', 900, 'middle'),
      ].join('');
    }

    case 'timeline': {
      const items = (steps.length ? steps : pillars).slice(0, 4);
      const x1 = x + 28 * s;
      const x2 = x + w - 28 * s;
      return [
        card(x, y, w, h, pal.surfaceBg, pal.surfaceBorder, 1.8, 16),
        `<line x1="${x1.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${esc(pal.accent)}" stroke-width="3.5" stroke-dasharray="6 5"/>`,
        ...items.map((st, idx) => {
          const px = x1 + (x2 - x1) * (idx / Math.max(1, items.length - 1));
          const above = idx % 2 === 0;
          return [
            `<circle cx="${px.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(12 * s).toFixed(1)}" fill="${esc(idx === items.length - 1 ? pal.secondary : pal.accent)}" stroke="${esc(pal.surfaceBg)}" stroke-width="3"/>`,
            txt(trunc(st.code || `T${idx + 1}`, 8), px, above ? cy - 22 * s : cy + 32 * s, f1 * 0.82, pal.accent, 900, 'middle'),
            txt(trunc(st.title, 13), px, above ? cy - 40 * s : cy + 50 * s, f1 * 0.8, pal.inkStrong, 700, 'middle'),
          ].join('');
        }),
      ].join('');
    }

    case 'before-after': {
      const bw = w * 0.43;
      return [
        card(x, y + 6 * s, bw, h - 12 * s, pal.canvasBg, pal.muted, 1.8, 14),
        txt('BEFORE', x + 14 * s, y + 32 * s, f1 * 0.85, pal.muted, 900),
        txt(trunc(leftCol.points[0] || leftCol.heading, Math.floor((bw - 24 * s) / (f1 * 0.5))), x + 14 * s, cy + 12 * s, f1 * 0.92, pal.body, 600),
        `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(18 * s).toFixed(1)}" fill="${esc(pal.accent)}"/>`,
        txt('→', cx, cy + 6 * s, f2 * 1.1, '#FFFFFF', 900, 'middle'),
        card(x + w - bw, y + 6 * s, bw, h - 12 * s, pal.surfaceBg, pal.accent, 2.5, 14),
        txt('AFTER', x + w - bw + 14 * s, y + 32 * s, f1 * 0.85, pal.accent, 900),
        txt(trunc(rightCol.points[0] || rightCol.heading, Math.floor((bw - 24 * s) / (f1 * 0.5))), x + w - bw + 14 * s, cy + 12 * s, f1 * 0.92, pal.inkStrong, 800),
      ].join('');
    }

    case 'then-vs-now': {
      const xL = x + w * 0.16;
      const xR = x + w * 0.84;
      const b0 = bars[0] || { label: 'Metric', display: heroM.value };
      return [
        card(x, y, w, h, pal.surfaceBg, pal.surfaceBorder, 1.8, 16),
        `<line x1="${xL.toFixed(1)}" y1="${(y + 34 * s).toFixed(1)}" x2="${xL.toFixed(1)}" y2="${(y + h - 18 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="2"/>`,
        `<line x1="${xR.toFixed(1)}" y1="${(y + 34 * s).toFixed(1)}" x2="${xR.toFixed(1)}" y2="${(y + h - 18 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="2"/>`,
        txt('THEN', xL, y + 24 * s, f1 * 0.85, pal.muted, 900, 'middle'),
        txt('NOW', xR, y + 24 * s, f1 * 0.85, pal.accent, 900, 'middle'),
        `<line x1="${xL.toFixed(1)}" y1="${(y + h * 0.72).toFixed(1)}" x2="${xR.toFixed(1)}" y2="${(y + h * 0.36).toFixed(1)}" stroke="${esc(pal.accent)}" stroke-width="4"/>`,
        `<line x1="${xL.toFixed(1)}" y1="${(y + h * 0.44).toFixed(1)}" x2="${xR.toFixed(1)}" y2="${(y + h * 0.64).toFixed(1)}" stroke="${esc(pal.secondary)}" stroke-width="3" stroke-dasharray="6 4"/>`,
        `<circle cx="${xL.toFixed(1)}" cy="${(y + h * 0.72).toFixed(1)}" r="${(7 * s).toFixed(1)}" fill="${esc(pal.muted)}"/>`,
        `<circle cx="${xR.toFixed(1)}" cy="${(y + h * 0.36).toFixed(1)}" r="${(9 * s).toFixed(1)}" fill="${esc(pal.accent)}"/>`,
        txt(trunc(b0.display, 14), cx, y + h * 0.25, f2, pal.inkStrong, 900, 'middle'),
      ].join('');
    }

    case 'roadmap': {
      const items = (steps.length ? steps : pillars).slice(0, 3);
      return [
        card(x, y, w, h, pal.surfaceBg, pal.surfaceBorder, 1.8, 16),
        `<path d="M${(x + 28 * s).toFixed(1)} ${(y + h * 0.78).toFixed(1)} Q${cx.toFixed(1)} ${(y + h * 0.65).toFixed(1)} ${(x + w - 28 * s).toFixed(1)} ${(y + h * 0.24).toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="4" stroke-linecap="round"/>`,
        ...items.map((st, idx) => {
          const t = idx / Math.max(1, items.length - 1);
          const px = x + 36 * s + (w - 72 * s) * t;
          const py = y + h * (0.76 - t * 0.5);
          return [
            `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(10 * s).toFixed(1)}" fill="${esc(idx === items.length - 1 ? pal.secondary : pal.accent)}" stroke="${esc(pal.surfaceBg)}" stroke-width="3"/>`,
            txt(trunc(st.title, 15), px, py - 18 * s, f1 * 0.85, pal.inkStrong, 800, idx === 0 ? 'start' : idx === 2 ? 'end' : 'middle'),
          ].join('');
        }),
      ].join('');
    }

    case 'state-of-play': {
      const items = (bars.length ? bars : pillars).slice(0, 3);
      const rc = Math.min(w * 0.16, h * 0.34);
      const rx = x + rc + 24 * s;
      return [
        card(x, y, w, h, pal.surfaceBg, pal.secondary, 2, 16),
        `<circle cx="${rx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rc.toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-opacity="0.35" stroke-width="2"/>`,
        `<circle cx="${rx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(rc * 0.58).toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-opacity="0.55" stroke-width="2"/>`,
        `<circle cx="${rx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(8 * s).toFixed(1)}" fill="${esc(pal.secondary)}"/>`,
        txt('LIVE STATUS', rx, y + h - 14 * s, f1 * 0.72, pal.secondary, 900, 'middle'),
        ...items.map((it, idx) => {
          const bx = rx + rc + 22 * s;
          const bw = w - (bx - x) - 16 * s;
          const rh = (h - 28 * s) / 3;
          const ry = y + 14 * s + idx * rh;
          return txt(`• ${trunc(('label' in it ? it.label : it.title) || '', Math.floor(bw / (f1 * 0.55)))}`, bx, ry + rh * 0.6, f1 * 0.9, pal.inkStrong, 700);
        }),
      ].join('');
    }

    case 'insights': {
      const items = pillars.slice(0, 3);
      return [
        card(x, y, w, h, pal.surfaceBg, pal.accent, 1.8, 16),
        [0.42, 0.28, 0.14].map((mul, idx) => `<circle cx="${(x + w * 0.22).toFixed(1)}" cy="${cy.toFixed(1)}" r="${(Math.min(w, h) * mul).toFixed(1)}" fill="${esc(idx === 2 ? pal.accent : 'none')}" fill-opacity="${idx === 2 ? 0.9 : 0}" stroke="${esc(pal.gold || pal.accent)}" stroke-opacity="0.55" stroke-width="2"/>`).join(''),
        ...items.map((p, idx) => {
          const ry = y + 22 * s + idx * ((h - 32 * s) / 3);
          return txt(`${idx + 1}st Order · ${trunc(p.title, Math.floor((w * 0.52) / (f1 * 0.55)))}`, x + w * 0.44, ry + 16 * s, f1 * 0.9, pal.inkStrong, 700);
        }),
      ].join('');
    }

    case 'why-it-matters': {
      const tr = Math.min(w * 0.18, h * 0.36);
      const tx = x + tr + 24 * s;
      const items = pillars.slice(0, 3);
      return [
        card(x, y, w, h, pal.surfaceBg, pal.accent, 2, 16),
        `<circle cx="${tx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${tr.toFixed(1)}" fill="none" stroke="${esc(pal.hairline)}" stroke-width="3"/>`,
        `<circle cx="${tx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(tr * 0.66).toFixed(1)}" fill="none" stroke="${esc(pal.secondary)}" stroke-width="4"/>`,
        `<circle cx="${tx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(tr * 0.3).toFixed(1)}" fill="${esc(pal.accent)}"/>`,
        ...items.map((p, idx) => {
          const ry = y + 20 * s + idx * ((h - 28 * s) / 3);
          return txt(`→ ${trunc(p.title, Math.floor((w - tr * 2 - 64 * s) / (f1 * 0.55)))}`, tx + tr + 20 * s, ry + 18 * s, f1 * 0.92, pal.inkStrong, 700);
        }),
      ].join('');
    }

    case 'winners-losers': {
      const bw = (w - gap) / 2;
      return [
        card(x, y, bw, h, pal.surfaceBg, '#059669', 2.2, 16),
        txt('▲ WINNERS', x + 14 * s, y + 28 * s, f1 * 0.88, '#059669', 900),
        txt(trunc(leftCol.points[0] || pillars[0]?.title, Math.floor((bw - 24 * s) / (f1 * 0.52))), x + 14 * s, y + h * 0.56, f1 * 0.92, pal.inkStrong, 700),
        txt(trunc(leftCol.points[1] || '', Math.floor((bw - 24 * s) / (f1 * 0.52))), x + 14 * s, y + h * 0.78, f1 * 0.84, pal.muted, 500),
        card(x + bw + gap, y, bw, h, pal.surfaceBg, '#DC2626', 2.2, 16),
        txt('▼ LOSERS', x + bw + gap + 14 * s, y + 28 * s, f1 * 0.88, '#DC2626', 900),
        txt(trunc(rightCol.points[0] || pillars[1]?.title, Math.floor((bw - 24 * s) / (f1 * 0.52))), x + bw + gap + 14 * s, y + h * 0.56, f1 * 0.92, pal.inkStrong, 700),
        txt(trunc(rightCol.points[1] || '', Math.floor((bw - 24 * s) / (f1 * 0.52))), x + bw + gap + 14 * s, y + h * 0.78, f1 * 0.84, pal.muted, 500),
      ].join('');
    }

    case 'case-study': {
      const items = pillars.slice(0, 3);
      return [
        `<path d="M${x.toFixed(1)} ${y.toFixed(1)} L${(x + 130 * s).toFixed(1)} ${y.toFixed(1)} L${(x + 150 * s).toFixed(1)} ${(y + 20 * s).toFixed(1)} L${(x + w).toFixed(1)} ${(y + 20 * s).toFixed(1)} L${(x + w).toFixed(1)} ${(y + h).toFixed(1)} L${x.toFixed(1)} ${(y + h).toFixed(1)} Z" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.accent)}" stroke-width="2.2"/>`,
        txt('CASE #01', x + 14 * s, y + 15 * s, f1 * 0.78, pal.accent, 900),
        ...items.map((p, idx) => {
          const ry = y + 36 * s + idx * ((h - 46 * s) / 3);
          return txt(`• ${trunc(p.title, Math.floor((w - 32 * s) / (f1 * 0.52)))}`, x + 16 * s, ry + 16 * s, f1 * 0.92, pal.inkStrong, 700, 'start', true);
        }),
      ].join('');
    }

    case 'profile': {
      const words = (payload.cover?.title || payload.topic || 'PR').split(' ').filter(Boolean);
      const initials = words.slice(0, 2).map((w0) => w0[0]?.toUpperCase() || '').join('') || 'PR';
      const r = Math.min(w * 0.16, h * 0.34);
      const px = x + r + 24 * s;
      return [
        card(x, y, w, h, pal.surfaceBg, pal.accent, 2.2, 10),
        `<circle cx="${px.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${esc(pal.accent)}" fill-opacity="0.14" stroke="${esc(pal.accent)}" stroke-width="2.5"/>`,
        txt(initials, px, cy + 10 * s, f2 * 1.6, pal.accent, 900, 'middle', true),
        txt(trunc(heroM.value, 22), px + r + 20 * s, cy - 10 * s, f2 * 1.15, pal.inkStrong, 900, 'start', true),
        txt(trunc(heroM.label, 34), px + r + 20 * s, cy + 18 * s, f1 * 0.9, pal.body, 500, 'start', true),
      ].join('');
    }

    case 'quote': {
      const qTitle = payload.cover?.title || payload.topic;
      return [
        card(x, y, w, h, pal.surfaceBg, pal.accent, 2.2, 14),
        `<rect x="${(x + 16 * s).toFixed(1)}" y="${(y + 18 * s).toFixed(1)}" width="5" height="${(h - 36 * s).toFixed(1)}" rx="2.5" fill="${esc(pal.accent)}"/>`,
        txt(`“${trunc(qTitle, Math.floor((w - 58 * s) / (f1 * 0.54)))}”`, x + 36 * s, cy - 4 * s, f2 * 0.96, pal.inkStrong, 700, 'start', true),
        txt(`— ${trunc(heroM.value || payload.topic, 34)}`, x + 36 * s, cy + 28 * s, f1 * 0.88, pal.accent, 700),
      ].join('');
    }

    case 'counterpoint': {
      const bw = (w - gap) / 2;
      return [
        card(x, y, bw, h, pal.surfaceBg, pal.hairline, 1.8, 14),
        txt('MAINSTREAM CLAIM', x + 12 * s, y + 28 * s, f1 * 0.78, pal.muted, 900),
        txt(trunc(leftCol.points[0] || leftCol.heading, Math.floor((bw - 24 * s) / (f1 * 0.52))), x + 12 * s, cy + 10 * s, f1 * 0.92, pal.ink, 600, 'start', true),
        card(x + bw + gap, y, bw, h, pal.accent, pal.accent, 2, 14),
        txt('COUNTERPOINT', x + bw + gap + 12 * s, y + 28 * s, f1 * 0.78, '#FFFFFF', 900),
        txt(trunc(rightCol.points[0] || rightCol.heading, Math.floor((bw - 24 * s) / (f1 * 0.52))), x + bw + gap + 12 * s, cy + 10 * s, f1 * 0.92, '#FFFFFF', 800, 'start', true),
      ].join('');
    }

    case 'deep-dive': {
      const layers = (steps.length ? steps : pillars).slice(0, 3);
      const rh = (h - gap * 2) / 3;
      const depthLabels = ['SURFACE', 'MECHANISM', 'BEDROCK'];
      return layers
        .map((it, idx) => {
          const ry = y + idx * (rh + gap);
          const inset = idx * 14 * s;
          return [
            card(x + inset, ry, w - inset * 2, rh, idx === 2 ? pal.accent : pal.surfaceBg, pal.accent, 1.8, 12),
            txt(depthLabels[idx] || `L${idx + 1}`, x + inset + 14 * s, ry + rh * 0.6, f1 * 0.8, idx === 2 ? '#FFFFFF' : pal.accent, 900),
            txt(trunc(it.title, Math.floor((w - inset * 2 - 110 * s) / (f1 * 0.54))), x + inset + 98 * s, ry + rh * 0.6, f1 * 0.92, idx === 2 ? '#FFFFFF' : pal.inkStrong, 700),
          ].join('');
        })
        .join('');
    }

    case 'policy-primer': {
      const items = (steps.length ? steps : pillars).slice(0, 3);
      const cw = (w - gap * 2) / 3;
      const pedH = 26 * s;
      return [
        `<polygon points="${cx.toFixed(1)},${y.toFixed(1)} ${(x + w).toFixed(1)},${(y + pedH).toFixed(1)} ${x.toFixed(1)},${(y + pedH).toFixed(1)}" fill="${esc(pal.accent)}"/>`,
        ...items.map((p, idx) => {
          const bx = x + idx * (cw + gap);
          const by = y + pedH + 8 * s;
          return [
            card(bx, by, cw, h - pedH - 8 * s, pal.surfaceBg, pal.accent, 1.8, 8),
            txt(trunc(p.tag || `0${idx + 1}`, 12), bx + cw / 2, by + 26 * s, f1 * 0.78, pal.accent, 900, 'middle'),
            txt(trunc(p.title, Math.floor((cw - 14 * s) / (f1 * 0.54))), bx + cw / 2, by + (h - pedH) * 0.58, f1 * 0.88, pal.inkStrong, 700, 'middle', true),
          ].join('');
        }),
      ].join('');
    }

    case 'budget-breakdown': {
      const items = bars.slice(0, 4);
      const colors = [pal.accent, pal.secondary, pal.gold || pal.ink, pal.muted];
      const totalPct = Math.max(1, items.reduce((acc, b) => acc + Math.max(10, b.pct || 25), 0));
      let curX = x;
      const strip = items.map((b, idx) => {
        const segW = (w * Math.max(10, b.pct || 25)) / totalPct;
        const r = `<rect x="${curX.toFixed(1)}" y="${(y + 8 * s).toFixed(1)}" width="${Math.max(4, segW - 3).toFixed(1)}" height="${(24 * s).toFixed(1)}" rx="6" fill="${esc(colors[idx % colors.length])}"/>`;
        curX += segW;
        return r;
      });
      const rows = items.slice(0, 3).map((b, idx) => {
        const ry = y + 48 * s + idx * ((h - 54 * s) / 3);
        return [
          `<circle cx="${(x + 14 * s).toFixed(1)}" cy="${(ry + 12 * s).toFixed(1)}" r="${(5 * s).toFixed(1)}" fill="${esc(colors[idx % colors.length])}"/>`,
          txt(trunc(b.label, 24), x + 28 * s, ry + 16 * s, f1 * 0.9, pal.ink, 600),
          txt(trunc(b.display, 12), x + w - 12 * s, ry + 16 * s, f1 * 0.9, pal.inkStrong, 900, 'end'),
        ].join('');
      });
      return [card(x, y, w, h, pal.surfaceBg, pal.surfaceBorder, 1.8, 14), strip.join(''), rows.join('')].join('');
    }

    case 'cost-of-x': {
      const items = bars.slice(0, 3);
      return [
        card(x + w * 0.08, y, w * 0.84, h, pal.surfaceBg, pal.accent, 2, 10),
        txt('ITEMIZED COST RECEIPT', cx, y + 26 * s, f1 * 0.8, pal.accent, 900, 'middle'),
        `<line x1="${(x + w * 0.14).toFixed(1)}" y1="${(y + 36 * s).toFixed(1)}" x2="${(x + w * 0.86).toFixed(1)}" y2="${(y + 36 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-dasharray="4 4"/>`,
        ...items.map((b, idx) => {
          const ry = y + 58 * s + idx * ((h - 70 * s) / 3);
          return [
            txt(trunc(b.label, 22), x + w * 0.14, ry, f1 * 0.88, pal.body, 600),
            txt(trunc(b.display, 10), x + w * 0.86, ry, f1 * 0.9, pal.inkStrong, 900, 'end'),
          ].join('');
        }),
      ].join('');
    }

    case 'checklist': {
      const items = (steps.length ? steps : pillars).slice(0, 3);
      const rh = (h - 24 * s) / 3;
      return [
        card(x, y, w, h, pal.surfaceBg, pal.accent, 2, 14),
        ...items.map((st, idx) => {
          const ry = y + 14 * s + idx * rh;
          return [
            `<rect x="${(x + 16 * s).toFixed(1)}" y="${(ry + 6 * s).toFixed(1)}" width="${(22 * s).toFixed(1)}" height="${(22 * s).toFixed(1)}" rx="6" fill="${esc(idx < 2 ? pal.secondary : 'none')}" stroke="${esc(pal.secondary)}" stroke-width="2"/>`,
            idx < 2 ? txt('✓', x + 27 * s, ry + 22 * s, f1 * 0.9, '#FFFFFF', 900, 'middle') : '',
            txt(trunc(st.title, Math.floor((w - 56 * s) / (f1 * 0.54))), x + 48 * s, ry + 22 * s, f1 * 0.94, pal.inkStrong, 700),
          ].join('');
        }),
      ].join('');
    }

    case 'map': {
      const items = pillars.slice(0, 3);
      const p1x = x + w * 0.22;
      const p1y = y + h * 0.34;
      const p2x = x + w * 0.54;
      const p2y = y + h * 0.62;
      const p3x = x + w * 0.78;
      const p3y = y + h * 0.32;
      return [
        card(x, y, w, h, pal.surfaceBg, pal.secondary, 1.8, 16),
        `<polygon points="${(x + w * 0.12).toFixed(1)},${(y + h * 0.45).toFixed(1)} ${(x + w * 0.36).toFixed(1)},${(y + h * 0.16).toFixed(1)} ${(x + w * 0.84).toFixed(1)},${(y + h * 0.22).toFixed(1)} ${(x + w * 0.9).toFixed(1)},${(y + h * 0.72).toFixed(1)} ${(x + w * 0.48).toFixed(1)},${(y + h * 0.84).toFixed(1)} ${(x + w * 0.18).toFixed(1)},${(y + h * 0.74).toFixed(1)}" fill="${esc(pal.canvasBgAlt || pal.canvasBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.5"/>`,
        `<path d="M${p1x.toFixed(1)} ${p1y.toFixed(1)} Q${cx.toFixed(1)} ${(y + 18 * s).toFixed(1)} ${p3x.toFixed(1)} ${p3y.toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="2.5" stroke-dasharray="6 4"/>`,
        `<line x1="${p1x.toFixed(1)}" y1="${p1y.toFixed(1)}" x2="${p2x.toFixed(1)}" y2="${p2y.toFixed(1)}" stroke="${esc(pal.secondary)}" stroke-width="2.5"/>`,
        ...[
          [p1x, p1y, items[0]?.title || 'Hub A'],
          [p2x, p2y, items[1]?.title || 'Hub B'],
          [p3x, p3y, items[2]?.title || 'Hub C'],
        ].map(([px0, py0, lbl]) => {
          const px = Number(px0);
          const py = Number(py0);
          return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(8 * s).toFixed(1)}" fill="${esc(pal.accent)}" stroke="#FFFFFF" stroke-width="2.5"/>${txt(trunc(lbl, 12), px, py + 22 * s, f1 * 0.78, pal.inkStrong, 800, 'middle')}`;
        }),
      ].join('');
    }

    case 'quiz': {
      const items = pillars.slice(0, 4);
      const optW = (w - 28 * s - gap) / 2;
      const optH = (h - 46 * s - gap) / 2;
      const tags = ['A', 'B', 'C', 'D'];
      return [
        card(x, y, w, h, pal.surfaceBg, pal.accent, 2.2, 16),
        txt('TEST YOUR KNOWLEDGE', x + 16 * s, y + 28 * s, f0, pal.accent, 900),
        ...items.map((p, idx) => {
          const bx = x + 14 * s + (idx % 2) * (optW + gap);
          const by = y + 38 * s + Math.floor(idx / 2) * (optH + gap);
          const hit = idx === 1;
          return [
            card(bx, by, optW, optH, hit ? pal.accent : pal.canvasBg, hit ? pal.accent : pal.surfaceBorder, 1.5, 10),
            txt(`${tags[idx]}. ${trunc(p.title, Math.floor((optW - 36 * s) / (f1 * 0.54)))}`, bx + 12 * s, by + optH * 0.62, f1 * 0.88, hit ? '#FFFFFF' : pal.inkStrong, 800),
          ].join('');
        }),
      ].join('');
    }

    default: {
      return [
        card(x, y, w, h, pal.surfaceBg, pal.accent, 2, 16),
        txt(trunc(heroM.value, 16), cx, cy, f2 * 1.6, pal.accent, 900, 'middle'),
        txt(trunc(heroM.label, 38), cx, cy + 28 * s, f1, pal.body, 600, 'middle'),
      ].join('');
    }
  }
}
