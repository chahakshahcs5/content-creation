import type { BlockCategoryId } from '@/types/blocks';

export interface BlockCategoryMeta {
  id: BlockCategoryId;
  label: string;
  shortLabel: string;
  description: string;
}

export const BLOCK_CATEGORIES: BlockCategoryMeta[] = [
  { id: 'typography', label: 'Typography & Editorial', shortLabel: 'Text', description: 'Headlines, quotes, bullets, glossaries & citations.' },
  { id: 'kpi', label: 'Hero KPIs & Spotlights', shortLabel: 'KPI', description: 'Big numbers, stat strips, tickers & visual math.' },
  { id: 'charts', label: 'Data Charts', shortLabel: 'Charts', description: 'Bars, donuts, gauges, waffles, trend lines, funnels & radar.' },
  { id: 'compare', label: 'Compare & Frameworks', shortLabel: 'Compare', description: 'Versus splits, myths, seesaws, scorecards & 2×2 matrices.' },
  { id: 'process', label: 'Process & Systems', shortLabel: 'Process', description: 'Flows, cycles, icebergs, hub-spokes & decision trees.' },
  { id: 'time', label: 'Time & Roadmaps', shortLabel: 'Time', description: 'Timelines, Gantt tracks, dumbbells & heatmaps.' },
  { id: 'media', label: 'Media & Geography', shortLabel: 'Media', description: 'Photo frames, collages, motif plates & corridor maps.' },
  { id: 'social', label: 'Social & Interactive', shortLabel: 'Social', description: 'Checklists, quizzes, profiles, chat & CTAs.' },
  { id: 'flair', label: 'Icons, Badges & Flair', shortLabel: 'Flair', description: 'Icon grids, pills, ratings, rules, spacers & shapes.' },
];
