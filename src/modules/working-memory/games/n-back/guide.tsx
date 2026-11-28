import { GameGuide } from '../../../../components/game/GameGuide'
import type { GuideHandleProps } from '../../../../components/game/GameGuide'
import { GuideChips, GuideDemo, GuideNote, GuideStack } from '../../../../components/game/GuideParts'
import gameStyles from '../../../../components/game/game.module.css'
import styles from './n-back.module.css'

/**
 * راهنمای بصری «ان-بک» — نمونهٔ دو گام قبل: ب د ب س د. حرف سوم با حرف
 * اول یکی است و حرف پنجم با حرف دوم؛ حرف چهارم با هیچ‌کدام. ردیف از چپ به
 * راست است: تازه‌ترین حرف سمت راست (نشست ۱۷ — معنی «ان» در متن دستورالعمل
 * ناگویا بود).
 */
const LETTERS = ['ب', 'د', 'ب', 'س', 'د'] as const

/** فازهای راهنما: تا کدام حرف نشان داده شود، کدام‌ها برجسته باشند، وضعیت دکمه */
const PHASES: readonly {
  readonly upto: number
  readonly highlight: readonly number[]
  readonly caption: string
  readonly ms: number
  readonly button: 'idle' | 'press' | 'pressed'
}[] = [
  { upto: 1, highlight: [], caption: 'حرف‌ها یکی‌یکی می‌آیند. هر گام سه ثانیه است.', ms: 2400, button: 'idle' },
  { upto: 2, highlight: [], caption: 'حرف دوم آمد. راهنمای بازی می‌گوید هر حرف را با «۲ گام قبل» بسنجی.', ms: 3000, button: 'idle' },
  {
    upto: 3,
    highlight: [0, 2],
    caption: 'حرف سوم با حرفی که دو گام قبل آمد یکی است. دکمهٔ «تطبیق» را بزن.',
    ms: 3400,
    button: 'press',
  },
  {
    upto: 4,
    highlight: [],
    caption: 'این یکی با دو گام قبلِ خودش یکی نیست. هیچ دکمه‌ای نزن.',
    ms: 3000,
    button: 'idle',
  },
  {
    upto: 5,
    highlight: [1, 4],
    caption: 'این یکی دوباره با دو گام قبل یکی است. «تطبیق» را بزن.',
    ms: 3200,
    button: 'press',
  },
  {
    upto: 5,
    highlight: [1, 4],
    caption: 'بعد از زدن دکمه تا پایان گام صبر کن. حرف بعدی خودش می‌آید.',
    ms: 3000,
    button: 'pressed',
  },
]

export default function NBackGuide({ onFirstPlaybackEnd }: GuideHandleProps) {
  return (
    <GameGuide
      onFirstPlaybackEnd={onFirstPlaybackEnd}
      steps={PHASES.map((phase) => ({
        caption: phase.caption,
        ms: phase.ms,
        scene: (
          <GuideStack>
            <GuideChips items={LETTERS.slice(0, phase.upto)} highlight={phase.highlight} tone="blue" />
            <GuideNote>
              {phase.highlight.length > 0
                ? 'حرف سمت راست همین حالا آمده و حرفِ روشنِ دیگر، دو گام قبل.'
                : 'حرف سمت راست، تازه‌ترین حرف است.'}
            </GuideNote>
            <GuideDemo
              className={`${styles.matchButton} ${phase.button !== 'idle' ? styles.matchClaimed : ''}`}
              picked={phase.button === 'press'}
            >
              {phase.button === 'pressed' ? 'ثبت شد' : 'تطبیق'}
            </GuideDemo>
            <p className={gameStyles.hint}>نمونه با «۲ گام قبل»؛ در سطح ۱ همه‌چیز یک گام قبل است</p>
          </GuideStack>
        ),
      }))}
    />
  )
}
