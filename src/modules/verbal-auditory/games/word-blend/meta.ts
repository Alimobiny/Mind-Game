import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «ترکیب واژه» — موج زبانی؛ نخستین بازی صوتی. منبع یگانه برای
 * کاتالوگ، رجیستری و فهرست مرجع. id/version/contentVersion باید با engine
 * یکی بماند — نگهبان: registry-invariants.test.ts.
 */
export const WORD_BLEND_META_FA: ExerciseMeta = {
  id: 'word-blend',
  nameFa: 'ترکیب واژه',
  descriptionFa:
    'قطعه‌های یک واژه را یکی‌یکی بشنو، در ذهنت به هم بچسبان و واژهٔ کامل را از بین گزینه‌ها انتخاب کن.',
  domain: 'verbal-auditory',
  exerciseType: 'verbal',
  family: 'phonemic-synthesis',
  nameEn: 'Word Blend (Phonemic Synthesis)',
  keywordsFa: ['ترکیب صدا', 'ادغام واج', 'ساخت واژه از قطعات'],
  effects: ['verbal-auditory', 'working-memory'],
  version: '1.0.0',
  contentVersion: '3',
  instructionsFa: [
    'قطعه‌های یک واژه، مثلاً «کت» و «اب»، یکی‌یکی و با فاصله خوانده می‌شوند.',
    'قطعه‌ها را در ذهنت به هم بچسبان و واژهٔ کامل را بساز: کتاب.',
    'چهار گزینه می‌آید. واژه‌ای را که از قطعه‌ها ساخته شده انتخاب کن.',
    'اگر دستگاه صدای فارسی نداشته باشد، قطعه‌ها به‌جای شنیدن یکی‌یکی نوشته می‌شوند.',
    'در سطح‌های بالاتر قطعه‌ها سریع‌تر می‌آیند و واژه‌ها پیچیده‌تر می‌شوند.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 11,
  metricLabelsFa: {
    meanAnswerTimeMs: 'میانگین زمان پاسخ (میلی‌ثانیه)',
  },
}
