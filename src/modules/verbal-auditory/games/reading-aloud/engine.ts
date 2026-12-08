import type {
  ExerciseConfig,
  ExerciseDefinition,
  ExerciseState,
  ExerciseSummary,
  ExerciseTrial,
  RecordedTrial,
} from '../../../../core/types'
import { SeededRandom } from '../../../../core/randomization/seeded-random'
import { deriveTrialSeed } from '../../../../core/randomization/derive-seed'
import { accuracyPercent, summarizeOutcomes } from '../../../../core/scoring/scoring'
import { countPersianWords } from '../../../../utils/persian'
import { PASSAGE_BANK_FA } from './passage-bank'
import type { ReadingPassage, ReadingQuestion } from './passage-bank'
import { STORY_LEVELS, generateStory } from './story-generator'

/**
 * بلندخوانی (Reading Aloud) — حوزهٔ زبانی-شنیداری؛ موج زبانی.
 *
 * متن کوتاه فارسی نمایش داده می‌شود و زمان‌سنج همان لحظه خودکار به کار
 * می‌افتد (بدون میکروفون)؛ کاربر فقط پایان خواندن را می‌زند و پس از آن
 * پاسخ سؤال‌های فهم از همان متن را می‌دهد. متن در فاز سؤال پنهان می‌شود
 * تا عنصر حافظه زنده بماند. کل پاسخ مرحله — زمان خواندن + پاسخ‌ها — در
 * یک submitAnswer ثبت می‌شود (قرارداد یک-submit-per-trial).
 *
 * بانک محتوا دست‌نویس و پیش‌اعتبارسنجی‌شده است (الگوی شمارش هجا): هر متن
 * دو سؤال چهارگزینه‌ای دارد که پاسخ درستش عیناً در متن آمده است. بانک در
 * passage-bank.ts و پنج فایل سطح است؛ شمارش واژه‌ها در زمان ساخت مرحله با
 * countPersianWords محاسبه می‌شود.
 *
 * نشست ۱۸ — گزارش «همهٔ متن‌ها تکراری‌اند»: بانک از ۱۵ متن به بیش از
 * ۱۲۰ متن رسید و حافظهٔ «دیده‌شده‌ها» افزوده شد. فهرست متن‌های دیده‌شدهٔ
 * جلسه‌های اخیر با config به موتور می‌رسد و آن متن‌ها کنار می‌روند.
 * موتور خالص می‌ماند: هیچ ذخیره‌گاهی نمی‌خواند، فقط فهرست را می‌بیند.
 */

export type { ReadingPassage, ReadingQuestion } from './passage-bank'
export { PASSAGE_BANK_FA, READING_LEVEL_WORD_BANDS } from './passage-bank'

/** متن‌های دیده‌شده در چند جلسهٔ اخیر یک سطح — جدید → قدیم */
export type RecentTexts = readonly string[]

export interface ReadingAloudConfig extends ExerciseConfig {
  /** سطح بانک — همان عدد دشواری */
  readonly passageLevel: number
  /** تعداد متن‌های جلسه */
  readonly trials: number
  /**
   * حافظهٔ «دیده‌شده‌ها» — متن‌های جلسه‌های اخیر همین سطح؛ این متن‌ها تا
   * وقتی جای دیگر مانده کنار می‌روند (نشست ۱۸). نبودنش = رفتار پیشین
   */
  readonly recentTexts?: RecentTexts
}

export interface ReadingAloudState extends ExerciseState<ReadingAloudConfig> {
  readonly currentTrial: ReadingAloudTrial | null
  /** ترتیب کشیده‌شدهٔ متن‌های این جلسه (بدون تکرار از زیربانک سطح) */
  readonly order: readonly number[]
  /** شمارهٔ متن بعدی در order */
  readonly drawn: number
  /** متن‌های نمایش‌داده‌شدهٔ این جلسه — دست‌نویس و ساخته‌شده؛ تکرار در جلسه ممنوع */
  readonly usedTexts: readonly string[]
}

export interface ReadingAloudTrial extends ExerciseTrial {
  readonly trialIndex: number
  readonly passage: ReadingPassage
  /**
   * سؤال‌های این مرحله با گزینه‌های بُرخورده — بانک، گزینهٔ درست را همیشه
   * در جایگاه صفر نگه می‌دارد؛ بُر زدن per-trial با بذر مرحله انجام می‌شود
   * و جایگاه پاسخ درست در هر مرحله/بذر متفاوت است (contentVersion 2).
   */
  readonly questions: readonly ReadingQuestion[]
  /** شمارش واژهٔ متن — محاسبه در زمان ساخت مرحله */
  readonly wordCount: number
}

/** پاسخ: زمان خواندن + پاسخ هر سؤال (null = بی‌پاسخ) */
export interface ReadingAloudAnswer {
  readonly readingMs: number
  readonly answers: readonly (number | null)[]
}

export const READING_ALOUD_ID = 'reading-aloud'
export const READING_ALOUD_VERSION = '1.0.0'
// v4: زمان‌سنج با نمایش متن خودکار شروع می‌شود (نه با دکمهٔ «آماده‌ام») —
// زمان خواندنِ جلسات v3 شامل واکنش به دکمه بود و با v4 قابل مقایسه نیست
// · v3: RT از بازشدن سؤال‌های فهم سنجیده می‌شود نه شروع خواندن — زمان خواندن جدا ثبت می‌شود (§۲-۲ ممیزی)
// · v5 (نشست ۱۸): بانک ۱۵ → ۱۲۷ متن؛ متن‌های سطح ۱ سه‌جمله‌ای شد؛
//   حافظهٔ «دیده‌شده‌ها» افزوده شد؛ برای سطح ۱ تا ۳ داستان‌ساز
export const READING_ALOUD_CONTENT_VERSION = '5'

const TOTAL_TRIALS = 3

/**
 * چند جلسهٔ اخیر در حافظهٔ «دیده‌شده‌ها» دیده می‌شود — با بانک ۲۴تاییِ هر
 * سطح و ۲ متن در جلسه، هیچ متنی تا حدود یازده جلسه بعد تکرار نمی‌شود
 */
export const READING_RECENT_SESSIONS_BACK = 12

/** سهم متن‌های بانک دست‌نویس در سطح‌های دارای داستان‌ساز — بقیه ساخته می‌شوند */
const STORY_SHARE = 0.6
/** بیشینهٔ تلاش برای ساختن داستانی که در این جلسه یا در حافظه نیامده باشد */
const MAX_STORY_TRIES = 12
const NO_RECENT: RecentTexts = []

export function configForDifficulty(difficulty: number, recentTexts?: RecentTexts): ReadingAloudConfig {
  if (difficulty < 1 || difficulty > 5) {
    throw new RangeError('دشواری باید بین ۱ تا ۵ باشد')
  }
  const config: ReadingAloudConfig = { difficulty, passageLevel: difficulty, trials: TOTAL_TRIALS }
  return recentTexts === undefined ? config : { ...config, recentTexts }
}

/** اندیس متن‌های یک سطح از بانک */
function levelIndices(level: number): number[] {
  const indices: number[] = []
  PASSAGE_BANK_FA.forEach((passage, index) => {
    if (passage.level === level) indices.push(index)
  })
  return indices
}

/**
 * اندیس‌های سطح منهای متن‌های تازه‌دیده‌شده — حافظهٔ «دیده‌شده‌ها».
 * اگر باقی‌مانده کمتر از شمار مراحل شد، کهنه‌ترین متن‌های اخیر یکی‌یکی
 * آزاد می‌شوند تا جلسه همیشه شمار کامل متن داشته باشد.
 */
export function freshPassageIndices(
  indices: readonly number[],
  recentTexts: RecentTexts,
  trials: number,
): number[] {
  const blocked = new Set(recentTexts)
  const candidates = indices.filter((index) => !blocked.has(PASSAGE_BANK_FA[index]?.text))
  for (let k = recentTexts.length - 1; candidates.length < trials && k >= 0; k -= 1) {
    const freed = recentTexts[k]
    if (freed === undefined) continue
    const index = indices.find((i) => PASSAGE_BANK_FA[i]?.text === freed)
    if (index !== undefined && !candidates.includes(index)) candidates.push(index)
  }
  return candidates
}

/** کشیدن بدون تکرار از زیربانک سطح (الگوی شمارش هجا) — دور از متن‌های اخیر */
function drawPassages(config: ReadingAloudConfig, seed: number): number[] {
  const indices = levelIndices(config.passageLevel)
  if (indices.length === 0) {
    throw new Error(`متنی برای سطح ${config.passageLevel} در بانک نیست`)
  }
  const candidates = freshPassageIndices(indices, config.recentTexts ?? [], config.trials)
  const rng = new SeededRandom(seed)
  const shuffled = rng.shuffle(candidates)
  // برای اطمینان: اگر جلسه‌ای بزرگ‌تر از بانک شد، از ابتدای ترتیب ادامه می‌دهیم
  return Array.from({ length: config.trials }, (_, t) => shuffled[t % shuffled.length] as number)
}

/**
 * متن یک مرحله — سطح ۱ تا ۳: بخشی داستان تازه از داستان‌ساز و بخشی متن
 * بانک؛ سطح ۴ و ۵ فقط بانک. داستان فقط اگر در این جلسه و در حافظهٔ
 * «دیده‌شده‌ها» نیامده باشد پذیرفته می‌شود؛ ناکام‌ماندن ساخت به متن بانک
 * می‌رسد تا جلسه هرگز بدون متن نماند؛ و هرگز متنی که در حافظهٔ «دیده‌شده‌ها»
 * است دوباره نشان داده نمی‌شود، مگر وقتی بانک سطح تمام شده باشد.
 */
function drawPassage(rng: SeededRandom, state: ReadingAloudState): ReadingPassage {
  const next = PASSAGE_BANK_FA[state.order[state.drawn] as number] as ReadingPassage
  const recent = state.config.recentTexts ?? NO_RECENT
  // داستان بخش عمدهٔ مراحل را می‌سازد؛ و هرگاه متنِ بانکِ نوبت از حافظه
  // آزاد شده باشد، ترجیح می‌یابد تا متنی که کاربر دیده دوباره نیاید
  const wantsStory = recent.includes(next.text) || rng.bool(STORY_SHARE)
  if (STORY_LEVELS.includes(state.config.passageLevel) && wantsStory) {
    const blocked = new Set<string>([...state.usedTexts, ...recent])
    for (let attempt = 0; attempt < MAX_STORY_TRIES; attempt += 1) {
      const story = generateStory(rng, state.config.passageLevel)
      if (story !== null && !blocked.has(story.text)) return story
    }
  }
  return next
}

/** آیا این متن از بانک دست‌نویس است — برای پیش بردن شمارندهٔ ترتیب */
const isBankPassage = (passage: ReadingPassage): boolean => PASSAGE_BANK_FA.includes(passage)

export const readingAloudDefinition: ExerciseDefinition<
  ReadingAloudConfig,
  ReadingAloudState,
  ReadingAloudTrial,
  ReadingAloudAnswer | null
> = {
  id: READING_ALOUD_ID,
  version: READING_ALOUD_VERSION,
  contentVersion: READING_ALOUD_CONTENT_VERSION,
  domain: 'verbal-auditory',

  createSession(sessionId, config, seed) {
    return {
      sessionId,
      config,
      seed,
      nextTrialIndex: 0,
      currentTrial: null,
      order: drawPassages(config, seed),
      drawn: 0,
      usedTexts: [],
      results: [],
    }
  },

  nextTrial(state) {
    if (state.nextTrialIndex >= state.config.trials) {
      throw new Error('همه مراحل جلسه تولید شده‌اند')
    }
    const rng = new SeededRandom(deriveTrialSeed(state.seed, state.nextTrialIndex))
    const passage = drawPassage(rng, state)
    // متن بانک از ترتیب کشیده‌شده می‌آید؛ شمارنده فقط برای همان پیش می‌رود
    const fromBank = isBankPassage(passage)
    // بُر زدن گزینه‌های هر سؤال با بذر مرحله — پاسخ درست دیگر لکه‌نشان
    // نیست (در v1 همیشه گزینهٔ نخست بود: همیشه‌انتخابِ گزینهٔ اول = ۱۰۰٪)
    const questions: ReadingQuestion[] = passage.questions.map((question) => {
      const choices = rng.shuffle([...question.choices])
      return {
        prompt: question.prompt,
        choices,
        correctIndex: choices.indexOf(question.choices[question.correctIndex] as string),
      }
    })
    const trial: ReadingAloudTrial = {
      trialIndex: state.nextTrialIndex,
      passage,
      questions,
      wordCount: countPersianWords(passage.text),
      responseWindowMs: null,
    }
    return {
      state: {
        ...state,
        nextTrialIndex: trial.trialIndex + 1,
        drawn: fromBank ? state.drawn + 1 : state.drawn,
        usedTexts: [...state.usedTexts, passage.text],
        currentTrial: trial,
      },
      trial,
    }
  },

  submitAnswer(state, answer, reactionTimeMs) {
    const trial = state.currentTrial
    if (!trial) throw new Error('مرحله فعلی برای ثبت پاسخ وجود ندارد')

    const answers = answer?.answers ?? trial.questions.map(() => null)
    const allCorrect =
      answer !== null &&
      trial.questions.every((q, i) => answers[i] === q.correctIndex)

    const record: RecordedTrial = {
      trialIndex: trial.trialIndex,
      stimulus: {
        text: trial.passage.text,
        level: trial.passage.level,
        questions: trial.questions,
        readingMs: answer?.readingMs ?? null,
        answers,
      },
      expected: trial.questions.map((q) => q.correctIndex),
      given: answer === null ? null : answers,
      outcome: answer === null ? 'omission' : allCorrect ? 'correct' : 'incorrect',
      correct: answer !== null && allCorrect,
      reactionTimeMs: answer?.readingMs ?? reactionTimeMs,
    }
    return { ...state, currentTrial: null, results: [...state.results, record] }
  },

  isComplete(state) {
    return state.results.length >= state.config.trials
  },

  getSummary(state): ExerciseSummary {
    const totals = summarizeOutcomes(state.results)

    let readingMsSum = 0
    let wpmSum = 0
    let wpmCount = 0
    let questionsCorrect = 0
    let questionsTotal = 0
    for (const record of state.results) {
      const s = record.stimulus as {
        text: string
        questions: readonly ReadingQuestion[]
        readingMs: number | null
        answers: readonly (number | null)[]
      }
      s.questions.forEach((q, i) => {
        questionsTotal += 1
        if (s.answers[i] === q.correctIndex) questionsCorrect += 1
      })
      if (s.readingMs !== null && s.readingMs > 0) {
        readingMsSum += s.readingMs
        wpmSum += countPersianWords(s.text) / (s.readingMs / 60_000)
        wpmCount += 1
      }
    }
    return {
      exerciseId: READING_ALOUD_ID,
      sessionId: state.sessionId,
      exerciseVersion: READING_ALOUD_VERSION,
      contentVersion: READING_ALOUD_CONTENT_VERSION,
      domain: 'verbal-auditory',
      difficulty: state.config.difficulty,
      ...totals,
      metrics: {
        passagesRead: state.results.length,
        meanReadingMs: wpmCount === 0 ? 0 : Math.round(readingMsSum / wpmCount),
        wordsPerMinute: wpmCount === 0 ? 0 : Math.round(wpmSum / wpmCount),
        comprehensionAccuracy: accuracyPercent(questionsCorrect, questionsTotal),
      },
    }
  },
}
