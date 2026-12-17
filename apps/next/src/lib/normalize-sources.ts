import type { SourceItem } from '../types';

const URL_RE = /https?:\/\/[^\s<>"']+/i;

/** Pull a URL out of a free-form citation and strip trailing punctuation. */
export function extractUrl(text: string): string | null {
  const match = text.match(URL_RE);
  if (!match) return null;
  return match[0].replace(/[.,;:)\]]+$/, '');
}

function normalizeUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const s = value.trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) return s;
  // Bare domain like rbi.org.in -> https://rbi.org.in
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s)) return `https://${s}`;
  return null;
}

function toItem(raw: unknown): SourceItem | null {
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    const url = normalizeUrl(obj.url ?? obj.link);
    const titleRaw = obj.title ?? obj.citation ?? obj.label ?? '';
    let title = typeof titleRaw === 'string' ? titleRaw.replace(/\s+/g, ' ').trim() : '';
    if (!title && url) title = url;
    if (!title) return null;
    return { title, url };
  }

  if (typeof raw !== 'string') return null;

  const text = raw.replace(/\s+/g, ' ').trim();
  if (!text) return null;

  const url = extractUrl(text);
  if (!url) return { title: text, url: null };

  // Remove the URL and any dangling separator to get the citation title.
  const title = text
    .replace(url, '')
    .replace(/\s*[-–—|]\s*$/, '')
    .replace(/^\s*[-–—|]\s*/, '')
    .trim();

  return { title: title || url, url };
}

/**
 * Normalize an incoming array or delimited string of citations / URLs / source
 * objects into a deduplicated, ordered SourceItem[].
 */
export function normalizeSourceItems(input: unknown): SourceItem[] {
  let rawItems: unknown[] = [];

  if (Array.isArray(input)) {
    rawItems = input;
  } else if (typeof input === 'string') {
    rawItems = input.split(/\r?\n|\|/);
  } else if (input && typeof input === 'object') {
    rawItems = [input];
  } else {
    return [];
  }

  const seen = new Set<string>();
  const items: SourceItem[] = [];

  for (const raw of rawItems) {
    const item = toItem(raw);
    if (!item) continue;
    const key = `${item.title.toLowerCase()}|${item.url ?? ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    items.push(item);
  }

  return items;
}

/** Compose a structured source back into the legacy "Title - URL" string. */
export function composeSourceString(item: SourceItem): string {
  return item.url ? `${item.title} - ${item.url}` : item.title;
}

/**
 * Normalize an incoming array or delimited string of source citations / URLs
 * into a deduplicated string[] while preserving commas inside source titles.
 * (Legacy helper - new code should prefer normalizeSourceItems.)
 */
export function normalizeSources(input: unknown): string[] {
  return normalizeSourceItems(input).map(composeSourceString);
}
