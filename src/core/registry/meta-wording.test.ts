import { describe, expect, it } from 'vitest'
import { GAME_CATALOG } from '../../modules/catalog'

/**
 * نگهبان زبانِ سادهٔ متاهای بازی (نشست ۱۷ — بازخورد کاربر: «توضیح‌های فارسی
 * ناگویا بودند»). قاعده‌ها:
 *  - هیچ حرف لاتین در متن نمایشی نیست («حرفِ N مرحله قبل» دقیقاً همین
 *    بود: کاربر نمی‌دانست N یعنی چه)؛
 *  - شمار مرحلهٔ جلسه در متن گفته نمی‌شود («۲۵ محرک در هر جلسه») — شمار
 *    واقعی را پوسته روی دستورالعمل نشان می‌دهد و متن ثابت با نردبان سیاست
 *    مرحله جور نبود؛
 *  - واژه‌های تخصصی پژوهشی جای بازیکن‌اند: پارادایم، سنجه، خطای ارتکاب،
 *    هزینهٔ جابه‌جایی و مانند آن؛
 *  - دستورالعمل ۳ تا ۷ گام دارد و هر گام یک جملهٔ درشت‌تر از یک واژه است.
 */
const LATIN = /[A-Za-z]/
const STAGE_COUNT_CLAIM = /[۰-۹0-9][^،.؟]*در هر جلسه/
const JARGON = ['پارادایم', 'سنجه', 'ارتکاب', 'ازقلم', 'هزینهٔ جابه‌جایی', 'انعطاف اجرایی']

describe('زبانِ سادهٔ متاهای بازی', () => {
  it('descriptionFa: خوانا و بدون حرف لاتین، شمار جلسه و واژهٔ تخصصی', () => {
    for (const meta of GAME_CATALOG) {
      const text = meta.descriptionFa
      expect(text.trim().length, `${meta.id}: طول توضیح`).toBeGreaterThanOrEqual(30)
      expect(LATIN.test(text), `${meta.id}: حرف لاتین در «${text}»`).toBe(false)
      expect(STAGE_COUNT_CLAIM.test(text), `${meta.id}: شمار جلسه در «${text}»`).toBe(false)
      for (const word of JARGON) {
        expect(text.includes(word), `${meta.id}: واژهٔ «${word}» در «${text}»`).toBe(false)
      }
    }
  })

  it('instructionsFa: ۳ تا ۷ گام؛ هر گام یک جملهٔ خوانا و فارسی', () => {
    for (const meta of GAME_CATALOG) {
      const steps = meta.instructionsFa
      expect(steps.length, `${meta.id}: شمار گام‌ها`).toBeGreaterThanOrEqual(3)
      expect(steps.length, `${meta.id}: شمار گام‌ها`).toBeLessThanOrEqual(7)
      steps.forEach((step, i) => {
        expect(step.trim().length, `${meta.id}: گام ${i + 1}`).toBeGreaterThanOrEqual(18)
        expect(LATIN.test(step), `${meta.id}: حرف لاتین در گام ${i + 1} «${step}»`).toBe(false)
        expect(STAGE_COUNT_CLAIM.test(step), `${meta.id}: شمار جلسه در گام ${i + 1}`).toBe(false)
        for (const word of JARGON) {
          expect(step.includes(word), `${meta.id}: واژهٔ «${word}» در گام ${i + 1}`).toBe(false)
        }
      })
    }
  })

  it('metricLabelsFa: برچسب نتایج بدون حرف لاتین و بدون اصطلاح تخصصی', () => {
    // برچسب‌ها روی صفحهٔ نتایج دیده می‌شوند: «خطای ارتکاب»، «اعتبار جزئی»،
    // «هزینهٔ جابه‌جایی» و «نرخ تهاجم آغازین» برای بازیکن بی‌معنا بودند
    const labelJargon = ['ارتکاب', 'ازقلم', 'تجاوز', 'اعتبار جزئی', 'هزینه', 'تهاجم', 'فرورفتن', 'سهیم', 'برتری تأخیر']
    for (const meta of GAME_CATALOG) {
      for (const [key, label] of Object.entries(meta.metricLabelsFa)) {
        expect(label.trim().length, `${meta.id}.${key}: برچسب خالی`).toBeGreaterThan(0)
        expect(LATIN.test(label), `${meta.id}.${key}: حرف لاتین در «${label}»`).toBe(false)
        for (const word of labelJargon) {
          expect(label.includes(word), `${meta.id}.${key}: اصطلاح «${word}» در «${label}»`).toBe(false)
        }
      }
    }
  })
})
