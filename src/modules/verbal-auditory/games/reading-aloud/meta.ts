import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «بلندخوانی» — موج زبانی. منبع یگانه برای کاتالوگ، رجیستری
 * و فهرست مرجع. id/version/contentVersion باید با engine یکی بماند —
 * نگهبان: registry-invariants.test.ts.
 */
export const READING_ALOUD_META_FA: ExerciseMeta = {
  id: 'reading-aloud',
  nameFa: 'بلندخوانی',
  descriptionFa:
    'یک متن کوتاه را با صدای بلند بخوان. سرعت خواندنت زمان‌گیری می‌شود و بعد دو سؤال از همان متن می‌آید تا ببینیم چقدر متوجه شدی.',
  domain: 'verbal-auditory',
  exerciseType: 'verbal',
  family: 'repeated-reading',
  nameEn: 'Reading Aloud (Repeated Reading)',
  keywordsFa: ['بلند خواندن', 'روان خوانی', 'سرعت خواندن'],
  effects: ['verbal-auditory'],
  version: '1.0.0',
  contentVersion: '5',
  instructionsFa: [
    'متن که روی صفحه ظاهر شد، زمان‌سنج خودکار شروع می‌شود — همین حالا متن را با صدای بلند بخوان.',
    'میکروفونی در کار نیست؛ وقتی به آخر متن رسیدی، دکمهٔ «خواندم» را بزن.',
    'متن پنهان می‌شود و دو سؤال از همان متن می‌آید — پاسخ‌ها را از حفظ انتخاب کن.',
    'با بالا رفتن سطح، متن‌ها طولانی‌تر و سؤال‌ها دقیق‌تر می‌شوند.',
    'سرعت خواندن (واژه بر دقیقه)، زمان خواندن و دقت فهم جداگانه گزارش می‌شوند.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 2,
  metricLabelsFa: {
    passagesRead: 'متن‌های خوانده‌شده',
    meanReadingMs: 'میانگین زمان خواندن (میلی‌ثانیه)',
    wordsPerMinute: 'سرعت خواندن (واژه بر دقیقه)',
    comprehensionAccuracy: 'دقت فهم (٪)',
  },
}
