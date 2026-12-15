import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  accuracySparklinePath,
  loadDashboard,
  loadProgressForExercises,
} from '../analytics/dashboard'
import type { AdaptiveDifficultyResult, DashboardTotals, ExerciseProgress } from '../analytics/dashboard'
import { COGNITIVE_DOMAINS } from '../core/types'
import type { SessionRecord } from '../core/types'
import type { ProgramRunRecord } from '../core/program/types'
import { summarizeRun } from '../core/program/run-chain'
import { describeStreakFa } from '../core/difficulty/adaptive-difficulty'
import {
  createBackup,
  downloadBackupFile,
  restoreBackup,
  validateBackup,
} from '../data/export-import'
import { getAppData, subscribeToAppDataChanges } from '../data/app-data'
import { catalogById, listCatalog } from '../modules/catalog'
import { DOMAIN_LABELS_FA } from '../i18n/fa'
import { APP_TEXTS_FA } from '../i18n/fa'
import { TypeGlyph } from '../components/icons/TypeGlyphs'
import { formatDate, formatDateTime, formatDuration, toFaDigits } from '../utils/format'
import styles from './reports.module.css'

interface ReportsData {
  totals: DashboardTotals
  recent: readonly SessionRecord[]
  byExercise: readonly ExerciseProgress[]
  progress: Record<string, AdaptiveDifficultyResult>
  /** اجراهای زنجیرهٔ برنامه — قدیمی → جدید */
  runs: readonly ProgramRunRecord[]
  /** همهٔ جلسه‌ها (شامل قطع‌شده) برای خلاصهٔ هر اجرا */
  allSessions: readonly SessionRecord[]
}

export function ReportsPage() {
  const [data, setData] = useState<ReportsData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [backupMessage, setBackupMessage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    void getAppData()
      .then(async (appData) => {
        // یک خواندن کامل جلسات که به هر سه تجمیع می‌رسد (قبلاً ۳ خواندن
        // موازیِ تکراری بود — با صدها جلسه محسوس)
        const [runs, allSessions] = await Promise.all([
          appData.runs.listAll(),
          appData.sessions.listRecent(Number.MAX_SAFE_INTEGER),
        ])
        const dashboard = await loadDashboard(allSessions)
        const progress = await loadProgressForExercises(
          allSessions,
          listCatalog().map((m) => m.id),
        )
        return { ...dashboard, progress, runs, allSessions }
      })
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch(() => {
        if (!cancelled) setError('خواندن گزارش‌ها ناموفق بود.')
      })
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  // تازه‌سازی خودکار با هر تغییر داده (پایان جلسه/اجرای برنامه) — پنل
  // تاریخچهٔ اجراها بدون بازدید مجدد صفحه به‌روز می‌ماند
  useEffect(() => subscribeToAppDataChanges(() => setReloadKey((k) => k + 1)), [])

  const handleExport = async () => {
    setBackupMessage(null)
    try {
      const appData = await getAppData()
      const backup = await createBackup(appData.sessions, appData.trialEvents, appData.runs)
      downloadBackupFile(backup)
      setBackupMessage(
        `پشتیبان ساخته شد: ${toFaDigits(backup.sessions.length)} جلسه و ${toFaDigits(backup.trialEvents.length)} رویداد.`,
      )
    } catch {
      setBackupMessage('ساخت فایل پشتیبان ناموفق بود.')
    }
  }

  const handleImportFile = async (file: File) => {
    setBackupMessage(null)
    try {
      const text = await file.text()
      const backup = validateBackup(JSON.parse(text))
      const appData = await getAppData()
      const result = await restoreBackup(backup, appData.sessions, appData.trialEvents, appData.runs)
      setBackupMessage(
        `بازیابی شد: ${toFaDigits(result.sessionsImported)} جلسه و ${toFaDigits(result.trialEventsImported)} رویداد (ادغام بدون حذف).`,
      )
      setReloadKey((k) => k + 1)
    } catch (e) {
      // خطای JSON خراب پیام انگلیسی SyntaxError دارد؛ پیام فارسی واضح بده
      setBackupMessage(
        e instanceof SyntaxError
          ? 'فایل پشتیبان JSON معتبر نیست — فایل خراب یا ناقص است.'
          : e instanceof Error
            ? e.message
            : 'بازیابی فایل ناموفق بود.',
      )
    }
  }

  return (
    <main className="app-shell">
      <header className={styles.header}>
        <h1>{APP_TEXTS_FA.reports}</h1>
        <Link to="/" className={styles.backLink}>
          {APP_TEXTS_FA.home}
        </Link>
      </header>

      {error ? <p className={styles.empty}>{error}</p> : null}

      {/* پشتیبان‌گیری و بازیابی — داده‌ها فقط روی دستگاه شما هستند */}
      <section className={styles.backupSection} aria-label="پشتیبان‌گیری داده‌ها">
        <h2 className={styles.sectionTitle}>پشتیبان‌گیری داده‌ها</h2>
        <p className={styles.backupHint}>
          پیشرفت شما فقط روی همین دستگاه ذخیره می‌شود. با «خروجی پشتیبان» یک فایل JSON بگیرید و
          روی دستگاه دیگر (یا پس از تعویض مرورگر) با «بازیابی» آن را برگردانید — بازیابی
          داده‌های موجود را حذف نمی‌کند، فقط ادغام می‌کند.
        </p>
        <div className={styles.backupActions}>
          <button type="button" className={styles.backupButton} onClick={() => void handleExport()}>
            خروجی پشتیبان (JSON)
          </button>
          <button
            type="button"
            className={styles.backupButtonSecondary}
            onClick={() => fileInputRef.current?.click()}
          >
            بازیابی از فایل
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className={styles.hiddenInput}
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) void handleImportFile(file)
              e.target.value = ''
            }}
          />
        </div>
        {backupMessage ? <p className={styles.backupMessage}>{backupMessage}</p> : null}
      </section>

      {!error && data ? (
        data.totals.completedSessions === 0 ? (
          <p className={styles.empty}>
            هنوز جلسه‌ای کامل نشده است. یک تمرین را از فهرست شروع کن؛ نتیجه‌ها همین‌جا نمایش
            داده می‌شوند.
          </p>
        ) : (
          <>
            {/* ورود پلکانی کارت‌ها: کلاس سراسری stagger (global.css) */}
            <section className={`${styles.cardsGrid} stagger`} aria-label="خلاصه کلی">
              <div className={styles.card}>
                <div className={styles.cardValue}>{toFaDigits(data.totals.completedSessions)}</div>
                <div className={styles.cardLabel}>جلسه کامل‌شده</div>
              </div>
              <div className={styles.card}>
                <div className={styles.cardValue}>
                  {data.totals.accuracyPercent === null
                    ? '—'
                    : `${toFaDigits(data.totals.accuracyPercent)}٪`}
                </div>
                <div className={styles.cardLabel}>دقت کل</div>
              </div>
              <div className={styles.card}>
                <div className={styles.cardValue}>{toFaDigits(data.totals.totalTrials)}</div>
                <div className={styles.cardLabel}>مراحل تمرین‌شده</div>
              </div>
              <div className={styles.card}>
                <div className={styles.cardValue}>{formatDuration(data.totals.totalActiveMs)}</div>
                <div className={styles.cardLabel}>زمان تمرین فعال</div>
              </div>
              <div className={styles.card}>
                <div className={styles.cardValue}>
                  {toFaDigits(data.totals.activeDomains.length)} از {toFaDigits(COGNITIVE_DOMAINS.length)}
                </div>
                <div className={styles.cardLabel}>حوزه‌های فعال</div>
              </div>
              <div className={styles.card}>
                <div className={styles.cardValue}>{toFaDigits(listCatalog().length)}</div>
                <div className={styles.cardLabel}>بازی‌های موجود</div>
              </div>
            </section>

            <section aria-label="روند هر تمرین">
              <h2 className={styles.sectionTitle}>روند تمرین‌ها</h2>
              {/* ورود پلکانی ردیف‌ها: کلاس سراسری stagger (global.css) */}
              <div className="stagger">
                {data.byExercise.map((progress) => {
                  const meta = catalogById(progress.exerciseId)
                  const adaptive = data.progress[progress.exerciseId]
                  return (
                    <div
                      className={styles.exerciseRow}
                      key={progress.exerciseId}
                      data-domain={meta?.domain}
                    >
                      {meta ? (
                        <span className={styles.exerciseTile} data-type={meta.exerciseType}>
                          <TypeGlyph type={meta.exerciseType} size={20} />
                        </span>
                      ) : null}
                      <div className={styles.exerciseInfo}>
                        <span className={styles.exerciseName}>{meta?.nameFa ?? progress.exerciseId}</span>
                        <span className={styles.exerciseDomain}>
                          {meta ? DOMAIN_LABELS_FA[meta.domain] : ''}
                        </span>
                        {adaptive ? (
                          <span className={styles.exerciseAdaptive}>
                            سطح {toFaDigits(adaptive.recommendedLevel)} · {describeStreakFa(adaptive)}
                          </span>
                        ) : null}
                        {adaptive && adaptive.levelHistory.length > 0 ? (
                          <span className={styles.levelTimeline}>
                            {adaptive.levelHistory
                              .map(
                                (c) =>
                                  `${toFaDigits(c.from)}→${toFaDigits(c.to)} (${formatDate(
                                    new Date(`${c.isoDate}T12:00:00`).getTime(),
                                  )})`,
                              )
                              .join(' · ')}
                          </span>
                        ) : null}
                      </div>
                      <svg
                        className={styles.sparkline}
                        viewBox="0 0 220 48"
                        role="img"
                        aria-label={`روند دقت ${meta?.nameFa ?? ''}`}
                      >
                        <path
                          d={accuracySparklinePath(progress.accuracySeries)}
                          fill="none"
                          stroke="var(--accent, var(--color-primary))"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className={styles.exerciseStats}>
                        <span>{toFaDigits(progress.sessionCount)} جلسه</span>
                        <span>بهترین: {toFaDigits(progress.bestAccuracy)}٪</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            <section aria-label="جلسات اخیر">
              <h2 className={styles.sectionTitle}>جلسات اخیر</h2>
              <ul className={styles.sessionList}>
                {data.recent.map((session) => {
                  const meta = catalogById(session.exerciseId)
                  return (
                    <li className={styles.sessionItem} key={session.id}>
                      <span className={styles.sessionName}>{meta?.nameFa ?? session.exerciseId}</span>
                      <span className={styles.sessionMeta}>
                        {formatDateTime(session.startedAt)} · سطح {toFaDigits(session.difficulty)}
                        {session.status === 'completed' ? '' : ' · ناتمام'}
                      </span>
                      <span className={styles.sessionAccuracy}>
                        {session.summary ? `${toFaDigits(session.summary.accuracy)}٪` : '—'}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </section>

            {data.runs.length > 0 ? (
              <section aria-label="تاریخچهٔ اجراهای برنامه">
                <h2 className={styles.sectionTitle}>اجراهای برنامه</h2>
                <ul className={styles.sessionList} data-testid="run-history">
                  {[...data.runs]
                    .sort((a, b) => b.startedAt - a.startedAt)
                    .slice(0, 20)
                    .map((run) => {
                      const summary = summarizeRun(run, data.allSessions)
                      const statusLabel =
                        run.status === 'completed'
                          ? 'کامل'
                          : run.status === 'aborted'
                            ? 'نیمه‌کاره'
                            : 'در حال اجرا'
                      return (
                        <li className={styles.sessionItem} key={run.id}>
                          <span
                            className={`${styles.runStatus} ${
                              run.status === 'completed'
                                ? styles.runStatusDone
                                : run.status === 'aborted'
                                  ? styles.runStatusAborted
                                  : styles.runStatusLive
                            }`}
                          >
                            {statusLabel}
                          </span>
                          <span className={styles.sessionMeta}>
                            {formatDate(new Date(`${run.date}T12:00:00`).getTime())} ·{' '}
                            {toFaDigits(summary.completedSessions)} جلسهٔ کامل
                            {summary.abortedSessions > 0
                              ? ` · ${toFaDigits(summary.abortedSessions)} قطع‌شده`
                              : ''}
                            {summary.activeMs > 0 ? ` · فعال ${formatDuration(summary.activeMs)}` : ''}
                          </span>
                          <span className={styles.sessionAccuracy}>
                            {summary.meanAccuracy === null ? '—' : `${toFaDigits(summary.meanAccuracy)}٪`}
                          </span>
                        </li>
                      )
                    })}
                </ul>
              </section>
            ) : null}

            <p className={styles.disclaimer}>{APP_TEXTS_FA.disclaimer}</p>
          </>
        )
      ) : !error ? (
        <p className={styles.empty}>در حال خواندن داده‌ها…</p>
      ) : null}
    </main>
  )
}
