import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «محاسبه × ۲۰» — منبع یگانه برای کاتالوگ (catalog.ts)،
 * رجیستری و فهرست مرجع. id/version/contentVersion باید با engine یکی
 * بماند — نگهبان: registry-invariants.test.ts.
 */
export const CALCULATION_20_META_FA: ExerciseMeta = {
  id: 'calculation-20',
  nameFa: 'محاسبه × ۲۰',
  descriptionFa:
    'سؤال‌های کوتاه حساب یکی‌یکی می‌آیند. جواب را بنویس و به بعدی برو؛ هم دقت و هم سرعتت ثبت می‌شود.',
  domain: 'processing-speed',
  exerciseType: 'numeric',
  family: 'arithmetic-fluency',
  nameEn: 'Calculation × 20',
  keywordsFa: ['حساب ذهنی', 'سرعت محاسبه'],
  effects: ['processing-speed'],
  version: '1.0.0',
  contentVersion: '1',
  instructionsFa: [
    'سؤال‌های کوتاه جمع، تفریق، ضرب و در سطح‌های بالا تقسیم یکی‌یکی می‌آیند.',
    'جواب را با صفحه‌کلید عددی بنویس و «تأیید» را بزن.',
    'سؤال‌ها مهلت ندارند؛ مجموع زمان جلسه اندازه‌گیری می‌شود.',
    'جواب سریع ولی غلط امتیاز نمی‌آورد. به دقت هم توجه کن.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 9,
  metricLabelsFa: {
    questionsPerMinute: 'سؤال بر دقیقه',
    totalAnswerTimeMs: 'مجموع زمان پاسخ (میلی‌ثانیه)',
  },
}
