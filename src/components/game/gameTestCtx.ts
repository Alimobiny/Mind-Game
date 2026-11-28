import type { ActiveGameContext } from './GameShell'
import type { SubmitResult } from '../../core/session/session-manager'
import type { ExerciseTrial, RecordedTrial } from '../../core/types'

/**
 * بافت ساختگیِ بازی برای تست‌های کامپوننت — همان قرارداد ActiveGameContext
 * با انباری حقیقی برای trialPresentation (نقشهٔ درون‌حافظه‌ای) و شمارنده‌های
 * submit/advance/beginResponsePhase. فقط تست‌ها import می‌کنند؛ اولین
 * مصرف‌کننده‌ها ReadingAloudGame.test و NBackGame.test (نشست ۱۷ — شروع لایهٔ
 * تست کامپوننتِ HANDOFF §۵-۱).
 */
export interface GameCtxHarness {
  /** بافتی که به کامپوننت بازی داده می‌شود */
  ctx: ActiveGameContext
  /** پاسخ‌های ارسال‌شده به submit، به ترتیب */
  readonly submits: unknown[]
  /** شمار فراخوانی advance */
  advances: number
  /** شمار علامت‌گذاریِ شروع فاز پاسخ */
  responsePhaseMarks: number
  /** مرحلهٔ جاری — advance آن را با onAdvance عوض می‌کند */
  current: ExerciseTrial
  /** پاسخ مدیر جلسه به submit — پیش‌فرض «پذیرفته» */
  respond: ((answer: unknown) => SubmitResult) | null
  /** آخرین مرحلهٔ ثبت‌شده — برای شبیه‌سازی «پاسخ ثبت شده ولی پیشروی نه» */
  lastOutcome: RecordedTrial | null
  /** شبیه‌سازی مکث: مرحلهٔ جاری بازنصبِ پس از مکث را تجربه کرده */
  setInterrupted: (value: boolean) => void
  /** انبار trialPresentation — برای بازبینیِ دادهٔ نجات‌یافته */
  readonly store: Map<string, unknown>
}

function fakeRecord(trialIndex: number): RecordedTrial {
  return {
    trialIndex,
    stimulus: null,
    expected: null,
    given: null,
    outcome: 'omission',
    correct: false,
    reactionTimeMs: null,
  } as RecordedTrial
}

export function makeGameCtx(
  trial: ExerciseTrial,
  options: {
    readonly timeRemainingMs?: () => number | null
    readonly onAdvance?: (currentIndex: number) => ExerciseTrial
  } = {},
): GameCtxHarness {
  const store = new Map<string, unknown>()
  let interrupted = false
  const harness: GameCtxHarness = {
    ctx: null as unknown as ActiveGameContext,
    submits: [],
    advances: 0,
    responsePhaseMarks: 0,
    current: trial,
    respond: null,
    lastOutcome: null,
    setInterrupted: (value) => {
      interrupted = value
    },
    store,
  }
  const ctx: ActiveGameContext = {
    get trial() {
      return harness.current
    },
    answeredTrials: 0,
    submit: (answer) => {
      harness.submits.push(answer)
      const result = harness.respond
        ? harness.respond(answer)
        : { accepted: true, record: fakeRecord(harness.current.trialIndex), sessionCompleted: false }
      return Promise.resolve(result as SubmitResult)
    },
    advance: () => {
      harness.advances += 1
      const next = options.onAdvance?.(harness.current.trialIndex) ?? harness.current
      harness.current = next
      return next
    },
    get lastOutcome() {
      return harness.lastOutcome
    },
    timeRemainingMs: options.timeRemainingMs ?? (() => null),
    trialElapsedMs: () => 0,
    beginResponsePhase: () => {
      harness.responsePhaseMarks += 1
    },
    trialPresentation: {
      get: <T,>(key: string): T | undefined => store.get(key) as T | undefined,
      set: <T,>(key: string, value: T): void => {
        store.set(key, value)
      },
      wasInterrupted: () => interrupted,
    },
    pause: () => undefined,
    paused: false,
  }
  harness.ctx = ctx
  return harness
}
