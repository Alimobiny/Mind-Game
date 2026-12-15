// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  BLEND_BANK_FA,
  configForDifficulty,
  levelPool,
  planSessionEntries,
  wordBlendDefinition as def,
} from './engine'
import type { WordBlendConfig, WordBlendState, WordBlendTrial } from './engine'
import { GENERATED_BLEND_POOL } from './blend-generator'
import { LEXICON_BY_TEXT } from '../syllable-counting/syllable-lexicon'
import { createExerciseConfig } from '../../../index'
import { normalizePersian } from '../../../../utils/persian'

/**
 * تست‌های ترکیب واژه — بانک هجاشکنی‌شده، تولیدکننده قطعه از واژه‌نامه و
 * موتور قطعی. نشست ۲۰: بانک بزرگ شد و به حافظهٔ «دیده‌شده‌ها» وصل شد.
 */

const SEED = 42

function fullSession(
  difficulty: number,
  answerOf: (t: WordBlendTrial) => number | null,
  config = configForDifficulty(difficulty),
) {
  let state = def.createSession('s1', config, SEED)
  const trials: WordBlendTrial[] = []
  for (let i = 0; i < config.trials; i += 1) {
    const next = def.nextTrial(state)
    state = next.state as WordBlendState
    trials.push(next.trial)
    state = def.submitAnswer(state, answerOf(next.trial), 2200) as WordBlendState
  }
  return { state, trials, config }
}

/** پیکربندی واقعی اپ: نردبان سیاست (۱۱ تا ۱۶ مرحله) + حافظهٔ اخیر */
function appConfig(difficulty: number, recent: readonly string[] = []): WordBlendConfig {
  return createExerciseConfig('word-blend', difficulty, { recentTexts: recent }) as WordBlendConfig
}

function sessionWords(config: WordBlendConfig, seed: number = SEED): string[] {
  return planSessionEntries(config, seed).map((entry) => entry.word)
}

describe('بانک دست‌نویس ترکیب واژه', () => {
  it('۱۶۲ مدخل — واژه‌ها یکتا و هر سطح دست‌کم ۸ مدخل دارد', () => {
    expect(BLEND_BANK_FA).toHaveLength(162)
    expect(new Set(BLEND_BANK_FA.map((e) => e.word)).size).toBe(162)
    for (let level = 1; level <= 5; level += 1) {
      expect(BLEND_BANK_FA.filter((e) => e.level === level).length, `سطح ${level}`).toBeGreaterThanOrEqual(8)
    }
  })

  it('اتصال قطعات هر مدخل (پس از حذف اعراب و نیم‌فاصله) همان واژه را می‌سازد', () => {
    // v2: واژه‌های مرکب با نیم‌فاصلهٔ درست نوشته می‌شوند (پنبه‌زن، چای‌دان…)؛
    // قطعات ساده‌اند و ZWNJ فقط در مقایسه حذف می‌شود
    const stripZwnj = (t: string) => t.replace(/\u200c/g, '')
    for (const entry of BLEND_BANK_FA) {
      expect(entry.parts).toHaveLength(2)
      const joined = entry.parts.join('')
      expect(normalizePersian(stripZwnj(joined))).toBe(normalizePersian(stripZwnj(entry.word)))
      expect(entry.word).not.toMatch(/\s/)
      for (const part of entry.parts) {
        expect(part.length).toBeGreaterThan(0)
        expect(part).not.toMatch(/\s/)
        expect(part).not.toMatch(/\u200c/)
      }
    }
  })

  it('واژه‌های مرکب بانک با نیم‌فاصلهٔ درست نوشته شده‌اند (رگرسیون v2)', () => {
    // در v1 پنج مدخل بدون نیم‌فاصله غلط املایی رندر می‌شدند
    const zwnjWords = BLEND_BANK_FA.filter((e) => e.word.includes('‌')).map((e) => e.word)
    expect(zwnjWords).toEqual(
      expect.arrayContaining(['پنبه‌زن', 'چای‌دان', 'آتش‌نشانی', 'دستمال‌کاغذی', 'چراغ‌دان']),
    )
    expect(
      BLEND_BANK_FA.some((e) => /^(پنبهزن|چایدان|آتشنشانی|دستمالکاغذی|چراغدان)$/.test(e.word)),
    ).toBe(false)
  })

  it('هر مرکب سطح ۵ نیم‌فاصله دارد — جز سه مدخل پیوستهٔ قدیمی (نشست ۲۰)', () => {
    // تست اتصال، نبودِ نیم‌فاصله را نمی‌گیرد (در مقایسه حذف می‌شود)؛ این‌جا صریح سنجیده می‌شود
    const FUSED_LEGACY = ['شتربان', 'کفشدوزن', 'دریانوردی']
    const fused = BLEND_BANK_FA.filter((e) => e.level === 5 && !e.word.includes('\u200c')).map((e) => e.word)
    expect(fused.sort()).toEqual([...FUSED_LEGACY].sort())
    // و هیچ نیم‌فاصله‌ای وسط قطعه نیفتاده
    for (const entry of BLEND_BANK_FA) {
      if (entry.word.includes('\u200c')) expect(entry.word.split('\u200c')).toHaveLength(2)
    }
  })

  it('trial نردبان سرعت گفتار را حمل می‌کند (سیم‌کشی v2)', () => {
    const config = configForDifficulty(5)
    const state = def.createSession('s', config, 11)
    const next = def.nextTrial(state)
    expect(next.trial.speechRate).toBe(config.speechRate)
  })
})

describe('استخر سطح و تولیدکننده قطعه', () => {
  it('هر سطح استخر ≥ ۵۶ مدخل متمایز دارد — ۴۰ متنِ اخیر + ۱۶ مرحلهٔ سقف سیاست', () => {
    for (let level = 1; level <= 5; level += 1) {
      const pool = levelPool(level)
      expect(pool.length, `سطح ${level}`).toBeGreaterThanOrEqual(56)
      expect(new Set(pool.map((e) => e.word)).size, `سطح ${level}: واژهٔ تکراری`).toBe(pool.length)
      for (const entry of pool) expect(entry.level).toBe(level)
    }
  })

  it('مدخل دست‌نویس در استخر مقدم است — با واژهٔ تکراریِ تولیدشده جا نمی‌شود', () => {
    for (let level = 1; level <= 5; level += 1) {
      const pool = levelPool(level)
      const handcrafted = BLEND_BANK_FA.filter((e) => e.level === level)
      expect(pool.slice(0, handcrafted.length)).toEqual(handcrafted)
    }
  })

  it('مدخل تولیدشده: دو قطعه، دقیقاً هجاهای پیوستهٔ واژه‌نامه، هم‌راستا با سطح', () => {
    expect(GENERATED_BLEND_POOL.length).toBeGreaterThan(200)
    expect([...new Set(GENERATED_BLEND_POOL.map((e) => e.level))].sort()).toEqual([1, 2, 3])
    for (const entry of GENERATED_BLEND_POOL) {
      const syllables = LEXICON_BY_TEXT.get(entry.word)?.parts
      expect(syllables, entry.word).toBeDefined()
      expect(entry.parts).toHaveLength(2)
      expect(entry.word).not.toMatch(/[\s\u200c]/)
      // قطعهٔ نخست = چند هجای پیوسته از آغاز، قطعهٔ دوم = بقیه
      const split = (syllables as readonly string[]).findIndex((_, i) => syllables?.slice(0, i).join('') === entry.parts[0])
      expect(split, `${entry.word}: قطعهٔ نخست هجای پیوسته نیست`).toBeGreaterThan(0)
      expect(syllables?.slice(split).join(''), entry.word).toBe(entry.parts[1])
      // قاعدهٔ سطح: دوهجایی → ۱ · سه‌هجایی → ۲ یا ۳ · چهار هجایی → ۳
      const n = (syllables as readonly string[]).length
      if (n === 2) expect(entry.level, entry.word).toBe(1)
      else if (n === 3) expect([2, 3], entry.word).toContain(entry.level)
      else if (n === 4) expect(entry.level, entry.word).toBe(3)
      else throw new Error(`واژهٔ «${entry.word}» بیرون از قاعدهٔ سطح (${n} هجا)`)
      for (const part of entry.parts) expect(part).not.toMatch(/[\s\u200c]/)
    }
  })

  it('هیچ قطعه‌ای حرف تنها بدون اعراب نیست — «ا» + «تاق» در گفتار خوانش روشنی ندارد', () => {
    for (const entry of GENERATED_BLEND_POOL) {
      for (const part of entry.parts) {
        const single = [...part].length === 1
        if (single) expect(part === 'آ' || /[\u064B-\u0652\u0670]/.test(part), `${entry.word}: «${part}»`).toBe(true)
      }
    }
  })

  it('واژهٔ دست‌نویس در استخر بزرگ غرق نمی‌شود — چند برابر مدخل تولیدشده می‌آید', () => {
    // ۸ مدخل دست‌نویس در استخر ۱۴۷تایی: بدون وزن، در هر جلسهٔ ۱۱ مرحله‌ای کمتر از یک بار؛ با وزن، چند بار
    const config = appConfig(1)
    const handcrafted = new Set(BLEND_BANK_FA.filter((e) => e.level === 1).map((e) => e.word))
    let seen = 0
    const SESSIONS = 300
    for (let seed = 1; seed <= SESSIONS; seed += 1) {
      seen += sessionWords(config, seed).filter((word) => handcrafted.has(word)).length
    }
    const perSession = seen / SESSIONS
    expect(perSession, 'میانگین مدخل دست‌نویس در هر جلسه').toBeGreaterThan(1.2)
    expect(perSession).toBeLessThan(6)
  })
})

describe('configForDifficulty', () => {
  it('نردبان گپ و سرعت + خطای بازه؛ فهرست اخیر دست‌نخورده می‌رسد', () => {
    expect(configForDifficulty(1)).toMatchObject({ blendLevel: 1, partGapMs: 1200, choiceCount: 4 })
    expect(configForDifficulty(5)).toMatchObject({ blendLevel: 5, partGapMs: 700 })
    expect(configForDifficulty(1).speechRate).toBeLessThan(configForDifficulty(5).speechRate)
    expect(() => configForDifficulty(0)).toThrow(RangeError)
    expect(() => configForDifficulty(6)).toThrow(RangeError)
    expect(configForDifficulty(1).recentTexts).toBeUndefined()
    expect(configForDifficulty(1, ['کتاب', 'پنبه']).recentTexts).toEqual(['کتاب', 'پنبه'])
  })
})

describe('طرح جلسه', () => {
  it('قطعی از بذر؛ مدخل‌ها از سطح درست؛ دو مرحلهٔ پشت‌سرهم یکی نیست', () => {
    const a = fullSession(3, (t) => t.correctIndex)
    const b = fullSession(3, (t) => t.correctIndex)
    expect(a.trials.map((t) => t.entry.word)).toEqual(b.trials.map((t) => t.entry.word))
    for (const t of a.trials) expect(t.entry.level).toBe(3)
    for (let i = 1; i < a.trials.length; i += 1) {
      expect(a.trials[i]?.entry.word).not.toBe(a.trials[i - 1]?.entry.word)
    }
  })

  it('هر مرحله چهار گزینهٔ یکتا شامل واژهٔ هدف با اندیس درست — همه از استخر همان سطح', () => {
    const { trials } = fullSession(2, (t) => t.correctIndex)
    const pool = new Set(levelPool(2).map((e) => e.word))
    for (const t of trials) {
      expect(t.choices).toHaveLength(4)
      expect(new Set(t.choices).size).toBe(4)
      expect(t.choices[t.correctIndex]).toBe(t.entry.word)
      for (const choice of t.choices) expect(pool.has(choice), `گزینهٔ بیرون از استخر سطح: ${choice}`).toBe(true)
    }
  })
})

describe('حافظهٔ «دیده‌شده‌ها» — نشست ۲۰', () => {
  it('در هیچ سطحی واژه‌ای در یک جلسه دو بار نمی‌آید — با شمار مرحلهٔ سیاست (۱۱ تا ۱۶)', () => {
    for (let difficulty = 1; difficulty <= 5; difficulty += 1) {
      const config = appConfig(difficulty)
      expect(config.trials).toBeGreaterThanOrEqual(11)
      const words = sessionWords(config)
      expect(words, `سطح ${difficulty}`).toHaveLength(config.trials)
      expect(new Set(words).size, `سطح ${difficulty}: واژهٔ تکراری در جلسه`).toBe(words.length)
      expect(words.every((word) => levelPool(difficulty).some((e) => e.word === word))).toBe(true)
    }
  })

  it('واژه‌های جلسهٔ اخیر دور می‌مانند — دو جلسهٔ پیاپی بدون واژهٔ مشترک', () => {
    for (let difficulty = 1; difficulty <= 5; difficulty += 1) {
      const first = sessionWords(appConfig(difficulty), 1)
      const second = sessionWords(appConfig(difficulty, first), 2)
      for (const word of second) {
        expect(first, `سطح ${difficulty}: واژهٔ تکراری از جلسهٔ اخیر: ${word}`).not.toContain(word)
      }
    }
  })

  it('وقتی همهٔ استخر «دیده‌شده» است، کهنه‌ترین‌ها آزاد می‌شوند و جلسه کامل و بی‌تکرار می‌ماند', () => {
    // موتور فقط فهرست را می‌بیند؛ این‌ها همهٔ واژه‌های سطح ۲ در حالت «دیده‌شده» هستند
    const config = appConfig(2, levelPool(2).map((e) => e.word))
    const words = sessionWords(config)
    expect(words).toHaveLength(config.trials)
    expect(new Set(words).size).toBe(config.trials)
    for (const word of words) expect(levelPool(2).some((e) => e.word === word)).toBe(true)
  })

  it('وقتی استخر تمام شده، دقیقاً کهنه‌ترین واژه‌ها آزاد می‌شوند — به‌ترتیب از پایان فهرست', () => {
    const pool = levelPool(5)
    // همه جز پنج واژهٔ آخر «دیده‌شده»اند؛ آن پنج واژه در انتهای فهرست (کهنه‌ترین) هستند
    const recent = pool.slice(0, -5).map((e) => e.word)
    const config = { ...appConfig(5, recent), trials: 10 }
    const words = sessionWords(config)
    expect(new Set(words)).toEqual(new Set([...recent.slice(-5), ...pool.slice(-5).map((e) => e.word)]))
  })

  it('متن محرک (text) در رکورد مرحله ثبت می‌شود — خوراکِ حافظه', () => {
    const { state } = fullSession(1, (t) => t.correctIndex)
    for (const record of state.results) {
      const stimulus = record.stimulus as { text: string; word: string }
      expect(stimulus.text).toBe(stimulus.word)
    }
  })

  it('هیچ گزینهٔ فریب واژهٔ هدفِ همین جلسه نیست', () => {
    for (let difficulty = 1; difficulty <= 5; difficulty += 1) {
      const { trials } = fullSession(difficulty, (t) => t.correctIndex, appConfig(difficulty))
      const targets = new Set(trials.map((t) => t.entry.word))
      for (const t of trials) {
        for (const choice of t.choices) {
          if (choice !== t.entry.word) expect(targets, 'فریب = هدفِ جلسه').not.toContain(choice)
        }
      }
    }
  })
})

describe('داوری و امتیازدهی', () => {
  it('همه درست → دقت ۱۰۰ با میانگین زمان', () => {
    const { state } = fullSession(1, (t) => t.correctIndex)
    expect(def.isComplete(state)).toBe(true)
    const summary = def.getSummary(state)
    expect(summary.accuracy).toBe(100)
    expect(summary.metrics.meanAnswerTimeMs).toBe(2200)
  })

  it('انتخاب گزینهٔ فریب → غلط؛ بی‌پاسخ → omission', () => {
    const { state } = fullSession(2, (t) => (t.correctIndex + 1) % 4)
    expect(def.getSummary(state).accuracy).toBe(0)
    const skipped = fullSession(2, () => null)
    expect(skipped.state.results.every((r) => r.outcome === 'omission')).toBe(true)
    expect(def.getSummary(skipped.state).metrics.meanAnswerTimeMs).toBe(0)
  })
})

describe('قرارداد هسته', () => {
  it('nextTrial پس از پایان خطا؛ submit بدون مرحله خطا', () => {
    const config = configForDifficulty(1)
    let state = def.createSession('s1', config, SEED)
    for (let i = 0; i < config.trials; i += 1) {
      const next = def.nextTrial(state)
      state = def.submitAnswer(next.state, next.trial.correctIndex, 1000) as WordBlendState
    }
    expect(() => def.nextTrial(state)).toThrow()
    expect(() => def.submitAnswer(def.createSession('s2', config, SEED), null, 1)).toThrow()
  })
})
