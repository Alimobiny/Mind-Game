import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «دهانهٔ عملیاتی» — موج ۷. منبع یگانه برای کاتالوگ، رجیستری
 * و فهرست مرجع. id/version/contentVersion باید با engine یکی بماند —
 * نگهبان: registry-invariants.test.ts.
 */
export const OPERATION_SPAN_META_FA: ExerciseMeta = {
  id: 'operation-span',
  nameFa: 'دهانهٔ عملیاتی',
  descriptionFa:
    'چند واژه را در ذهن نگه دار و وسطش معادله‌های ساده را درست یا غلط تشخیص بده. آخر هر دسته، واژه‌ها را به همان ترتیب انتخاب کن.',
  domain: 'working-memory',
  exerciseType: 'numeric',
  family: 'complex-span',
  nameEn: 'Operation Span (OSpan)',
  keywordsFa: ['اسپن عملیاتی', 'دهانه عملیاتی', 'OSpan'],
  effects: ['working-memory', 'processing-speed'],
  version: '1.0.0',
  contentVersion: '4',
  instructionsFa: [
    'در هر گام اول یک معادلهٔ ساده می‌آید. بگو درست است یا غلط، مثلاً ۷ + ۵ = ۱۲.',
    'بلافاصله بعدش یک واژه می‌آید. آن واژه را به خاطر بسپار.',
    'این چرخه چند بار تکرار می‌شود: معادله، واژه، معادله، واژه.',
    'وقتی دسته تمام شد، جدولی از واژه‌ها می‌آید. واژه‌هایی را که دیدی به همان ترتیب انتخاب کن و تأیید بزن.',
    'معادله‌ها را جدی جواب بزن؛ اگر بیشترشان غلط شود، نتیجهٔ آن جلسه کنار گذاشته می‌شود.',
    'در سطح‌های بالاتر دسته‌ها بلندتر و محاسبه‌ها سخت‌تر می‌شوند. در سطح ۵ واژه‌ها را از آخر به اول انتخاب می‌کنی.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 2,
  metricLabelsFa: {
    setsCompleted: 'دسته‌های انجام‌شده',
    partialCreditUnitScore: 'واژه‌های درست در جای درست (٪)',
    mathAccuracy: 'دقت محاسبه (٪)',
    recallInOrderRate: 'دسته‌های کامل و به‌ترتیب (٪)',
    orderErrors: 'خطای ترتیب',
    intrusionErrors: 'انتخاب واژهٔ نابجا',
    invalidSessionFlag: 'کنار گذاشته‌شدن جلسه (۱ = بیشتر معادله‌ها غلط)',
  },
}
