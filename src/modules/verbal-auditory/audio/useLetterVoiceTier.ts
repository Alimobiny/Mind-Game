import { useEffect, useState } from 'react'
import type { LetterVoiceTier, SpeechController } from './speech'

/** وضعیت صدای حرف — پله + اینکه فهرست صداها واقعاً بارگذاری شده یا هنوز */
export interface LetterVoiceState {
  readonly tier: LetterVoiceTier
  /** false یعنی فهرست صداها هنوز نرسیده؛ tier موقتی و 'none' است */
  readonly voicesReady: boolean
}

const UNRESOLVED: LetterVoiceState = { tier: 'none', voicesReady: false }

/**
 * پلهٔ صدای حرف برای کامپوننت بازی — از کنترلر گفتار می‌خواند و اگر فهرست
 * صداها هنوز نرسیده باشد، تا رسیدنش (با انتظار محدودِ خودِ کنترلر) به‌روز
 * می‌شود. speech تهی (گونهٔ غیرشنیداری) → آماده با پلهٔ 'none'.
 */
export function useLetterVoiceTier(speech: SpeechController | null): LetterVoiceState {
  const [state, setState] = useState<LetterVoiceState>(() =>
    speech !== null && speech.voicesResolved
      ? { tier: speech.letterVoiceTier, voicesReady: true }
      : UNRESOLVED,
  )
  useEffect(() => {
    if (speech === null) {
      setState({ tier: 'none', voicesReady: true })
      return
    }
    if (speech.voicesResolved) {
      setState({ tier: speech.letterVoiceTier, voicesReady: true })
      return
    }
    let alive = true
    void speech.whenVoicesResolved().then(() => {
      if (alive) setState({ tier: speech.letterVoiceTier, voicesReady: true })
    })
    return () => {
      alive = false
    }
  }, [speech])
  return state
}
