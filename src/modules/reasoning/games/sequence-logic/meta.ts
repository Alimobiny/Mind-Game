import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «منطق توالی» — منبع یگانه برای کاتالوگ (catalog.ts)،
 * رجیستری و فهرست مرجع. id/version/contentVersion باید با engine یکی
 * بماند — نگهبان: registry-invariants.test.ts.
 */
export const SEQUENCE_LOGIC_META_FA: ExerciseMeta = {
  id: 'sequence-logic',
  nameFa: 'منطق توالی',
  descriptionFa:
    'چند عدد با قاعده‌ای پنهان پشت‌سرهم آمده‌اند. قاعده را بفهم و عدد بعدی را انتخاب کن.',
  domain: 'reasoning',
  exerciseType: 'logic',
  family: 'number-series',
  nameEn: 'Sequence Logic (Number Series)',
  keywordsFa: ['سری اعداد', 'منطق اعداد', 'قاعده توالی'],
  effects: ['reasoning'],
  version: '1.0.0',
  contentVersion: '1',
  instructionsFa: [
    'یک رشتهٔ عدد می‌آید، مثلاً ۲، ۴، ۶، ۸.',
    'ببین اعداد با چه قاعده‌ای جلو رفته‌اند: جمع، ضرب، یا یکی‌درمیان.',
    'عدد بعدی را از بین چهار گزینه انتخاب کن.',
    'در سطح‌های بالاتر قاعده‌ها سخت‌تر می‌شوند.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 6,
  metricLabelsFa: {
    difficultyWeightedScore: 'امتیاز با احتساب سطح',
    avgShownLength: 'میانگین طول توالی',
  },
}
