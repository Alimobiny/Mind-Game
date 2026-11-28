import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «عملگر گم‌شده» — منبع یگانه برای کاتالوگ، رجیستری و فهرست
 * مرجع. id/version/contentVersion باید با engine یکی بماند — نگهبان:
 * registry-invariants.test.ts.
 */
export const MISSING_OPERATOR_META_FA: ExerciseMeta = {
  id: 'missing-operator',
  nameFa: 'عملگر گم‌شده',
  domain: 'processing-speed',
  exerciseType: 'numeric',
  family: 'arithmetic-fluency',
  nameEn: 'Missing Operator',
  keywordsFa: ['عملگر', 'معادله ناقص', 'جای خالی عملگر'],
  effects: ['processing-speed', 'reasoning'],
  version: '1.0.0',
  contentVersion: '1',
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 20,
  descriptionFa:
    'در یک معادله، جای یکی از علامت‌ها خالی است. علامتی را انتخاب کن که معادله درست شود.',
  instructionsFa: [
    'یک معادله می‌آید که جای یکی از علامت‌ها خالی است، مثلاً ۷ ؟ ۳ = ۴.',
    'از دکمه‌های پایین، علامتی را انتخاب کن که معادله درست شود؛ اینجا علامت تفریق.',
    'هر معادله فقط با یکی از علامت‌های پیشنهادی درست می‌شود.',
    'در سطح‌های بالاتر اعداد بزرگ‌تر و گزینه‌ها بیشتر می‌شود و از سطح ۳ زمان پاسخ محدود است.',
  ],
  metricLabelsFa: {
    meanReactionTimeMs: 'میانگین زمان پاسخ (میلی‌ثانیه)',
  },
}
