import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «پلک توجه» — موج نهم؛ تنها پارادایم توجه زمانی کاتالوگ.
 * منبع یگانه برای کاتالوگ، رجیستری و فهرست مرجع. id/version/contentVersion
 * باید با engine یکی بماند — نگهبان: registry-invariants.test.ts.
 */
export const ATTENTIONAL_BLINK_META_FA: ExerciseMeta = {
  id: 'attentional-blink',
  nameFa: 'پلک توجه',
  descriptionFa:
    'حرف‌ها با شتاب زیاد یکی‌یکی از صفحه رد می‌شوند. فقط دو حرفِ رنگی را پیدا کن و به خاطر بسپار: اول روشن‌آبی، بعد سبز. در پایان، همان دو حرف را از جدول انتخاب کن.',
  domain: 'attention-control',
  exerciseType: 'visual',
  family: 'attentional-blink',
  nameEn: 'Attentional Blink (RSVP)',
  keywordsFa: ['پلک', 'RSVP', 'توجه زمانی', 'جریان سریع حروف'],
  effects: ['attention-control'],
  version: '1.0.0',
  contentVersion: '4',
  instructionsFa: [
    'حرف‌ها با شتاب زیاد یکی‌یکی وسط صفحه رد می‌شوند. قرار نیست همه را بخوانی.',
    'داخل جریان دو حرف رنگی هست: یکی روشن‌آبی و کمی بعد یکی سبز.',
    'هر دو را در ذهن نگه دار. وقتی جریان تمام شد، اول حرف روشن‌آبی و بعد حرف سبز را از جدول حروف انتخاب کن.',
    'اگر حرف سبز را ندیدی ناراحت نشو. وقتی دو حرف رنگی نزدیک هم بیایند، دیدن دومی برای همه سخت است؛ همین چالش تمرین است.',
    'در سطح‌های بالاتر حرف‌ها تندتر رد می‌شوند.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 10,
  metricLabelsFa: {
    t1Accuracy: 'تشخیص هدف اول (٪)',
    t2Accuracy: 'تشخیص هدف دوم (٪)',
    t2GivenT1Accuracy: 'تشخیص هدف دوم وقتی هدف اول درست بوده (٪)',
    blinkMagnitude: 'اندازهٔ پلک: اختلاف دیدن حرف سبز در فاصلهٔ بلند و کوتاه (واحد درصد)',
    lagOneSparing: 'برتری فاصلهٔ یک‌گامی (واحد درصد)',
  },
}
