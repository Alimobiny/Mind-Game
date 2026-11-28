import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «ان-بک» — منبع یگانه برای کاتالوگ (catalog.ts)، رجیستری
 * و فهرست مرجع. id/version/contentVersion باید با engine یکی بماند —
 * نگهبان: registry-invariants.test.ts.
 */
export const NBACK_META_FA: ExerciseMeta = {
  id: 'n-back',
  nameFa: 'ان-بک',
  descriptionFa:
    'حرف‌ها یکی‌یکی می‌آیند. هر حرف را با حرفی که چند گام قبل دیدی مقایسه کن و اگر یکی بود «تطبیق» را بزن. در سطح ۱ یعنی یک گام قبل، در سطح ۲ یعنی دو گام قبل.',
  domain: 'working-memory',
  exerciseType: 'verbal',
  family: 'n-back',
  nameEn: 'N-Back',
  keywordsFa: ['انبک', 'ان بک', 'n back', 'تطبیق حرف'],
  effects: ['working-memory', 'attention-control'],
  version: '1.0.0',
  contentVersion: '3',
  instructionsFa: [
    'حرف‌ها یکی‌یکی وسط صفحه می‌آیند. هر گام سه ثانیه است.',
    'راهنمای کوچک زیر حرف می‌گوید هر حرف را با چند گام قبل مقایسه کنی. «۲ گام قبل» یعنی حرف فعلی را با حرفی بسنجی که دو حرف پیش از آن آمده بود.',
    'اگر حرف فعلی با آن حرف یکی بود، دکمهٔ «تطبیق» را بزن.',
    'اگر یکی نبود، هیچ دکمه‌ای نزن و به حرف بعدی توجه کن.',
    'بعد از زدن دکمه، تا پایان همان گام صبر کن. حرف بعدی خودش می‌آید.',
    'در سطح‌های بالاتر تعداد گام‌های عقب بیشتر و نمایش هر حرف کوتاه‌تر می‌شود.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 25,
  metricLabelsFa: {
    hits: 'تطبیق‌های درست (hit)',
    misses: 'اهداف ازقلم‌افتاده (miss)',
    falseAlarms: 'تطبیق‌های نابجا (false alarm)',
    correctRejections: 'خودداری‌های درست',
    dPrime: 'حساسیت d′ (loglinear)',
  },
}
