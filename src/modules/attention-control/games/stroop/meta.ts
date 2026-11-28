import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «استرووپ» — منبع یگانه برای کاتالوگ (catalog.ts)،
 * رجیستری و فهرست مرجع. id/version/contentVersion باید با engine یکی
 * بماند — نگهبان: registry-invariants.test.ts.
 */
export const STROOP_META_FA: ExerciseMeta = {
  id: 'stroop',
  nameFa: 'استرووپ',
  descriptionFa:
    'نام یک رنگ با رنگ دیگری نوشته شده. به معنی واژه توجه نکن و رنگی را انتخاب کن که واژه با آن نوشته شده.',
  domain: 'attention-control',
  exerciseType: 'verbal',
  family: 'stroop',
  nameEn: 'Stroop Task',
  keywordsFa: ['استروپ', 'مهار تداخل', 'رنگ جوهر'],
  effects: ['attention-control', 'processing-speed'],
  version: '1.0.0',
  contentVersion: '2',
  instructionsFa: [
    'وسط صفحه یک واژه می‌آید، مثلاً واژهٔ «سبز» که با جوهر قرمز نوشته شده.',
    'به معنی واژه نگاه نکن. رنگی را که واژه با آن نوشته شده انتخاب کن؛ اینجا قرمز.',
    'بعضی واژه‌ها با رنگ خودشان نوشته شده‌اند و راحت‌اند، بعضی نه. به رنگ جوهر اعتماد کن.',
    'در سطح‌های بالاتر واژه‌های فریبنده بیشتر و زمان کمتر می‌شود.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 18,
  metricLabelsFa: {
    congruentAccuracy: 'دقت وقتی واژه با رنگ خودش نوشته شده (٪)',
    incongruentAccuracy: 'دقت وقتی واژه با رنگ دیگری نوشته شده (٪)',
    stroopCostMs: 'کندی اضافه با واژه‌های فریبنده (میلی‌ثانیه)',
  },
}
