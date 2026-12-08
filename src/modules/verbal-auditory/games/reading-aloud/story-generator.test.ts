// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { SeededRandom } from '../../../../core/randomization/seeded-random'
import { generateStory, occursAsWords } from './story-generator'
import { READING_LEVEL_WORD_BANDS } from './passage-bank'
import type { ReadingPassage } from './passage-bank'
import { countPersianWords, normalizePersian } from '../../../../utils/persian'

/**
 * داستان‌ساز بلندخوانی — نشست ۱۸.
 *
 * هر متن ساخته‌شده همان قواعدی را می‌گذراند که بانک دست‌نویس: باند واژگان
 * سطح، دو سؤال چهارگزینه‌ای، و پاسخ درستی که عیناً در متن آمده است. برای
 * متن‌های ساخته‌شده یک قاعدهٔ سخت‌گیرانه‌تر هم هست: هیچ گزینهٔ انحرافی در
 * متن نیامده — تا پاسخ از روی خود متن بی‌ابهام باشد.
 */

const SAMPLES = 160

function sample(level: number, count = SAMPLES): ReadingPassage[] {
  const out: ReadingPassage[] = []
  for (let seed = 1; seed <= count; seed += 1) {
    const story = generateStory(new SeededRandom(seed * 7919), level)
    if (story !== null) out.push(story)
  }
  return out
}

describe('داستان‌ساز', () => {
  it.each([1, 2, 3])('سطح %i: هر متن داخل باند واژگان سطح است و با نقطه تمام می‌شود', (level) => {
    const [low, high] = READING_LEVEL_WORD_BANDS[level] as readonly [number, number]
    let nulls = 0
    for (let seed = 1; seed <= SAMPLES; seed += 1) {
      const story = generateStory(new SeededRandom(seed * 7919), level)
      if (story === null) {
        nulls += 1
        continue
      }
      const words = countPersianWords(story.text)
      expect(words, story.text).toBeGreaterThanOrEqual(low)
      expect(words, story.text).toBeLessThanOrEqual(high)
      expect(story.text.endsWith('.')).toBe(true)
      expect(story.level).toBe(level)
    }
    expect(nulls, `سطح ${level}: ساخت ناکام`).toBeLessThan(SAMPLES / 50)
  })

  it.each([1, 2, 3])('سطح %i: دو سؤال چهارگزینه‌ای با پاسخ درستِ عیناً در متن', (level) => {
    for (const story of sample(level)) {
      expect(story.questions).toHaveLength(2)
      expect(new Set(story.questions.map((q) => q.prompt)).size).toBe(2)
      for (const question of story.questions) {
        expect(question.choices).toHaveLength(4)
        expect(question.correctIndex).toBe(0)
        expect(new Set(question.choices.map((c) => normalizePersian(c))).size).toBe(4)
        expect(occursAsWords(story.text, question.choices[0] as string), `${question.prompt}`).toBe(true)
      }
    }
  })

  it.each([1, 2, 3])('سطح %i: هیچ گزینهٔ انحرافی در متن نیامده است', (level) => {
    for (const story of sample(level)) {
      for (const question of story.questions) {
        for (const choice of question.choices.slice(1)) {
          expect(occursAsWords(story.text, choice as string), `${story.text} ← گزینهٔ «${choice}»`).toBe(false)
        }
      }
    }
  })

  it.each([1, 2, 3])('سطح %i: متن‌ها گوناگون‌اند — پاسخ به «همان ۱۲۰ متن هم کم نیست»', (level) => {
    const stories = sample(level)
    const texts = new Set(stories.map((story) => story.text))
    expect(stories.length).toBeGreaterThan(SAMPLES / 2)
    expect(texts.size / stories.length).toBeGreaterThan(0.85)
    // آغازکننده‌های جمله و پاسخ‌های درست هم یکی نیستند
    const firstWords = new Set(stories.map((story) => story.text.split(' ')[0] as string))
    expect(firstWords.size).toBeGreaterThan(6)
    const answers = new Set(stories.flatMap((story) => story.questions.map((q) => q.choices[0] as string)))
    expect(answers.size).toBeGreaterThan(20)
  })

  it('قطعی است — همان بذر همان متن', () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      for (const level of [1, 2, 3]) {
        expect(generateStory(new SeededRandom(seed), level)).toEqual(generateStory(new SeededRandom(seed), level))
      }
    }
  })

  it('سطح ۴ و ۵ و بیرون از بازه متن نمی‌سازد', () => {
    for (const level of [0, 4, 5, 6]) {
      expect(generateStory(new SeededRandom(1), level)).toBeNull()
    }
  })

  it('فقط نویسهٔ فارسی — بدون لاتین، رقم و نیم‌فاصلهٔ دوبل', () => {
    for (const level of [1, 2, 3]) {
      for (const story of sample(level, 120)) {
        const all = [story.text, ...story.questions.flatMap((q) => [q.prompt, ...q.choices])].join('\n')
        expect(/[A-Za-z0-9]/.test(all), all).toBe(false)
        expect(all.includes('\u200c\u200c'), all).toBe(false)
        expect(story.text.includes('  '), story.text).toBe(false)
      }
    }
  })
})
