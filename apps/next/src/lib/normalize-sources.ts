/**
 * Normalize an incoming array or delimited string of source citations / URLs
 * into a deduplicated string[] while preserving commas inside source titles.
 */
export function normalizeSources(input: unknown): string[] {
  let rawItems: string[] = [];

  if (Array.isArray(input)) {
    rawItems = input.map((v) => (typeof v === 'string' ? v : String(v ?? '')));
  } else if (typeof input === 'string') {
    rawItems = input.split(/\r?\n|\||;/);
  } else {
    return [];
  }

  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const raw of rawItems) {
    const val = raw.replace(/\s+/g, ' ').trim();
    if (!val || seen.has(val)) continue;
    seen.add(val);
    cleaned.push(val);
  }

  return cleaned;
}
