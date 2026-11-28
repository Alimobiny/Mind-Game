import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «جابه‌جایی تکلیف» — منبع یگانه برای کاتالوگ، رجیستری و
 * فهرست مرجع. id/version/contentVersion باید با engine یکی بماند —
 * نگهبان: registry-invariants.test.ts.
 *
 * متریک‌های اختصاصی بر اساس پیشنهاد ۴ سند پژوهشی
 * (docs/ADVANCED-GAMES-RESEARCH.md): rtRepeatMs، rtSwitchMs، switchCostMs،
 * switchAccuracy، repeatAccuracy — به‌همراه شمارنده‌های تفسیری.
 */
export const TASK_SWITCHING_META_FA: ExerciseMeta = {
  id: 'task-switching',
  nameFa: 'جابه‌جایی تکلیف',
  domain: 'attention-control',
  exerciseType: 'visual',
  family: 'task-switching',
  nameEn: 'Task Switching',
  keywordsFa: ['انعطاف اجرایی', 'هزینه جابجایی', 'تعویض قاعده'],
  effects: ['attention-control'],
  version: '1.0.0',
  contentVersion: '2',
  descriptionFa:
    'نشانهٔ بالای صفحه می‌گوید به کدام ویژگی شکل نگاه کنی: رنگ یا شکل. قاعده ناگهان عوض می‌شود و باید سریع خودت را با آن هم‌راستا کنی.',
  instructionsFa: [
    'نشانهٔ بالای صفحه می‌گوید این‌بار کدام ویژگی مهم است: «رنگ» یعنی آبی یا قرمز، «شکل» یعنی دایره یا مثلث، و در سطح ۵ «اندازه» یعنی کوچک یا بزرگ.',
    'دو دکمهٔ پاسخ در کل جلسه ثابت‌اند. دکمهٔ سمت راست: آبی، دایره، کوچک. دکمهٔ سمت چپ: قرمز، مثلث، بزرگ.',
    'چند مرحله پشت‌سرهم روی یک ویژگی می‌مانی. بعد نشانه بی‌خبر عوض می‌شود؛ قاعدهٔ تازه را سریع اجرا کن.',
    'اگر تا پایان مهلت پاسخ ندهی، آن مرحله بی‌پاسخ ثبت می‌شود.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 36,
  metricLabelsFa: {
    rtRepeatMs: 'میانه پاسخ وقتی قاعده تکرار شده (میلی‌ثانیه)',
    rtSwitchMs: 'میانه پاسخ بعد از عوض‌شدن قاعده (میلی‌ثانیه)',
    switchCostMs: 'کندی اضافه بعد از عوض‌شدن قاعده (میلی‌ثانیه)',
    switchAccuracy: 'دقت بعد از عوض‌شدن قاعده (٪)',
    repeatAccuracy: 'دقت وقتی قاعده تکرار شده (٪)',
    switchTrials: 'مراحل بعد از عوض‌شدن قاعده',
    repeatTrials: 'مراحل با قاعدهٔ تکراری',
  },
}
