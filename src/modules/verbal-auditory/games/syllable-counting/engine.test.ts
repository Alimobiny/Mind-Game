// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { configForDifficulty, SENTENCE_BANK_FA, syllableCountingDefinition as def } from './engine'
import type { SyllableCountingState } from './engine'
import { SYLLABLE_LEVEL_BANDS } from './sentence-generator'
import { LEXICON_BY_TEXT } from './syllable-lexicon'

const SEED = 2024

/**
 * اجرای کامل یک جلسه با الگوی پاسخ دلخواه؛ خروجی: state نهایی و جمله‌های
 * کشیده‌شده. recent = حافظهٔ «دیده‌شده‌ها» (نشست ۱۸).
 */
function runSession(
  difficulty: number,
  seed: number,
  answerFor: (trialIndex: number, expected: number) => number | null,
  recent: readonly string[] = [],
): { state: SyllableCountingState; texts: string[]; counts: number[] } {
  let state = def.createSession(`session-${difficulty}-${seed}`, configForDifficulty(difficulty, recent), seed)
  const texts: string[] = []
  const counts: number[] = []
  for (let i = 0; i < state.config.totalTrials; i += 1) {
    const step = def.nextTrial(state)
    texts.push(step.trial.text)
    counts.push(step.trial.syllableCount)
    state = def.submitAnswer(step.state, answerFor(i, step.trial.syllableCount), 1000)
  }
  return { state, texts, counts }
}

const correct = (_i: number, expected: number): number => expected

const SORTED_ENTRIES = [...LEXICON_BY_TEXT.values()].sort((a, b) => b.text.length - a.text.length)

/** شمار هجای یک متن از قطعه‌بندی دوباره به واژه‌های واژه‌نامه — ناشناخته = null */
function lexiconCount(text: string): number | null {
  let rest = text.replace(/\.$/, '')
  let total = 0
  while (rest.length > 0) {
    const hit = SORTED_ENTRIES.find((entry) => {
      if (!rest.startsWith(entry.text)) return false
      const after = rest[entry.text.length]
      return after === undefined || after === ' '
    })
    if (hit === undefined) return null
    total += hit.parts.length
    rest = rest.slice(hit.text.length).replace(/^ /, '')
  }
  return total
}

/** پاسخ درستِ منتظر از بیرون از موتور: شمار دست‌چین بانک یا مجموع واژه‌نامه */
const expectedCountOf = (text: string): number | null =>
  SENTENCE_BANK_FA.find((sentence) => sentence.text === text)?.syllableCount ?? lexiconCount(text)

const curatedTexts = new Set(SENTENCE_BANK_FA.map((sentence) => sentence.text))

describe('شمارش هجا — engine', () => {
  it('configForDifficulty برای هر پنج سطح درست است و بیرون بازه خطا می‌دهد', () => {
    for (let level = 1; level <= 5; level++) {
      const config = configForDifficulty(level)
      expect(config.difficulty).toBe(level)
      expect(config.bankLevel).toBe(level)
      expect(config.totalTrials).toBe(12)
      // بدون حافظه، فیلد recentTexts در پیکربندی نمی‌نشیند (رفتار پیشین)
      expect(config).not.toHaveProperty('recentTexts')
    }
    expect(() => configForDifficulty(0)).toThrow(RangeError)
    expect(() => configForDifficulty(6)).toThrow(RangeError)
    expect(() => configForDifficulty(9)).toThrow(RangeError)
  })

  it('فهرست دیده‌شده‌ها فقط وقتی داده شود به پیکربندی می‌رسد', () => {
    expect(configForDifficulty(2, ['الف', 'ب'])).toMatchObject({ bankLevel: 2, recentTexts: ['الف', 'ب'] })
    expect(configForDifficulty(2, [])).toMatchObject({ recentTexts: [] })
  })

  it('بانک دست‌چین ۵۰ جمله دارد: هر سطح دقیقاً ۱۰ جمله با level در ۱..۵ و syllableCount ≥ ۱', () => {
    expect(SENTENCE_BANK_FA).toHaveLength(50)
    for (let level = 1; level <= 5; level++) {
      const ofLevel = SENTENCE_BANK_FA.filter((s) => s.level === level)
      expect(ofLevel).toHaveLength(10)
    }
    for (const sentence of SENTENCE_BANK_FA) {
      expect(sentence.level).toBeGreaterThanOrEqual(1)
      expect(sentence.level).toBeLessThanOrEqual(5)
      expect(sentence.syllableCount).toBeGreaterThanOrEqual(1)
    }
    // متن جمله‌ها یکتا باشند تا ردیابی «استفاده‌شده» معنادار بماند
    expect(new Set(SENTENCE_BANK_FA.map((s) => s.text)).size).toBe(SENTENCE_BANK_FA.length)
  })

  it('بازبینی کل بانک دست‌چین: متن غیرخالی و شمار هجا بین ۲ تا ۲۵', () => {
    for (const sentence of SENTENCE_BANK_FA) {
      expect(sentence.text.trim().length).toBeGreaterThan(0)
      expect(sentence.syllableCount).toBeGreaterThanOrEqual(2)
      expect(sentence.syllableCount).toBeLessThanOrEqual(25)
      // جمله‌های بانک یا نقطه یا علامت سؤال فارسی داشته باشند (نقطه‌گذاری درست)
      expect(/[.؟!]/.test(sentence.text)).toBe(true)
    }
  })

  it('تولید مراحل با seed یکسان قطعی است و هیچ مهلتی ندارد', () => {
    const a = runSession(3, SEED, correct)
    const b = runSession(3, SEED, correct)
    expect(a.texts).toEqual(b.texts)
    expect(a.counts).toEqual(b.counts)
    const state = def.createSession('x', configForDifficulty(3), SEED)
    const first = def.nextTrial(state)
    expect(first.trial.responseWindowMs).toBeNull()
  })

  it('شمار هجای هر مرحله از بیرون از موتور دوباره‌سازی می‌شود — دست‌چین یا مجموع واژه‌نامه', () => {
    for (const level of [1, 2, 3, 4, 5]) {
      const { texts, counts } = runSession(level, SEED + level, correct)
      const [low, high] = SYLLABLE_LEVEL_BANDS[level] as readonly [number, number]
      texts.forEach((text, i) => {
        expect(expectedCountOf(text), `سطح ${level}: ${text}`).toBe(counts[i])
        expect(counts[i] as number, `سطح ${level}: ${text}`).toBeGreaterThanOrEqual(low)
        expect(counts[i] as number, `سطح ${level}: ${text}`).toBeLessThanOrEqual(high)
        // فقط نویسهٔ فارسی، بدون لاتین و رقم
        expect(/[A-Za-z0-9]/.test(text), text).toBe(false)
      })
    }
  })

  it('جمله‌های هر جلسه بدون تکرارند — دست‌چین و ساخته‌شده', () => {
    for (let level = 1; level <= 5; level++) {
      const { texts } = runSession(level, SEED, correct)
      expect(texts).toHaveLength(12)
      expect(new Set(texts).size).toBe(12)
    }
  })

  it('هر دو مسیر محتوا در کارند: هم جملهٔ دست‌چین و هم جملهٔ ساخته‌شده', () => {
    // گزارش کاربر «همهٔ جمله‌ها تکراری‌اند»: بانک ۱۰ جمله‌ای برای ۱۲ مرحله کافی
    // نبود. حالا بخشی از مراحل از بانک می‌آید و بقیه از واژه‌نامه ساخته می‌شود.
    let curated = 0
    let generated = 0
    const generatedTexts = new Set<string>()
    for (const level of [1, 2, 3, 4, 5]) {
      for (let session = 0; session < 8; session += 1) {
        for (const text of runSession(level, 1000 + session, correct).texts) {
          if (curatedTexts.has(text)) curated += 1
          else {
            generated += 1
            generatedTexts.add(text)
          }
        }
      }
    }
    const total = curated + generated
    expect(total).toBe(480)
    // سهم بانک دست‌چین حدود یک‌سوم است؛ سازنده بقیه را می‌پوشاند
    expect(curated / total).toBeGreaterThan(0.15)
    expect(curated / total).toBeLessThan(0.6)
    // جمله‌های ساخته‌شده تقریباً همگی متفاوت‌اند
    expect(generatedTexts.size / generated).toBeGreaterThan(0.95)
  })

  it('حافظهٔ «دیده‌شده‌ها»: جملهٔ تازه‌دیده‌شده تا وقتی جای دیگر مانده کشیده نمی‌شود', () => {
    for (const level of [1, 3, 5]) {
      const seen = runSession(level, SEED, correct).texts
      for (let seed = 1; seed <= 40; seed += 1) {
        const { texts } = runSession(level, seed, correct, seen)
        expect(texts).toHaveLength(12)
        for (const text of texts) expect(seen, `سطح ${level}: «${text}»`).not.toContain(text)
      }
    }
  })

  it('ده جلسهٔ پیاپی با حافظه: هیچ جمله‌ای از سه جلسهٔ پیش تکرار نمی‌شود', () => {
    for (const level of [1, 3, 5]) {
      const history: string[][] = []
      for (let session = 0; session < 10; session += 1) {
        const recent = history.slice(-3).reverse().flat()
        const { texts } = runSession(level, 500 + session, correct, recent)
        expect(new Set(texts).size).toBe(12)
        for (const text of texts) expect(recent, `سطح ${level}: «${text}»`).not.toContain(text)
        history.push(texts)
      }
    }
  })

  it('بدون حافظه جلسه کامل می‌ماند — بانک بستهٔ پیشین دیگر مرز نیست', () => {
    // با recent خالی جملهٔ دست‌چین اجازهٔ تکرار دارد و سازنده بقیه را می‌سازد
    const { texts } = runSession(1, SEED, correct, [])
    expect(texts).toHaveLength(12)
    expect(new Set(texts).size).toBe(12)
  })

  it('پاسخ درست/غلط/بی‌پاسخ درست ثبت می‌شوند', () => {
    const state = def.createSession('a', configForDifficulty(1), SEED)
    const { trial, state: s1 } = def.nextTrial(state)

    const right = def.submitAnswer(s1, trial.syllableCount, 700)
    expect(right.results[0]?.outcome).toBe('correct')
    expect(right.results[0]?.correct).toBe(true)

    const wrong = def.submitAnswer(s1, trial.syllableCount + 1, 700)
    expect(wrong.results[0]?.outcome).toBe('incorrect')
    expect(wrong.results[0]?.correct).toBe(false)

    const none = def.submitAnswer(s1, null, 0)
    expect(none.results[0]?.outcome).toBe('omission')

    // محرک فقط متن است؛ expected همان شمار هجا
    expect(none.results[0]?.stimulus).toEqual({ text: trial.text })
    expect(none.results[0]?.expected).toBe(trial.syllableCount)
    expect(none.results[0]?.reactionTimeMs).toBeNull()
  })

  it('جلسهٔ ۱۲ سؤالی کامل می‌شود و معیارها درست محاسبه می‌شوند', () => {
    // الگو: i%4===1 → پاسخ غلط با خطای +۲ (سه مورد)، i===7 → بی‌پاسخ، بقیه درست
    const { state } = runSession(2, SEED, (i, expected) => (i === 7 ? null : i % 4 === 1 ? expected + 2 : expected))
    expect(def.isComplete(state)).toBe(true)
    const summary = def.getSummary(state)
    expect(summary.exerciseId).toBe('syllable-counting')
    expect(summary.domain).toBe('verbal-auditory')
    expect(summary.totalTrials).toBe(12)
    expect(summary.correctTrials).toBe(8)
    expect(summary.accuracy).toBe(66.7)
    expect(summary.medianReactionTimeMs).toBe(1000)
    // MAE = (۲+۲+۲) ÷ ۱۱ پاسخداده‌شده = ۰/۵
    expect(summary.metrics['meanAbsoluteError']).toBe(0.5)
    // ۸ پاسخ دقیق از ۱۱ پاسخداده‌شده = ۷۲/۷٪
    expect(summary.metrics['exactAnswerRate']).toBe(72.7)
  })

  it('پس از پایان جلسه، تولید مرحلهٔ بعدی خطا می‌دهد', () => {
    const { state } = runSession(1, SEED, correct)
    expect(() => def.nextTrial(state)).toThrow('همه جمله‌ها تولید شده‌اند')
  })

  it('متن هر مرحله با stimulus.text ثبت می‌شود — خوراک حافظهٔ «دیده‌شده‌ها»', () => {
    const state = def.createSession('a', configForDifficulty(2), SEED)
    const { trial, state: pending } = def.nextTrial(state)
    const done = def.submitAnswer(pending, trial.syllableCount, 900) as SyllableCountingState
    expect(done.results[0]?.stimulus).toEqual({ text: trial.text })
  })
})
