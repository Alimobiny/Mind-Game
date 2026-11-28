import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createSpeechController,
  getSharedSpeech,
  resetSharedSpeech,
  resolvePresentationMode,
} from './speech'
import type { SpeechController } from './speech'

/**
 * تست‌های زیرساخت گفتار — با stub سراسری (الگوی export-import برای URL).
 * قید مهم: هیچ شبکه/سرویسی در کار نیست؛ فقط رفتار پوشش روی موتور دستگاه.
 */

function makeVoice(lang: string, name = 'Test Voice'): SpeechSynthesisVoice {
  return { lang, name, default: false, localService: true, voiceURI: name } as SpeechSynthesisVoice
}

/**
 * شبیه‌سازی speechSynthesis مرورگر با فهرست صداهای داده‌شده. آرایهٔ صداها
 * «زنده» است: تست می‌تواند صدایی دیرهنگام اضافه کند و voiceschanged را بفرستد
 * (رفتار واقعی کروم: فهرست ناهم‌زمان می‌رسد).
 */
function stubSpeech(voices: SpeechSynthesisVoice[] = []) {
  const speak = vi.fn()
  const cancel = vi.fn()
  const listeners: Array<() => void> = []
  const synth = {
    getVoices: () => voices,
    speak,
    cancel,
    addEventListener: (_: string, cb: () => void) => listeners.push(cb),
    removeEventListener: () => {},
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
  return { speak, cancel, voices, flushVoices: () => listeners.forEach((cb) => cb()) }
}

type Spoken = { lang: string; text: string; rate: number; voice: SpeechSynthesisVoice | null }

const lastSpoken = (speak: ReturnType<typeof vi.fn>): Spoken => speak.mock.calls.at(-1)?.[0] as Spoken

afterEach(() => {
  resetSharedSpeech()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('createSpeechController', () => {
  it('بدون API مرورگر: supported=false و همه فراخوانی‌ها بی‌اثر', () => {
    const speech = createSpeechController()
    expect(speech.supported).toBe(false)
    expect(speech.persianVoiceAvailable).toBe(false)
    expect(speech.letterVoiceTier).toBe('none')
    expect(speech.voicesResolved).toBe(true)
    expect(() => speech.speak('سلام')).not.toThrow()
    expect(() => speech.speak('B', { latin: true })).not.toThrow()
    expect(() => speech.cancel()).not.toThrow()
  })

  it('با صدای فارسی: persianVoiceAvailable=true و صدای fa انتخاب می‌شود', () => {
    const { speak } = stubSpeech([makeVoice('en-US'), makeVoice('fa-IR', 'صدای فارسی')])
    const speech = createSpeechController()
    expect(speech.supported).toBe(true)
    expect(speech.persianVoiceAvailable).toBe(true)
    expect(speech.letterVoiceTier).toBe('persian')
    speech.speak('کتاب')
    expect(speak).toHaveBeenCalledTimes(1)
    const utterance = lastSpoken(speak)
    expect(utterance.lang).toBe('fa-IR')
    expect(utterance.voice?.lang).toBe('fa-IR')
    expect(utterance.text).toBe('کتاب')
  })

  it('بدون صدای فارسی: supported=true ولی persianVoiceAvailable=false', () => {
    stubSpeech([makeVoice('en-US'), makeVoice('de-DE')])
    const speech = createSpeechController()
    expect(speech.supported).toBe(true)
    expect(speech.persianVoiceAvailable).toBe(false)
  })
})

describe('پله‌های صدای حرف — فارسی ← لاتین ← هیچ (نشست ۱۷)', () => {
  it('فقط صدای انگلیسی (ویندوز بدون صدای فارسی): پلهٔ لاتین و خواندن نام لاتین با صدای انگلیسی', () => {
    const { speak } = stubSpeech([makeVoice('en-US', 'Microsoft David'), makeVoice('en-GB', 'Microsoft Hazel')])
    const speech = createSpeechController()
    expect(speech.letterVoiceTier).toBe('latin')
    speech.speak('D', { rate: 0.9, latin: true })
    const utterance = lastSpoken(speak)
    expect(utterance.lang).toBe('en-US')
    expect(utterance.voice?.lang).toBe('en-US')
    expect(utterance.text).toBe('D')
    expect(utterance.rate).toBeCloseTo(0.9)
  })

  it('با وجود صدای فارسی، پلهٔ فارسی مقدم است؛ گفتار عادی فارسی می‌ماند', () => {
    const { speak } = stubSpeech([makeVoice('en-US'), makeVoice('fa-IR')])
    const speech = createSpeechController()
    expect(speech.letterVoiceTier).toBe('persian')
    speech.speak('آب')
    expect(lastSpoken(speak).lang).toBe('fa-IR')
  })

  it('بدون هیچ صدای فارسی و انگلیسی: هیچ', () => {
    stubSpeech([makeVoice('de-DE'), makeVoice('fr-FR')])
    const speech = createSpeechController()
    expect(speech.letterVoiceTier).toBe('none')
    // رفتار بازی‌های واژه‌ای دست‌نخورده: گفتار فارسی بی‌صدای فارسی = جبران نمایشی
    expect(resolvePresentationMode(speech)).toBe('visual')
  })
})

describe('فهرست صداها دیر می‌آید (voiceschanged)', () => {
  it('کنترلرِ موجود پس از رسیدن دیرهنگام صداها، صدای فارسی را پیدا می‌کند', () => {
    const stub = stubSpeech([])
    const speech = createSpeechController()
    // هنوز تصمیم «بی‌صدا» قطعی نیست
    expect(speech.voicesResolved).toBe(false)
    expect(speech.persianVoiceAvailable).toBe(false)

    stub.voices.push(makeVoice('fa-IR'), makeVoice('en-US'))
    stub.flushVoices()

    expect(speech.voicesResolved).toBe(true)
    expect(speech.persianVoiceAvailable).toBe(true)
    expect(speech.letterVoiceTier).toBe('persian')
  })

  it('رویدادِ با فهرستِ هنوز خالی شنونده را نمی‌برد — رویداد بعدی هم گوش داده می‌شود', () => {
    const stub = stubSpeech([])
    const speech = createSpeechController()
    stub.flushVoices() // رویداد اول: فهرست هنوز خالی
    expect(speech.voicesResolved).toBe(false)

    stub.voices.push(makeVoice('en-US'))
    stub.flushVoices() // رویداد دوم: فهرست رسید
    expect(speech.voicesResolved).toBe(true)
    expect(speech.letterVoiceTier).toBe('latin')
  })

  it('whenVoicesResolved: با رسیدن دیرهنگام صداها همهٔ منتظرها حل می‌شوند', async () => {
    vi.useFakeTimers()
    const stub = stubSpeech([])
    const speech = createSpeechController()
    const arrived = vi.fn()
    const alsoArrived = vi.fn()
    void speech.whenVoicesResolved(1500).then(arrived)
    void speech.whenVoicesResolved(1500).then(alsoArrived)

    await vi.advanceTimersByTimeAsync(500)
    expect(arrived).not.toHaveBeenCalled()
    expect(alsoArrived).not.toHaveBeenCalled()

    stub.voices.push(makeVoice('en-US'))
    stub.flushVoices()
    await vi.advanceTimersByTimeAsync(0)
    expect(arrived).toHaveBeenCalledTimes(1)
    expect(alsoArrived).toHaveBeenCalledTimes(1)
  })

  it('whenVoicesResolved: بدون رسیدن صداها، با انقضای مهلت حل می‌شود و تصمیم «بی‌صدا» قطعی می‌شود', async () => {
    vi.useFakeTimers()
    stubSpeech([])
    const speech = createSpeechController()
    const done = vi.fn()
    void speech.whenVoicesResolved(1500).then(done)
    await vi.advanceTimersByTimeAsync(1499)
    expect(done).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(done).toHaveBeenCalledTimes(1)
    // پس از انقضای مهلت، تصمیم قطعی است: دیگر «در حال بررسی» نمی‌ماند
    expect(speech.voicesResolved).toBe(true)
    expect(speech.letterVoiceTier).toBe('none')
  })
})

describe('speak — جزئیات', () => {
  it('speak ابتدا cancel می‌کند و rate منتقل می‌شود', () => {
    const { speak, cancel } = stubSpeech([makeVoice('fa-IR')])
    const speech = createSpeechController()
    speech.speak('آب', { rate: 0.85 })
    expect(cancel).toHaveBeenCalled()
    const utterance = lastSpoken(speak)
    expect(utterance.rate).toBeCloseTo(0.85)
  })

  it('cancel به موتور دستگاه منتقل می‌شود', () => {
    const { cancel } = stubSpeech([makeVoice('fa-IR')])
    createSpeechController().cancel()
    expect(cancel).toHaveBeenCalled()
  })
})

describe('نمونهٔ مشترک', () => {
  it('getSharedSpeech یک نمونه را برمی‌گرداند؛ reset نمونهٔ تازه می‌سازد', () => {
    stubSpeech([makeVoice('en-US')])
    const a = getSharedSpeech()
    expect(getSharedSpeech()).toBe(a)
    resetSharedSpeech()
    expect(getSharedSpeech()).not.toBe(a)
  })
})

describe('resolvePresentationMode', () => {
  /** کنترلر مینیمال — فقط دو فیلدی که resolvePresentationMode می‌خواند مهم‌اند */
  const controller = (supported: boolean, persianVoiceAvailable: boolean): SpeechController =>
    ({
      supported,
      persianVoiceAvailable,
      voicesResolved: true,
      letterVoiceTier: 'none',
      speak: () => {},
      cancel: () => {},
      whenVoicesResolved: () => Promise.resolve(),
    }) as SpeechController

  it('با صدای فارسی → speech؛ بدون آن → visual', () => {
    expect(resolvePresentationMode(controller(true, true))).toBe('speech')
    expect(resolvePresentationMode(controller(true, false))).toBe('visual')
    expect(resolvePresentationMode(controller(false, false))).toBe('visual')
  })
})
