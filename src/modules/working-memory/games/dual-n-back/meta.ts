import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «ان-بک دوگانه» — منبع یگانه برای کاتالوگ (catalog.ts)،
 * رجیستری و فهرست مرجع. id/version/contentVersion باید با engine یکی
 * بماند — نگهبان: registry-invariants.test.ts.
 */
export const DUAL_NBACK_META_FA: ExerciseMeta = {
  id: 'dual-n-back',
  nameFa: 'ان-بک دوگانه',
  descriptionFa:
    'دو چیز را هم‌زمان دنبال کن: یک حرف و یک خانهٔ روشن. هرکدام را با چند گام قبلِ خودش مقایسه کن و اگر یکی بود، دکمهٔ هم‌رنگِ همان را بزن.',
  domain: 'working-memory',
  exerciseType: 'visual',
  family: 'dual-n-back',
  nameEn: 'Dual N-Back',
  keywordsFa: ['انبک دوگانه', 'dual n back', 'دو جریان'],
  effects: ['working-memory', 'attention-control'],
  version: '1.0.0',
  contentVersion: '3',
  instructionsFa: [
    'در هر گام هم‌زمان دو چیز می‌آید: بالای صفحه یک حرف و پایین آن یکی از خانه‌های جدول روشن می‌شود. هر گام سه ثانیه است.',
    'راهنمای کوچک می‌گوید هرکدام را با چند گام قبل مقایسه کنی. «۲ گام قبل» یعنی حرف فعلی را با حرفی بسنجی که دو حرف پیش از آن آمده بود.',
    'اگر حرف فعلی با حرفِ چند گام قبل یکی بود، دکمهٔ زرد «تطبیق حرف» را بزن.',
    'اگر خانهٔ روشن با خانهٔ چند گام قبل یکی بود، دکمهٔ آبی «تطبیق مکان» را بزن.',
    'ممکن است هر دو یکی باشد، فقط یکی از آن‌ها، یا هیچ‌کدام. هرکدام را جدا بسنج.',
    'دکمه‌ها هم‌رنگ بخش خودشان‌اند و بعد از زدن تا گام بعد روشن می‌مانند.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 24,
  metricLabelsFa: {
    letterHits: 'تطبیق‌های درستِ حرف',
    letterMisses: 'اهداف حرف ازقلم‌افتاده',
    letterFalseAlarms: 'تطبیق‌های نابجای حرف',
    letterCorrectRejections: 'خودداری‌های درستِ حرف',
    cellHits: 'تطبیق‌های درستِ مکان',
    cellMisses: 'اهداف مکان ازقلم‌افتاده',
    cellFalseAlarms: 'تطبیق‌های نابجای مکان',
    cellCorrectRejections: 'خودداری‌های درستِ مکان',
    dPrimeLetter: 'حساسیت d′ جریان حرف (loglinear)',
    dPrimeCell: 'حساسیت d′ جریان مکان (loglinear)',
  },
}
