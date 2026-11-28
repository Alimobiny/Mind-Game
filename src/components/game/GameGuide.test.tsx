import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { GameGuide } from './GameGuide'
import type { GuideStep } from './GameGuide'

/**
 * پخش‌کنندهٔ راهنمای بصری در سطح کامپوننت — قدم‌ها، حلقه، پایان نخستین
 * پخش، توقف/قدم بعد، و حالت کاهش حرکت. کلیک‌ها با fireEvent (بدون تایمرِ
 * userEvent) چون تایمرها ساختگی‌اند.
 */

const STEPS: readonly GuideStep[] = [
  { caption: 'قدم یک', ms: 1000, scene: <b>صحنهٔ یک</b> },
  { caption: 'قدم دو', ms: 1000, scene: <b>صحنهٔ دو</b> },
  { caption: 'قدم سه', ms: 1000, scene: <b>صحنهٔ سه</b> },
]

const caption = () => screen.getByTestId('guide-caption').textContent

/** یک قدمِ پخش خودکار — هر تیک در act جدا (رندرِ تیک بعدی بعد از flush) */
const playStep = () =>
  act(() => {
    vi.advanceTimersByTime(1000)
  })

afterEach(() => {
  vi.useRealTimers()
})

describe('GameGuide — پخش‌کنندهٔ راهنما', () => {
  it('قدم‌ها خودکار پخش و بعد از آخری از نو تکرار می‌شوند؛ پایان نخستین پخش یک‌بار گزارش می‌شود', () => {
    vi.useFakeTimers()
    const onFirstPlaybackEnd = vi.fn()
    render(<GameGuide steps={STEPS} onFirstPlaybackEnd={onFirstPlaybackEnd} />)

    expect(caption()).toBe('قدم یک')
    expect(screen.getByText('صحنهٔ یک')).toBeInTheDocument()
    expect(screen.getByTestId('game-guide')).toHaveAttribute('data-step', '0')
    expect(onFirstPlaybackEnd).not.toHaveBeenCalled()

    playStep()
    expect(caption()).toBe('قدم دو')
    expect(screen.getByText('صحنهٔ دو')).toBeInTheDocument()

    playStep()
    expect(caption()).toBe('قدم سه')

    // پایان نخستین پخش کامل → گزارش یک‌بار + بازگشت به قدم یک
    playStep()
    expect(onFirstPlaybackEnd).toHaveBeenCalledTimes(1)
    expect(caption()).toBe('قدم یک')

    // دور دوم: گزارش تکرار نمی‌شود
    playStep()
    playStep()
    playStep()
    expect(onFirstPlaybackEnd).toHaveBeenCalledTimes(1)
    expect(caption()).toBe('قدم یک')
  })

  it('در هر لحظه دقیقاً یک صحنه و یک زیرنویس هست — قدم‌ها روی‌هم انباشته نمی‌شوند', () => {
    vi.useFakeTimers()
    // با کلیدهای یکسان برای صحنه و زیرنویس، React صحنهٔ قدیمی را حذف نمی‌کرد و
    // همهٔ صحنه‌ها روی‌هم چیده می‌شدند (باگ رأس‌شده: همهٔ تست‌ها سبز بودند چون
    // هیچ‌کدام شمار صحنه را نمی‌سنجید). هشدار کلید تکراری هم نباید چاپ شود.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    render(<GameGuide steps={STEPS} />)
    const expectSingle = (expectedStep: number) => {
      const guide = screen.getByTestId('game-guide')
      expect(screen.getAllByTestId('guide-scene')).toHaveLength(1)
      expect(screen.getAllByTestId('guide-caption')).toHaveLength(1)
      // ساختار ثابت: سربرگ، صحنه، زیرنویس، کنترل‌ها
      expect(guide.children).toHaveLength(4)
      expect(guide.getAttribute('data-step')).toBe(String(expectedStep))
    }
    expectSingle(0)
    for (let step = 1; step < STEPS.length; step += 1) {
      fireEvent.click(screen.getByTestId('guide-next'))
      expectSingle(step)
    }
    // قدم بعد از آخر → بازگشت به قدم یک، همچنان یک صحنه
    fireEvent.click(screen.getByTestId('guide-next'))
    expectSingle(0)
    // پخش خودکار هم انباشته نمی‌کند
    fireEvent.click(screen.getByTestId('guide-toggle'))
    playStep()
    expectSingle(1)
    playStep()
    expectSingle(2)
    playStep()
    expectSingle(0)
    expect(consoleError.mock.calls.some((call) => String(call[0]).includes('same key'))).toBe(false)
    consoleError.mockRestore()
  })

  it('«توقف» پخش را نگه می‌دارد و «قدم بعد» دستی جلو می‌برد', () => {
    vi.useFakeTimers()
    const onFirstPlaybackEnd = vi.fn()
    render(<GameGuide steps={STEPS} onFirstPlaybackEnd={onFirstPlaybackEnd} />)

    fireEvent.click(screen.getByTestId('guide-toggle'))
    expect(screen.getByTestId('guide-toggle').textContent).toBe('پخش')
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(caption()).toBe('قدم یک')
    // نخستین دستکاریِ کاربر هم «پایان انتظار» گزارش می‌شود
    expect(onFirstPlaybackEnd).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByTestId('guide-next'))
    expect(caption()).toBe('قدم دو')
    fireEvent.click(screen.getByTestId('guide-next'))
    fireEvent.click(screen.getByTestId('guide-next'))
    // بعد از آخرین قدم از نو
    expect(caption()).toBe('قدم یک')
    expect(onFirstPlaybackEnd).toHaveBeenCalledTimes(1)
  })

  it('«پخش» دوباره پخش خودکار را روشن می‌کند', () => {
    vi.useFakeTimers()
    render(<GameGuide steps={STEPS} />)
    fireEvent.click(screen.getByTestId('guide-toggle'))
    fireEvent.click(screen.getByTestId('guide-next'))
    expect(caption()).toBe('قدم دو')

    fireEvent.click(screen.getByTestId('guide-toggle'))
    expect(screen.getByTestId('guide-toggle').textContent).toBe('توقف')
    playStep()
    expect(caption()).toBe('قدم سه')
  })

  it('در تب مخفی قدم عوض نمی‌شود', () => {
    vi.useFakeTimers()
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    try {
      render(<GameGuide steps={STEPS} />)
      act(() => {
        vi.advanceTimersByTime(5000)
      })
      expect(caption()).toBe('قدم یک')
    } finally {
      Object.defineProperty(document, 'hidden', { value: false, configurable: true })
    }
  })

  it('با تنظیم کاهش حرکت: پخش خودکار خاموش و پایان انتظار فوری گزارش می‌شود', () => {
    vi.useFakeTimers()
    const original = window.matchMedia
    window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia
    try {
      const onFirstPlaybackEnd = vi.fn()
      render(<GameGuide steps={STEPS} onFirstPlaybackEnd={onFirstPlaybackEnd} />)
      expect(screen.getByTestId('guide-toggle').textContent).toBe('پخش')
      expect(onFirstPlaybackEnd).toHaveBeenCalledTimes(1)
      act(() => {
        vi.advanceTimersByTime(5000)
      })
      expect(caption()).toBe('قدم یک')
    } finally {
      window.matchMedia = original
    }
  })

  it('راهنمای تک‌قدمی پخش خودکار ندارد و همین حالا «تمام‌شده» است', () => {
    vi.useFakeTimers()
    const onFirstPlaybackEnd = vi.fn()
    render(<GameGuide steps={[STEPS[0] as GuideStep]} onFirstPlaybackEnd={onFirstPlaybackEnd} />)
    expect(onFirstPlaybackEnd).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('guide-toggle').textContent).toBe('پخش')
  })

  it('بدون قدم چیزی رندر نمی‌کند', () => {
    const { container } = render(<GameGuide steps={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
