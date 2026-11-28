import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «تشخیص تغییر» — موج دهم؛ پارادایم Luck & Vogel. منبع یگانه
 * برای کاتالوگ، رجیستری و فهرست مرجع. id/version/contentVersion باید با
 * engine یکی بماند — نگهبان: registry-invariants.test.ts.
 */
export const CHANGE_DETECTION_META_FA: ExerciseMeta = {
  id: 'change-detection',
  nameFa: 'تشخیص تغییر',
  descriptionFa:
    'چند مربع رنگی کوتاه می‌آید و دوباره می‌آید. ببین رنگ یکی از مربع‌ها عوض شده یا نه.',
  domain: 'visual-spatial',
  exerciseType: 'visual',
  family: 'change-detection',
  nameEn: 'Change Detection (Luck & Vogel)',
  keywordsFa: ['ظرفیت حافظه دیداری', 'k تخمین', 'تغییر رنگ'],
  effects: ['visual-spatial'],
  version: '1.0.0',
  contentVersion: '3',
  instructionsFa: [
    'چند مربع رنگی حدود نیم‌ثانیه دیده می‌شود.',
    'بعد یک فاصلهٔ کوتاه، همان مربع‌ها دوباره می‌آیند. شاید رنگ یکی عوض شده باشد.',
    'یکی از دو دکمه را بزن: «تغییر کرد» یا «تغییر نکرد». دقت مهم‌تر از سرعت است.',
    'در سطح‌های بالاتر مربع‌ها بیشتر و فاصلهٔ خالی طولانی‌تر می‌شود.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 15,
  metricLabelsFa: {
    hitRate: 'تغییرهای واقعی که دیدی (٪)',
    falseAlarmRate: '«تغییر کرد» گفتن وقتی تغییری نبود (٪)',
    kEstimate: 'تخمین ظرفیت حافظهٔ دیداری (چند مربع)',
    meanArraySize: 'میانگین تعداد مربع‌ها',
    changedTrials: 'مراحل با تغییر واقعی',
    unchangedTrials: 'مراحل بدون تغییر',
  },
}
