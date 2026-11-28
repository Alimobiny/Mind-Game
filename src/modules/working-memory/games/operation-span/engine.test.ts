// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  OSPAN_WORDS,
  operationSpanDefinition as def,
  configForDifficulty,
  sampleSetLengths,
  setResponseWindowMs,
  trueQuotaOf,
} from './engine'
import type { OperationSpanAnswer, OperationSpanState, OperationSpanTrial } from './engine'
import { SeededRandom } from '../../../../core/randomization/seeded-random'

/**
 * تست‌های دهانهٔ عملیاتی — قطعی؛ طرح جلسه یک‌جا از بذر نشست ساخته می‌شود.
 */

const SEED = 42

function fullSession(
  difficulty: number,
  answerOf: (t: OperationSpanTrial) => OperationSpanAnswer,
) {
  const config = configForDifficulty(difficulty)
  let state = def.createSession('s1', config, SEED)
  const trials: OperationSpanTrial[] = []
  for (let i = 0; i < state.plan.length; i++) {
    const next = def.nextTrial(state)
    state = next.state as OperationSpanState
    trials.push(next.trial)
    state = def.submitAnswer(state, answerOf(next.trial), 5000) as OperationSpanState
  }
  return { state, trials, config }
}

/** پاسخ کامل و بی‌نقص: همهٔ قضاوت‌ها درست + بازیابی کامل به ترتیب */
function perfectAnswer(t: OperationSpanTrial): OperationSpanAnswer {
  return {
    processingJudgments: t.set.items.map((item) => item.problem.isTrue),
    processingRtMs: t.set.items.map(() => 800),
    recalled: [...t.set.expectedRecall],
  }
}

describe('configForDifficulty — دهانهٔ عملیاتی', () => {
  it('نردبان بازهٔ طول/عمل/زمان‌بندی + خطای بازه', () => {
    expect(configForDifficulty(1)).toMatchObject({
      setLengthRange: [2, 3],
      mathOps: 2,
      reverseRecall: false,
    })
    expect(configForDifficulty(3)).toMatchObject({ setLengthRange: [4, 5], mathOps: 3 })
    expect(configForDifficulty(5)).toMatchObject({ setLengthRange: [6, 7], mathOps: 4, reverseRecall: true })
    expect(() => configForDifficulty(0)).toThrow(RangeError)
    expect(() => configForDifficulty(6)).toThrow(RangeError)
  })

  it('هر سطح از سطح قبل سخت‌تر است و سطح ۱ با ۲ و ۳ آیتم از سطح ۲ جدا می‌شود', () => {
    // نشست ۱۷: سطح ۱ و ۲ تقریباً یکی بودند (همان عملگرها، همان تعداد دسته،
    // تنها یک دستهٔ ۴تایی فرق داشت) — هر جفت سطح همسایه باید بازهٔ طول متفاوتی داشته باشد
    const configs = [1, 2, 3, 4, 5].map((d) => configForDifficulty(d))
    for (let i = 1; i < configs.length; i += 1) {
      const prev = configs[i - 1] as ReturnType<typeof configForDifficulty>
      const next = configs[i] as ReturnType<typeof configForDifficulty>
      expect(next.setLengthRange[0], `کمینهٔ طول سطح ${i + 1}`).toBeGreaterThanOrEqual(prev.setLengthRange[0])
      expect(next.setLengthRange[1], `بیشینهٔ طول سطح ${i + 1}`).toBeGreaterThanOrEqual(prev.setLengthRange[1])
      expect(next.setLengthRange).not.toEqual(prev.setLengthRange)
      expect(next.processingWindowMs, `پنجرهٔ محاسبهٔ سطح ${i + 1}`).toBeLessThanOrEqual(prev.processingWindowMs)
      expect(next.memoryDisplayMs, `نمایش واژهٔ سطح ${i + 1}`).toBeLessThanOrEqual(prev.memoryDisplayMs)
      expect(next.mathOps, `عملگرهای سطح ${i + 1}`).toBeGreaterThanOrEqual(prev.mathOps)
    }
  })

  it('بدون پارامتر setCount: سه دسته (پیش‌فرض موتور)', () => {
    expect(configForDifficulty(1).totalTrials).toBe(3)
    expect(configForDifficulty(1).setLengthRange).toEqual([2, 3])
  })

  it('پارامتر setCount (نردبان سیاست مرحله): همان تعداد دسته + بازتولید طرح', () => {
    // سطح ۵ با ۵ دسته: هر دسته از {۶،۷} — و نه همهٔ هم‌طول
    const config = configForDifficulty(5, 5)
    expect(config.totalTrials).toBe(5)
    let state = def.createSession('s1', config, SEED) as OperationSpanState
    expect(state.plan).toHaveLength(5)
    const lengths = state.plan.map((set) => set.items.length)
    for (const length of lengths) {
      expect(length).toBeGreaterThanOrEqual(6)
      expect(length).toBeLessThanOrEqual(7)
    }
    expect(new Set(lengths).size).toBeGreaterThanOrEqual(2)
    // طرح کامل جلسه همان تعداد دسته را می‌سازد و جلسه در همان نقطه کامل می‌شود
    for (let i = 0; i < 5; i++) {
      const next = def.nextTrial(state)
      state = next.state as OperationSpanState
      state = def.submitAnswer(state, null, 1000) as OperationSpanState
    }
    expect(def.isComplete(state)).toBe(true)
    expect(() => configForDifficulty(3, 1)).toThrow(RangeError)
  })
})

describe('توزیع طول دسته‌ها (نشست ۱۷)', () => {
  /** تعداد دستهٔ استاندارد هر سطح از نردبان سیاست: [۲،۲،۳،۳،۳] */
  const LADDER = [2, 2, 3, 3, 3] as const
  const SEEDS = Array.from({ length: 60 }, (_, i) => i * 7919 + 13)

  it('هر دسته داخل بازهٔ سطحش است و هر جلسه حداقل دو طول مختلف دارد', () => {
    for (let level = 1; level <= 5; level += 1) {
      const config = configForDifficulty(level, LADDER[level - 1] as number)
      const [min, max] = config.setLengthRange
      for (const seed of SEEDS) {
        const lengths = (def.createSession('s', config, seed) as OperationSpanState).plan.map(
          (set) => set.items.length,
        )
        expect(lengths).toHaveLength(LADDER[level - 1] as number)
        for (const length of lengths) {
          expect(length, `سطح ${level}: طول`).toBeGreaterThanOrEqual(min as number)
          expect(length, `سطح ${level}: طول`).toBeLessThanOrEqual(max as number)
        }
        expect(new Set(lengths).size, `سطح ${level}: تنوع طول`).toBeGreaterThanOrEqual(2)
      }
    }
  })

  it('جای دستهٔ بلند تصادفی است — همیشه آخر نمی‌آید و همیشه اول هم نمی‌آید', () => {
    for (let level = 1; level <= 5; level += 1) {
      const config = configForDifficulty(level, LADDER[level - 1] as number)
      const positions = new Set<number>()
      for (const seed of SEEDS) {
        const lengths = (def.createSession('s', config, seed) as OperationSpanState).plan.map(
          (set) => set.items.length,
        )
        positions.add(lengths.indexOf(Math.max(...lengths)))
      }
      expect(positions.size, `سطح ${level}: جای دستهٔ بلند`).toBeGreaterThanOrEqual(2)
    }
  })

  it('قطعی: بذر یکسان → طول‌های یکسان؛ sampleSetLengths مستقیم', () => {
    const range: readonly [number, number] = [3, 4]
    const a = sampleSetLengths(new SeededRandom(11), range, 4)
    const b = sampleSetLengths(new SeededRandom(11), range, 4)
    expect(a).toEqual(b)
    // بازهٔ تک‌طول: همه هم‌طول و بی‌خطا
    expect(sampleSetLengths(new SeededRandom(11), [3, 3], 3)).toEqual([3, 3, 3])
    // یک دسته: تضمین تنوع اعمال نمی‌شود
    expect(sampleSetLengths(new SeededRandom(11), range, 1)).toHaveLength(1)
  })
})

describe('طرح جلسه', () => {
  it('ساختار هر دسته: زوج‌های محاسبه+واژه، گزینه‌های ۲N، ترتیب درست (وارونه در سطح ۵)', () => {
    const { state, config } = fullSession(3, () => null)
    expect(state.plan).toHaveLength(3)
    const [min, max] = config.setLengthRange
    state.plan.forEach((set) => {
      expect(set.items.length).toBeGreaterThanOrEqual(min as number)
      expect(set.items.length).toBeLessThanOrEqual(max as number)
    })
    const d5 = fullSession(5, () => null).state
    for (const set of d5.plan) {
      expect(set.expectedRecall).toEqual([...set.items.map((i) => i.word)].reverse())
      expect(set.recallChoices).toHaveLength(set.items.length * 2)
    }
  })

  it('قطعی: بذر یکسان → طرح یکسان؛ واژه‌های هر دسته یکتا و از استخر', () => {
    const a = fullSession(2, () => null).state.plan
    const b = fullSession(2, () => null).state.plan
    expect(JSON.stringify(a)).toBe(JSON.stringify(b))
    for (const set of a) {
      const words = set.recallChoices
      expect(new Set(words).size).toBe(words.length)
      for (const w of words) expect(OSPAN_WORDS).toContain(w)
    }
  })

  it('معادله‌ها ساختار معتبر دارند؛ هر دسته دقیقاً نیم‌به‌نیم درست/غلط است', () => {
    // همهٔ سطوح با تعداد دستهٔ نردبان: سهمیهٔ دقیق به‌جای شانسِ تک‌آیتمی
    for (const difficulty of [1, 2, 3, 4, 5] as const) {
      const config = configForDifficulty(difficulty, [2, 2, 3, 3, 3][difficulty - 1] as number)
      let state = def.createSession('s', config, SEED) as OperationSpanState
      for (let i = 0; i < config.totalTrials; i += 1) state = def.nextTrial(state).state as OperationSpanState
      for (const set of state.plan) {
        const n = set.items.length
        const trueInSet = set.items.filter((item) => item.problem.isTrue).length
        expect(Math.abs(trueInSet - n / 2), `سطح ${difficulty}: سهمیهٔ دسته`).toBeLessThanOrEqual(0.5)
      }
    }
    const { state } = fullSession(4, () => null)
    let trueCount = 0
    let total = 0
    for (const set of state.plan) {
      for (const item of set.items) {
        total += 1
        if (item.problem.isTrue) trueCount += 1
        const { a, op, b, trueResult, shownResult, isTrue } = item.problem
        const recomputed =
          op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b
        expect(recomputed).toBe(trueResult)
        expect(isTrue).toBe(shownResult === trueResult)
        if (!isTrue) expect(shownResult).not.toBe(trueResult)
      }
    }
    // سهم جلسه در حدود نصف — پاسخ ثابتِ «درست» یا «غلط» به دقت نمی‌رسد
    expect(Math.abs(trueCount / total - 0.5)).toBeLessThan(0.1)
  })

  it('trueQuotaOf: دستهٔ زوج نصفِ دقیق؛ دستهٔ فرد گرد به بالا یا پایین', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const rng = new SeededRandom(seed)
      expect(trueQuotaOf(rng, 4)).toBe(2)
      expect(trueQuotaOf(rng, 6)).toBe(3)
      const odd = trueQuotaOf(rng, 3)
      expect(odd === 1 || odd === 2).toBe(true)
    }
  })

  it('سطح ۱ و ۲ فقط جمع/تفریق؛ سطح ۴ چهار عمل', () => {
    for (const difficulty of [1, 2] as const) {
      const { state } = fullSession(difficulty, () => null)
      for (const set of state.plan) {
        for (const item of set.items) {
          expect(['+', '−']).toContain(item.problem.op)
        }
      }
    }
    const d4 = fullSession(4, () => null).state
    const d5 = fullSession(5, () => null).state
    const ops = new Set(
      [...d4.plan, ...d5.plan].flatMap((s) => s.items.map((i) => i.problem.op)),
    )
    expect(ops.has('÷')).toBe(true)
    expect(ops.has('×')).toBe(true)
  })

  it('پنجرهٔ پاسخ هر دسته = مجموع پنجره‌های درون‌دسته + بازیابی', () => {
    const config = configForDifficulty(3)
    const setLength = 4
    expect(setResponseWindowMs(config, setLength)).toBe(
      setLength * (config.processingWindowMs + config.feedbackMs + config.memoryDisplayMs) +
        config.recallWindowMs,
    )
    const { trials } = fullSession(3, () => null)
    for (const t of trials) {
      expect(t.responseWindowMs).toBe(
        setResponseWindowMs(configForDifficulty(3), t.set.items.length),
      )
    }
  })
})

describe('امتیازدهی و خلاصه', () => {
  it('جلسهٔ بی‌نقص: دقت ۱۰۰، اعتبار جزئی ۱۰۰، بدون پرچم بی‌اعتباری', () => {
    const { state } = fullSession(3, perfectAnswer)
    expect(def.isComplete(state)).toBe(true)
    const summary = def.getSummary(state)
    expect(summary.accuracy).toBe(100)
    expect(summary.metrics).toMatchObject({
      setsCompleted: 3,
      partialCreditUnitScore: 100,
      mathAccuracy: 100,
      recallInOrderRate: 100,
      orderErrors: 0,
      intrusionErrors: 0,
      invalidSessionFlag: 0,
    })
  })

  it('جابه‌جایی ترتیب در بازیابی → خطای ترتیب، نه تجاوز؛ دسته کامل نیست', () => {
    const { state } = fullSession(1, (t) => {
      const recalled = [...t.set.expectedRecall]
      const first = recalled[0] as string
      const second = recalled[1] as string
      recalled[0] = second
      recalled[1] = first
      return {
        processingJudgments: t.set.items.map((i) => i.problem.isTrue),
        processingRtMs: t.set.items.map(() => 800),
        recalled,
      }
    })
    const summary = def.getSummary(state)
    expect(summary.accuracy).toBe(0)
    expect(summary.metrics.orderErrors).toBeGreaterThanOrEqual(2)
    expect(summary.metrics.intrusionErrors).toBe(0)
    expect(summary.metrics.recallInOrderRate).toBeLessThan(100)
  })

  it('انتخاب واژهٔ حواس‌پرتی → خطای تجاوز', () => {
    const { state } = fullSession(1, (t) => {
      const expected = [...t.set.expectedRecall]
      const distractor = t.set.recallChoices.find((w) => !expected.includes(w)) as string
      return {
        processingJudgments: t.set.items.map((i) => i.problem.isTrue),
        processingRtMs: t.set.items.map(() => 800),
        recalled: [distractor, ...expected.slice(1)],
      }
    })
    const summary = def.getSummary(state)
    expect(summary.metrics.intrusionErrors).toBeGreaterThanOrEqual(1)
  })

  it('دقت محاسبه زیر ۸۵٪ → پرچم بی‌اعتبار جلسه', () => {
    const { state } = fullSession(3, (t) => ({
      // همهٔ قضاوت‌ها غلط → دقت محاسبه ۰
      processingJudgments: t.set.items.map((i) => !i.problem.isTrue),
      processingRtMs: t.set.items.map(() => 800),
      recalled: [...t.set.expectedRecall],
    }))
    const summary = def.getSummary(state)
    expect(summary.metrics.mathAccuracy).toBe(0)
    expect(summary.metrics.invalidSessionFlag).toBe(1)
    expect(summary.metrics.partialCreditUnitScore).toBe(100)
  })

  it('انقضای مهلت کل دسته (پاسخ null) → omission برای همان دسته', () => {
    const { state } = fullSession(1, () => null)
    expect(state.results.every((r) => r.outcome === 'omission' && !r.correct)).toBe(true)
    const summary = def.getSummary(state)
    expect(summary.metrics.setsCompleted).toBe(3)
    expect(summary.metrics.mathAccuracy).toBe(0)
    expect(summary.metrics.invalidSessionFlag).toBe(1)
  })

  it('پاسخ ناقص (بازیابی کوتاه‌تر از دسته) → دسته کامل محسوب نمی‌شود', () => {
    const { state } = fullSession(1, (t) => ({
      processingJudgments: t.set.items.map((i) => i.problem.isTrue),
      processingRtMs: t.set.items.map(() => 800),
      recalled: t.set.expectedRecall.slice(0, 1),
    }))
    const summary = def.getSummary(state)
    expect(summary.metrics.recallInOrderRate).toBe(0)
    expect(summary.metrics.partialCreditUnitScore).toBeLessThan(100)
  })
})

describe('قرارداد هسته', () => {
  it('nextTrial پس از پایان جلسه خطا می‌دهد؛ بدون مرحله فعال، submit خطا می‌دهد', () => {
    const config = configForDifficulty(1)
    let state = def.createSession('s1', config, SEED)
    for (let i = 0; i < state.plan.length; i++) {
      const next = def.nextTrial(state)
      state = def.submitAnswer(next.state, perfectAnswer(next.trial), 1000) as OperationSpanState
    }
    expect(def.isComplete(state)).toBe(true)
    expect(() => def.nextTrial(state)).toThrow()
    const fresh = def.createSession('s2', config, SEED)
    expect(() => def.submitAnswer(fresh, null, 100)).toThrow()
  })
})
