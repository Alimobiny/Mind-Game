import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «زمان واکنش» — منبع یگانه برای کاتالوگ (catalog.ts)،
 * رجیستری و فهرست مرجع. id/version/contentVersion باید با engine یکی
 * بماند — نگهبان: registry-invariants.test.ts.
 */
export const REACTION_TIME_META_FA: ExerciseMeta = {
  id: 'reaction-time',
  nameFa: 'زمان واکنش',
  descriptionFa:
    'صبر کن تا دایره ظاهر شود و همان لحظه بزن. زودتر از موعد نزن.',
  domain: 'sensorimotor',
  exerciseType: 'reaction',
  family: 'reaction-time',
  nameEn: 'Simple Reaction Time',
  keywordsFa: ['سرعت واکنش', 'واکنش سریع', 'RT'],
  effects: ['sensorimotor', 'processing-speed'],
  version: '1.0.0',
  contentVersion: '2',
  instructionsFa: [
    'بعد از شروع، صفحه ساکت می‌ماند. صبر کن.',
    'همان لحظه که دایره درخشان ظاهر شد، سریع بزن.',
    'اگر پیش از ظاهرشدن دایره بزنی، «زودهنگام» ثبت می‌شود.',
    'میانه و بهترین زمان واکنشت گزارش می‌شود.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 10,
  metricLabelsFa: {
    medianReactionTimeMs: 'میانه زمان واکنش (میلی‌ثانیه)',
    bestReactionTimeMs: 'بهترین زمان واکنش (میلی‌ثانیه)',
    meanReactionTimeMs: 'میانگین زمان واکنش (میلی‌ثانیه)',
    anticipationErrors: 'زدن پیش از ظاهرشدن دایره',
    tooSlowErrors: 'پاسخ دیرهنگام',
  },
}
