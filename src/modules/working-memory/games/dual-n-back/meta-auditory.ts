import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «ان-بک دوگانهٔ شنیداری» — موج دهم. همان منطق گونهٔ
 * دیداری (کارخانهٔ engine مشترک)؛ جریان حرف با صدای محلی دستگاه ارائه
 * می‌شود — پله‌ها: صدای فارسی ← صدای انگلیسی (نام لاتین حرف) ← نمایش
 * حرف (نشست ۱۷). id/version/contentVersion باید با engine یکی بماند —
 * نگهبان: registry-invariants.
 */
export const DUAL_NBACK_AUDITORY_META_FA: ExerciseMeta = {
  id: 'dual-n-back-auditory',
  nameFa: 'ان-بک دوگانهٔ شنیداری',
  descriptionFa:
    'یک صدا بشنو و یک خانهٔ روشن ببین. هرکدام را با چند گام قبلِ خودش مقایسه کن و اگر یکی بود، دکمهٔ هم‌رنگِ همان را بزن.',
  domain: 'working-memory',
  exerciseType: 'verbal',
  family: 'dual-n-back',
  nameEn: 'Dual N-Back (Auditory)',
  keywordsFa: ['انبک دوگانه شنیداری', 'انبک صوتی', 'شنیداری'],
  effects: ['working-memory', 'verbal-auditory'],
  version: '1.0.0',
  contentVersion: '3',
  instructionsFa: [
    'در هر گام هم‌زمان دو چیز می‌آید: یک حرف با صدای دستگاه شنیده می‌شود و یکی از خانه‌های جدول روشن می‌شود. هر گام سه ثانیه است.',
    'راهنمای کوچک می‌گوید هرکدام را با چند گام قبل مقایسه کنی. «۲ گام قبل» یعنی صدای فعلی را با صدایی بسنجی که دو صدا پیش از آن آمده بود.',
    'اگر صدای فعلی با صدای چند گام قبل یکی بود، دکمهٔ زرد «تطبیق صدا» را بزن.',
    'اگر خانهٔ روشن با خانهٔ چند گام قبل یکی بود، دکمهٔ آبی «تطبیق مکان» را بزن.',
    'ممکن است هر دو یکی باشد، فقط یکی از آن‌ها، یا هیچ‌کدام. هرکدام را جدا بسنج.',
    'اگر دستگاه صدای فارسی نداشته باشد، حرف‌ها با صدای انگلیسی خوانده می‌شوند. فقط صداها را با هم مقایسه کن. اگر دستگاه هیچ صدایی نداشته باشد، حرف‌ها نوشته می‌شوند.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 24,
  metricLabelsFa: {
    letterHits: 'تطبیق‌های درستِ حرف شنیده‌شده',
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
