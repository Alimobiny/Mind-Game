import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { makeGameCtx } from '../../../../components/game/gameTestCtx'
import { resetSharedSpeech } from '../../../verbal-auditory/audio/speech'
import { DualNBackGame } from './DualNBackGame'
import type { DualNBackTrial } from './engine'

/**
 * ان-بک دوگانه در سطح کامپوننت (نشست ۱۷): واکنش دیداری دکمه‌ها، submit
 * یک‌تایی در پایان پنجره، و پله‌های صدای گونهٔ شنیداری.
 */

function makeTrial(overrides: Partial<DualNBackTrial> = {}): DualNBackTrial {
  return {
    trialIndex: 0,
    letter: 'ب',
    cell: 4,
    n: 1,
    isLetterTarget: true,
    isCellTarget: true,
    stimulusMs: 1000,
    interStimulusMs: 2000,
    responseWindowMs: 3000,
    ...overrides,
  }
}

function setup(trial = makeTrial()) {
  const h = makeGameCtx(trial, { timeRemainingMs: () => 3000 })
  return h
}

/** پیشبرد تایمرها؛ async تا میکروتسکِ submit/advance (پایان پنجره) هم شسته شود */
const step = (ms: number) =>
  act(async () => {
    vi.advanceTimersByTime(ms)
    await Promise.resolve()
  })

type Spoken = { lang: string; text: string; voice: SpeechSynthesisVoice | null }

/** stub گفتار با فهرست صداها؛ گفتارِ انجام‌شده را برمی‌گرداند */
function stubSpeech(voices: Array<{ lang: string; name: string }>) {
  const speak = vi.fn()
  const synth = {
    getVoices: () =>
      voices.map((v) => ({ ...v, default: false, localService: true, voiceURI: v.name })),
    speak,
    cancel: vi.fn(),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }
  vi.stubGlobal('speechSynthesis', synth)
  vi.stubGlobal('SpeechSynthesisUtterance', class {
    lang = ''
    voice: SpeechSynthesisVoice | null = null
    rate = 1
    onend: (() => void) | null = null
    onerror: (() => void) | null = null
    constructor(public text: string) {}
  })
  const spoken = (): Spoken => speak.mock.calls.at(-1)?.[0] as Spoken
  return { speak, spoken }
}

afterEach(() => {
  resetSharedSpeech()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('DualNBackGame — دکمه‌ها', () => {
  it('هر دکمه برای یک جریان است؛ پس از فشردن قفل و «ثبت شد»؛ submit یک‌تایی در پایان پنجره', async () => {
    vi.useFakeTimers()
    const h = setup()
    render(<DualNBackGame ctx={h.ctx} />)

    const letterButton = screen.getByTestId('dnback-letter-match')
    const cellButton = screen.getByTestId('dnback-cell-match')
    expect(letterButton).toHaveTextContent('تطبیق حرف')
    expect(cellButton).toHaveTextContent('تطبیق مکان')
    expect(screen.getByTestId('dnback-letter').textContent).toBe('ب')

    fireEvent.click(letterButton)
    expect(letterButton).toHaveTextContent('ثبت شد')
    expect(letterButton).toBeDisabled()
    expect(cellButton).toBeEnabled()
    // هنوز چیزی ثبت نشده — ثبت در پایان پنجره
    expect(h.submits).toHaveLength(0)

    fireEvent.click(cellButton)
    expect(cellButton).toBeDisabled()
    // فشردن دوبارهٔ حرف چیزی عوض نمی‌کند
    fireEvent.click(letterButton)

    await step(3000)
    expect(h.submits).toHaveLength(1)
    expect(h.submits[0]).toMatchObject({ letterClaimed: true, cellClaimed: true })
    expect(h.advances).toBe(1)
  })

  it('بدون هیچ فشردن، پاسخ خالی ثبت می‌شود', async () => {
    vi.useFakeTimers()
    const h = setup()
    render(<DualNBackGame ctx={h.ctx} />)
    await step(3000)
    expect(h.submits).toEqual([null])
  })
})

describe('DualNBackGame — گونهٔ شنیداری: پله‌های صدا', () => {
  it('بدون هیچ صدای گفتاری: حرف نمایش داده می‌شود و وضعیت اعلام می‌شود', () => {
    vi.useFakeTimers()
    const h = setup()
    render(<DualNBackGame ctx={h.ctx} auditory />)

    expect(screen.getByTestId('dnback-voice').textContent).toContain('بدون صدا')
    expect(screen.getByTestId('dnback-letter').textContent).toBe('ب')
    expect(screen.getByTestId('dnback-letter-match')).toHaveTextContent('تطبیق صدا')
  })

  it('فقط صدای انگلیسی: نام لاتین حرف با صدای انگلیسی خوانده می‌شود و حرف نوشته نمی‌شود', () => {
    vi.useFakeTimers()
    const { speak, spoken } = stubSpeech([
      { lang: 'en-US', name: 'Microsoft David' },
      { lang: 'en-GB', name: 'Microsoft Hazel' },
    ])
    const h = setup()
    render(<DualNBackGame ctx={h.ctx} auditory />)

    expect(screen.getByTestId('dnback-voice').textContent).toBe('صدای لاتین')
    expect(speak).toHaveBeenCalledTimes(1)
    expect(spoken().text).toBe('B')
    expect(spoken().lang).toBe('en-US')
    expect(spoken().voice?.lang).toBe('en-US')
    // به‌جای متن حرف، نشان بلندگو
    expect(screen.getByTestId('dnback-letter').textContent).not.toContain('ب')
  })

  it('با صدای فارسی: خود حرف با صدای فارسی خوانده می‌شود', () => {
    vi.useFakeTimers()
    const { spoken } = stubSpeech([{ lang: 'en-US', name: 'David' }, { lang: 'fa-IR', name: 'صدای فارسی' }])
    const h = setup()
    render(<DualNBackGame ctx={h.ctx} auditory />)

    expect(screen.getByTestId('dnback-voice').textContent).toBe('صدای فارسی')
    expect(spoken().text).toBe('ب')
    expect(spoken().lang).toBe('fa-IR')
    expect(spoken().voice?.lang).toBe('fa-IR')
  })

  it('گونهٔ دیداری صدا ندارد و نشان وضعیت هم ندارد', () => {
    vi.useFakeTimers()
    const { speak } = stubSpeech([{ lang: 'fa-IR', name: 'صدای فارسی' }])
    const h = setup()
    render(<DualNBackGame ctx={h.ctx} />)
    expect(speak).not.toHaveBeenCalled()
    expect(screen.queryByTestId('dnback-voice')).toBeNull()
  })
})
