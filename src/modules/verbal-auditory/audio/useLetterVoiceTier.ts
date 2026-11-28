import { useEffect, useState } from 'react'
import type { LetterVoiceTier, SpeechController } from './speech'

/**
 * پلهٔ صدای حرف برای کامپوننت بازی — از کنترلر گفتار می‌خواند و اگر فهرست
 * صداها هنوز نرسیده باشد، تا رسیدنش (با انتظار محدودِ خودِ کنترلر) به‌روز
 * می‌شود. speech تهی (گونهٔ غیرشنیداری) → 'none'.
 */
export function useLetterVoiceTier(speech: SpeechController | null): LetterVoiceTier {
  const [tier, setTier] = useState<LetterVoiceTier>(() =>
    speech !== null && speech.voicesResolved ? speech.letterVoiceTier : 'none',
  )
  useEffect(() => {
    if (speech === null || speech.voicesResolved) return
    let alive = true
    void speech.whenVoicesResolved().then(() => {
      if (alive) setTier(speech.letterVoiceTier)
    })
    return () => {
      alive = false
    }
  }, [speech])
  return tier
}
