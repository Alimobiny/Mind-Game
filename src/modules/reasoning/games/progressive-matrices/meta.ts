import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «ماتریس پیشرونده» — موج دهم؛ خانوادهٔ قواعد کامل ریون.
 * منبع یگانه برای کاتالوگ، رجیستری و فهرست مرجع. id/version/contentVersion
 * باید با engine یکی بماند — نگهبان: registry-invariants.test.ts.
 */
export const PROGRESSIVE_MATRICES_META_FA: ExerciseMeta = {
  id: 'progressive-matrices',
  nameFa: 'ماتریس پیشرونده',
  descriptionFa:
    'جدولی از شکل‌ها با قاعده‌های پنهان. خانهٔ خالی را طوری کامل کن که همهٔ قاعده‌ها درست بمانند.',
  domain: 'reasoning',
  exerciseType: 'logic',
  family: 'matrices',
  nameEn: 'Progressive Matrices (Raven-style)',
  keywordsFa: ['ریون', 'ماتریس ریون', 'استدلال ماتریسی'],
  effects: ['reasoning'],
  version: '1.0.0',
  contentVersion: '2',
  instructionsFa: [
    'یک جدول ۳×۳ از شکل‌ها می‌آید. هر شکل سه ویژگی دارد: شکل، رنگ و تعداد. خانهٔ آخر خالی است.',
    'قاعده‌ها در سطرها و ستون‌ها پنهان‌اند. مثلاً هر سطر هر سه مقدار را یک بار دارد، یا تعدادها یکی‌یکی زیاد می‌شوند، یا شکل‌ها با هم ترکیب می‌شوند.',
    'در سطح‌های بالاتر چند قاعده هم‌زمان کار می‌کنند؛ مثلاً شکل با یک قاعده و تعداد با قاعدهٔ دیگر.',
    'از بین گزینه‌ها فقط یکی همهٔ قاعده‌ها را برآورده می‌کند. گزینه‌های فریبنده فقط در یک ویژگی غلط‌اند.',
    'این بازی مهلت ندارد؛ دقیق فکر کن.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 6,
  metricLabelsFa: {
    difficultyWeightedScore: 'امتیاز با احتساب سطح (٪)',
    meanRtMs: 'میانگین زمان پاسخ (میلی‌ثانیه)',
    maxSimultaneousRules: 'بیشترین تعداد قاعدهٔ هم‌زمان',
    accuracyDist3: 'دقت با قاعدهٔ «هر سه مقدار، هر کدام یک بار» (٪)',
    accuracyProgression: 'دقت با قاعدهٔ «یکی‌یکی زیاد شدن» (٪)',
    accuracyLogicalOp: 'دقت با قاعدهٔ «ترکیب شکل‌ها» (٪)',
    accuracyPositional: 'دقت با قاعدهٔ «جای شکل‌ها» (٪)',
  },
}
