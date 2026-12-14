import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «کارت‌بندی قاعده» — موج ۷. منبع یگانه برای کاتالوگ، رجیستری
 * و فهرست مرجع. id/version/contentVersion باید با engine یکی بماند —
 * نگهبان: registry-invariants.test.ts.
 */
export const RULE_DISCOVERY_CARD_SORTING_META_FA: ExerciseMeta = {
  id: 'rule-discovery-card-sorting',
  nameFa: 'کارت‌بندی قاعده',
  descriptionFa:
    'کارت‌های جدید را زیر یکی از چهار کارت مرجع بگذار و از «درست» و «غلط»‌هایی که می‌شنوی، قاعدهٔ پنهان را کشف کن. قاعده بی‌خبر عوض می‌شود.',
  domain: 'reasoning',
  exerciseType: 'visual',
  family: 'wcst',
  nameEn: 'Rule Discovery (WCST-style)',
  keywordsFa: ['ویسکانسین', 'WCST', 'کارت بندی', 'کشف قاعده'],
  effects: ['reasoning', 'attention-control'],
  version: '1.0.0',
  contentVersion: '2',
  instructionsFa: [
    'چهار کارت مرجع بالای صفحه ثابت‌اند. هر کارت تازه که می‌آید را زیر یکی از آن‌ها بگذار.',
    'فقط «درست» یا «غلط» می‌شنوی. از همین‌ها بفهم قاعده چیست: رنگ، شکل یا تعداد.',
    // سطح ۱ در موتور دو‌بُعدی است — بدون این اعلام، بازیکن منطقی روی «تعداد»
    // خطای کشف می‌داد و بودجهٔ خطای جلسه می‌سوخت (نشست ۱۹)
    'در سطح ۱ قاعده فقط «رنگ» یا «شکل» است؛ «تعداد» از سطح ۲ اضافه می‌شود.',
    'بعد از چند پاسخ درست پشت‌سرهم، قاعده بی‌خبر عوض می‌شود. اولین «غلط» پس از هر تعویض طبیعی است — قاعدهٔ قبلی را کنار بگذار و با همین بازخورد قاعدهٔ تازه را پیدا کن.',
    'اگر با قاعدهٔ قبلی ادامه بدهی، «خطای تکرار» ثبت می‌شود.',
    'در سطح ۵ بعضی بازخوردها گمراه‌کننده‌اند. به الگوی کلی نگاه کن، نه به یک بازخورد.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 22,
  metricLabelsFa: {
    categoriesCompleted: 'دسته‌های کامل‌شده',
    perseverativeErrors: 'تکرار قاعدهٔ قبلی',
    totalErrors: 'کل خطاها',
    trialsToFirstCategory: 'مراحل تا نخستین دستهٔ کامل',
    failureToMaintainSet: 'خطا بعد از چند پاسخ درست پشت‌سرهم',
  },
}
