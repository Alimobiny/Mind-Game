import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «جمع زنجیره‌ای گام‌دار (پاسات)» — منبع یگانه برای کاتالوگ،
 * رجیستری و فهرست مرجع. id/version/contentVersion باید با engine یکی
 * بماند — نگهبان: registry-invariants.test.ts.
 */
export const PASAT_META_FA: ExerciseMeta = {
  id: 'pasat',
  nameFa: 'جمع زنجیره‌ای گام‌دار',
  descriptionFa:
    'رقم‌ها با ریتم ثابت یکی‌یکی می‌آیند. هر رقم جدید را با رقم قبلش جمع کن و جواب را بنویس، پیش از آنکه رقم بعدی بیاید.',
  domain: 'processing-speed',
  exerciseType: 'numeric',
  family: 'pasat',
  nameEn: 'PASAT (Paced Serial Addition)',
  keywordsFa: ['پاسات', 'PASAT', 'جمع زنجیره‌ای', 'جمع سریع'],
  effects: ['processing-speed', 'working-memory'],
  version: '1.0.0',
  contentVersion: '2',
  instructionsFa: [
    'رقم‌ها یکی‌یکی و با فاصلهٔ ثابت می‌آیند و محو می‌شوند.',
    'رقم اول فقط به خاطر بسپار.',
    'از رقم دوم، رقم جدید را با رقم قبلش جمع کن و با صفحه‌کلید بنویس و «تأیید» را بزن.',
    'جواب باید پیش از رقم بعدی ثبت شود؛ با آمدن رقم بعدی، فرصت پاسخ بسته می‌شود.',
    'در سطح‌های بالاتر ریتم تندتر می‌شود.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 20,
  metricLabelsFa: {
    correctSums: 'جمع‌های درست',
    omissions: 'مراحل بی‌پاسخ',
    dyadErrors: 'زوج‌هایی که غلط جمع شدند',
    stringErrors: 'طولانی‌ترین رشتهٔ پیوستهٔ غلط',
    answeredBeforeNextRate: 'پاسخ‌هایی که پیش از رقم بعد ثبت شدند (٪)',
    meanAnswerTimeMs: 'میانگین زمان پاسخ درست (میلی‌ثانیه)',
  },
}
