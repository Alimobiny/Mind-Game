import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «شمارش معکوس پیوسته» — منبع یگانه برای کاتالوگ، رجیستری
 * و فهرست مرجع. id/version/contentVersion باید با engine یکی بماند —
 * نگهبان: registry-invariants.test.ts. (plannedTrials = TOTAL_TRIALS موتور)
 */
export const CONTINUOUS_COUNTDOWN_META_FA: ExerciseMeta = {
  id: 'continuous-countdown',
  nameFa: 'شمارش معکوس پیوسته',
  descriptionFa:
    'یک عدد بزرگ ببین، بعد چند عدد کوچک یکی‌یکی از آن کم کن و حاصل نهایی را بنویس. همهٔ حساب در ذهنت است.',
  domain: 'processing-speed',
  exerciseType: 'numeric',
  family: 'arithmetic-fluency',
  nameEn: 'Continuous Countdown (Serial Subtraction)',
  keywordsFa: ['تفریق زنجیره‌ای', 'تفریق پیوسته', 'باقیمانده ذهنی'],
  effects: ['processing-speed', 'working-memory'],
  version: '1.0.0',
  contentVersion: '2',
  instructionsFa: [
    'اول یک عدد می‌آید و کمی بعد محو می‌شود. آن را به خاطر بسپار.',
    'بعد چند عدد کوچک یکی‌یکی می‌آیند. هر عدد را همان لحظه از عددی که در ذهن داری کم کن.',
    'وقتی اعداد تمام شد، عددی که در ذهن داری با صفحه‌کلید بنویس و «تأیید» را بزن.',
    'مثلاً اگر ۵۰ ببینی و بعد ۳ و ۴ بیاید، جواب ۴۳ است.',
    'در سطح‌های بالاتر عدد شروع بزرگ‌تر، تعداد کم‌کردن‌ها بیشتر و نمایش تندتر می‌شود.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 7,
  metricLabelsFa: {
    meanAnswerTimeMs: 'میانگین زمان پاسخ نهایی (میلی‌ثانیه)',
    meanAbsoluteDeviation: 'میانگین فاصلهٔ جواب از جواب درست',
    stepsPerTrial: 'تعداد اعداد کم‌شونده در هر مرحله',
  },
}
