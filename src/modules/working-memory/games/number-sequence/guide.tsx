import { GameGuide } from '../../../../components/game/GameGuide'
import type { GuideHandleProps } from '../../../../components/game/GameGuide'
import { GuideDemo, GuideNote, GuideStack } from '../../../../components/game/GuideParts'
import gameStyles from '../../../../components/game/game.module.css'
import { toFaDigits } from '../../../../utils/format'
import styles from './number-sequence.module.css'

/**
 * راهنمای بصری «توالی اعداد» — نمونهٔ ۷، ۳، ۹ با ظاهر واقعی بازی: ارقام
 * یکی‌یکی می‌آیند، بعد همان‌ها به همان ترتیب از چپ به راست وارد می‌شوند
 * (نشست ۱۷).
 */
const DIGITS = [7, 3, 9] as const

export default function NumberSequenceGuide({ onFirstPlaybackEnd }: GuideHandleProps) {
  return (
    <GameGuide
      onFirstPlaybackEnd={onFirstPlaybackEnd}
      steps={[
        ...DIGITS.map((digit, i) => ({
          caption:
            i === 0
              ? 'ارقام یکی‌یکی می‌آیند. هر رقم چند لحظه می‌ماند و می‌رود.'
              : 'رقم بعدی. ترتیب را در ذهن نگه دار.',
          ms: i === 0 ? 2400 : 1400,
          scene: <div className={styles.digitCard}>{toFaDigits(digit)}</div>,
        })),
        {
          caption: 'وقتی ارقام تمام شد، همان‌ها را به همان ترتیب وارد کن و «تأیید» را بزن.',
          ms: 4200,
          scene: (
            <GuideStack>
              <div className={gameStyles.answerDisplay} aria-label="توالی واردشده">
                {DIGITS.map((digit, i) => (
                  <span key={i} className={gameStyles.answerSlot}>
                    {toFaDigits(digit)}
                  </span>
                ))}
              </div>
              <GuideNote>هر جای خالی، یک رقم — از چپ به راست</GuideNote>
              <GuideDemo className={gameStyles.primaryButton} picked>
                تأیید
              </GuideDemo>
            </GuideStack>
          ),
        },
      ]}
    />
  )
}
