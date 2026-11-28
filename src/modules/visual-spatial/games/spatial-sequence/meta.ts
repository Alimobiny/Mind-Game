import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «توالی مکانی» — منبع یگانه برای کاتالوگ (catalog.ts)،
 * رجیستری و فهرست مرجع. id/version/contentVersion باید با engine یکی
 * بماند — نگهبان: registry-invariants.test.ts.
 */
export const SPATIAL_SEQUENCE_META_FA: ExerciseMeta = {
  id: 'spatial-sequence',
  nameFa: 'توالی مکانی',
  descriptionFa:
    'خانه‌های یک جدول یکی‌یکی به ترتیب روشن می‌شوند. همان ترتیب را از نو بساز.',
  domain: 'visual-spatial',
  exerciseType: 'spatial',
  family: 'corsi',
  nameEn: 'Spatial Sequence (Corsi Block-Tapping)',
  keywordsFa: ['کورسی', 'بلوک تپینگ', 'توالی خانه‌ها'],
  effects: ['visual-spatial', 'working-memory'],
  version: '1.0.0',
  contentVersion: '2',
  instructionsFa: [
    'خانه‌های جدول یکی‌یکی و به ترتیب روشن می‌شوند.',
    'ترتیب روشن‌شدن را به خاطر بسپار.',
    'بعد همان خانه‌ها را به همان ترتیب بزن و «تأیید» را بزن.',
    'در سطح‌های بالاتر توالی بلندتر می‌شود.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 8,
  metricLabelsFa: {
    meanOrderMatchRate: 'میانگین خانه‌های درست در جای درست (٪)',
    gridSize: 'اندازهٔ جدول',
    sequenceLength: 'طول توالی',
  },
}
