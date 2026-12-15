import { lazy, Suspense, useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import type { LazyExoticComponent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { GameShell } from '../components/game/GameShell'
import type { ActiveGameContext } from '../components/game/GameShell'
import {
  computeAdaptiveDifficulty,
  describeLevelUpRuleFa,
  describeStreakFa,
  toLocalIsoDate,
} from '../core/difficulty/adaptive-difficulty'
import type { AdaptiveDifficultyResult } from '../core/difficulty/adaptive-difficulty'
import {
  isStageCountCustomizable,
  stageCountBounds,
  stageCountPresets,
} from '../core/difficulty/stage-counts'
import { deriveCompletedExerciseIds } from '../core/program/plan-status'
import { estimateMinutesForStages } from '../core/program/time-estimation'
import {
  finalizeRun,
  findInProgressRun,
  nextPendingItem,
  startRun,
  summarizeRun,
  withSession,
} from '../core/program/run-chain'
import type { ProgramRunSummary } from '../core/program/run-chain'
import type { ProgramRunRecord, TrainingPlanItem, TrainingPlanRecord } from '../core/program/types'
import { RECENT_CONTENT_EXERCISE_IDS, loadRecentStimulusTexts } from '../core/content/recent-stimuli'
import { getAppData } from '../data/app-data'
import { PROGRAM_TEXTS_FA } from '../i18n/fa'
import { catalogById } from '../modules/catalog'
import type { ExerciseId } from '../modules/catalog'
import { GAME_LOADERS, loadExerciseEngine } from '../modules/exercise-loaders'
import type { GameComponent, LoadedExerciseEngine } from '../modules/exercise-loaders'
import { buildExerciseConfig } from '../modules/exercise-config'
import { getSharedSpeech } from '../modules/verbal-auditory/audio/speech'
import { TypeGlyph } from '../components/icons/TypeGlyphs'
import { DOMAIN_LABELS_FA, EXERCISE_TYPE_LABELS_FA, FAMILY_LABELS_FA } from '../i18n/fa'
import { formatDuration, toFaDigits } from '../utils/format'
import styles from './exercise.module.css'

/** بازی‌هایی که صدای دستگاه را می‌دهند — فهرست صداها زودتر بار می‌شود */
const AUDIO_EXERCISE_IDS: ReadonlySet<string> = new Set([
  'dual-n-back-auditory',
  'audio-recall',
  'word-blend',
])

const GAME_COMPONENTS: Readonly<Record<string, LazyExoticComponent<GameComponent>>> =
  Object.fromEntries(Object.entries(GAME_LOADERS).map(([id, load]) => [id, lazy(load)])) as Record<
    string,
    LazyExoticComponent<GameComponent>
  >

/** انتخاب کامپوننت بازی — منطق هر بازی در engine خودش است */
function renderGame(exerciseId: string) {
  const Game = GAME_COMPONENTS[exerciseId]
  if (Game === undefined) return null
  const auditory = exerciseId === 'dual-n-back-auditory'
  return (ctx: ActiveGameContext) => (
    <Suspense
      fallback={<p className={styles.runLoading}>در حال آماده‌سازی بازی…</p>}
    >
      <Game ctx={ctx} auditory={auditory} />
    </Suspense>
  )
}

/**
 * صفحهٔ تمرین — wrapper فقط پارامترها را می‌خواند و با کلیدِ ترکیبی
 * «تمرین + تاریخ زنجیره» کامپوننت داخلی را remount می‌کند تا رفتن به
 * تمرین بعدیِ زنجیرهٔ برنامه، state تازهٔ تمیزی بگیرد.
 */
export function ExercisePage() {
  const { exerciseId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const runDate = searchParams.get('run')
  return (
    <ExercisePageInner
      key={`${exerciseId}|${runDate ?? ''}`}
      exerciseId={exerciseId}
      runDate={runDate}
    />
  )
}

interface ExercisePageInnerProps {
  readonly exerciseId: string
  /** تاریخ طرح برنامه — وجودش یعنی حالت «اجرای زنجیره‌ای برنامه» */
  readonly runDate: string | null
}

/** وضعیت زنجیره پس از پایان یک جلسهٔ کامل */
interface RunNextState {
  /** آیتم بعدی یا null وقتی همهٔ آیتم‌های طرح انجام شده */
  readonly item: TrainingPlanItem | null
}

/**
 * متن‌های «دیده‌شده» برای یک دور و سطح مشخص (نشست ۱۸) — برچسبِ دور و سطح
 * مانع می‌رسد نسخهٔ کهنه به جلسهٔ تازه برسد.
 */
interface RecentStimuli {
  readonly round: number
  readonly difficulty: number
  readonly texts: readonly string[]
}

function ExercisePageInner({ exerciseId, runDate }: ExercisePageInnerProps) {
  const navigate = useNavigate()

  // کامپوننت و موتورِ بازیِ همین تمرین، هر دو در مونت صفحه و در پس‌زمینهٔ
  // انتخاب سطح/دستورالعمل بار می‌شوند (نشست ۲۱): سوسپنس و انتظارِ موتور
  // عملاً هرگز دیده نمی‌شود و فقط chunkهای همان بازی دانلود می‌شود — نه
  // هر ۳۷ موتور و بانک متنی. خطا (آفلاین و chunk در کش نیست) روی صفحه
  // می‌آید و «تلاش دوباره» بارگذاری را از نو می‌سازد.
  const [engine, setEngine] = useState<LoadedExerciseEngine | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [loadRetryKey, bumpLoadRetry] = useReducer((x: number) => x + 1, 0)
  const engineId = catalogById(exerciseId)?.id as ExerciseId | undefined
  useEffect(() => {
    if (engineId === undefined) return
    let cancelled = false
    setEngine(null)
    setLoadFailed(false)
    void Promise.all([GAME_LOADERS[engineId](), loadExerciseEngine(engineId)]).then(
      ([, loaded]) => {
        if (!cancelled) setEngine(loaded)
      },
      () => {
        if (!cancelled) setLoadFailed(true)
      },
    )
    return () => {
      cancelled = true
    }
  }, [engineId, loadRetryKey])

  // بارگذاری زودهنگام فهرست صداهای دستگاه برای بازی‌های صوتی — کروم فهرست
  // را ناهم‌زمان می‌دهد؛ پیش‌تر اولین بار وسط شمارش معکوس پرسیده می‌شد و
  // نسخهٔ شنیداریِ ان-بک روی دستگاهِ دارای صدا هم به حالت نمایشی می‌افتاد
  useEffect(() => {
    if (AUDIO_EXERCISE_IDS.has(exerciseId)) void getSharedSpeech().whenVoicesResolved()
  }, [exerciseId])
  const [, setSearchParams] = useSearchParams()
  // متادیتا بدون موتور (کاتالوگ) — صفحهٔ انتخاب سطح به موتور نیاز ندارد
  const meta = catalogById(exerciseId)

  const [difficulty, setDifficulty] = useState(1)
  const [difficultyConfirmed, setDifficultyConfirmed] = useState(false)
  const [appData, setAppData] = useState<Awaited<ReturnType<typeof getAppData>> | null>(null)
  // تعداد مرحلهٔ دلخواه کاربر برای این بازی — null یعنی استانداردِ نردبان
  const [customStages, setCustomStages] = useState<number | null>(null)
  // جلوگیری از بازنویسی انتخاب کاربر با بارگذاری دوبارهٔ تنظیمات ذخیره‌شده
  const [settingsLoadedFor, setSettingsLoadedFor] = useState<string | null>(null)
  // برای شروع مجدد جلسه با همان تنظیمات: کلید جدید، manager جدید
  const [sessionRound, setSessionRound] = useState(0)
  // حافظهٔ «دیده‌شده‌ها» — بازی‌های دارای بانک متن (بلندخوانی، شمارش هجا، ترکیب واژه، یادآوری شنیداری)
  const [recentStimuli, setRecentStimuli] = useState<RecentStimuli | null>(null)
  // دشواری تطبیقی: سطح پیشنهادی سیستم + وضعیت رکورد
  const [adaptive, setAdaptive] = useState<AdaptiveDifficultyResult | null>(null)
  const [progressRefreshKey, setProgressRefreshKey] = useState(0)
  // حالت زنجیرهٔ برنامه
  const [runPlan, setRunPlan] = useState<TrainingPlanRecord | null>(null)
  const [run, setRun] = useState<ProgramRunRecord | null>(null)
  const [runNext, setRunNext] = useState<RunNextState | null>(null)
  const [runSummary, setRunSummary] = useState<ProgramRunSummary | null>(null)

  useEffect(() => {
    let cancelled = false
    void getAppData().then((data) => {
      if (!cancelled) setAppData(data)
    })
    return () => {
      cancelled = true
    }
  }, [])

  // تنظیمات ذخیره‌شدهٔ این بازی (تعداد مرحلهٔ دلخواه) — یک‌بار برای هر بازی
  useEffect(() => {
    if (!appData || !meta || settingsLoadedFor === meta.id) return
    let cancelled = false
    setSettingsLoadedFor(meta.id)
    void appData.settings.get(meta.id).then((record) => {
      if (!cancelled) setCustomStages(record?.customStageCount ?? null)
    })
    return () => {
      cancelled = true
    }
  }, [appData, meta, settingsLoadedFor])

  // محاسبه سطح پیشنهادی از تاریخچه جلسات — با هر بازگشت به picker تازه می‌شود.
  // در حالت زنجیره، سطح از آیتم طرح می‌آید و این محاسبه معلق است.
  useEffect(() => {
    if (!appData || !meta || runDate) return
    let cancelled = false
    void (async () => {
      const history = await appData.sessions.listByExercise(meta.id)
      if (cancelled) return
      const todayIso = toLocalIsoDate(Date.now())
      const result = computeAdaptiveDifficulty(history, todayIso, meta.id)
      setAdaptive(result)
      setDifficulty(result.recommendedLevel)
    })()
    return () => {
      cancelled = true
    }
  }, [appData, meta, progressRefreshKey, runDate])

  // خواندن حافظهٔ «دیده‌شده‌ها» در پس‌زمینهٔ صفحهٔ انتخاب سطح، پیش از شروع جلسه.
  // بازی‌های بی‌حافظه همان‌جا برمی‌گردند و رفتارشان دست‌نخورده می‌ماند.
  useEffect(() => {
    if (!appData || !meta || RECENT_CONTENT_EXERCISE_IDS[meta.id] === undefined) return
    let cancelled = false
    void loadRecentStimulusTexts(appData, meta.id, difficulty).then((texts) => {
      if (!cancelled) setRecentStimuli({ round: sessionRound, difficulty, texts })
    })
    return () => {
      cancelled = true
    }
  }, [appData, meta, difficulty, sessionRound])

  // حالت زنجیره: طرح را بارگذاری، سطح آیتم را بگذار، رکورد اجرا را تضمین کن
  useEffect(() => {
    if (!appData || !runDate || !meta) return
    let cancelled = false
    void (async () => {
      const plan = await appData.plans.getByDate(runDate)
      if (cancelled) return
      const item = plan?.items.find((i) => i.exerciseId === exerciseId)
      if (!plan || !item) {
        // پارامتر run نامعتبر است (طرح نیست/تمرین عضو طرح نیست) → حالت عادی
        setSearchParams({}, { replace: true })
        return
      }
      setRunPlan(plan)
      setDifficulty(item.difficulty)
      setDifficultyConfirmed(true)
      // ادامهٔ اجرای بازِ همان روز (رفرش وسط زنجیره) یا اجرای تازه
      const runs = await appData.runs.listByDate(runDate)
      let current = findInProgressRun(runs)
      if (!current) {
        current = startRun(runDate, Date.now())
        await appData.runs.create(current)
      }
      if (!cancelled) setRun(current)
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appData, runDate, meta, exerciseId])

  const renderTrial = useMemo(() => (meta ? renderGame(meta.id) : null), [meta])

  // آخرین مقادیر برای callbackهای async (الگوی ref همگام)
  const runRef = useRef<ProgramRunRecord | null>(null)
  runRef.current = run
  const runPlanRef = useRef<TrainingPlanRecord | null>(null)
  runPlanRef.current = runPlan

  /** پایان جلسه در زنجیره: ضمیمهٔ جلسه؛ کامل → محاسبهٔ بعدی یا پایان برنامه؛ قطع → بستن زنجیره */
  const handleSessionFinished = useCallback(
    (info: { sessionId: string; status: 'completed' | 'aborted' }) => {
      if (!appData || !runDate) return
      void (async () => {
        const current = runRef.current
        const plan = runPlanRef.current
        if (!current || !plan) return
        let updated = withSession(current, info.sessionId)
        if (info.status === 'aborted') {
          // جلسه قطع شد — زنجیره همان‌جا بسته می‌شود؛ خروج کاربر به /program می‌رود
          updated = finalizeRun(updated, 'aborted', Date.now())
          await appData.runs.update(updated)
          setRun(updated)
          return
        }
        // جلسهٔ کامل — آیتم بعدی از وضعیت تازهٔ جلسات مشتق می‌شود
        const sessionsPerItem = await Promise.all(
          plan.items.map((item) => appData.sessions.listByExercise(item.exerciseId)),
        )
        const doneIds = deriveCompletedExerciseIds(sessionsPerItem.flat(), plan.date)
        const next = nextPendingItem(plan.items, doneIds)
        if (next === null) {
          // پایان برنامه — نهایی‌سازی و خلاصهٔ تحلیلی کل زنجیره
          // (جلسات لینک‌شده را با get می‌خوانیم — نه اسکن کامل جدول)
          const finished = finalizeRun(updated, 'completed', Date.now())
          await appData.runs.update(finished)
          const linked = await Promise.all(
            finished.sessionIds.map((id) => appData.sessions.get(id)),
          )
          setRun(finished)
          setRunNext({ item: null })
          setRunSummary(
            summarizeRun(
              finished,
              linked.filter((s): s is NonNullable<typeof s> => s !== null),
            ),
          )
          return
        }
        await appData.runs.update(updated)
        setRun(updated)
        setRunNext({ item: next })
      })()
    },
    [appData, runDate],
  )

  /** ترک زنجیره (خروج/توقف) — اجرای باز را قطع‌شده نهایی می‌کند و به برنامه برمی‌گردد.
   * بازخوانی تازه از DB: مسیر async پایان جلسه ممکن است همین لحظه وضعیت را
   * completed کرده باشد و runRef هنوز کهنه باشد (نرخ نوشتن رقابتی) */
  const leaveRun = useCallback(() => {
    if (runDate && appData) {
      void appData.runs.listByDate(runDate).then((runs) => {
        const fresh = findInProgressRun(runs)
        if (fresh !== null) {
          void appData.runs.update(finalizeRun(fresh, 'aborted', Date.now()))
        }
      })
    }
    void navigate('/program')
  }, [appData, navigate, runDate])

  const goNextExercise = useCallback(
    (item: TrainingPlanItem) => {
      void navigate(`/play/${item.exerciseId}?run=${runDate ?? ''}`)
    },
    [navigate, runDate],
  )

  if (!meta) {
    return (
      <main className="app-shell">
        <div className={styles.notFound}>
          <h1>تمرین پیدا نشد</h1>
          <Link to="/" className={styles.backLink}>
            بازگشت به فهرست تمرین‌ها
          </Link>
        </div>
      </main>
    )
  }

  // حالت زنجیره: تا آماده‌سازی طرح/رکورد اجرا (و بارگذاری موتور)، پیام آماده‌سازی (نه فلش picker)
  if (runDate && (!difficultyConfirmed || !appData || engine === null)) {
    return (
      <main className="app-shell">
        <p className={styles.runLoading} data-testid="run-loading">
          {PROGRAM_TEXTS_FA.runLoading}
        </p>
      </main>
    )
  }

  if (!difficultyConfirmed || !appData) {
    const recommended = adaptive?.recommendedLevel ?? null
    const isManual = recommended !== null && difficulty !== recommended
    // شرط ارتقا به زبان ساده — در بالاترین سطح چیزی برای گفتن نیست
    const levelUpRule = adaptive ? describeLevelUpRuleFa(adaptive) : ''
    // نردبان سیاست مرحله (باند ۱٫۵-۳ دقیقه) + تعداد دلخواه کاربر؛ مدت تقریبی
    // از ثانیه‌های هر مرحلهٔ همان بازی + سربار ثابت جلسه
    const customizable = isStageCountCustomizable(meta.id)
    const presets = stageCountPresets(meta.id, difficulty)
    const bounds = stageCountBounds(meta.id)
    const effectiveStages = customStages ?? presets.standard
    const estimatedMinutes = estimateMinutesForStages(meta.id, effectiveStages)
    return (
      <main className="app-shell">
        <div className={styles.picker} data-domain={meta.domain}>
          <div className={styles.pickerHead}>
            <span className={styles.pickerTile} data-type={meta.exerciseType}>
              <TypeGlyph type={meta.exerciseType} size={24} />
            </span>
            <h1>{meta.nameFa}</h1>
          </div>
          <div className={styles.pickerChips}>
            <span className={styles.pickerChip} data-type={meta.exerciseType}>
              {EXERCISE_TYPE_LABELS_FA[meta.exerciseType]}
            </span>
            <span className={styles.pickerChip} data-family={meta.family}>
              خانواده: {FAMILY_LABELS_FA[meta.family]}
            </span>
            {meta.effects.map((effect) => (
              <span key={effect} className={styles.pickerChip} data-domain={effect}>
                {DOMAIN_LABELS_FA[effect]}
              </span>
            ))}
          </div>
          <p className={styles.pickerHint}>
            سطح پیشنهادی سیستم به‌صورت خودکار انتخاب شده است.
            {adaptive ? ` ${describeStreakFa(adaptive)}${adaptive.todayQualified ? ' · امروز انجام شد ✓' : ''}` : ''}
          </p>
          {/* حد نصاب پیش از شروع بازی روشن باشد: چند روز، با چه دقتی، در کدام سطح */}
          {levelUpRule ? (
            <p className={styles.levelUpRule} data-testid="picker-levelup-rule">
              {levelUpRule}
            </p>
          ) : null}
          <div
            className={styles.levelGrid}
            role="radiogroup"
            aria-label="سطح دشواری"
            onKeyDown={(e) => {
              // قرارداد کیبورد رادیو: کلیدهای جهت بین گزینه‌ها می‌چرخند
              // (در RTL، چپ/راست هم‌معنای بصری خودشان)
              const levels = meta?.difficultyLevels ?? []
              if (levels.length === 0) return
              const currentIndex = Math.max(0, levels.indexOf(difficulty))
              let next: number | null = null
              if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                next = levels[(currentIndex + 1) % levels.length] as number
              } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                next = levels[(currentIndex - 1 + levels.length) % levels.length] as number
              }
              if (next !== null) {
                e.preventDefault()
                setDifficulty(next)
              }
            }}
          >
            {meta.difficultyLevels.map((level) => (
              <button
                type="button"
                key={level}
                role="radio"
                aria-checked={difficulty === level}
                className={`${styles.levelButton} ${difficulty === level ? styles.levelActive : ''}`}
                onClick={() => setDifficulty(level)}
              >
                {toFaDigits(level)}
                {recommended === level ? (
                  <span className={styles.recommendedBadge} aria-hidden="true">
                    پیشنهادی
                  </span>
                ) : null}
              </button>
            ))}
          </div>
          {customizable ? (
            <div className={styles.stageRow} data-testid="stage-count-row">
              <div className={styles.stagePresets} role="group" aria-label="پیش‌تنظیم تعداد مراحل">
                {/* «کوتاه» فقط وقتی معنا دارد که از استاندارد کمتر باشد: با
                    استانداردِ ۲ (کفِ تعداد دلخواه) این چیپ هیچ‌وقت فعال نمی‌شد
                    و کاربر دو گزینهٔ یکسان می‌دید (نشست ۱۷) */}
                {presets.short < presets.standard ? (
                  <button
                    type="button"
                    className={`${styles.presetChip} ${customStages === presets.short ? styles.presetChipActive : ''}`}
                    aria-pressed={customStages === presets.short}
                    data-testid="stage-preset-short"
                    onClick={() => setCustomStages(presets.short)}
                  >
                    کوتاه ({toFaDigits(presets.short)})
                  </button>
                ) : null}
                <button
                  type="button"
                  className={`${styles.presetChip} ${customStages === null || customStages === presets.standard ? styles.presetChipActive : ''}`}
                  aria-pressed={customStages === null || customStages === presets.standard}
                  data-testid="stage-preset-standard"
                  onClick={() => setCustomStages(null)}
                >
                  استاندارد ({toFaDigits(presets.standard)})
                </button>
                <button
                  type="button"
                  className={`${styles.presetChip} ${customStages === presets.long && presets.long !== presets.standard ? styles.presetChipActive : ''}`}
                  aria-pressed={customStages === presets.long && presets.long !== presets.standard}
                  data-testid="stage-preset-long"
                  onClick={() => setCustomStages(presets.long)}
                >
                  بلند ({toFaDigits(presets.long)})
                </button>
              </div>
              <div className={styles.stageStepper}>
                <button
                  type="button"
                  aria-label="کاهش تعداد مراحل"
                  disabled={effectiveStages <= bounds.min}
                  onClick={() => setCustomStages(Math.max(bounds.min, effectiveStages - 1))}
                >
                  −
                </button>
                <span className={styles.stageValue}>{toFaDigits(effectiveStages)}</span>
                <button
                  type="button"
                  aria-label="افزایش تعداد مراحل"
                  disabled={effectiveStages >= bounds.max}
                  onClick={() => setCustomStages(Math.min(bounds.max, effectiveStages + 1))}
                >
                  +
                </button>
              </div>
            </div>
          ) : null}
          <p className={styles.stageInfo} data-testid="picker-stage-info">
            مراحل این سطح: {toFaDigits(effectiveStages)}
            {customStages !== null ? ' (دلخواه)' : ''} · مدت تقریبی: ~{toFaDigits(estimatedMinutes)} دقیقه
          </p>
          {isManual ? (
            <p className={styles.manualHint}>انتخاب دستی — جلسات سطح دستی در ارتقای سطح حساب نمی‌شوند.</p>
          ) : null}
          <button
            type="button"
            className={styles.startButton}
            disabled={!appData}
            onClick={() => {
              setDifficultyConfirmed(true)
              // ذخیرهٔ انتخاب‌ها (سطح + تعداد مرحلهٔ دلخواه) برای یادآوری بازی بعدی
              if (appData) {
                void appData.settings.put({
                  exerciseId: meta.id,
                  lastDifficulty: difficulty,
                  customStageCount: customStages,
                })
              }
            }}
          >
            {appData ? 'ادامه' : 'در حال آماده‌سازی…'}
          </button>
          <Link to="/" className={styles.backLink}>
            بازگشت
          </Link>
        </div>
      </main>
    )
  }

  // موتور بازی هنوز بار نیامده (کاربر پیش از پایان دانلود «ادامه» زده) یا
  // بارگذاری شکست خورده — GameShell هرگز با موتور نیمه‌آماده سوار نمی‌شود
  if (loadFailed) {
    return (
      <main className="app-shell">
        <div className={styles.notFound} data-domain={meta.domain}>
          <h1>بازی بارگذاری نشد</h1>
          <p className={styles.pickerHint}>اتصال اینترنت را بررسی کن و دوباره تلاش کن.</p>
          <button type="button" className={styles.startButton} onClick={() => bumpLoadRetry()}>
            تلاش دوباره
          </button>
          {runDate ? (
            <Link to="/" className={styles.backLink}>
              بازگشت به فهرست تمرین‌ها
            </Link>
          ) : (
            <button
              type="button"
              className={styles.runBarSecondary}
              onClick={() => setDifficultyConfirmed(false)}
            >
              بازگشت به انتخاب سطح
            </button>
          )}
        </div>
      </main>
    )
  }
  if (engine === null) {
    return (
      <main className="app-shell">
        <p className={styles.runLoading} data-testid="engine-loading" role="status">
          در حال آماده‌سازی بازی…
        </p>
      </main>
    )
  }

  // بازی دارای بانک متن تا خواندن حافظهٔ همین دور و همین سطح منتظر می‌ماند —
  // نسخهٔ کهنه هرگز به جلسهٔ تازه نمی‌رسد
  const needsRecentTexts = RECENT_CONTENT_EXERCISE_IDS[meta.id] !== undefined
  const recentReady =
    recentStimuli !== null && recentStimuli.round === sessionRound && recentStimuli.difficulty === difficulty
  if (needsRecentTexts && !recentReady) {
    return (
      <main className="app-shell">
        <p className={styles.runLoading} data-testid="recent-loading">
          در حال آماده‌سازی…
        </p>
      </main>
    )
  }
  const recentTexts = needsRecentTexts ? (recentStimuli?.texts ?? []) : undefined
  const configOptions =
    customStages !== null && recentTexts !== undefined
      ? { stageCount: customStages, recentTexts }
      : customStages !== null
        ? { stageCount: customStages }
        : recentTexts !== undefined
          ? { recentTexts }
          : undefined

  // نوار زنجیرهٔ برنامه — پس از پایان جلسهٔ کامل در صفحهٔ نتایج
  const runExtraActions =
    runDate && runNext !== null
      ? runNext.item
        ? (
            <RunNextBar
              nextName={catalogById(runNext.item.exerciseId)?.nameFa ?? runNext.item.exerciseId}
              onGo={() => goNextExercise(runNext.item as TrainingPlanItem)}
              onStop={leaveRun}
            />
          )
        : (
            <RunCompleteCard summary={runSummary} onBack={() => void navigate('/program')} />
          )
      : undefined

  return (
    <main className="app-shell">
      <GameShell
        key={sessionRound}
        registered={engine}
        config={buildExerciseConfig(engine.createConfig, meta.id, difficulty, configOptions)}
        deps={appData}
        renderTrial={(ctx) => renderTrial?.(ctx) ?? null}
        autoStart={runDate !== null}
        onSessionFinished={runDate ? handleSessionFinished : undefined}
        extraActions={runExtraActions}
        onExit={() => {
          if (runDate) {
            // خروج از زنجیره — اجرا بسته می‌شود و به برنامه برمی‌گردیم
            leaveRun()
            return
          }
          // بازگشت به انتخاب سطح؛ round جدید جلسه تازه و progress تازه
          setDifficultyConfirmed(false)
          setSessionRound((r) => r + 1)
          setProgressRefreshKey((k) => k + 1)
          void navigate(`/play/${exerciseId}`, { replace: true })
        }}
      />
    </main>
  )
}

/** نوار «تمرین بعدی» در صفحهٔ نتایج — شمارش خودکار با دکمه‌های کنترل */
function RunNextBar({
  nextName,
  onGo,
  onStop,
  autoSeconds = 8,
}: {
  nextName: string
  onGo: () => void
  onStop: () => void
  autoSeconds?: number
}) {
  const [seconds, setSeconds] = useState(autoSeconds)
  // شمارش در تب مخفی فریز می‌شود: تمرین بعدیِ زنجیره نباید در پس‌زمینه
  // خودکار mount شود (جلسه با omission خالص تکمیل و تاریخچه آلوده می‌شد)
  const [visibilityTick, bumpVisibilityTick] = useReducer((x: number) => x + 1, 0)
  useEffect(() => {
    const onVisibility = () => bumpVisibilityTick()
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])
  useEffect(() => {
    if (seconds <= 0) {
      // آغاز خودکار فقط در تب نمایان — با بازگشت کاربر، تغییر visibilityTick
      // این افکت را دوباره ارزیابی می‌کند
      if (!document.hidden) onGo()
      return
    }
    const timer = window.setTimeout(() => setSeconds((s) => (document.hidden ? s : s - 1)), 1000)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds, visibilityTick])

  return (
    <div className={styles.runBar} data-testid="program-run-next">
      <span className={styles.runBarText}>
        {PROGRAM_TEXTS_FA.runNextExercise(nextName)} · {toFaDigits(seconds)}
      </span>
      <div className={styles.runBarButtons}>
        <button type="button" className={styles.runBarPrimary} onClick={onGo}>
          {PROGRAM_TEXTS_FA.runGoNow}
        </button>
        <button type="button" className={styles.runBarSecondary} onClick={onStop}>
          {PROGRAM_TEXTS_FA.runStop}
        </button>
      </div>
    </div>
  )
}

/** کارت پایان برنامه — خلاصهٔ تحلیلی کل زنجیره و بازگشت خودکار */
function RunCompleteCard({
  summary,
  onBack,
  autoSeconds = 6,
}: {
  summary: ProgramRunSummary | null
  onBack: () => void
  autoSeconds?: number
}) {
  const [seconds, setSeconds] = useState(autoSeconds)
  // همان قید RunNextBar: بازگشت خودکار فقط در تب نمایان (فریز در پس‌زمینه)
  const [visibilityTick, bumpVisibilityTick] = useReducer((x: number) => x + 1, 0)
  useEffect(() => {
    const onVisibility = () => bumpVisibilityTick()
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])
  useEffect(() => {
    if (seconds <= 0) {
      if (!document.hidden) onBack()
      return
    }
    const timer = window.setTimeout(() => setSeconds((s) => (document.hidden ? s : s - 1)), 1000)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds, visibilityTick])

  return (
    <div className={styles.runBar} data-testid="program-run-complete">
      <span className={styles.runBarDone}>{PROGRAM_TEXTS_FA.runCompleteTitle}</span>
      {summary ? (
        <span className={styles.runBarText}>
          {PROGRAM_TEXTS_FA.runTotalTime}: {formatDuration(summary.wallDurationMs ?? 0)}
          {' · '}
          {PROGRAM_TEXTS_FA.runSessions}: {toFaDigits(summary.completedSessions)}
          {summary.meanAccuracy !== null
            ? ` · ${PROGRAM_TEXTS_FA.runMeanAccuracy}: ${toFaDigits(summary.meanAccuracy)}٪`
            : ''}
        </span>
      ) : null}
      <div className={styles.runBarButtons}>
        <button type="button" className={styles.runBarPrimary} onClick={onBack}>
          {PROGRAM_TEXTS_FA.runBackToProgram} ({toFaDigits(seconds)})
        </button>
      </div>
    </div>
  )
}
