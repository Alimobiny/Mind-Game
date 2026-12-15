import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { ExerciseConfig, ExerciseTrial, RecordedTrial } from '../../core/types'
import type { RegisteredExercise } from '../../core/registry/game-registry'
import {
  computeAdaptiveDifficulty,
  describeThresholdFa,
  toLocalIsoDate,
} from '../../core/difficulty/adaptive-difficulty'
import type { AdaptiveDifficultyResult } from '../../core/difficulty/adaptive-difficulty'
import {
  ExerciseSessionManager,
  type SessionManagerDeps,
  type SubmitResult,
} from '../../core/session/session-manager'
import { APP_TEXTS_FA, DOMAIN_LABELS_FA } from '../../i18n/fa'
import { DomainEmblem } from '../icons/DomainEmblems'
import { CloseGlyph } from '../icons/UiGlyphs'
import { toFaDigits } from '../../utils/format'
import { countPersianWords } from '../../utils/persian'
import { useAutoStartCountdown } from './useAutoStart'
import { GameGuideHost } from './GameGuideHost'
import { hasGuide } from '../../modules/guides/registry'
import styles from './game.module.css'

/**
 * حالت ارائهٔ مرحلهٔ جاری که در چرخهٔ عمر کامپوننت بازی نمی‌میرد.
 * مکث (PAUSED) صحنهٔ بازی را unmount می‌کند؛ این ذخیره به بازی اجازه
 * می‌دهد فاز/انتخاب‌ها/موقعیت ارائه را نجات دهد و در بازنصب از همان
 * نقطه ادامه دهد — نه بازپخش محرک از صفر (آلودگی replay).
 * با advance به مرحلهٔ بعد به‌طور تنبل پاک می‌شود.
 */
export interface TrialPresentationStore {
  /** دادهٔ ذخیره‌شدهٔ بازی برای مرحلهٔ جاری؛ undefined = داده‌ای نیست (بار اول) */
  get: <T>(key: string) => T | undefined
  set: <T>(key: string, value: T) => void
  /** مرحلهٔ جاری مکث را تجربه کرده (unmount و بازگشت) */
  wasInterrupted: () => boolean
}

/** API‌ای که کامپوننت هر بازی هنگام اجرای ACTIVE دریافت می‌کند */
export interface ActiveGameContext {
  readonly trial: ExerciseTrial
  readonly answeredTrials: number
  submit: (answer: unknown) => Promise<SubmitResult>
  /** تولید مرحله بعدی — فقط بعد از پاسخ مرحله جاری */
  advance: () => ExerciseTrial
  readonly lastOutcome: RecordedTrial | null
  /** مهلت باقی‌مانده مرحله جاری (ms) یا null */
  timeRemainingMs: () => number | null
  /**
   * زمان سپری‌شده از نمایش محرک به «ساعت جلسه» (pause-aware) — برای
   * همهٔ بازی‌ها حتی بدون responseWindowMs؛ مبنای ادامهٔ ارائه پس از مکث
   */
  trialElapsedMs: () => number
  /**
   * شروع فاز پاسخ مرحلهٔ جاری را علامت بزن (بازی‌های چندفازی، لحظهٔ
   * بازشدن UI پاسخ) — از این نقطه RT سنجیده می‌شود نه از شروع نمایش
   * محرک (§۲-۲ ممیزی). idempotent؛ بازنصب پس از مکث بی‌اثر.
   */
  beginResponsePhase: () => void
  /** حالت ارائهٔ نجات‌یافته برای مکث/بازنصب — بخش «TrialPresentationStore» */
  readonly trialPresentation: TrialPresentationStore
  /** توقف/ادامه — بازی‌های زمان‌بندی‌شده باید تایمرهای خود را با آن همگام کنند */
  pause: () => void
  readonly paused: boolean
}

export interface GameShellProps {
  readonly registered: RegisteredExercise
  /** config کامل بازی — با configForDifficulty بازیِ مربوط ساخته می‌شود */
  readonly config: ExerciseConfig
  /** وابستگی‌های ذخیره‌سازی — در تست‌ها in-memory تزریق می‌شود */
  readonly deps: Pick<SessionManagerDeps, 'sessions' | 'trialEvents' | 'settings'>
  /** render prop مرحله فعال */
  readonly renderTrial: (ctx: ActiveGameContext) => ReactNode
  readonly onExit: () => void
  /**
   * حالت زنجیرهٔ برنامهٔ روزانه: پس از شمارش نمایان روی دکمهٔ شروع، تمرین
   * بدون فشردن دکمه آغاز می‌شود (دستورالعمل و راهنما می‌مانند؛ خروج ممکن
   * است). مدت شمارش از طول متن دستورالعمل حساب می‌شود و تا پایان نخستین
   * پخشِ راهنمای بصری آغاز نمی‌شود — پیش‌تر ثابت ۵ ثانیه بود (نشست ۱۷).
   */
  readonly autoStart?: boolean
  /** یک‌بار پس از پایان جلسه (کامل یا قطع) صدا زده می‌شود */
  readonly onSessionFinished?: (info: {
    readonly sessionId: string
    readonly status: 'completed' | 'aborted'
  }) => void
  /** محتوای اضافی صفحهٔ نتایج — مثلاً نوار «تمرین بعدی» زنجیرهٔ برنامه */
  readonly extraActions?: ReactNode
}

const COUNTDOWN_SECONDS = 3

export function GameShell({
  registered,
  config,
  deps,
  renderTrial,
  onExit,
  autoStart = false,
  onSessionFinished,
  extraActions,
}: GameShellProps) {
  const managerRef = useRef<ExerciseSessionManager | null>(null)
  if (managerRef.current === null) {
    managerRef.current = new ExerciseSessionManager({
      definition: registered.definition,
      config,
      sessions: deps.sessions,
      trialEvents: deps.trialEvents,
      settings: deps.settings,
    })
  }
  const manager = managerRef.current

  // اتصال React به snapshot با re-render دستی — ساده و کافی برای MVP
  const [, setVersion] = useState(0)
  const rerender = useCallback(() => setVersion((v) => v + 1), [])
  useEffect(() => {
    const unsubscribe = manager.subscribe(rerender)
    return unsubscribe
  }, [manager, rerender])

  // شروع خودکار جلسه (IDLE → READY)
  const [fatalError, setFatalError] = useState<string | null>(null)
  useEffect(() => {
    // در React StrictMode دولوپمنت این افکت دوبار اجرا می‌شود؛
    // شروع دومِ همان manager باید بی‌اثر بماند نه unhandled rejection بسازد.
    // خطای ذخیره‌سازی (مثلاً سهمیهٔ پر) → پیام فارسی به‌جای صفحهٔ خالی IDLE
    if (manager.getSnapshot().machine.phase === 'IDLE') {
      manager.start().catch(() => {
        setFatalError('شروع جلسه ناموفق بود — ذخیره‌سازی محلی در دسترس نیست.')
      })
    }
  }, [manager])

  const snapshot = manager.getSnapshot()
  const phase = snapshot.machine.phase

  // توقف خودکار وقتی صفحه مخفی می‌شود — پاسخ‌های پس‌زمینه نامعتبرند.
  // شمارش معکوس هم باید بایستد وگرنه جلسه در پس‌زمینه ACTIVE می‌شود و
  // تایمرهای مهارشدهٔ مرورگر مراحل را بی‌نمایش ازقلم‌انداخته ثبت می‌کنند
  useEffect(() => {
    const onVisibilityChange = () => {
      const currentPhase = manager.getSnapshot().machine.phase
      if (document.hidden && (currentPhase === 'ACTIVE' || currentPhase === 'COUNTDOWN')) {
        manager.pause()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [manager])

  // خروج مسیر/Back وسط جلسه نباید رکورد in_progress یتیم بسازد — در
  // unmount اگر جلسه هنوز باز است قطعش کن (idempotent: فازهای بسته
  // dispatch ندارند). نکتهٔ StrictMode: در dev افکت‌ها setup→cleanup→setup
  // دوباره اجرا می‌شوند و cleanup مصنوعی می‌تواند فازِ READY را ببیند؛ پس
  // abort به تعویق می‌افتد و setup بعدی (بازinvoke مصنوعی) آن را لغو می‌کند —
  // فقط unmount واقعی (که setup بعدی ندارد) قطع می‌زند
  const pendingOrphanAbortRef = useRef(false)
  useEffect(
    () => {
      // بازinvoke مصنوعی StrictMode — abort معلقِ cleanup قبلی لغو می‌شود
      pendingOrphanAbortRef.current = false
      return () => {
        pendingOrphanAbortRef.current = true
        window.setTimeout(() => {
          if (!pendingOrphanAbortRef.current) return
          pendingOrphanAbortRef.current = false
          const currentPhase = manager.getSnapshot().machine.phase
          if (
            currentPhase === 'READY' ||
            currentPhase === 'COUNTDOWN' ||
            currentPhase === 'ACTIVE' ||
            currentPhase === 'PAUSED'
          ) {
            void manager.abort().catch(() => undefined)
          }
        }, 0)
      }
    },
    [manager],
  )

  const [countdown, setCountdown] = useState<number | null>(null)
  // خروج دوتایی-تأیید: اولین ضربه حالت تأیید می‌سازد، دومی جلسه را قطع می‌کند
  const [confirmExit, setConfirmExit] = useState(false)
  const confirmExitTimer = useRef<number | null>(null)
  // وضعیت دشواری تطبیقی پس از پایان جلسه — برای بازخورد حد نصاب و رکورد
  const [postAdaptive, setPostAdaptive] = useState<AdaptiveDifficultyResult | null>(null)
  // پایان نخستین پخشِ راهنمای بصری — شمارش شروع خودکار تا این‌جا منتظر می‌ماند
  const [guideFinished, setGuideFinished] = useState(false)
  // قفل یک‌باربه‌ازای-مانت برای onSessionFinished
  const finishedFiredRef = useRef(false)

  const requestExit = useCallback(() => {
    if (!confirmExit) {
      setConfirmExit(true)
      if (confirmExitTimer.current !== null) window.clearTimeout(confirmExitTimer.current)
      confirmExitTimer.current = window.setTimeout(() => setConfirmExit(false), 2500)
      return
    }
    setConfirmExit(false)
    void manager.abort().catch(() => undefined)
  }, [confirmExit, manager])

  // ریست حالت تأیید خروج با بازگشت به اجرا — دکمهٔ خروج نباید تا ۲٫۵ث
  // حالت «قطع جلسه؟» چسبیده بماند
  useEffect(() => {
    if (phase === 'ACTIVE') setConfirmExit(false)
  }, [phase])

  // پاک‌سازی تایمر حالت تأیید خروج در unmount
  useEffect(
    () => () => {
      if (confirmExitTimer.current !== null) window.clearTimeout(confirmExitTimer.current)
    },
    [],
  )

  // پس از تکمیل جلسه، وضعیت ارتقای سطح را از تاریخچه محاسبه کن
  useEffect(() => {
    if (phase !== 'COMPLETED') return
    let cancelled = false
    void deps.sessions.listByExercise(registered.meta.id).then((history) => {
      if (cancelled) return
      setPostAdaptive(
        computeAdaptiveDifficulty(history, toLocalIsoDate(Date.now()), registered.meta.id),
      )
    })
    return () => {
      cancelled = true
    }
  }, [phase, deps.sessions, registered.meta.id])

  const beginCountdown = useCallback(() => {
    manager.beginCountdown()
    setCountdown(COUNTDOWN_SECONDS)
  }, [manager])

  // تغییر visibility باید افکت‌های «لحظهٔ آغاز» را دوباره ارزیابی کند —
  // بازگشت کاربر به تب، شمارش‌های معلق در حالت مخفی را ادامه می‌دهد
  const [visibilityTick, bumpVisibilityTick] = useReducer((x: number) => x + 1, 0)
  useEffect(() => {
    const onVisibility = () => bumpVisibilityTick()
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  // شمارش شروع خودکارِ حالت زنجیره: تطبیقی با طول دستورالعمل، منتظرِ پایان
  // راهنمای بصری، لغوشدنی با «وقت بیشتری می‌خواهم» (قراردادها: useAutoStart)
  const instructionWords = useMemo(
    () =>
      countPersianWords(registered.meta.descriptionFa) +
      registered.meta.instructionsFa.reduce((sum, line) => sum + countPersianWords(line), 0),
    [registered],
  )
  const { seconds: autoStartSeconds, cancel: cancelAutoStart } = useAutoStartCountdown({
    autoStart,
    phase,
    waiting: hasGuide(registered.meta.id) && !guideFinished,
    wordCount: instructionWords,
    onElapsed: beginCountdown,
  })

  // گزارش یک‌بارهٔ پایان جلسه به صفحه — برای ضبط جلسه در اجرای برنامه
  useEffect(() => {
    if (phase !== 'COMPLETED' && phase !== 'ABORTED') return
    if (finishedFiredRef.current || snapshot.sessionId === null) return
    finishedFiredRef.current = true
    onSessionFinished?.({
      sessionId: snapshot.sessionId,
      status: phase === 'COMPLETED' ? 'completed' : 'aborted',
    })
  }, [phase, snapshot.sessionId, onSessionFinished])

  // شمارش معکوس
  useEffect(() => {
    if (phase !== 'COUNTDOWN' || countdown === null) return
    if (countdown === 0) {
      // ورود به ACTIVE فقط در تب نمایان — اگر کاربر تب را مخفی کرده،
      // مکث کن؛ رویداد visibilitychange روی شروع این افکت، پس از بازگشت
      // کاربر دوباره اجرا می‌شود (visibilityTick در وابستگی‌ها)
      if (document.hidden) return
      manager.beginActive()
      setCountdown(null)
      return
    }
    const timer = window.setTimeout(
      () => setCountdown((c) => (c === null || document.hidden ? c : c - 1)),
      1000,
    )
    return () => window.clearTimeout(timer)
  }, [phase, countdown, manager, visibilityTick])

  // ذخیرهٔ حالت ارائهٔ مرحله — بیرون از چرخهٔ عمر کامپوننت بازی (مکث=unmount).
  // تنبل با تغییر trialIndex همگام می‌شود؛ شناسهٔ توابع برای کل عمر GameShell پایدار
  const presentationStoreRef = useRef<{
    trialIndex: number
    data: Map<string, unknown>
    interrupted: boolean
  }>({ trialIndex: -1, data: new Map(), interrupted: false })
  const syncPresentationStore = useCallback(() => {
    const store = presentationStoreRef.current
    const currentTrialIndex = manager.getSnapshot().currentTrial?.trialIndex ?? -1
    if (store.trialIndex !== currentTrialIndex) {
      store.trialIndex = currentTrialIndex
      store.data = new Map()
      store.interrupted = false
    }
    return store
  }, [manager])
  const trialPresentation = useMemo<TrialPresentationStore>(
    () => ({
      get: <T,>(key: string): T | undefined => syncPresentationStore().data.get(key) as T | undefined,
      set: <T,>(key: string, value: T): void => {
        syncPresentationStore().data.set(key, value)
      },
      wasInterrupted: (): boolean => syncPresentationStore().interrupted,
    }),
    [syncPresentationStore],
  )

  // مکث میان اجرای مرحله = وقفه در ارائه — بازی‌ها برای تصمیم بازپخش/ادامه می‌خوانند
  useEffect(() => {
    if (phase !== 'PAUSED') return
    const store = presentationStoreRef.current
    const currentTrialIndex = manager.getSnapshot().currentTrial?.trialIndex ?? -1
    if (store.trialIndex === currentTrialIndex) store.interrupted = true
  }, [phase, manager])

  const ctx = useMemo<ActiveGameContext | null>(() => {
    if (phase !== 'ACTIVE' || snapshot.currentTrial === null) return null
    return {
      trial: snapshot.currentTrial,
      answeredTrials: snapshot.answeredTrials,
      submit: (answer: unknown) => manager.submitAnswer(answer),
      advance: () => manager.advanceTrial(),
      lastOutcome: snapshot.lastOutcome,
      timeRemainingMs: () => manager.timeRemainingMs(),
      trialElapsedMs: () => manager.trialElapsedMs(),
      beginResponsePhase: () => manager.beginResponsePhase(),
      trialPresentation,
      pause: () => manager.pause(),
      paused: snapshot.machine.phase === 'PAUSED',
    }
  }, [phase, snapshot.currentTrial, snapshot.answeredTrials, snapshot.lastOutcome, snapshot.machine.phase, manager, trialPresentation])

  // تعداد مراحل واقعی جلسه: فیلد شمارش config موتور (totalTrials رایج؛
  // trials در بازی‌های کلامی-شنیداری و trialCount در کارت‌مرتب‌سازی) وگرنه
  // متای رجیستری — config از نردبان سیاست مرحله برای سطح انتخابی ساخته شده
  const stageCountConfig = config as ExerciseConfig & {
    totalTrials?: number
    trials?: number
    trialCount?: number
  }
  const totalTrials =
    stageCountConfig.totalTrials ??
    stageCountConfig.trials ??
    stageCountConfig.trialCount ??
    registered.meta.plannedTrials ??
    0

  return (
    // data-trial-index: قلاب پایدار E2E — سنکرون روی «رندر مرحلهٔ بعدی» (نه ثبت
    // پاسخ؛ بازی‌های دارای فلش بازخورد مثل ×۱۰۰ مرحله را با تأخیر رندر می‌کنند و
    // تایپِ پیش از رندر در پنجرهٔ بازخورد قفل است). پارس متن هدر هم به‌دلیل ارقام
    // احتمالی در عنوان بازی (محاسبه × ۱۰۰) ناامن است.
    <section
      className={styles.shell}
      data-domain={registered.meta.domain}
      data-phase={phase}
      data-trial-index={snapshot.currentTrial !== null ? snapshot.currentTrial.trialIndex : undefined}
    >
      <header className={styles.header}>
        <h1 className={styles.headerTitle}>{registered.meta.nameFa}</h1>
        {phase === 'ACTIVE' || phase === 'PAUSED' || phase === 'COUNTDOWN' ? (
          <div className={styles.headerActions}>
            {/* نوار پیشرفت جلسه — نمود پیشروی به رنگ اکسنت حوزه؛ مقدارهای
                aria برای صفحه‌خوان‌ها (قبلاً نوار نامعین اعلام می‌شد) */}
            <span
              className={styles.progressBar}
              data-testid="session-progress-bar"
              role="progressbar"
              aria-label={`مرحلهٔ ${toFaDigits(snapshot.answeredTrials)} از ${toFaDigits(totalTrials)}`}
              aria-valuemin={0}
              aria-valuemax={totalTrials}
              aria-valuenow={snapshot.answeredTrials}
            >
              <span
                className={styles.progressBarFill}
                style={{
                  transform: `scaleX(${
                    totalTrials > 0 ? Math.min(1, snapshot.answeredTrials / totalTrials) : 0
                  })`,
                }}
              />
            </span>
            {/* متن مرحله برای بینندگان — بدون aria-label تکراری (روی عنصر
                بدون نقش معنا ندارد و صفحه‌خوان دوباره می‌خواند) */}
            <span className={styles.progress}>
              مرحله {toFaDigits(snapshot.answeredTrials)} / {toFaDigits(totalTrials)}
            </span>
            <button
              type="button"
              className={`${styles.exitButton} ${confirmExit ? styles.exitConfirm : ''}`}
              onClick={requestExit}
              aria-label={confirmExit ? 'قطع جلسه — تأیید' : 'خروج از جلسه'}
            >
              {confirmExit ? 'قطع جلسه؟' : <CloseGlyph size={20} />}
            </button>
          </div>
        ) : null}
      </header>

      {fatalError !== null && phase === 'IDLE' ? (
        <div className={styles.stage}>
          <div className={styles.card}>
            <h2>خطای ذخیره‌سازی</h2>
            <p className={styles.hint}>{fatalError}</p>
            <div className={styles.buttonRow} style={{ marginTop: 'var(--space-4)' }}>
              <button type="button" className={styles.primaryButton} onClick={onExit}>
                {APP_TEXTS_FA.home}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {phase === 'READY' ? (
        <InstructionsScreen
          registered={registered}
          difficulty={config.difficulty}
          stageCount={totalTrials}
          autoStartCountdown={autoStartSeconds}
          onGuideFirstPlaybackEnd={() => setGuideFinished(true)}
          onMoreTime={cancelAutoStart}
          onStart={() => {
            // شروع دستی شمارش خودکار را لغو می‌کند
            cancelAutoStart()
            beginCountdown()
          }}
          onExit={() => {
            // خروج پیش از شروع: رکورد in_progressِ ساخته‌شده در start()
            // باید همین‌جا aborted شود، نه این که تا بوت بعدی زنده بماند
            void manager.abort().catch(() => undefined)
            onExit()
          }}
        />
      ) : null}

      {phase === 'COUNTDOWN' && countdown !== null ? (
        <div className={styles.stage}>
          <p className={styles.hint}>{APP_TEXTS_FA.getReady}</p>
          <CountdownRing seconds={countdown} total={COUNTDOWN_SECONDS} />
        </div>
      ) : null}

      {phase === 'ACTIVE' && ctx ? <div className={styles.stage}>{renderTrial(ctx)}</div> : null}

      {phase === 'PAUSED' ? (
        <div className={styles.pauseOverlay} role="dialog" aria-modal="true" aria-label={APP_TEXTS_FA.sessionPaused}>
          <h2>{APP_TEXTS_FA.sessionPaused}</h2>
          <p className={styles.hint}>
            با مخفی‌شدن صفحه، تمرین متوقف شد تا زمان اندازه‌گیری‌شده سالم بماند.
          </p>
          {/* فوکوس خودکار: صحنهٔ بازی unmount شده و فوکوس به body افتاده بود */}
          <button type="button" className={styles.primaryButton} autoFocus onClick={() => manager.resume()}>
            {APP_TEXTS_FA.resume}
          </button>
          <button type="button" className={styles.secondaryButton} onClick={requestExit}>
            خروج از جلسه
          </button>
        </div>
      ) : null}

      {phase === 'COMPLETED' && snapshot.summary ? (
        <ResultsScreen
          registered={registered}
          summary={snapshot.summary}
          onRetry={onExit}
          adaptive={postAdaptive}
          extraActions={
            <>
              {extraActions}
              <Link className={styles.secondaryButton} to="/reports">
                {APP_TEXTS_FA.reports}
              </Link>
            </>
          }
        />
      ) : null}

      {phase === 'ABORTED' ? (
        <div className={styles.stage}>
          <div className={styles.card}>
            <h2>{APP_TEXTS_FA.aborted}</h2>
            <p className={styles.hint}>{APP_TEXTS_FA.disclaimer}</p>
            <div className={styles.buttonRow} style={{ marginTop: 'var(--space-4)' }}>
              <button type="button" className={styles.primaryButton} onClick={onExit}>
                {APP_TEXTS_FA.exit}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}

function InstructionsScreen({
  registered,
  difficulty,
  stageCount,
  autoStartCountdown,
  onGuideFirstPlaybackEnd,
  onMoreTime,
  onStart,
  onExit,
}: {
  registered: RegisteredExercise
  difficulty: number
  /** شمار واقعی مراحل این جلسه (از نردبان سیاست یا تعداد دلخواه) */
  stageCount: number
  /** شمارش شروع خودکار (حالت زنجیره) — null یعنی حالت عادی یا لغوشده */
  autoStartCountdown: number | null
  /** پایان نخستین پخشِ راهنمای بصری */
  onGuideFirstPlaybackEnd: () => void
  /** «وقت بیشتری می‌خواهم» — لغو شمارش شروع خودکار */
  onMoreTime: () => void
  onStart: () => void
  onExit: () => void
}) {
  return (
    <div className={`${styles.stage} ${styles.instructions}`} data-testid="instructions">
      <div
        className={styles.card}
        data-domain={registered.meta.domain}
        style={{ animation: 'fade-up 380ms ease backwards' }}
      >
        <span className={styles.domainChip}>
          <DomainEmblem domain={registered.meta.domain} size={16} />
          {DOMAIN_LABELS_FA[registered.meta.domain]}
        </span>
        <h2>{registered.meta.nameFa}</h2>
        <p className={styles.hint} style={{ textAlign: 'start' }}>
          {registered.meta.descriptionFa}
        </p>
        <ol className={styles.steps}>
          {registered.meta.instructionsFa.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        {/* راهنمای بصری — بازیِ بدون راهنما هیچ چیزی اضافه نمی‌کند */}
        <GameGuideHost
          exerciseId={registered.meta.id}
          onFirstPlaybackEnd={onGuideFirstPlaybackEnd}
        />
        <p className={styles.hint} data-testid="instructions-stage-info">
          {APP_TEXTS_FA.difficulty}: {toFaDigits(difficulty)} از {toFaDigits(5)}
          {' · '}
          مراحل این جلسه: {toFaDigits(stageCount)}
        </p>
        <div className={styles.buttonRow} style={{ marginTop: 'var(--space-4)' }}>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={onStart}
            data-testid="game-start"
          >
            {autoStartCountdown !== null
              ? `${APP_TEXTS_FA.startExercise} (${toFaDigits(autoStartCountdown)})`
              : APP_TEXTS_FA.startExercise}
          </button>
          {autoStartCountdown !== null ? (
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={onMoreTime}
              data-testid="game-more-time"
            >
              وقت بیشتری می‌خواهم
            </button>
          ) : null}
          <button type="button" className={styles.secondaryButton} onClick={onExit}>
            {APP_TEXTS_FA.exit}
          </button>
        </div>
      </div>
    </div>
  )
}

function ResultsScreen({
  registered,
  summary,
  onRetry,
  adaptive,
  extraActions,
}: {
  registered: RegisteredExercise
  summary: import('../../core/types').ExerciseSummary
  onRetry: () => void
  adaptive: AdaptiveDifficultyResult | null
  extraActions?: ReactNode
}) {
  const metricEntries = Object.entries(summary.metrics)
  // بنر حد نصاب از متنِ خالصِ هسته — دقت همین جلسه در برابر آستانهٔ «همین بازی»
  const threshold =
    adaptive === null ? null : describeThresholdFa(adaptive, summary.accuracy, toLocalIsoDate(Date.now()))
  const bannerClass =
    threshold?.state === 'met'
      ? styles.thresholdMet
      : threshold?.state === 'max-level'
        ? styles.thresholdMax
        : styles.thresholdMissed
  // ذرات جشن برای هر جلسهٔ بالای آستانهٔ همین بازی — در هر سطحی، حتی بالاترین
  const strongSession = adaptive !== null && summary.accuracy >= adaptive.levelUpThreshold
  return (
    <div className={styles.stage} data-testid="results">
      <div className={`${styles.card} ${styles.resultsCard}`}>
        <h2>جلسه کامل شد</h2>
        <AccuracyDonut accuracy={summary.accuracy} celebrated={strongSession} />
        {threshold ? (
          <div
            className={`${styles.thresholdBanner} ${bannerClass}${strongSession ? ` ${styles.thresholdCelebrate}` : ''}`}
            data-testid="threshold-banner"
          >
            {threshold.headline}
            {threshold.detail ? <span className={styles.thresholdDetail}>{threshold.detail}</span> : null}
          </div>
        ) : null}
        <div className={styles.resultsGrid}>
          <div className={styles.metricCard}>
            <div className={styles.metricValue}>{toFaDigits(summary.correctTrials)}</div>
            <div className={styles.metricLabel}>پاسخ درست</div>
          </div>
          <div className={styles.metricCard}>
            <div className={styles.metricValue}>{toFaDigits(summary.accuracy)}٪</div>
            <div className={styles.metricLabel}>دقت</div>
          </div>
          {summary.medianReactionTimeMs !== null ? (
            <div className={styles.metricCard}>
              <div className={styles.metricValue}>{toFaDigits(Math.round(summary.medianReactionTimeMs))}</div>
              <div className={styles.metricLabel}>میانه زمان پاسخ (میلی‌ثانیه)</div>
            </div>
          ) : null}
          <div className={styles.metricCard}>
            <div className={styles.metricValue}>{toFaDigits(summary.difficulty)}</div>
            <div className={styles.metricLabel}>سطح دشواری</div>
          </div>
        </div>
        {metricEntries.length > 0 ? (
          <div className={styles.resultsGrid}>
            {metricEntries.map(([key, value]) => (
              <div className={styles.metricCard} key={key}>
                <div className={styles.metricValue}>{toFaDigits(value)}</div>
                <div className={styles.metricLabel}>
                  {registered.meta.metricLabelsFa[key] ?? key}
                </div>
              </div>
            ))}
          </div>
        ) : null}
        <p className={styles.hint}>{APP_TEXTS_FA.disclaimer}</p>
        <div className={styles.buttonRow} style={{ marginTop: 'var(--space-4)' }}>
          <button type="button" className={styles.primaryButton} onClick={onRetry}>
            {APP_TEXTS_FA.exit}
          </button>
          {extraActions}
        </div>
      </div>
    </div>
  )
}

/* ─── تئاتر مشترک: حلقهٔ شمارش معکوس، شمارش عددی، دونات دقت، ذرات قبولی ─── */

/** حلقهٔ SVG شمارش معکوس — با هر تیک پر شدن حلقه کم می‌شود و عدد پالس می‌زند */
function CountdownRing({ seconds, total }: { seconds: number; total: number }) {
  const RADIUS = 44
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS
  const fraction = total > 0 ? seconds / total : 0
  return (
    <div className={styles.countdownWrap} data-testid="countdown-ring">
      <svg viewBox="0 0 100 100" className={styles.countdownSvg} aria-hidden="true">
        <circle cx="50" cy="50" r={RADIUS} className={styles.ringTrack} />
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          className={styles.ringFill}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - fraction)}
        />
      </svg>
      {/* متن عدد همان متن قبلی است — تست‌ها روی آن سوارند؛ role/aria-live
          برای صفحه‌خوان‌ها (قبلاً شمارش کاملاً خاموش بود) */}
      <div key={seconds} className={styles.countdownNumber} role="timer" aria-live="polite">
        {toFaDigits(seconds)}
      </div>
    </div>
  )
}

/** عدد شمارشی از صفر تا مقدار — با reduced-motion بی‌درنگ مقدار نهایی */
function CountUp({ value, durationMs = 700 }: { value: number; durationMs?: number }) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [display, setDisplay] = useState(prefersReduced ? value : 0)
  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value)
      return
    }
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs)
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(Math.round(value * eased))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, durationMs])
  return <>{toFaDigits(display)}</>
}

/**
 * دونات دقت جلسه — قلب بصری صفحهٔ نتایج. celebrated یعنی جلسه حد نصاب همین
 * بازی را پاس کرده: هالهٔ ملایم پشت حلقه روشن می‌شود و ذرات جشن از مرکز
 * همین حلقه بیرون می‌زنند (نشست ۲۱) — مبدا با درصدی از ارتفاع کارت تعیین
 * نمی‌شود، چون کارتِ نتایج بلند است و مبدا از حلقه دور می‌افتاد.
 */
function AccuracyDonut({ accuracy, celebrated = false }: { accuracy: number; celebrated?: boolean }) {
  const RADIUS = 48
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS
  const clamped = Math.max(0, Math.min(100, accuracy))
  return (
    <div
      className={`${styles.donutWrap}${celebrated ? ` ${styles.donutCelebrated}` : ''}`}
      data-testid="results-donut"
      data-accuracy={clamped}
      data-celebrated={celebrated ? 'true' : 'false'}
    >
      {celebrated ? <ConfettiBurst /> : null}
      <svg viewBox="0 0 120 120" className={styles.donutSvg} aria-hidden="true">
        <circle cx="60" cy="60" r={RADIUS} className={styles.donutTrack} />
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          className={styles.donutFill}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - clamped / 100)}
        />
      </svg>
      <div className={styles.donutCenter}>
        <span className={styles.donutValue}>
          <CountUp value={Math.round(clamped)} />٪
        </span>
        <span className={styles.donutLabel}>دقت جلسه</span>
      </div>
    </div>
  )
}

/**
 * ذرات جشن پاس‌شدن حد نصاب — از نشست ۲۱ دو موجِ ۱۴ذره‌ای به‌جای ۸ نقطه.
 * چیدمان قطعی و از پیش محاسبه‌شده است (جای هر ذره با کسینوس/سینوس در JS،
 * نه توابع مثلثاتی CSS)؛ انیمیشن فقط transform/opacity دارد و paint در هر
 * فریم نمی‌کند. کاملاً تزئینی: aria-hidden و بی‌تعامل. با «کاهش حرکت» سیستم،
 * قاعدهٔ سراسری global.css آن را لحظه‌ای و بی‌اثر می‌کند.
 */
const CONFETTI_WAVES: readonly Readonly<{
  readonly count: number
  /** شعاع پراکندگی (px) */
  readonly reach: number
  /** تأخیر شروع موج (ms) */
  readonly delayMs: number
}>[] = [
  { count: 14, reach: 150, delayMs: 0 },
  { count: 14, reach: 104, delayMs: 170 },
]

interface ConfettiPiece {
  readonly key: string
  readonly x: number
  readonly y: number
  readonly rot: number
  readonly delayMs: number
  /** ۰ = مربع · ۱ = دایره · ۲ = نوار */
  readonly variant: number
}

/** دو موج در دوران کامل؛ موج دوم میان ذرات موج اول می‌نشیند */
const CONFETTI_PIECES: readonly ConfettiPiece[] = CONFETTI_WAVES.flatMap((wave, w) =>
  Array.from({ length: wave.count }, (_, i) => {
    const angle = ((2 * Math.PI) / wave.count) * i + (w * Math.PI) / wave.count
    const n = w * wave.count + i
    return {
      key: `${w}-${i}`,
      // کمی فشرده در راستای عمودی و رو به بالا: ذرات کمتر روی بنرِ زیر حلقه بنشینند
      x: Math.round(Math.cos(angle) * wave.reach),
      y: Math.round(Math.sin(angle) * wave.reach * 0.85 - 14),
      rot: (n % 2 === 0 ? 1 : -1) * (240 + n * 26),
      delayMs: wave.delayMs + i * 26,
      variant: n % 3,
    }
  }),
)

function ConfettiBurst() {
  return (
    <span className={styles.confettiBurst} aria-hidden="true" data-testid="confetti">
      {CONFETTI_PIECES.map((piece) => (
        <i
          key={piece.key}
          className={`${styles.confettiDot}${
            piece.variant === 1 ? ` ${styles.confettiRound}` : piece.variant === 2 ? ` ${styles.confettiRibbon}` : ''
          }`}
          style={
            {
              '--cx': `${piece.x}px`,
              '--cy': `${piece.y}px`,
              '--rot': `${piece.rot}deg`,
              animationDelay: `${piece.delayMs}ms`,
            } as CSSProperties
          }
        />
      ))}
    </span>
  )
}
