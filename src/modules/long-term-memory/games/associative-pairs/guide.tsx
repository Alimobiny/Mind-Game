import type { CSSProperties, ReactNode } from 'react'
import { GameGuide } from '../../../../components/game/GameGuide'
import type { GuideHandleProps } from '../../../../components/game/GameGuide'
import { GuideDemo, GuideNote, GuideStack } from '../../../../components/game/GuideParts'
import gameStyles from '../../../../components/game/game.module.css'
import { SwapGlyph } from '../../../../components/icons/UiGlyphs'
import styles from './associative-pairs.module.css'

/**
 * راهنمای بصری «حافظهٔ انجمنی» (موج دوم راهنماها — نشست ۲۱) — با ظاهر واقعی
 * بازی: کارت جفت در فاز مطالعه، بعد نشانه + گزینه‌ها در فاز آزمون، و اعلام
 * یادآوری دوباره در سطح‌های بالا.
 */

/* عرض‌های بازی برای صفحهٔ کامل‌اند؛ این‌جا به قاب راهنما جمع می‌شوند */
const PAIR_CARD_STYLE = { width: '100%', maxWidth: 300, padding: 'var(--space-3)' } as CSSProperties
const CHOICE_ROW_STYLE = { width: '100%', maxWidth: 260 } as CSSProperties

/** نمونهٔ فاز مطالعه — همان مارک‌آپ بازی: برچسب فاز + کارت جفت */
function PairStudy({ cue, target }: { readonly cue: string; readonly target: string }) {
  return (
    <GuideStack>
      <p className={styles.phaseLabel}>مطالعه — این دو واژه را با هم به خاطر بسپار</p>
      <div className={styles.pairCard} style={PAIR_CARD_STYLE}>
        <span className={styles.pairWord}>{cue}</span>
        <SwapGlyph size={22} className={styles.pairLink} />
        <span className={styles.pairWord}>{target}</span>
      </div>
    </GuideStack>
  )
}

interface PairTestProps {
  readonly cue: string
  /** واژهٔ درست — قاب روشن «این انتخاب شد» */
  readonly answer: string
  readonly distractors: readonly [string, string, string]
  /** فاز یادآوری دوباره (فقط سطح‌های ۴ و ۵) — برچسب فاز مثل خودِ بازی */
  readonly retest?: boolean
  /** نشان شناور نتیجهٔ انتخاب — بدون آن، صحنهٔ پیش از انتخاب است */
  readonly badge?: 'correct' | 'wrong'
  readonly children?: ReactNode
}

/** نمونهٔ فاز آزمون — نشانهٔ بزرگ + چهار گزینه؛ همان کلاس‌های بازی */
function PairTest({ cue, answer, distractors, retest = false, badge, children }: PairTestProps) {
  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 'var(--space-3)',
        width: '100%',
        paddingTop: badge ? 44 : 0,
      }}
    >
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
      <p className={styles.phaseLabel}>
        {retest ? 'یادآوری دوباره — ' : ''}کدام واژه با این نشانه جفت بود؟
      </p>
      <div className={gameStyles.bigNumber} style={{ fontSize: '2.2rem' }}>
        {cue}
      </div>
      <div className={styles.choiceRow} style={CHOICE_ROW_STYLE}>
        <GuideDemo className={styles.choiceButton} picked>
          {answer}
        </GuideDemo>
        {distractors.map((word) => (
          <GuideDemo key={word} className={styles.choiceButton}>
            {word}
          </GuideDemo>
        ))}
      </div>
      {children}
    </div>
  )
}

export default function AssociativePairsGuide({ onFirstPlaybackEnd }: GuideHandleProps) {
  return (
    <GameGuide
      onFirstPlaybackEnd={onFirstPlaybackEnd}
      steps={[
        {
          caption: 'اول چند جفت واژه یکی‌یکی می‌آید. هر دو واژه را با هم به خاطر بسپار.',
          ms: 3600,
          scene: <PairStudy cue="درخت" target="کتاب" />,
        },
        {
          caption: 'جفت بعدی می‌آید. همین‌طور یکی‌یکی همهٔ جفت‌ها را ببین.',
          ms: 2200,
          scene: <PairStudy cue="آب" target="ابر" />,
        },
        {
          caption: 'وقتی همهٔ جفت‌ها دیده شد، واژهٔ اول هر جفت می‌آید و چند گزینه زیرش.',
          ms: 3800,
          scene: <PairTest cue="درخت" answer="کتاب" distractors={['میز', 'پنجره', 'باران']} />,
        },
        {
          caption: 'واژه‌ای را که جفتش بود انتخاب کن. درست یا غلط را همان لحظه می‌بینی.',
          ms: 3600,
          scene: (
            <PairTest cue="درخت" answer="کتاب" distractors={['میز', 'پنجره', 'باران']} badge="correct">
              <GuideNote>بعد از انتخاب، جفت بعدی می‌آید</GuideNote>
            </PairTest>
          ),
        },
        {
          caption: 'در سطح‌های بالاتر همان جفت‌ها یک بار دیگر در پایان پرسیده می‌شوند.',
          ms: 3800,
          scene: (
            <PairTest cue="آب" answer="ابر" distractors={['میز', 'پنجره', 'باران']} retest badge="correct" />
          ),
        },
      ]}
    />
  )
}
