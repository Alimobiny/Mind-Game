import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «حافظه واژه‌ها» — منبع یگانه برای کاتالوگ (catalog.ts)،
 * رجیستری و فهرست مرجع. id/version/contentVersion باید با engine یکی
 * بماند — نگهبان: registry-invariants.test.ts.
 */
export const WORD_MEMORY_META_FA: ExerciseMeta = {
  id: 'word-memory',
  nameFa: 'حافظه واژه‌ها',
  descriptionFa:
    'چند واژه یکی‌یکی می‌آیند. بعد از محو شدن، همان‌ها را از بین واژه‌های بیشتر پیدا کن.',
  domain: 'verbal-auditory',
  exerciseType: 'verbal',
  family: 'word-list',
  nameEn: 'Word Memory (Word-List Recognition)',
  keywordsFa: ['حافظه واژه', 'فهرست کلمات', 'بازیابی واژه'],
  effects: ['working-memory', 'verbal-auditory'],
  version: '1.0.0',
  contentVersion: '2',
  instructionsFa: [
    'چند واژه یکی‌یکی و به ترتیب می‌آیند.',
    'همه را به خاطر بسپار.',
    'بعد از محو شدن، فهرستی دو برابر می‌آید. فقط واژه‌هایی را انتخاب کن که دیدی و «تأیید» را بزن.',
    'در سطح‌های بالاتر واژه‌ها بیشتر و زمان کمتر می‌شود.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 3,
  metricLabelsFa: {
    hits: 'کلمات به‌یادآورده‌شده',
    falseAlarms: 'واژه‌های نابجا انتخاب‌شده',
    missedWords: 'واژه‌های از دست رفته',
    meanRecallRate: 'میانگین واژه‌های به‌یادآورده‌شده (٪)',
  },
}
