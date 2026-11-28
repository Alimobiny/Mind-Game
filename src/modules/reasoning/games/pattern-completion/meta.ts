import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «تکمیل الگو» — منبع یگانه برای کاتالوگ (catalog.ts)،
 * رجیستری و فهرست مرجع. id/version/contentVersion باید با engine یکی
 * بماند — نگهبان: registry-invariants.test.ts.
 */
export const PATTERN_COMPLETION_META_FA: ExerciseMeta = {
  id: 'pattern-completion',
  nameFa: 'تکمیل الگو',
  descriptionFa:
    'در یک جدول ۳×۳ از شکل‌های رنگی، یک خانه خالی است. قاعدهٔ سطرها و ستون‌ها را بفهم و خانهٔ خالی را کامل کن.',
  domain: 'reasoning',
  exerciseType: 'logic',
  family: 'pattern-completion',
  nameEn: 'Pattern Completion',
  keywordsFa: ['ماتریس الگو', 'خانه خالی', 'قاعده سطر و ستون'],
  effects: ['reasoning', 'visual-spatial'],
  version: '1.0.0',
  contentVersion: '2',
  instructionsFa: [
    'یک جدول ۳×۳ از شکل‌های رنگی می‌آید. خانهٔ آخرش خالی است.',
    'ببین شکل‌ها در هر سطر و هر ستون با چه قاعده‌ای چیده شده‌اند: تعداد، رنگ یا شکل.',
    'از بین گزینه‌ها آن‌که را انتخاب کن که خانهٔ خالی را کامل می‌کند.',
    'در سطح‌های بالاتر گزینه‌های شبیه‌به‌هم بیشتر می‌شوند.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 6,
  metricLabelsFa: {
    ruleFamilyVariety: 'تنوع قاعده‌ها',
    difficultyWeightedScore: 'امتیاز با احتساب سطح',
  },
}
