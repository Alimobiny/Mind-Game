import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «ارتفاع بلوک‌ها» — منبع یگانه برای کاتالوگ، رجیستری و فهرست
 * مرجع. id/version/contentVersion باید با engine یکی بماند — نگهبان:
 * registry-invariants.test.ts.
 *
 * بازنویسی موج اجرای خودکار (۱۴۰۵/آبان): دستورالعمل پیشین با واژهٔ «لَن» و
 * فرمول، عامل اصلی «نامفهوم بودن» بازی بود. نسخهٔ جدید با واژه‌های سادهٔ
 * «ستون آبی/سبز» و یک مثال حل‌شده نوشته شده و هماهنگ با رندر ایزومتریک
 * جدید است (contentVersion ۲).
 */
export const BLOCK_HEIGHT_META_FA: ExerciseMeta = {
  id: 'block-height',
  nameFa: 'ارتفاع بلوک‌ها',
  domain: 'visual-spatial',
  exerciseType: 'spatial',
  family: 'spatial-estimation',
  nameEn: 'Block Height',
  keywordsFa: ['شمارش بلوک', 'بلوک پنهان', 'استنتاج فضایی'],
  effects: ['visual-spatial', 'reasoning'],
  version: '1.0.0',
  contentVersion: '3',
  descriptionFa:
    'در هر ستون، پشته‌ای سبز پشت پشته‌ای آبی پنهان است. بلوک‌های پیدا و پنهان را با هم بشمار.',
  instructionsFa: [
    'هر ستون دو پشته دارد: پشتهٔ آبی جلویی که کامل پیدا است، و پشتهٔ سبز پشتی که فقط سرش بیرون زده.',
    'پشتهٔ سبز از همان زمین شروع می‌شود؛ پس به اندازهٔ پشتهٔ آبی از پایینش پنهان است.',
    'مثلاً اگر آبی ۲ بلوک باشد و ۱ بلوک سبز بالای آن دیده شود، آن ستون ۵ بلوک دارد: ۲ آبی، ۲ سبزِ پنهان و ۱ سبزِ پیدا.',
    'بلوک‌های همهٔ ستون‌ها را جمع کن و با صفحه‌کلید بنویس و «تأیید» را بزن.',
    'مهلت ندارد؛ با آرامش بشمار. بعد از پاسخ، بلوک‌های پنهان خط‌چین می‌شوند تا شمارش را یاد بگیری.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 3,
  metricLabelsFa: {
    exactAnswerRate: 'درصد پاسخ دقیق',
    meanAbsoluteError: 'میانگین فاصلهٔ جواب از جواب درست (بلوک)',
  },
}
