// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { AUDIO_SYLLABLE_BANK, AUDIO_WORDS_FA } from './word-bank'
import { barePersian, countVowelNuclei } from '../syllable-counting/syllable-guard'
import { normalizePersian } from '../../../../utils/persian'

/**
 * نگهبان‌های بانک یادآوری شنیداری — نشست ۲۰.
 * سه ویژگی از روی خود داده سنجیده می‌شود: کوتاهی (≤ ۲ هجا با آوانوشت درست)،
 * تمایز (هیچ دو واژه‌ای شبیه هم نیست) و پاکی (بدون فاصله/نیم‌فاصله/لاتین/رقم).
 */

/** کلید مقایسه — بدون اعراب و نیم‌فاصله، با یکسان‌سازی آ/ا */
const key = (text: string): string => normalizePersian(barePersian(text))

function levenshtein(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i]
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      current[j] = Math.min((previous[j] as number) + 1, (current[j - 1] as number) + 1, (previous[j - 1] as number) + cost)
    }
    previous = current
  }
  return previous[b.length] as number
}

const CORE_WORDS = [
  'آب', 'برف', 'باد', 'خاک', 'ماه', 'کوه', 'دریا', 'رود', 'جنگل', 'گل',
  'سیب', 'انار', 'نان', 'شیر', 'چای', 'نمک', 'کلید', 'قفل', 'ساعت', 'چتر', 'کفش', 'حلقه',
]

describe('بانک یادآوری شنیداری', () => {
  it('دست‌کم ۱۰۰ واژهٔ یکتا — هستهٔ بانک ۲۴تاییِ قبلی حفظ شده', () => {
    expect(AUDIO_WORDS_FA.length).toBeGreaterThanOrEqual(100)
    expect(new Set(AUDIO_WORDS_FA).size).toBe(AUDIO_WORDS_FA.length)
    for (const word of CORE_WORDS) expect(AUDIO_WORDS_FA, word).toContain(word)
  })

  it('هر واژه یک یا دو هجاست؛ هر هجا دقیقاً یک هستهٔ مصوت دارد و هجاها همان واژه را می‌سازند', () => {
    for (const word of AUDIO_SYLLABLE_BANK) {
      expect(word.parts.length, word.text).toBeGreaterThanOrEqual(1)
      expect(word.parts.length, `${word.text} بیش از دو هجا`).toBeLessThanOrEqual(2)
      for (const part of word.parts) expect(countVowelNuclei(part), `${word.text} ← ${part}`).toBe(1)
      expect(barePersian(word.parts.join('')), word.text).toBe(barePersian(word.text))
    }
  })

  it('بدون فاصله، نیم‌فاصله، لاتین و رقم', () => {
    for (const text of AUDIO_WORDS_FA) {
      expect(text, text).not.toMatch(/[\sA-Za-z0-9\u200C]/)
    }
  })

  it('هیچ دو واژه‌ای شبیه هم نیست — فاصلهٔ ویرایشی ≥ ۲ و بدون پیشوندِ مشترک', () => {
    const tooClose: string[] = []
    const words = AUDIO_WORDS_FA.map((text) => ({ text, k: key(text) }))
    for (let i = 0; i < words.length; i += 1) {
      for (let j = i + 1; j < words.length; j += 1) {
        const a = words[i] as { text: string; k: string }
        const b = words[j] as { text: string; k: string }
        if (levenshtein(a.k, b.k) < 2) tooClose.push(`${a.text} / ${b.text}`)
        else if (a.k.startsWith(b.k) || b.k.startsWith(a.k)) tooClose.push(`${a.text} / ${b.text} (پیشوند)`)
      }
    }
    expect(tooClose).toEqual([])
  })
})
