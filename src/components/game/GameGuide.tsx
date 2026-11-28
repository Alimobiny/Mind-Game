import { useEffect, useReducer, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { toFaDigits } from '../../utils/format'
import { e2e } from '../../utils/e2e'
import styles from './GameGuide.module.css'

/**
 * راهنمای بصری بازی — پخش‌کنندهٔ صحنه‌های کوچک با زیرنویس فارسی.
 *
 * هر بازی راهنمای خودش را به‌صورت فهرستی از قدم‌ها می‌دهد: یک صحنهٔ ثابت
 * (با ظاهر واقعی همان بازی) و یک جملهٔ توضیح. قدم‌ها خودکار و پی‌درپی
 * پخش و تکرار می‌شوند تا کاربر ببیند بازی «این‌طور» است — متنِ دستورالعمل
 * به‌تنهایی کافی نبود (نشست ۱۷: «توضیح‌ها ناگویا بود»).
 *
 * قراردادها:
 *  - نخستین پخش کامل (یا نخستین دستکاریِ کاربر) یک‌بار onFirstPlaybackEnd
 *    را صدا می‌زند — شمارش شروع خودکارِ حالت زنجیره تا آن‌جا منتظر می‌ماند؛
 *  - در تب مخفی تایمر پخش می‌ایستد و با بازگشت ادامه می‌یابد؛
 *  - با تنظیم «کاهش حرکت» سیستم، پخش خودکار خاموش و قدم‌ها دستی است.
 */
export interface GuideStep {
  /** زیرنویس این قدم — یک جملهٔ کوتاه به زبان ساده */
  readonly caption: string
  /** مدت نمایش این قدم در پخش خودکار (ms) */
  readonly ms: number
  /** صحنهٔ این قدم — ظاهر واقعی بازی با کلاس‌های CSS همان بازی */
  readonly scene: ReactNode
}

/** props اختیاریِ میزبان — هر کامپوننت راهنما فقط همین را از بیرون می‌گیرد */
export interface GuideHandleProps {
  /**
   * یک‌بار پس از پایان نخستین پخش کامل یا نخستین دستکاری — میزبان
   * (GameGuideHost → GameShell) شمارش شروع خودکار را تا این‌جا نگه می‌دارد
   */
  onFirstPlaybackEnd?: () => void
}

export interface GameGuideProps extends GuideHandleProps {
  readonly steps: readonly GuideStep[]
}

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function GameGuide({ steps, onFirstPlaybackEnd }: GameGuideProps) {
  const count = steps.length
  const autoplay = count > 1 && !prefersReducedMotion()
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(autoplay)

  const notifiedRef = useRef(false)
  const onEndRef = useRef(onFirstPlaybackEnd)
  onEndRef.current = onFirstPlaybackEnd
  const notifyOnce = () => {
    if (notifiedRef.current) return
    notifiedRef.current = true
    onEndRef.current?.()
  }

  // تغییر visibility باید افکت پخش را دوباره ارزیابی کند — تایمرِ متوقف‌شده
  // در تب مخفی با بازگشت کاربر از نو زمان‌بندی می‌شود
  const [visibilityTick, bumpVisibilityTick] = useReducer((x: number) => x + 1, 0)
  useEffect(() => {
    const onVisibility = () => bumpVisibilityTick()
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  // پخش خودکار: هر قدم به‌مدت خودش، سپس قدم بعد؛ بعد از آخرین قدم از نو
  useEffect(() => {
    if (!playing || !autoplay || document.hidden) return
    const step = steps[index]
    if (step === undefined) return
    const timer = window.setTimeout(() => {
      if (document.hidden) return
      if (index + 1 >= count) {
        notifyOnce()
        setIndex(0)
      } else {
        setIndex(index + 1)
      }
    }, step.ms)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, autoplay, index, count, visibilityTick])

  // راهنمای تک‌قدمی یا بدون پخش خودکار (کاهش حرکت): «تمام‌شده» است
  useEffect(() => {
    if (!autoplay) notifyOnce()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggle = () => {
    if (playing) {
      notifyOnce()
      setPlaying(false)
    } else {
      setPlaying(true)
    }
  }

  /** قدم بعد (دستی) — پخش خودکار متوقف می‌شود؛ بعد از آخر، از نو */
  const next = () => {
    notifyOnce()
    setPlaying(false)
    setIndex((i) => (i + 1) % count)
  }

  if (count === 0) return null
  const step = steps[index] ?? steps[0]
  if (step === undefined) return null

  return (
    <div
      className={styles.guide}
      data-testid="game-guide"
      data-step={e2e(index)}
      data-steps={e2e(count)}
    >
      <div className={styles.head}>
        <span className={styles.title}>بازی این‌طور است</span>
        <span className={styles.counter}>
          {toFaDigits(index + 1)} از {toFaDigits(count)}
        </span>
      </div>
      {/* هر قدم: صحنه و زیرنویس تازه نصب می‌شوند (انیمیشن ورود بازپخش شود).
          کلیدها باید بین خواهر-برادرها یکتا باشند: با کلیدِ یکسان برای صحنه
          و زیرنویس، React صحنهٔ قدیمی را حذف نمی‌کرد و صحنه‌ها روی‌هم
          انباشته می‌شدند (باگ رأس‌شدهٔ نشست ۱۷؛ نگهبان: GameGuide.test) */}
      <div className={styles.scene} key={`scene-${index}`} data-testid="guide-scene">
        {step.scene}
      </div>
      <p className={styles.caption} key={`caption-${index}`} data-testid="guide-caption">
        {step.caption}
      </p>
      <div className={styles.controls}>
        <div className={styles.dots} aria-hidden="true">
          {steps.map((_, i) => (
            <span key={i} className={`${styles.dot} ${i === index ? styles.dotActive : ''}`} />
          ))}
        </div>
        <div className={styles.buttons}>
          <button type="button" className={styles.button} onClick={toggle} data-testid="guide-toggle">
            {playing ? 'توقف' : 'پخش'}
          </button>
          <button type="button" className={styles.button} onClick={next} data-testid="guide-next">
            قدم بعد
          </button>
        </div>
      </div>
    </div>
  )
}
