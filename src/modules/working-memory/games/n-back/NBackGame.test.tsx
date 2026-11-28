import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { makeGameCtx } from '../../../../components/game/gameTestCtx'
import type { RecordedTrial } from '../../../../core/types'
import { NBackGame } from './NBackGame'
import type { NBackTrial } from './engine'

/**
 * ان-بک تکی در سطح کامپوننت — قرارداد ریتم ثابت (نشست ۱۷): فشردن «تطبیق»
 * پاسخ را ثبت می‌کند ولی گام بعدی را زودتر نمی‌آورد؛ دکمه تا پایان گام
 * قفل و «ثبت شد» است؛ پایان گام تایمری است.
 */

function makeTrial(index = 0, overrides: Partial<NBackTrial> = {}): NBackTrial {
  return {
    trialIndex: index,
    letter: 'ب',
    n: 1,
    isTarget: true,
    stimulusMs: 1000,
    interStimulusMs: 2000,
    responseWindowMs: 3000,
    totalTrials: 38,
    ...overrides,
  }
}

/** زمانِ باقی‌ماندهٔ قابل کنترل — همان قرارداد ctx.timeRemainingMs */
function setup(trial = makeTrial()) {
  const clock = { remaining: 3000 }
  const h = makeGameCtx(trial, { timeRemainingMs: () => clock.remaining })
  return { h, clock }
}

/** flush میکروتسک‌های submit */
const settle = () =>
  act(async () => {
    await Promise.resolve()
  })

/** پیشبرد تایمرها؛ async تا میکروتسکِ submit/advance (پایان پنجره) هم شسته شود */
const step = (ms: number) =>
  act(async () => {
    vi.advanceTimersByTime(ms)
    await Promise.resolve()
  })

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('NBackGame — فشردن تطبیق گام بعدی را زودتر نمی‌آورد', () => {
  it('پاسخ فوراً ثبت می‌شود، دکمه قفل می‌شود، و پیشروی فقط در پایان پنجرهٔ پاسخ', async () => {
    const { h } = setup()
    render(<NBackGame ctx={h.ctx} />)
    const button = screen.getByTestId('nback-match')
    expect(button).toHaveTextContent('تطبیق')
    expect(button).toBeEnabled()

    fireEvent.click(button)
    await settle()

    // پاسخ ثبت شد — ولی هنوز پیشروی نیست (پیش‌تر همین‌جا حرف بعدی می‌آمد)
    expect(h.submits).toEqual(['match'])
    expect(h.advances).toBe(0)
    // واکنش دیداری: «ثبت شد» + قفل تا گام بعد
    expect(button).toHaveTextContent('ثبت شد')
    expect(button).toBeDisabled()

    // فشردن دوباره در همان گام بی‌اثر
    fireEvent.click(button)
    await settle()
    expect(h.submits).toHaveLength(1)

    // تا پایان پنجره چیزی عوض نمی‌شود؛ در پایان، پیشروی
    await step(2000)
    expect(h.advances).toBe(0)
    await step(1000)
    expect(h.advances).toBe(1)
  })

  it('حرف تا پایان نمایشش روی صفحه می‌ماند و بعدش فاصلهٔ خالی است', async () => {
    const { h } = setup()
    render(<NBackGame ctx={h.ctx} />)
    fireEvent.click(screen.getByTestId('nback-match'))
    await settle()

    // ۹۰۰ms بعد: هنوز داخل نمایش — حرف رفته نیست (پیش‌تر با فشردن می‌رفت)
    await step(900)
    expect(screen.getByTestId('nback-letter').textContent).toBe('ب')
    await step(100)
    expect(screen.getByTestId('nback-letter').textContent).toBe('+')
    expect(h.advances).toBe(0)
  })

  it('بدون فشردن: پایان پنجره بی‌پاسخ را ثبت و جلو می‌رود', async () => {
    const { h } = setup()
    render(<NBackGame ctx={h.ctx} />)
    await step(3000)
    expect(h.submits).toEqual([null])
    expect(h.advances).toBe(1)
  })

  it('ردِ ذخیره (persist_failed): قفل دکمه باز می‌شود', async () => {
    const { h } = setup()
    h.respond = () => ({ accepted: false, reason: 'persist_failed' })
    render(<NBackGame ctx={h.ctx} />)
    const button = screen.getByTestId('nback-match')

    fireEvent.click(button)
    await settle()

    expect(h.submits).toEqual(['match'])
    expect(button).toBeEnabled()
    expect(button).toHaveTextContent('تطبیق')
    await step(5000)
    expect(h.advances).toBe(0)
  })

  it('آخرین پاسخ جلسه: پیشروی برای گام بعدی زده نمی‌شود', async () => {
    const { h } = setup()
    h.respond = () => ({
      accepted: true,
      record: { trialIndex: 0 } as RecordedTrial,
      sessionCompleted: true,
    })
    render(<NBackGame ctx={h.ctx} />)
    fireEvent.click(screen.getByTestId('nback-match'))
    await settle()
    await step(5000)
    expect(h.advances).toBe(0)
  })

  it('بازنصب پس از مکث با پاسخِ ثبت‌شده: پیشروی فوری، بدون ثبت دوباره', () => {
    const trial = makeTrial()
    const { h } = setup(trial)
    h.lastOutcome = { trialIndex: trial.trialIndex } as RecordedTrial
    render(<NBackGame ctx={h.ctx} />)
    expect(h.advances).toBe(1)
    expect(h.submits).toHaveLength(0)
  })

  it('نقطه‌های پیشرفت از شمار واقعی گام‌هاست، نه ثابتِ موتور', () => {
    const { h } = setup(makeTrial(0, { totalTrials: 38 }))
    render(<NBackGame ctx={h.ctx} />)
    expect(screen.getByTestId('nback-progress').children).toHaveLength(38)
  })
})
