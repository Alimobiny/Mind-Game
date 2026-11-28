import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «برو / نرو» — منبع یگانه برای کاتالوگ (catalog.ts)،
 * رجیستری و فهرست مرجع. id/version/contentVersion باید با engine یکی
 * بماند — نگهبان: registry-invariants.test.ts.
 */
export const GO_NO_GO_META_FA: ExerciseMeta = {
  id: 'go-no-go',
  nameFa: 'برو / نرو',
  descriptionFa:
    'یک شکل وسط صفحه ظاهر می‌شود. اگر دایره بود سریع بزن؛ اگر مربع بود دستت را نگه دار. سرعت و خودداری با هم سنجیده می‌شوند.',
  domain: 'attention-control',
  exerciseType: 'reaction',
  family: 'go-no-go',
  nameEn: 'Go/No-Go',
  keywordsFa: ['برونرو', 'گو نگو', 'مهار پاسخ', 'مهار تکانه'],
  effects: ['attention-control'],
  version: '1.0.0',
  contentVersion: '2',
  instructionsFa: [
    'وسط صفحه دایرهٔ سبز یا مربع قرمز ظاهر می‌شود.',
    'دایره یعنی برو: همان لحظه روی صفحه بزن.',
    'مربع یعنی نرو: هیچ نزن و صبر کن تا شکل بعدی بیاید.',
    'اگر دایره را از دست بدهی یا روی مربع بزنی، خطا ثبت می‌شود.',
    'در سطح‌های بالاتر زمان کمتری برای تصمیم داری.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 40,
  metricLabelsFa: {
    commissionErrors: 'زدن روی مربع (که نباید می‌زدی)',
    omissionErrors: 'دایره‌هایی که نزدی',
    medianGoReactionTimeMs: 'میانه واکنش به دایره (میلی‌ثانیه)',
    goTrials: 'تعداد دایره‌ها',
    nogoTrials: 'تعداد مربع‌ها',
  },
}
