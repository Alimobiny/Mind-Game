import type { CSSProperties } from 'react'
import { GameGuide } from '../../../../components/game/GameGuide'
import type { GuideHandleProps } from '../../../../components/game/GameGuide'
import { GuideNote, GuideStack } from '../../../../components/game/GuideParts'
import gameStyles from '../../../../components/game/game.module.css'
import styles from './go-no-go.module.css'

/**
 * راهنمای بصری «برو / نرو» (موج دوم راهنماها — نشست ۲۱) — با ظاهر واقعی
 * بازی: ناحیهٔ پاسخ با دایرهٔ سبز، مربع قرمز و علامت انتظار. صحنه‌ها
 * نمایشی‌اند و صریح می‌گویند که زدن، جریان شکل‌ها را جلو نمی‌برد (ریتم
 * بازی از خودِ شکل‌هاست، نه از پاسخ کاربر).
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
const STIMULUS_STYLE = { width: 84, height: 84 } as CSSProperties

interface FrameProps {
  /** چیزی که وسط ناحیه دیده می‌شود: دایره، مربع یا علامت انتظار */
  readonly kind: 'go' | 'nogo' | 'wait'
  /** نشان شناور نتیجه — مثل خودِ بازی */
  readonly badge?: 'correct' | 'wrong'
}

/** یک قاب از ناحیهٔ پاسخ بازی: قاب + (اگر باشد) نشان شناور بالای آن */
function Frame({ kind, badge }: FrameProps) {
  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: 300, paddingTop: badge ? 44 : 0 }}>
      {badge ? (
        <span className={gameStyles.floatingBadge} aria-hidden="true">
          <span
            className={`${gameStyles.floatingBadgeInner} ${
              badge === 'correct' ? gameStyles.floatingBadgeCorrect : gameStyles.floatingBadgeWrong
            }`}
          >
            {badge === 'correct' ? 'درست ✓' : 'غلط ✗'}
          </span>
        </span>
      ) : null}
      <span
        className={`${styles.tapArea} ${kind === 'wait' ? styles.blank : ''}`}
        style={TAP_STYLE}
        aria-hidden="true"
      >
        {kind === 'go' ? (
          <span className={styles.goStimulus} style={STIMULUS_STYLE} />
        ) : kind === 'nogo' ? (
          <span className={styles.nogoStimulus} style={STIMULUS_STYLE} />
        ) : (
          <span className={styles.plusSign}>+</span>
        )}
      </span>
    </div>
  )
}

export default function GoNoGoGuide({ onFirstPlaybackEnd }: GuideHandleProps) {
  return (
    <GameGuide
      onFirstPlaybackEnd={onFirstPlaybackEnd}
      steps={[
        {
          caption: 'وسط صفحه دایرهٔ سبز یا مربع قرمز ظاهر می‌شود.',
          ms: 3000,
          scene: (
            <GuideStack>
              <Frame kind="go" />
            </GuideStack>
          ),
        },
        {
          caption: 'دایره یعنی برو: همان لحظه روی صفحه بزن.',
          ms: 3200,
          scene: (
            <GuideStack>
              <Frame kind="go" badge="correct" />
              <GuideNote>دایره = بزن</GuideNote>
            </GuideStack>
          ),
        },
        {
          caption: 'مربع یعنی نرو: هیچ نزن و صبر کن تا شکل بعدی بیاید.',
          ms: 3800,
          scene: (
            <GuideStack>
              <Frame kind="nogo" />
              <GuideNote>مربع = خودداری کن</GuideNote>
            </GuideStack>
          ),
        },
        {
          caption: 'بعد از هر شکل، صفحه خالی می‌شود و شکل بعدی خودش می‌آید. زدن، بازی را جلو نمی‌برد.',
          ms: 3800,
          scene: (
            <GuideStack>
              <Frame kind="wait" />
              <GuideNote>این علامت یعنی صبر کن تا شکل بعدی بیاید</GuideNote>
            </GuideStack>
          ),
        },
        {
          caption: 'اگر دایره را از دست بدهی یا روی مربع بزنی، خطا ثبت می‌شود.',
          ms: 3200,
          scene: (
            <GuideStack>
              <Frame kind="nogo" badge="wrong" />
            </GuideStack>
          ),
        },
      ]}
    />
  )
}
