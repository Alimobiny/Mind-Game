import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «حافظهٔ انجمنی» — نخستین بازی حوزهٔ حافظه بلندمدت.
 * id/version/contentVersion باید با engine یکی بماند — نگهبان:
 * registry-invariants.test.ts.
 */
export const ASSOCIATIVE_PAIRS_META_FA: ExerciseMeta = {
  id: 'associative-pairs',
  nameFa: 'حافظهٔ انجمنی',
  descriptionFa:
    'جفت‌واژه‌ها را یک‌بار ببین و بعد، با دیدن واژهٔ اول، واژهٔ دومش را پیدا کن. در سطح‌های بالاتر همان جفت‌ها یک بار دیگر در پایان پرسیده می‌شوند.',
  domain: 'long-term-memory',
  exerciseType: 'verbal',
  family: 'associative-memory',
  nameEn: 'Associative Pairs (Paired-Associate Learning)',
  keywordsFa: ['جفت واژه', 'حافظه انجمنی', 'یادآوری جفت'],
  effects: ['long-term-memory', 'working-memory'],
  version: '1.0.0',
  contentVersion: '3',
  instructionsFa: [
    'اول چند جفت واژه یکی‌یکی نشان داده می‌شود. هر دو واژه را با هم به خاطر بسپار.',
    'بعد واژهٔ اول هر جفت می‌آید و چند گزینه زیرش. واژه‌ای را که جفتش بود انتخاب کن.',
    'در سطح‌های بالاتر همان جفت‌ها یک بار دیگر در پایان پرسیده می‌شوند. ببین چقدر به خاطر داری.',
    'با بالا رفتن سطح، جفت‌ها و گزینه‌ها بیشتر می‌شوند.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  // کفِ سطح ۱ برای کاتالوگ/برآورد برنامه؛ تعداد واقعی مراحل به سطح وابسته
  // است (config.totalTrials = ۸/۱۰/۱۸/۲۱/۲۴) و GameShell از config می‌خواند
  plannedTrials: 8,
  metricLabelsFa: {
    studiedPairs: 'جفت‌های دیده‌شده',
    firstBlockAccuracy: 'دقت آزمون بلافاصله (٪)',
    secondBlockAccuracy: 'دقت یادآوری دوباره (٪ — فقط سطح ۳ به بالا)',
  },
}
