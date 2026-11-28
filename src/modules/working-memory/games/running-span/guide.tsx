import { GameGuide } from '../../../../components/game/GameGuide'
import type { GuideHandleProps } from '../../../../components/game/GameGuide'
import { GuideChips, GuideDemo, GuideNote, GuideStack } from '../../../../components/game/GuideParts'
import gameStyles from '../../../../components/game/game.module.css'
import { toFaDigits } from '../../../../utils/format'
import styles from './running-span.module.css'

/**
 * راهنمای بصری «دهانهٔ جاری» — جریانی که طولش اعلام نمی‌شود و ناگهان
 * می‌ایستد؛ فقط سه رقم آخر باید وارد شود (عمق یادآوری سطح ۱). نمونه:
 * ۴ ۸ ۲ ۵ ۱ → پاسخ ۲ ۵ ۱ (نشست ۱۷).
 */
const STREAM = [4, 8, 2, 5, 1] as const
const TAIL = STREAM.slice(-3)

export default function RunningSpanGuide({ onFirstPlaybackEnd }: GuideHandleProps) {
  return (
    <GameGuide
      onFirstPlaybackEnd={onFirstPlaybackEnd}
      steps={[
        ...STREAM.map((digit, i) => ({
          caption:
            i === 0
              ? 'ارقام یکی‌یکی می‌آیند. نمی‌گویند چند تا خواهند بود.'
              : i === STREAM.length - 1
                ? '…و ناگهان می‌ایستد.'
                : 'باز رقم بعدی.',
          ms: i === 0 ? 2400 : i === STREAM.length - 1 ? 2000 : 1200,
          scene: <div className={styles.digitCard}>{toFaDigits(digit)}</div>,
        })),
        {
          caption: 'فقط سه رقم آخر را به همان ترتیب وارد کن و «تأیید» را بزن.',
          ms: 4600,
          scene: (
            <GuideStack>
              <GuideChips
                items={STREAM.map((digit) => toFaDigits(digit))}
                highlight={[2, 3, 4]}
                tone="blue"
              />
              <GuideNote>سه رقم آخر روشن شده‌اند</GuideNote>
              <div className={gameStyles.answerDisplay} aria-label="دنبالهٔ واردشده">
                {TAIL.map((digit, i) => (
                  <span key={i} className={gameStyles.answerSlot}>
                    {toFaDigits(digit)}
                  </span>
                ))}
              </div>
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
