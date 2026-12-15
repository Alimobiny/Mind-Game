import { Fragment } from 'react'
import { GameGuide } from '../../../../components/game/GameGuide'
import type { GuideHandleProps } from '../../../../components/game/GameGuide'
import { GuideDemo, GuideNote, GuideStack } from '../../../../components/game/GuideParts'
import gameStyles from '../../../../components/game/game.module.css'
import { toFaDigits } from '../../../../utils/format'
import styles from './sequence-logic.module.css'

/**
 * راهنمای بصری «منطق توالی» (موج دوم راهنماها — نشست ۲۱) — با ظاهر واقعی
 * بازی: ردیف توالی با جای خالی «؟» و چهار گزینه. همان نمونهٔ دستورالعمل
 * (۲، ۴، ۶، ۸ → ۱۰) بازنمایی می‌شود.
 */

const SHOWN = [2, 4, 6, 8] as const
const OPTIONS = [12, 10, 7, 9] as const
const CORRECT_INDEX = 1

/** ردیف توالی — همان مارک‌آپ بازی: چیپ‌ها با جداکنندهٔ فارسی و «؟» در انتها */
function SequenceRow() {
  return (
    <div className={styles.sequenceRow} style={{ width: '100%' }} aria-label="توالی اعداد">
      {SHOWN.map((value, index) => (
        <Fragment key={index}>
          {index > 0 ? (
            <span className={styles.separator} aria-hidden="true">
              ،
            </span>
          ) : null}
          <span className={styles.chip} style={{ animationDelay: `${index * 70}ms` }}>
            {toFaDigits(value)}
          </span>
        </Fragment>
      ))}
      <span className={styles.separator} aria-hidden="true">
        ،
      </span>
      <span className={`${styles.chip} ${styles.chipUnknown}`}>؟</span>
    </div>
  )
}

/** چهار گزینه — گزینهٔ درست قاب روشن دارد */
function Options({ answered = false }: { readonly answered?: boolean }) {
  return (
    <div className={styles.optionsGrid} style={{ maxWidth: 260 }}>
      {OPTIONS.map((option, index) => (
        <GuideDemo key={option} className={styles.optionButton} picked={answered && index === CORRECT_INDEX}>
          {toFaDigits(option)}
        </GuideDemo>
      ))}
    </div>
  )
}

export default function SequenceLogicGuide({ onFirstPlaybackEnd }: GuideHandleProps) {
  return (
    <GameGuide
      onFirstPlaybackEnd={onFirstPlaybackEnd}
      steps={[
        {
          caption: 'یک رشتهٔ عدد می‌آید، مثلاً ۲، ۴، ۶، ۸. آخرش یک جای خالی است.',
          ms: 3400,
          scene: (
            <GuideStack>
              <SequenceRow />
              <p className={gameStyles.hint}>عدد بعدی کدام است؟</p>
            </GuideStack>
          ),
        },
        {
          caption: 'ببین اعداد با چه قاعده‌ای جلو رفته‌اند: جمع، ضرب، یا یکی‌درمیان. اینجا هر بار دو تا اضافه می‌شود.',
          ms: 4600,
          scene: (
            <GuideStack>
              <SequenceRow />
              <GuideNote>قاعدهٔ این رشته: هر بار دو تا اضافه می‌شود</GuideNote>
            </GuideStack>
          ),
        },
        {
          caption: 'عدد بعدی را از بین چهار گزینه انتخاب کن: بعد از ۸، عدد ۱۰ می‌آید.',
          ms: 3800,
          scene: (
            <GuideStack>
              <SequenceRow />
              <Options answered />
            </GuideStack>
          ),
        },
        {
          caption: 'درست یا غلط را همان لحظه می‌بینی و رشتهٔ بعدی می‌آید.',
          ms: 3000,
          scene: (
            <GuideStack>
              <SequenceRow />
              <Options answered />
            </GuideStack>
          ),
        },
      ]}
    />
  )
}
