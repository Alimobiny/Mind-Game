import type { CSSProperties } from 'react'
import { GameGuide } from '../../../../components/game/GameGuide'
import type { GuideHandleProps } from '../../../../components/game/GameGuide'
import { GuideNote, GuideStack } from '../../../../components/game/GuideParts'
import styles from './reaction-time.module.css'

/**
 * راهنمای بصری «زمان واکنش» (موج دوم راهنماها — نشست ۲۱) — دو قابِ واقعی
 * بازی: بازهٔ انتظار و لحظهٔ محرک. صحنه‌ها نمایشی و بی‌تعامل‌اند و هرگز شبیه
 * یک «بزن!» زنده نیستند که کاربر وسط دستورالعمل به آن واکنش نشان دهد.
 */

/* ناحیهٔ پاسخ بازی کل صفحه را می‌گیرد (۵۵vh)؛ این‌جا یک قاب فشرده از همان ظاهر است */
const TAP_STYLE = {
  flex: 'none',
  width: '100%',
  maxWidth: 300,
  height: 150,
  minHeight: 150,
  cursor: 'default', // قاب نمایشی است، نه دکمهٔ واقعی
} as CSSProperties
const STIMULUS_STYLE = { width: 100, height: 100, fontSize: '1.5rem' } as CSSProperties

/** قاب بازهٔ انتظار — صفحهٔ ساکت با متن خاموش، مثل خودِ بازی */
function WaitingFrame({ note }: { readonly note?: string }) {
  return (
    <GuideStack>
      <span className={styles.tapArea} style={TAP_STYLE} aria-hidden="true">
        <span className={styles.waitText}>صبر کن…</span>
      </span>
      {note ? <GuideNote>{note}</GuideNote> : null}
    </GuideStack>
  )
}

/** قاب لحظهٔ محرک — همان ناحیه با پس‌زمینهٔ روشن‌تر و دایرهٔ درخشان */
function StimulusFrame({ note }: { readonly note?: string }) {
  return (
    <GuideStack>
      <span className={`${styles.tapArea} ${styles.stimulusPhase}`} style={TAP_STYLE} aria-hidden="true">
        <span className={styles.stimulus} style={STIMULUS_STYLE}>
          بزن!
        </span>
      </span>
      {note ? <GuideNote>{note}</GuideNote> : null}
    </GuideStack>
  )
}

export default function ReactionTimeGuide({ onFirstPlaybackEnd }: GuideHandleProps) {
  return (
    <GameGuide
      onFirstPlaybackEnd={onFirstPlaybackEnd}
      steps={[
        {
          caption: 'بعد از شروع، صفحه ساکت می‌ماند. صبر کن و هیچ نزن.',
          ms: 3000,
          scene: <WaitingFrame />,
        },
        {
          caption: 'همان لحظه که دایره درخشان ظاهر شد، هرچه سریع‌تر بزن.',
          ms: 3000,
          scene: <StimulusFrame note="هر جای صفحه" />,
        },
        {
          caption: 'اگر پیش از ظاهرشدن دایره بزنی، «زودهنگام» ثبت می‌شود. پس عجله نکن.',
          ms: 3800,
          scene: <WaitingFrame note="تا دایره نیامده، دستت را نگه دار" />,
        },
        {
          caption: 'بعد از هر ضربه دوباره صبر کن؛ دایرهٔ بعدی خودش می‌آید.',
          ms: 3000,
          scene: <WaitingFrame note="این ریتم تا پایان جلسه تکرار می‌شود" />,
        },
      ]}
    />
  )
}
