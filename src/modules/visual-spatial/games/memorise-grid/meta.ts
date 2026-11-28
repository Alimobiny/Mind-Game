import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «شبکه حافظه» — منبع یگانه برای کاتالوگ (catalog.ts)،
 * رجیستری و فهرست مرجع. id/version/contentVersion باید با engine یکی
 * بماند — نگهبان: registry-invariants.test.ts.
 */
export const MEMORISE_GRID_META_FA: ExerciseMeta = {
  id: 'memorise-grid',
  nameFa: 'شبکه حافظه',
  descriptionFa:
    'چند خانه از یک جدول روشن می‌شود. مکانشان را به خاطر بسپار و بعد همان‌ها را انتخاب کن.',
  domain: 'visual-spatial',
  exerciseType: 'spatial',
  family: 'grid-span',
  nameEn: 'Memorise Grid (Grid Span)',
  keywordsFa: ['دهانه شبکه', 'حافظه دیداری', 'بازسازی مکان'],
  effects: ['visual-spatial', 'working-memory'],
  version: '1.0.0',
  contentVersion: '2',
  instructionsFa: [
    'چند خانه از جدول کوتاه روشن می‌شود.',
    'مکان آن‌ها را به خاطر بسپار.',
    'بعد از خاموش‌شدن، همان خانه‌ها را بزن و «تأیید» را بزن.',
    'در سطح‌های بالاتر جدول بزرگ‌تر و خانه‌ها بیشتر می‌شود.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 8,
  metricLabelsFa: {
    meanOverlapRate: 'میانگین خانه‌های درست (٪)',
    gridSize: 'اندازهٔ جدول',
    activeCells: 'تعداد خانه‌های هدف',
  },
}
