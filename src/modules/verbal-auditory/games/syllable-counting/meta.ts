import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «شمارش هجا» — منبع یگانه برای کاتالوگ (catalog.ts)،
 * رجیستری و فهرست مرجع. id/version/contentVersion باید با engine یکی
 * بماند — نگهبان: registry-invariants.test.ts.
 */
export const SYLLABLE_COUNTING_META_FA: ExerciseMeta = {
  id: 'syllable-counting',
  nameFa: 'شمارش هجا',
  descriptionFa:
    'یک جمله می‌آید. تعداد هجاهایش را بشمار و عدد را بنویس.',
  domain: 'verbal-auditory',
  exerciseType: 'verbal',
  family: 'phonological-awareness',
  nameEn: 'Syllable Counting',
  keywordsFa: ['هجا', 'آگاهی واجی', 'شمارش هجاهای جمله'],
  effects: ['verbal-auditory', 'processing-speed'],
  version: '1.0.0',
  contentVersion: '2',
  instructionsFa: [
    'یک جملهٔ فارسی روی صفحه می‌آید.',
    'تعداد هجاهای جمله را بشمار. اگر واژه‌به‌واژه بلند بخوانی راحت‌تر است.',
    'عدد را با صفحه‌کلید بنویس و «تأیید» را بزن.',
    'در سطح‌های بالاتر جمله‌ها بلندتر می‌شوند.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 6,
  metricLabelsFa: {
    meanAbsoluteError: 'میانگین فاصلهٔ جواب از جواب درست (هجا)',
    exactAnswerRate: 'درصد پاسخ دقیق (٪)',
  },
}
