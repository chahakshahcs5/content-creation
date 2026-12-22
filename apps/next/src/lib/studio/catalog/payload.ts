import catalogJson from '@/data/catalog.json';
import type {
  BrandThemeRecord,
  CategorySpec,
  CoverStyleKey,
  CoverTemplateRecord,
  InfographicVariantKey,
  KeywordSlug,
  KeywordSpec,
  PptVariantKey,
  SlideData,
  StudioPayload,
  TemplateRecord,
  ThemeConfigSpec,
  ThemePalette,
  VariantSpec,
} from '@/types/studio';
import { KEYWORDS } from './data';
import { detectKeywordFromTopic, getKeywordSpec } from './keyword';

export function buildTopicPayload(options: {
  keywordSlug?: string | null;
  topic?: string;
  userNotes?: string;
  slideCount?: number;
  includeCover?: boolean;
  variantKey?: string;
  existingPayload?: Partial<StudioPayload> | null;
}): StudioPayload {
  const {
    keywordSlug,
    topic,
    userNotes,
    slideCount = 10,
    includeCover = true,
    variantKey = 'editorial-signature',
    existingPayload,
  } = options;

  const kw = keywordSlug
    ? getKeywordSpec(keywordSlug)
    : detectKeywordFromTopic(topic || existingPayload?.topic || '');
  const sample = kw.sampleData;
  const clampedSlides = Math.max(10, Math.min(20, Math.round(slideCount)));

  const cleanTopic = (topic || existingPayload?.topic || sample.topic).trim();
  const parsedNotes = (userNotes || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter(Boolean);

  const pillars = sample.pillars.map((p, idx) =>
    parsedNotes[idx]
      ? {
          code: `0${idx + 1}`,
          title: parsedNotes[idx].split(':')[0]?.slice(0, 48) || p.title,
          body: parsedNotes[idx].includes(':')
            ? parsedNotes[idx].split(':').slice(1).join(':').trim()
            : parsedNotes[idx],
          tag: p.tag,
        }
      : { ...p }
  );

  const steps = sample.steps.map((s, idx) => {
    const noteLine = parsedNotes[idx + 4];
    return noteLine
      ? {
          code: `0${idx + 1}`,
          title: noteLine.split(':')[0]?.slice(0, 44) || s.title,
          body: noteLine.includes(':') ? noteLine.split(':').slice(1).join(':').trim() : noteLine,
        }
      : { ...s };
  });

  const cover = includeCover
    ? {
        style: existingPayload?.cover?.style || ('hero' as CoverStyleKey),
        kicker: existingPayload?.cover?.kicker || sample.cover.kicker,
        title: existingPayload?.cover?.title || cleanTopic,
        subtitle:
          existingPayload?.cover?.subtitle ||
          (parsedNotes[0] && parsedNotes.length > 0 && topic ? parsedNotes[0] : sample.cover.subtitle),
        badge: `${kw.name.toUpperCase()} · ${clampedSlides} SLIDES`,
        metrics: existingPayload?.cover?.metrics || sample.cover.metrics.map((m) => ({ ...m })),
      }
    : null;

  const closing = {
    eyebrow: existingPayload?.closing?.eyebrow || 'KEY TAKEAWAY & SOURCES',
    title: existingPayload?.closing?.title || `${cleanTopic}: Key Summary`,
    takeaway: existingPayload?.closing?.takeaway || (cover?.subtitle ?? sample.cover.subtitle),
    sources: existingPayload?.closing?.sources || [...sample.sources],
    cta: existingPayload?.closing?.cta || `Save & share this ${kw.name} breakdown`,
  };

  const neededInner = clampedSlides - (includeCover ? 2 : 1);
  const motif = kw.visualMotif;

  const topicIsQuestion = /^(how|what|why|when|where|who|is|are|can)\s/i.test(cleanTopic);
  const contextTitle = topicIsQuestion ? 'The Headline Number Behind the Story' : `Why ${cleanTopic} Stands Out`;
  const pillarsTitle = cleanTopic.length <= 28 ? `Four Core Pillars of ${cleanTopic}` : 'Four Core Building Blocks';
  const flowTitle = cleanTopic.length <= 28 && !topicIsQuestion ? `Tracing ${cleanTopic}` : 'How It Unfolds Step by Step';

  let inner: SlideData[] =
    existingPayload?.slides && existingPayload.slides.length > 0
      ? existingPayload.slides.map((s) => ({ ...s }))
      : [
          {
            id: 's-context',
            layout: 'hero_stat',
            eyebrow: 'THE ANCHOR NUMBER',
            title: contextTitle,
            subtitle: cover?.subtitle || sample.cover.subtitle,
            heroValue: sample.heroMetric.value,
            heroLabel: sample.heroMetric.label,
            items: pillars.slice(0, 3),
          },
          {
            id: 's-pillars',
            layout: 'kpi_grid',
            eyebrow: 'CORE BREAKDOWN',
            title: pillarsTitle,
            subtitle: kw.description,
            items: pillars.slice(0, 4),
          },
          {
            id: 's-contrast',
            layout:
              motif === 'myth_fact'
                ? 'myth_fact'
                : motif === 'winners_losers'
                ? 'winners_losers'
                : motif === 'before_after'
                ? 'before_after'
                : 'comparison_table',
            eyebrow: 'SIDE-BY-SIDE CONTRAST',
            title: `${sample.leftColumn.heading} vs. ${sample.rightColumn.heading}`,
            leftColumn: { ...sample.leftColumn },
            rightColumn: { ...sample.rightColumn },
            items: pillars.slice(0, 2),
          },
          {
            id: 's-flow',
            layout:
              motif === 'timeline'
                ? 'timeline'
                : motif === 'checklist'
                ? 'checklist'
                : motif === 'quiz'
                ? 'quiz_question'
                : 'process_flow',
            eyebrow: motif === 'quiz' ? 'CHALLENGE QUESTIONS' : 'STEP-BY-STEP FLOW',
            title: motif === 'quiz' ? 'Test Yourself Before Peeking' : flowTitle,
            items: steps.slice(0, 4),
          },
          {
            id: 's-data',
            layout:
              motif === 'donut'
                ? 'donut_share'
                : motif === 'map'
                ? 'map_callouts'
                : 'bar_compare',
            eyebrow: 'EVIDENCE & BENCHMARKS',
            title: 'Numbers & Distribution Behind the Story',
            bars: sample.bars.map((b) => ({ ...b })),
            items: sample.bars.slice(0, 4).map((b, i) => ({
              code: `0${i + 1}`,
              title: b.label,
              body: b.display,
              pct: b.pct,
            })),
          },
          ...pillars.map((p, idx) => {
            const stepCtx = steps[idx % steps.length];
            const tagLabel = p.tag || kw.name;
            return {
              id: `s-pillar-${idx + 1}`,
              layout: (
                motif === 'quote' && idx === 0
                  ? 'quote_pull'
                  : motif === 'paradox' && idx === 0
                  ? 'paradox_clash'
                  : motif === 'quiz' && idx === 0
                  ? 'quiz_answer'
                  : 'editorial_split'
              ) as SlideData['layout'],
              eyebrow: `DEEP LENS 0${idx + 1}`,
              title: p.title,
              subtitle: `Pillar ${idx + 1} of ${pillars.length} · ${tagLabel}`,
              heroValue: tagLabel,
              heroLabel: kw.name,
              items: [
                { code: '01', title: 'How It Works', body: p.body },
                { code: '02', title: stepCtx.title, body: stepCtx.body },
              ],
              leftColumn: { ...sample.leftColumn },
              rightColumn: { ...sample.rightColumn },
            };
          }),
        ];

  let padIdx = 0;
  // Variant-specific composition so each template family reads differently
  if (!existingPayload?.slides?.length) {
    if (variantKey === 'data-visual-grid') {
      const dataSlide = inner.find((sl) => sl.id === 's-data');
      const rest = inner.filter((sl) => sl.id !== 's-data');
      inner = [
        ...(dataSlide ? [dataSlide] : []),
        {
          id: 's-chart-rank',
          layout: 'bar_compare',
          eyebrow: 'RANKED BENCHMARKS',
          title: 'Every Metric Side by Side',
          bars: sample.bars.map((b) => ({ ...b })),
          items: sample.bars.slice(0, 4).map((b, i) => ({
            code: `0${i + 1}`,
            title: b.label,
            body: b.display,
            pct: b.pct,
          })),
        },
        {
          id: 's-chart-share',
          layout: 'donut_share',
          eyebrow: 'SHARE OF TOTAL',
          title: 'Where the Numbers Concentrate',
          bars: sample.bars.map((b) => ({ ...b })),
          items: pillars.slice(0, 4),
        },
        ...rest,
      ];
    } else if (variantKey === 'executive-brief') {
      const order: Record<string, number> = {
        hero_stat: 0,
        comparison_table: 1,
        bar_compare: 2,
        kpi_grid: 3,
        big_index: 4,
      };
      inner = inner.map((sl) =>
        sl.layout === 'editorial_split'
          ? { ...sl, layout: 'big_index' as SlideData['layout'] }
          : sl
      );
      inner = [...inner].sort((a, b) => (order[a.layout] ?? 6) - (order[b.layout] ?? 6));
    }
  }

  while (inner.length < neededInner) {
    padIdx += 1;
    const st = steps[(padIdx - 1) % steps.length];
    const br = sample.bars[(padIdx - 1) % sample.bars.length];
    inner.push({
      id: `s-pad-${padIdx}`,
      layout: padIdx % 2 === 1 ? 'big_index' : 'editorial_split',
      eyebrow: `EXTENDED BRIEF · PART ${String(padIdx).padStart(2, '0')}`,
      title: `${st.title} — Deeper Context`,
      subtitle: st.body,
      heroValue: br.display,
      heroLabel: br.label,
      items: [
        { code: '01', title: st.title, body: st.body },
        { code: '02', title: br.label, body: `Key metric indicator: ${br.display}` },
      ],
    });
  }
  inner = inner.slice(0, neededInner);

  return {
    keywordSlug: kw.slug,
    keywordName: kw.name,
    categorySlug: kw.categorySlug,
    categoryName: kw.categoryName,
    variantKey,
    topic: cleanTopic,
    meta: {
      ...sample.meta,
      ...(existingPayload?.meta || {}),
      modeLabel: kw.name.toUpperCase(),
      footerText: `SWIPE TO EXPLORE · ${kw.name.toUpperCase()}`,
    },
    includeCover,
    slideCount: clampedSlides,
    cover,
    slides: inner,
    closing,
    infographic: existingPayload?.infographic || {
      eyebrow: `${kw.name.toUpperCase()} · ONE-PAGE VISUAL`,
      title: cleanTopic,
      subtitle: cover?.subtitle || sample.cover.subtitle,
      heroMetric: { ...sample.heroMetric },
      visualType: kw.visualMotif,
      pillars,
      leftColumn: { ...sample.leftColumn },
      rightColumn: { ...sample.rightColumn },
      steps,
      bars: sample.bars.map((b) => ({ ...b })),
      takeaway: closing.takeaway,
      sources: [...closing.sources],
    },
  };
}
