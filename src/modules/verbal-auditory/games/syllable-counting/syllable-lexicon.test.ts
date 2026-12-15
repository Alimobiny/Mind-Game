// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { LEXICON_BY_TEXT, isVowelInitial } from './syllable-lexicon'
import type { SyllableWord } from './syllable-lexicon'
import { SENTENCE_BANK_FA } from './engine'
import { barePersian as bare, countVowelNuclei as nuclei } from './syllable-guard'

/**
 * نگهبان‌های واژه‌نامهٔ هجاشمارده — نشست ۱۸.
 *
 * شمار هجای هر جملهٔ ساخته‌شده = مجموع شمار هجای واژه‌هایش. این مجموع فقط
 * وقتی معنا دارد که خود واژه‌نامه درست باشد. خط فارسی مصوت‌های کوتاه را
 * نمی‌نویسد، پس هر واژه با آوانوشت کامل ثبت شده و این‌جا دو ویژگی ساختاری
 * سنجیده می‌شود که از روی خود داده قابل بررسی‌اند:
 *  ۱. کنار هم گذاشتن هجاها پس از حذف اعراب، نیم‌فاصله و فاصله = خود واژه
 *  ۲. هر هجا دقیقاً یک هستهٔ مصوت دارد (نه صفر، نه دو)
 * و یک بررسی متقابل: جمله‌های دست‌چینِ قبلی که همهٔ واژه‌هایشان در واژه‌نامه
 * هست، باید همان شمار هجای پیش‌شمارش‌شده را بدهند.
 * خود دو سنجش در syllable-guard.ts است تا بانک‌های تازه هم از همان استفاده کنند.
 */

const SORTED_ENTRIES = [...LEXICON_BY_TEXT.values()].sort((a, b) => b.text.length - a.text.length)

/** قطعه‌بندی یک جمله به واژه‌های واژه‌نامه — طولانی‌ترین تطابق در هر گام؛ ناکام = null */
function segment(sentence: string): SyllableWord[] | null {
  let rest = sentence.replace(/[.؟!]+$/, '').replace(/،/g, ' ')
  const words: SyllableWord[] = []
  while (rest.trim().length > 0) {
    rest = rest.replace(/^ +/, '')
    const hit = SORTED_ENTRIES.find((entry) => {
      if (!rest.startsWith(entry.text)) return false
      const after = rest[entry.text.length]
      return after === undefined || after === ' '
    })
    if (hit === undefined) return null
    words.push(hit)
    rest = rest.slice(hit.text.length)
  }
  return words
}

describe('واژه‌نامهٔ هجاشمارده', () => {
  it('واژه‌نامه خالی نیست و هر واژه دست‌کم یک هجا دارد', () => {
    expect(LEXICON_BY_TEXT.size).toBeGreaterThan(300)
    for (const word of LEXICON_BY_TEXT.values()) {
      expect(word.parts.length, word.text).toBeGreaterThan(0)
      expect(word.text.trim(), 'واژه با فاصلهٔ آغاز/پایان').toBe(word.text)
    }
  })

  it('هجاهای هر واژه کنار هم همان واژه را می‌سازند', () => {
    const broken: string[] = []
    for (const word of LEXICON_BY_TEXT.values()) {
      if (bare(word.parts.join('')) !== bare(word.text)) broken.push(`${word.text} ← ${word.parts.join('-')}`)
    }
    expect(broken).toEqual([])
  })

  it('هر هجا دقیقاً یک هستهٔ مصوت دارد', () => {
    const broken: string[] = []
    for (const word of LEXICON_BY_TEXT.values()) {
      word.parts.forEach((part, i) => {
        const n = nuclei(part)
        if (n !== 1) broken.push(`${word.text} ← هجای ${i + 1} «${part}» با ${n} هسته`)
      })
    }
    expect(broken).toEqual([])
  })

  it('جمله‌های دست‌چینِ پوشش‌داده‌شده همان شمار هجای پیش‌شمارش‌شده را می‌دهند', () => {
    const checked: { text: string; expected: number; actual: number }[] = []
    const mismatch: string[] = []
    for (const sentence of SENTENCE_BANK_FA) {
      const words = segment(sentence.text)
      if (words === null) continue
      const actual = words.reduce((sum, word) => sum + word.parts.length, 0)
      checked.push({ text: sentence.text, expected: sentence.syllableCount, actual })
      if (actual !== sentence.syllableCount) {
        mismatch.push(`${sentence.text} ← دست‌چین ${sentence.syllableCount}، واژه‌نامه ${actual}`)
      }
    }
    // مرجع متقابل فقط وقتی معنا دارد که دست‌کم چند جملهٔ دست‌چین پوشش داده شود
    expect(checked.length).toBeGreaterThanOrEqual(8)
    expect(mismatch).toEqual([])
  })

  it('واژه‌های پرخطای کلیدی شمار درست دارند', () => {
    const expectCount = (text: string, count: number) =>
      expect(LEXICON_BY_TEXT.get(text)?.parts.length, text).toBe(count)
    // مصوت پنهان: خط یک هجا نشان می‌دهد ولی دو هجا تلفظ می‌شود
    expectCount('خاله‌ام', 3)
    expectCount('خاله‌اش', 3)
    expectCount('جعبه‌اش', 3)
    expectCount('معلممان', 4)
    expectCount('مادربزرگ', 4)
    expectCount('ایستگاه', 2)
    expectCount('نانوایی', 3)
    expectCount('قورباغه', 3)
    expectCount('بیمارستان', 4)
    expectCount('کشاورز', 3)
    expectCount('خوشمزه', 3)
    expectCount('مزرعه', 3)
    expectCount('پرتقال', 3)
    expectCount('شکلات', 3)
    // حرف بی‌صدا: «ع» و «و»ٔ «خوا» هجا نمی‌سازند
    expectCount('اسب', 1)
    expectCount('طلوع کرد', 3)
    expectCount('جمعه', 2)
    expectCount('خوابید', 2)
    expectCount('خواهرم', 3)
    // «او»، «آ» و «ا»ٔ آغازین
    expectCount('او', 1)
    expectCount('اتوبوس', 3)
    expectCount('آمد', 2)
    expectCount('استخر', 3)
    // بررسی متقابل با جملهٔ دست‌چین «مادرم هر روز صبح زود به نانوایی می‌رود»:
    // «می‌رود» سه هجاست — این خطا را همان بررسی گرفت
    expectCount('می‌رود', 3)
    expectCount('استراحت کرد', 5)
  })

  it('مصوت‌آغاز درست تشخیص داده می‌شود — برای قاعدهٔ «و»', () => {
    const vowel = ['او', 'آب', 'استخر', 'عمو', 'اتوبوس', 'آمد', 'ایستگاه', 'اردک']
    for (const text of vowel) expect(isVowelInitial(LEXICON_BY_TEXT.get(text) as SyllableWord), text).toBe(true)
    for (const text of ['باران', 'خورشید', 'قطار', 'دوچرخه']) {
      expect(isVowelInitial(LEXICON_BY_TEXT.get(text) as SyllableWord), text).toBe(false)
    }
  })

  it('هیچ واژه‌ای لاتین یا رقم ندارد و نیم‌فاصلهٔ دوبل ندارد', () => {
    for (const word of LEXICON_BY_TEXT.values()) {
      expect(/[A-Za-z0-9]/.test(word.text), word.text).toBe(false)
      expect(word.text.includes('\u200c\u200c'), word.text).toBe(false)
    }
  })
})
