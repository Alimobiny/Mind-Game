import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «محاسبه × ۱۰۰» — منبع یگانه برای کاتالوگ، رجیستری و فهرست
 * مرجع. id/version/contentVersion باید با engine یکی بماند — نگهبان:
 * registry-invariants.test.ts.
 */
export const CALCULATION_100_META_FA: ExerciseMeta = {
  id: 'calculation-100',
  nameFa: 'محاسبه × ۱۰۰',
  domain: 'processing-speed',
  exerciseType: 'numeric',
  family: 'arithmetic-fluency',
  nameEn: 'Calculation × 100',
  keywordsFa: ['حساب ذهنی', 'سرعت محاسبه', 'صد سوال'],
  effects: ['processing-speed'],
  version: '1.0.0',
  contentVersion: '1',
  descriptionFa:
    'سؤال‌های کوتاه حساب پشت‌سرهم می‌آیند. جواب هرکی را بنویس و به بعدی برو؛ سرعت و دقت جداگانه سنجیده می‌شوند.',
  instructionsFa: [
    'سؤال‌های کوتاه جمع، تفریق، ضرب و در سطح‌های بالا تقسیم پشت‌سرهم می‌آیند.',
    'جواب را با صفحه‌کلید عددی پایین صفحه بنویس و «تأیید» را بزن. با صفحه‌کلید دستگاه هم می‌شود نوشت.',
    'بعد از هر پاسخ یک بازخورد کوتاه می‌بینی و سؤال بعدی می‌آید.',
    'سؤال‌ها مهلت ندارند، ولی زمان هر پاسخ جداگانه اندازه‌گیری می‌شود.',
    'جواب سریع ولی غلط امتیاز نمی‌آورد. به دقت هم توجه کن.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 22,
  metricLabelsFa: {
    correctPerMinute: 'پاسخ درست بر دقیقه',
    meanReactionTimeMs: 'میانگین زمان پاسخ (میلی‌ثانیه)',
    totalAnswerTimeMs: 'مجموع زمان پاسخ (میلی‌ثانیه)',
  },
}
