import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { AUTO_START_MIN_SECONDS, autoStartSecondsFor } from './auto-start'
import { useAutoStartCountdown } from './useAutoStart'

/**
 * شمارش شروع خودکار در سطح هوک — با تایمر ساختگی و ctx مستقیم؛ یکپارچگی
 * UI (دکمه، صفحهٔ دستورالعمل) در GameShell.test پوشش دارد.
 */

function setHidden(value: boolean) {
  Object.defineProperty(document, 'hidden', { value, configurable: true })
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  setHidden(false)
  vi.useRealTimers()
})

function setup(overrides: Partial<Parameters<typeof useAutoStartCountdown>[0]> = {}) {
  const onElapsed = vi.fn()
  const hook = renderHook(
    (props: Partial<Parameters<typeof useAutoStartCountdown>[0]>) =>
      useAutoStartCountdown({
        autoStart: true,
        phase: 'READY',
        waiting: false,
        wordCount: 60,
        onElapsed,
        ...props,
      }),
    { initialProps: overrides },
  )
  return { onElapsed, ...hook }
}

/** یک تیکِ ثانیه — هر تیک در act جدا (رندر تایمرِ تیک بعدی بعد از flush) */
const tick = () =>
  act(() => {
    vi.advanceTimersByTime(1000)
  })

describe('useAutoStartCountdown — شمارش تطبیقی حالت زنجیره', () => {
  it('مدت از طول متن می‌آید، هر ثانیه یکی کم می‌شود و در صفر onElapsed می‌زند', () => {
    const { result, onElapsed } = setup()
    const start = autoStartSecondsFor(60)
    expect(start).toBe(30)
    expect(result.current.seconds).toBe(30)

    tick()
    expect(result.current.seconds).toBe(29)

    // تا ثانیهٔ آخر — رسیدن به صفر همان لحظه پایان شمارش است (بدون نمایش ۰)
    for (let i = 0; i < 28; i += 1) tick()
    expect(result.current.seconds).toBe(1)
    expect(onElapsed).not.toHaveBeenCalled()

    tick()
    expect(result.current.seconds).toBeNull()
    expect(onElapsed).toHaveBeenCalledTimes(1)
  })

  it('متن کوتاه به کف ۱۵ ثانیه می‌چسبد — نه ۵ ثانیهٔ قبلی', () => {
    const { result } = setup({ wordCount: 7 })
    expect(result.current.seconds).toBe(AUTO_START_MIN_SECONDS)
  })

  it('بدون autoStart هیچ شمارشی نیست', () => {
    const { result } = setup({ autoStart: false })
    expect(result.current.seconds).toBeNull()
    for (let i = 0; i < 5; i += 1) tick()
    expect(result.current.seconds).toBeNull()
  })

  it('در فاز غیر از READY شمارش آغاز نمی‌شود', () => {
    const { result } = setup({ phase: 'ACTIVE' })
    expect(result.current.seconds).toBeNull()
  })

  it('تا پایان راهنمای بصری منتظر می‌ماند؛ با پایان، از مقدار کامل آغاز می‌کند', () => {
    const { result, rerender, onElapsed } = setup({ waiting: true })
    expect(result.current.seconds).toBeNull()
    for (let i = 0; i < 10; i += 1) tick()
    expect(result.current.seconds).toBeNull()

    rerender({ waiting: false })
    expect(result.current.seconds).toBe(30)
    tick()
    expect(result.current.seconds).toBe(29)
    expect(onElapsed).not.toHaveBeenCalled()
  })

  it('«وقت بیشتری می‌خواهم» شمارش را لغو می‌کند و دیگر آغاز نمی‌شود', () => {
    const { result, onElapsed } = setup()
    tick()
    tick()
    tick()
    expect(result.current.seconds).toBe(27)

    act(() => result.current.cancel())
    expect(result.current.seconds).toBeNull()
    for (let i = 0; i < 60; i += 1) tick()
    expect(result.current.seconds).toBeNull()
    expect(onElapsed).not.toHaveBeenCalled()
  })

  it('در تب مخفی شمارش نمی‌رود؛ با بازگشت ادامه می‌یابد', () => {
    const { result, onElapsed } = setup()
    setHidden(true)
    for (let i = 0; i < 5; i += 1) tick()
    expect(result.current.seconds).toBe(30)

    setHidden(false)
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    tick()
    expect(result.current.seconds).toBe(29)
    expect(onElapsed).not.toHaveBeenCalled()
  })
})
