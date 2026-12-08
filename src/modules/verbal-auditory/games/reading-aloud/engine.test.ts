// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  PASSAGE_BANK_FA,
  READING_LEVEL_WORD_BANDS,
  READING_RECENT_SESSIONS_BACK,
  configForDifficulty,
  freshPassageIndices,
  readingAloudDefinition as def,
} from './engine'
import type { ReadingAloudState, ReadingAloudTrial } from './engine'
import { countPersianWords, normalizePersian } from '../../../../utils/persian'
import { RECENT_TEXTS_CAP } from '../../../../core/content/recent-stimuli'

/**
 * تست‌های بلندخوانی — بانک پیش‌اعتبارسنجی‌شده و موتور قطعی.
 *
 * نشست ۱۸ — گزارش «همهٔ متن‌ها تکراری‌اند»: بانک از ۱۵ متن به بیش از ۱۲۰
 * متن رسید و نگهبان‌های تازه زیر قفلش می‌کنند. سازوکار «پاسخ درست عیناً در
 * متن» این‌جا سنجیده می‌شود: هیچ راهی برای سنجش خودکار درست بودن معنایی
 * یک سؤال نیست، ولی می‌توان قطعیت داد که پاسخ درست به‌عنوان یک ردیف واژه
 * در متن آمده است.
 */

const SEED = 42

function fullSession(
  difficulty: number,
  answerOf: (t: ReadingAloudTrial) => { readingMs: number; answers: readonly (number | null)[] } | null,
) {
  const config = configForDifficulty(difficulty)
  let state = def.createSession('s1', config, SEED)
  const trials: ReadingAloudTrial[] = []
  for (let i = 0; i < config.trials; i += 1) {
    const next = def.nextTrial(state)
    state = next.state as ReadingAloudState
    trials.push(next.trial)
    state = def.submitAnswer(state, answerOf(next.trial), 5000) as ReadingAloudState
  }
  return { state, trials, config }
}

const perfectAnswer = (t: ReadingAloudTrial) => ({
  readingMs: 30_000,
  answers: t.questions.map((q) => q.correctIndex),
})

/** نشانه‌های نگارشی که در مقایسهٔ واژه‌به‌واژه کنار می‌روند */
const PUNCTUATION = new Set(['،', '؛', '.', '؟', '!', ':', '«', '»', '"', '(', ')'])

/** واژه‌های نرمال‌شدهٔ یک متن — نیم‌فاصله جزء واژه می‌ماند */
function wordsOf(text: string): string[] {
  return normalizePersian(text)
    .split(' ')
    .map((word) => [...word].filter((ch) => !PUNCTUATION.has(ch)).join(''))
    .filter((word) => word.length > 0)
}

/** آیا عبارت به‌صورت یک ردیف پیوستهٔ واژه در متن آمده است */
function occursAsWords(text: string, phrase: string): boolean {
  const haystack = wordsOf(text)
  const needle = wordsOf(phrase)
  if (needle.length === 0) return false
  for (let i = 0; i + needle.length <= haystack.length; i += 1) {
    if (needle.every((word, j) => haystack[i + j] === word)) return true
  }
  return false
}

const MIN_PASSAGES_PER_LEVEL = 24

describe('بانک محتوا', () => {
  it('دست‌کم ۲۴ متن در هر سطح ۱ تا ۵ — کل بانک بیش از ۱۲۰ متن', () => {
    expect(PASSAGE_BANK_FA.length).toBeGreaterThanOrEqual(120)
    for (let level = 1; level <= 5; level += 1) {
      expect(PASSAGE_BANK_FA.filter((p) => p.level === level).length).toBeGreaterThanOrEqual(
        MIN_PASSAGES_PER_LEVEL,
      )
    }
    // بیرون از پنج سطح، متنی نیست
    expect(PASSAGE_BANK_FA.every((p) => p.level >= 1 && p.level <= 5)).toBe(true)
  })

  it('شمار واژهٔ هر متن داخل باند همان سطح است و کف باند با سطح بالا می‌رود', () => {
    let previousLowerBound = 0
    for (let level = 1; level <= 5; level += 1) {
      const band = READING_LEVEL_WORD_BANDS[level] as readonly [number, number]
      expect(band[0]).toBeGreaterThan(previousLowerBound)
      expect(band[1]).toBeGreaterThan(band[0])
      previousLowerBound = band[0]
      for (const passage of PASSAGE_BANK_FA.filter((p) => p.level === level)) {
        const words = countPersianWords(passage.text)
        expect(words, `سطح ${level}: ${passage.text.slice(0, 24)}`).toBeGreaterThanOrEqual(band[0])
        expect(words, `سطح ${level}: ${passage.text.slice(0, 24)}`).toBeLessThanOrEqual(band[1])
      }
    }
  })

  it('متن‌های سطح ۱ دست‌کم سه جمله دارند — گزارش «فقط یک جمله»', () => {
    for (const passage of PASSAGE_BANK_FA.filter((p) => p.level === 1)) {
      const sentences = passage.text.split(/[.؟!]+/).filter((s) => s.trim().length > 0)
      expect(sentences.length, passage.text).toBeGreaterThanOrEqual(3)
    }
  })

  it('هر متن دو سؤال چهارگزینه‌ای با پاسخ یکتا دارد؛ متن‌ها یکتا و فارسی‌اند', () => {
    const texts = new Set<string>()
    for (const passage of PASSAGE_BANK_FA) {
      expect(texts.has(passage.text)).toBe(false)
      texts.add(passage.text)
      expect(passage.questions).toHaveLength(2)
      expect(new Set(passage.questions.map((q) => q.prompt)).size).toBe(2)
      for (const q of passage.questions) {
        expect(q.choices).toHaveLength(4)
        expect(q.correctIndex).toBe(0)
        expect(new Set(q.choices).size).toBe(4)
        for (const choice of q.choices) expect(choice.trim().length).toBeGreaterThan(0)
        expect(q.prompt.trim().length).toBeGreaterThan(3)
      }
    }
  })

  it('پاسخ درست هر سؤال عیناً به‌صورت ردیف واژه در همان متن آمده است', () => {
    for (const passage of PASSAGE_BANK_FA) {
      for (const q of passage.questions) {
        const correct = q.choices[q.correctIndex] as string
        expect(occursAsWords(passage.text, correct), `${q.prompt} → ${correct}`).toBe(true)
      }
    }
  })

  it('گزینهٔ انحرافی هرگز با پاسخ درست یکی نیست و پاسخ درست در متن گم نشده', () => {
    for (const passage of PASSAGE_BANK_FA) {
      for (const q of passage.questions) {
        const correct = q.choices[q.correctIndex] as string
        const distractors = q.choices.filter((_, i) => i !== q.correctIndex)
        for (const choice of distractors) {
          expect(normalizePersian(choice)).not.toBe(normalizePersian(correct))
        }
        // هر چهار گزینه پس از نرمال‌سازی با هم متفاوت‌اند (مثل «آبی» و «آبي»)
        expect(new Set(q.choices.map((c) => normalizePersian(c))).size).toBe(4)
      }
    }
  })

  it('بانک فقط نویسهٔ فارسی دارد — بدون لاتین، بدون رقم، بدون نیم‌فاصلهٔ دوبل', () => {
    for (const passage of PASSAGE_BANK_FA) {
      const all = [passage.text, ...passage.questions.flatMap((q) => [q.prompt, ...q.choices])].join('\n')
      expect(/[A-Za-z0-9]/.test(all)).toBe(false)
      expect(all.includes('\u200c\u200c')).toBe(false)
      expect(all.startsWith(' ')).toBe(false)
    }
  })
})

describe('configForDifficulty', () => {
  it('سطح بانک = دشواری؛ خطای بازه', () => {
    expect(configForDifficulty(3)).toMatchObject({ passageLevel: 3, trials: 3 })
    expect(configForDifficulty(3)).not.toHaveProperty('recentTexts')
    expect(() => configForDifficulty(0)).toThrow(RangeError)
    expect(() => configForDifficulty(6)).toThrow(RangeError)
  })

  it('فهرست دیده‌شده‌ها فقط وقتی داده شود در پیکربندی می‌نشیند', () => {
    expect(configForDifficulty(2, ['الف'])).toMatchObject({ passageLevel: 2, recentTexts: ['الف'] })
  })
})

describe('طرح جلسه', () => {
  it('سه مرحله از زیربانک سطح، بدون تکرار، قطعی از بذر', () => {
    const a = fullSession(4, perfectAnswer)
    const b = fullSession(4, perfectAnswer)
    expect(a.trials.map((t) => t.passage.text)).toEqual(b.trials.map((t) => t.passage.text))
    expect(new Set(a.trials.map((t) => t.passage.text)).size).toBe(3)
    for (const t of a.trials) expect(t.passage.level).toBe(4)
  })

  it('مرحله بی‌مهلت است و شمارش واژه حمل می‌شود', () => {
    const { trials } = fullSession(1, perfectAnswer)
    for (const t of trials) {
      expect(t.responseWindowMs).toBeNull()
      expect(t.wordCount).toBe(countPersianWords(t.passage.text))
    }
  })
})

describe('حافظهٔ «دیده‌شده‌ها» (نشست ۱۸)', () => {
  const levelTexts = (level: number): string[] =>
    PASSAGE_BANK_FA.filter((p) => p.level === level).map((p) => p.text)

  /** متن‌های یک جلسهٔ سه‌مرحله‌ای با بذر داده‌شده */
  const sessionTexts = (level: number, seed: number, recent: readonly string[] = []): string[] => {
    const config = configForDifficulty(level, recent)
    let state = def.createSession('s', config, seed)
    const texts: string[] = []
    for (let i = 0; i < config.trials; i += 1) {
      const next = def.nextTrial(state)
      texts.push(next.trial.passage.text)
      state = def.submitAnswer(next.state, perfectAnswer(next.trial), 1000) as ReadingAloudState
    }
    return texts
  }

  it('متن تازه‌دیده‌شده تا وقتی جای دیگر مانده هرگز کشیده نمی‌شود', () => {
    const level = 2
    const texts = levelTexts(level)
    const recent = texts.slice(0, texts.length - 5)
    for (let seed = 1; seed <= 40; seed += 1) {
      const drawn = sessionTexts(level, seed, recent)
      expect(drawn).toHaveLength(3)
      for (const text of drawn) expect(recent).not.toContain(text)
    }
  })

  it('freshPassageIndices: وقتی باقی‌مانده کمتر از شمار مراحل شد، کهنه‌ترین‌ها آزاد می‌شوند', () => {
    const indices = levelTexts(1).map((_, i) => i)
    const texts = levelTexts(1)
    // همه‌جا بسته به‌جز دو متن — برای سه مرحله یکی دیگر لازم است
    const recent = texts.slice(0, texts.length - 2)
    const freed = freshPassageIndices(indices, recent, 3)
    expect(freed.length).toBe(3)
    // آزادشده کهنه‌ترین متنِ فهرست است، نه تازه‌ترین
    expect(texts.indexOf(recent[recent.length - 1] as string)).toBeGreaterThanOrEqual(0)
    expect(freed.map((i) => texts[i])).toContain(recent[recent.length - 1])
  })

  it('چهارده جلسهٔ پیاپی: هیچ متنی پیش از تخلیهٔ تقریبی کل سطح تکرار نمی‌شود', () => {
    for (const level of [1, 3, 5]) {
      const trials = 3
      // کفِ فاصلهٔ تکرار = شمار متن‌های سطح ÷ متن‌های هر جلسه
      const minimumGap = Math.floor(levelTexts(level).length / trials)
      const history: string[][] = []
      for (let session = 0; session < 14; session += 1) {
        // فهرست دیده‌شده‌ها: یکتا و جدید → قدیم (مثل زیرکمک ذخیره‌گاه)
        const recent: string[] = []
        for (const texts of [...history].reverse()) {
          for (const text of texts) if (!recent.includes(text)) recent.push(text)
        }
        const drawn = sessionTexts(level, 1000 + session, recent)
        for (const text of drawn) {
          let lastSeen = -1
          history.forEach((texts, s) => {
            if (texts.includes(text)) lastSeen = s
          })
          if (lastSeen >= 0) {
            expect(session - lastSeen, `سطح ${level}: تکرار زودِ «${text.slice(0, 18)}»`).toBeGreaterThanOrEqual(
              minimumGap,
            )
          }
        }
        history.push(drawn)
      }
    }
  })

  it('دو جلسهٔ پیاپی بدون حافظه هم ممکن است تکرار دهند — حافظه همین را می‌بندد', () => {
    // بدون recentTexts هر بذری آزاد است؛ این تست فقط نشان می‌دهد که
    // فهرست خالی رفتار پیشین را دست‌نخورده می‌گذارد
    const plain = sessionTexts(1, 7, [])
    expect(plain).toHaveLength(3)
    expect(new Set(plain).size).toBe(3)
  })
})

describe('بُر زدن گزینه‌ها (contentVersion 2)', () => {
  it('گزینهٔ درست همیشه در جایگاه نخست نیست — روی بذرهای مختلف جابه‌جا می‌شود', () => {
    // در v1 همهٔ سؤال‌های بانک correctIndex=0 داشتند و بُری انجام نمی‌شد:
    // انتخاب همیشگی گزینهٔ اول دقت فهم ۱۰۰٪ می‌داد (سوگیری سیستماتیک)
    const positions = new Set<number>()
    for (let seed = 1; seed <= 24; seed += 1) {
      const config = configForDifficulty(1)
      const state = def.createSession('s', config, seed)
      const next = def.nextTrial(state)
      for (const q of next.trial.questions) positions.add(q.correctIndex)
    }
    expect(positions.size).toBeGreaterThan(1)
  })

  it('بُر قطعی است؛ همان گزینه‌ها و همان متن پاسخ درست حفظ می‌شود', () => {
    const config = configForDifficulty(3)
    const a = def.nextTrial(def.createSession('s', config, 7))
    const b = def.nextTrial(def.createSession('s', config, 7))
    for (let qi = 0; qi < a.trial.questions.length; qi += 1) {
      const shuffled = a.trial.questions[qi] as { choices: readonly string[]; correctIndex: number }
      const bank = (a.trial.passage.questions[qi] as { choices: readonly string[]; correctIndex: number })
      const again = b.trial.questions[qi] as { choices: readonly string[]; correctIndex: number }
      expect(shuffled.choices).toEqual(again.choices)
      expect(shuffled.correctIndex).toBe(again.correctIndex)
      // همان مجموعه گزینه‌ها و همان متنِ پاسخ درست بانک
      expect([...shuffled.choices].sort()).toEqual([...bank.choices].sort())
      expect(shuffled.choices[shuffled.correctIndex]).toBe(bank.choices[bank.correctIndex])
    }
  })
})

describe('امتیازدهی و خلاصه', () => {
  it('فهم کامل + ۳۰ ثانیه خواندن → دقت ۱۰۰ و wpm متناسب', () => {
    const { state } = fullSession(2, perfectAnswer)
    expect(def.isComplete(state)).toBe(true)
    const summary = def.getSummary(state)
    expect(summary.accuracy).toBe(100)
    expect(summary.metrics).toMatchObject({
      passagesRead: 3,
      meanReadingMs: 30_000,
      comprehensionAccuracy: 100,
    })
    // wpm = میانگین (واژه/۳۰ثانیه×۶۰) روی سه متن
    expect(summary.metrics.wordsPerMinute).toBeGreaterThan(0)
  })

  it('یک پاسخ غلط در یک سؤال → فهم ۷۵٪ (۵ از ۶ سؤال) ولی آن مرحله incorrect', () => {
    const { state } = fullSession(1, (t) => {
      const answers = t.questions.map((q) => q.correctIndex)
      if (t.trialIndex === 0) answers[0] = (answers[0] as number) + 1 === 4 ? 0 : (answers[0] as number) + 1
      return { readingMs: 25_000, answers }
    })
    const summary = def.getSummary(state)
    expect(summary.accuracy).toBeLessThan(100)
    expect(summary.metrics.comprehensionAccuracy).toBe(83.3)
  })

  it('انقضا/بی‌پاسخ (null) → omission و فهم فقط از پاسخ‌های نداده صفر می‌شود', () => {
    const { state } = fullSession(1, () => null)
    expect(state.results.every((r) => r.outcome === 'omission')).toBe(true)
    const summary = def.getSummary(state)
    expect(summary.metrics.comprehensionAccuracy).toBe(0)
    expect(summary.metrics.meanReadingMs).toBe(0)
  })
})

describe('قرارداد هسته', () => {
  it('nextTrial پس از پایان خطا؛ submit بدون مرحله خطا', () => {
    const config = configForDifficulty(1)
    let state = def.createSession('s1', config, SEED)
    for (let i = 0; i < config.trials; i += 1) {
      const next = def.nextTrial(state)
      state = def.submitAnswer(next.state, perfectAnswer(next.trial), 1000) as ReadingAloudState
    }
    expect(() => def.nextTrial(state)).toThrow()
    expect(() => def.submitAnswer(def.createSession('s2', config, SEED), null, 1)).toThrow()
  })

  it('متن هر مرحله با stimulus.text ثبت می‌شود — خوراک حافظهٔ «دیده‌شده‌ها»', () => {
    const next = def.nextTrial(def.createSession('s', configForDifficulty(1), SEED))
    const submitted = def.submitAnswer(next.state, perfectAnswer(next.trial), 1000) as ReadingAloudState
    const stimulus = submitted.results[0]?.stimulus as { text: string } | undefined
    expect(stimulus?.text).toBe(next.trial.passage.text)
  })
})

describe('پنجرهٔ حافظه با اندازهٔ بانک سازگار است', () => {
  it('دو متن در جلسه: پنجرهٔ دوازده جلسه‌ای از بانک هر سطح بیشتر نمی‌خواهد و زیر سقف می‌ماند', () => {
    const textsPerSession = 2
    for (let level = 1; level <= 5; level += 1) {
      const levelSize = PASSAGE_BANK_FA.filter((p) => p.level === level).length
      expect(READING_RECENT_SESSIONS_BACK * textsPerSession, `سطح ${level}`).toBeLessThanOrEqual(levelSize)
    }
    expect(READING_RECENT_SESSIONS_BACK * configForDifficulty(1).trials).toBeLessThanOrEqual(RECENT_TEXTS_CAP)
  })
})

describe('داستان‌ساز در جلسه (نشست ۱۸)', () => {
  const bankTexts = new Set(PASSAGE_BANK_FA.map((p) => p.text))

  /** متن‌های یک جلسهٔ سه‌مرحله‌ای با بذر و حافظهٔ داده‌شده */
  const sessionTextsOf = (level: number, seed: number, recent: readonly string[]): string[] => {
    const config = configForDifficulty(level, recent)
    let state = def.createSession('s', config, seed)
    const texts: string[] = []
    for (let i = 0; i < config.trials; i += 1) {
      const next = def.nextTrial(state)
      texts.push(next.trial.passage.text)
      state = def.submitAnswer(next.state, perfectAnswer(next.trial), 1000) as ReadingAloudState
    }
    return texts
  }

  /** متن‌های چند جلسهٔ پیاپی یک سطح با حافظهٔ کامل جلسه‌های پیشین */
  const sessionsOf = (level: number, count: number): string[][] => {
    const history: string[][] = []
    for (let session = 0; session < count; session += 1) {
      const recent = [...history].reverse().flat()
      history.push(sessionTextsOf(level, 700 + session, recent))
    }
    return history
  }

  it('سطح ۱ تا ۳: هم متن بانک و هم داستان ساخته‌شده می‌آید', () => {
    for (const level of [1, 2, 3]) {
      const all = sessionsOf(level, 12).flat()
      const generated = all.filter((text) => !bankTexts.has(text)).length
      const curated = all.length - generated
      // «همان ۱۲۰ متن هم کم نیست؟» — بیشترِ مراحل از داستان‌ساز می‌آید
      expect(generated, `سطح ${level}: داستان ساخته‌شده`).toBeGreaterThan(all.length / 3)
      expect(curated, `سطح ${level}: متن بانک`).toBeGreaterThan(all.length / 10)
    }
  })

  it('سطح ۴ و ۵: همهٔ متن‌ها از بانک دست‌نویس‌اند', () => {
    for (const level of [4, 5]) {
      for (const text of sessionsOf(level, 4).flat()) expect(bankTexts.has(text), text).toBe(true)
    }
  })

  it('داستان‌های جلسه همان نگهبان‌های بانک را می‌گذرانند', () => {
    for (const level of [1, 2, 3]) {
      const [low, high] = READING_LEVEL_WORD_BANDS[level] as readonly [number, number]
      const config = configForDifficulty(level)
      for (let seed = 1; seed <= 12; seed += 1) {
        let state = def.createSession('s', config, seed)
        for (let i = 0; i < config.trials; i += 1) {
          const next = def.nextTrial(state)
          const passage = next.trial.passage
          if (!bankTexts.has(passage.text)) {
            const words = countPersianWords(passage.text)
            expect(words, passage.text).toBeGreaterThanOrEqual(low)
            expect(words, passage.text).toBeLessThanOrEqual(high)
            expect(passage.questions, passage.text).toHaveLength(2)
            expect(passage.level).toBe(level)
            for (const q of passage.questions) {
              expect(q.choices, q.prompt).toHaveLength(4)
              expect(q.correctIndex).toBe(0)
              expect(occursAsWords(passage.text, q.choices[0] as string), q.prompt).toBe(true)
              for (const choice of q.choices.slice(1)) {
                expect(occursAsWords(passage.text, choice as string), `${q.prompt} ← ${choice}`).toBe(false)
              }
            }
          }
          state = def.submitAnswer(next.state, perfectAnswer(next.trial), 1000) as ReadingAloudState
        }
      }
    }
  })

  it('ده جلسهٔ پیاپی با حافظه در سطح ۱ تا ۳: هیچ متنی تکرار نمی‌شود', () => {
    for (const level of [1, 2, 3]) {
      const seen = new Set<string>()
      for (const texts of sessionsOf(level, 10)) {
        for (const text of texts) {
          expect(seen.has(text), `سطح ${level}: تکرار «${text.slice(0, 24)}»`).toBe(false)
          seen.add(text)
        }
      }
      // و هر سه متن هر جلسه داخل سطح است
      expect(seen.size).toBe(30)
    }
  })
})
