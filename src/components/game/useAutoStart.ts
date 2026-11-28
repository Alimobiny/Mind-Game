import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { autoStartSecondsFor } from './auto-start'

/**
 * شمارش شروع خودکارِ حالت زنجیرهٔ برنامهٔ روزانه — روی دکمهٔ شروع نمایش
 * داده می‌شود و در صفر، شمارش معکوسِ خود بازی را آغاز می‌کند.
 *
 * قراردادها (نشست ۱۷):
 *  - مدت از طول متن دستورالعمل حساب می‌شود (autoStartSecondsFor) — پیش‌تر
 *    ثابت ۵ ثانیه بود و فرصت خواندن نمی‌داد؛
 *  - تا پایان نخستین پخشِ راهنمای بصری شمارش آغاز نمی‌شود (waiting) —
 *    کاربر مشغول تماشای راهنماست؛
 *  - «وقت بیشتری می‌خواهم» شمارش را برای همیشه لغو می‌کند (cancel)؛ شروع
 *    بعداً فقط با دکمهٔ شروع؛
 *  - در تب مخفی شمارش نمی‌رود (جلسه در پس‌زمینه ACTIVE نمی‌شود).
 */
export interface AutoStartOptions {
  /** حالت زنجیرهٔ برنامهٔ روزانه — false یعنی شروع فقط با دکمه */
  readonly autoStart: boolean
  /** فاز فعلی جلسه — شمارش فقط در READY معنا دارد */
  readonly phase: string
  /** راهنمای بصری هنوز نخستین پخشش تمام نشده — شمارش منتظر می‌ماند */
  readonly waiting: boolean
  /** شمار واژه‌های دستورالعمل — مبنای مدت تطبیقی */
  readonly wordCount: number
  /** پایان شمارش → آغاز شمارش معکوس بازی */
  readonly onElapsed: () => void
}

export interface AutoStartCountdown {
  /** ثانیهٔ باقی‌مانده یا null (شمارش نیست) */
  readonly seconds: number | null
  /** لغو شمارش — «وقت بیشتری می‌خواهم» */
  readonly cancel: () => void
}

export function useAutoStartCountdown({
  autoStart,
  phase,
  waiting,
  wordCount,
  onElapsed,
}: AutoStartOptions): AutoStartCountdown {
  const [seconds, setSeconds] = useState<number | null>(null)
  const [cancelled, setCancelled] = useState(false)
  const onElapsedRef = useRef(onElapsed)
  onElapsedRef.current = onElapsed

  // تغییر visibility باید افکت «تیک» را دوباره ارزیابی کند — بازگشت کاربر
  // به تب، شمارشِ متوقف‌شده در حالت مخفی را ادامه می‌دهد
  const [visibilityTick, bumpVisibilityTick] = useReducer((x: number) => x + 1, 0)
  useEffect(() => {
    const onVisibility = () => bumpVisibilityTick()
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  // آغاز شمارش: فقط در READY، بدون لغو، و پس از پایان راهنما
  useEffect(() => {
    if (!autoStart || phase !== 'READY') return
    if (cancelled) {
      setSeconds(null)
      return
    }
    if (waiting) return
    setSeconds((current) => current ?? autoStartSecondsFor(wordCount))
  }, [autoStart, phase, cancelled, waiting, wordCount])

  useEffect(() => {
    if (seconds === null || phase !== 'READY') return
    if (seconds <= 0) {
      // آغاز خودکار فقط در تب نمایان — جلسه در پس‌زمینه ACTIVE نمی‌شود
      if (document.hidden) return
      setSeconds(null)
      onElapsedRef.current()
      return
    }
    const timer = window.setTimeout(
      () => setSeconds((s) => (s === null || document.hidden ? s : s - 1)),
      1000,
    )
    return () => window.clearTimeout(timer)
  }, [seconds, phase, visibilityTick])

  const cancel = useCallback(() => setCancelled(true), [])
  return { seconds, cancel }
}
