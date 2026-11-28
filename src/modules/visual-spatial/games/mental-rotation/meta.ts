import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «چرخش ذهنی» — منبع یگانه برای کاتالوگ، رجیستری و فهرست
 * مرجع. id/version/contentVersion باید با engine یکی بماند — نگهبان:
 * registry-invariants.test.ts.
 */
export const MENTAL_ROTATION_META_FA: ExerciseMeta = {
  id: 'mental-rotation',
  nameFa: 'چرخش ذهنی',
  domain: 'visual-spatial',
  exerciseType: 'spatial',
  family: 'mental-rotation',
  nameEn: 'Mental Rotation',
  keywordsFa: ['چرخش فضایی', 'شکل چرخیده', 'آینه ای'],
  effects: ['visual-spatial', 'reasoning'],
  version: '1.0.0',
  contentVersion: '2',
  descriptionFa:
    'دو شکل بلوکی می‌بینی. شکل دوم را در ذهنت بچرخان و بگو همان شکل اول است یا تصویر آینه‌ای آن.',
  instructionsFa: [
    'در هر مرحله دو شکل بلوکی می‌بینی: یکی «مرجع» و یکی «گزینه».',
    'اگر گزینه همان شکل مرجع باشد که فقط چرخیده، دکمهٔ «یکسان» را بزن.',
    'اگر گزینه تصویر آینه‌ای مرجع باشد، دکمهٔ «آینه‌ای» را بزن.',
    'در سطح‌های بالاتر شکل‌ها بزرگ‌تر می‌شوند و زمان پاسخ محدود است.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 15,
  metricLabelsFa: {
    meanReactionTimeMs: 'میانگین زمان پاسخ (میلی‌ثانیه)',
    accuracyLowAngleBand: 'دقت در چرخش کم (۰ تا ۹۰ درجه)',
    accuracyHighAngleBand: 'دقت در چرخش زیاد (۱۸۰ تا ۲۷۰ درجه)',
  },
}
