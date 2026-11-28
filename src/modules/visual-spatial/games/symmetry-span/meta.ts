import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «دهانهٔ تقارن» — موج ۷. منبع یگانه برای کاتالوگ، رجیستری
 * و فهرست مرجع. id/version/contentVersion باید با engine یکی بماند —
 * نگهبان: registry-invariants.test.ts.
 */
export const SYMMETRY_SPAN_META_FA: ExerciseMeta = {
  id: 'symmetry-span',
  nameFa: 'دهانهٔ تقارن',
  descriptionFa:
    'چند مکان را در ذهن نگه دار و وسطش بگو هر الگو متقارن است یا نه. آخر هر دسته، مکان‌ها را به همان ترتیب انتخاب کن.',
  domain: 'visual-spatial',
  exerciseType: 'spatial',
  family: 'complex-span',
  nameEn: 'Symmetry Span',
  keywordsFa: ['اسپن تقارن', 'دهانه تقارن', 'قضاوت تقارن'],
  effects: ['working-memory', 'visual-spatial'],
  version: '1.0.0',
  contentVersion: '3',
  instructionsFa: [
    'اول یک الگوی شبکه‌ای می‌آید. بگو متقارن است یا نه.',
    'بلافاصله بعدش یک خانه در یک جدول خالی روشن می‌شود. مکانش را به خاطر بسپار.',
    'این چرخه چند بار تکرار می‌شود: الگو، خانه، الگو، خانه.',
    'وقتی دسته تمام شد، همان جدول می‌آید. خانه‌ها را به همان ترتیبی که روشن شدند بزن و «تأیید» را بزن.',
    'در سطح‌های بالاتر دسته‌ها بلندتر و زمان کمتر می‌شود. در سطح ۵ خانه‌ها را از آخر به اول انتخاب می‌کنی.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 3,
  metricLabelsFa: {
    setsCompleted: 'دسته‌های انجام‌شده',
    partialCreditUnitScore: 'خانه‌های درست در جای درست (٪)',
    symmetryAccuracy: 'دقت قضاوت تقارن (٪)',
    orderErrors: 'خطای ترتیب',
    intrusionErrors: 'انتخاب خانهٔ نابجا',
    invalidSessionFlag: 'کنار گذاشته‌شدن جلسه (۱ = بیشتر قضاوت‌ها غلط)',
  },
}
