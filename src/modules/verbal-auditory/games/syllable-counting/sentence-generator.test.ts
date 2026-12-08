// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { SeededRandom } from '../../../../core/randomization/seeded-random'
import { generateSentence, syllablesOf, SYLLABLE_LEVEL_BANDS } from './sentence-generator'
import { LEXICON_BY_TEXT, isVowelInitial } from './syllable-lexicon'
import type { SyllableWord } from './syllable-lexicon'

/**
 * سازندهٔ جمله — نشست ۱۸.
 *
 * درستی شمار هجا را این‌جا از متن نهایی می‌سنجند، نه از فهرست واژه‌های
 * سازنده: جمله قطعه‌بندی دوباره می‌شود و مجموع هجای واژه‌ها باید همان
 * عددی باشد که موتور پاسخ درست می‌داند.
 */

const SORTED_ENTRIES = [...LEXICON_BY_TEXT.values()].sort((a, b) => b.text.length - a.text.length)

/** قطعه‌بندی متن جمله به واژه‌های واژه‌نامه — طولانی‌ترین تطابق در هر گام */
function segment(sentence: string): SyllableWord[] | null {
  let rest = sentence.replace(/\.$/, '')
  const words: SyllableWord[] = []
  while (rest.length > 0) {
    const hit = SORTED_ENTRIES.find((entry) => {
      if (!rest.startsWith(entry.text)) return false
      const after = rest[entry.text.length]
      return after === undefined || after === ' '
    })
    if (hit === undefined) return null
    words.push(hit)
    rest = rest.slice(hit.text.length).replace(/^ /, '')
  }
  return words
}

const SAMPLES = 400

/** جمله‌های یک سطح از بذرهای پیاپی — null هم گزارش می‌شود */
function sample(level: number, count = SAMPLES): { sentence: ReturnType<typeof generateSentence>; seed: number }[] {
  const out: { sentence: ReturnType<typeof generateSentence>; seed: number }[] = []
  for (let seed = 1; seed <= count; seed += 1) {
    out.push({ sentence: generateSentence(new SeededRandom(seed * 7919), level), seed })
  }
  return out
}

describe('سازندهٔ جمله', () => {
  it.each([1, 2, 3, 4, 5])('سطح %i: هر جمله داخل باند است و با نقطه تمام می‌شود', (level) => {
    const [low, high] = SYLLABLE_LEVEL_BANDS[level] as readonly [number, number]
    const produced = sample(level)
    // نرخ ساخت بالا باشد — بیشتر از نیم درصد رد نباید دید
    const failures = produced.filter((item) => item.sentence === null).length
    expect(failures, `سطح ${level}: ${failures} ساخت ناکام از ${SAMPLES}`).toBeLessThan(SAMPLES / 200)
    for (const { sentence } of produced) {
      if (sentence === null) continue
      expect(sentence.syllableCount, sentence.text).toBeGreaterThanOrEqual(low)
      expect(sentence.syllableCount, sentence.text).toBeLessThanOrEqual(high)
      expect(sentence.text.endsWith('.')).toBe(true)
      expect(sentence.text.endsWith('..')).toBe(false)
    }
  })

  it.each([1, 2, 3, 4, 5])('سطح %i: شمار هجا از قطعه‌بندی دوبارهٔ متن به‌دست می‌آید', (level) => {
    for (const { sentence } of sample(level)) {
      if (sentence === null) continue
      const words = segment(sentence.text)
      expect(words, sentence.text).not.toBeNull()
      expect(syllablesOf(words as SyllableWord[]), sentence.text).toBe(sentence.syllableCount)
    }
  })

  it.each([1, 2, 3, 4, 5])('سطح %i: جمله‌ها گوناگون‌اند — گزارش «همه تکراری»', (level) => {
    const texts = new Set<string>()
    for (const { sentence } of sample(level)) if (sentence !== null) texts.add(sentence.text)
    expect(texts.size, `سطح ${level}: ${texts.size} جملهٔ متفاوت از ${SAMPLES}`).toBeGreaterThan(SAMPLES / 2)
  })

  it('قطعی است — همان بذر همان جمله', () => {
    for (let seed = 1; seed <= 50; seed += 1) {
      for (let level = 1; level <= 5; level += 1) {
        expect(generateSentence(new SeededRandom(seed), level)).toEqual(generateSentence(new SeededRandom(seed), level))
      }
    }
  })

  it('قاعدهٔ «و»: ربط فقط پیش از واژهٔ همخوان‌آغاز می‌آید', () => {
    for (let level = 1; level <= 5; level += 1) {
      for (const { sentence } of sample(level)) {
        if (sentence === null) continue
        const words = segment(sentence.text) as SyllableWord[]
        words.forEach((word, i) => {
          if (word.text !== 'و') return
          expect(i, sentence.text).toBeGreaterThan(0)
          const next = words[i + 1]
          expect(next, sentence.text).toBeDefined()
          if (next !== undefined) expect(isVowelInitial(next), `${sentence.text} ← و ${next.text}`).toBe(false)
        })
      }
    }
  })

  it('فقط نویسهٔ فارسی، بدون رقم و لاتین، بدون فاصلهٔ دوبل', () => {
    for (let level = 1; level <= 5; level += 1) {
      for (const { sentence } of sample(level)) {
        if (sentence === null) continue
        expect(/[A-Za-z0-9]/.test(sentence.text), sentence.text).toBe(false)
        expect(sentence.text.includes('  '), sentence.text).toBe(false)
        expect(sentence.text.startsWith(' '), sentence.text).toBe(false)
      }
    }
  })

  it('سطح بیرون از ۱ تا ۵ جمله نمی‌سازد', () => {
    expect(generateSentence(new SeededRandom(1), 0)).toBeNull()
    expect(generateSentence(new SeededRandom(1), 6)).toBeNull()
  })
})
