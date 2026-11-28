import { SpeakerGlyph } from '../../../../components/icons/UiGlyphs'
import { GameGuide } from '../../../../components/game/GameGuide'
import type { GuideHandleProps, GuideStep } from '../../../../components/game/GameGuide'
import { GuideDemo, GuideNote, GuideStack } from '../../../../components/game/GuideParts'
import styles from './dual-n-back.module.css'
import guideStyles from './guide.module.css'

/**
 * راهنمای بصری «ان-بک دوگانه» (گونهٔ دیداری و شنیداری) — نمونهٔ دو گام قبل:
 * هر کارت یک گام است (حرف + خانهٔ روشن)، از چپ به راست. گام سوم تطبیق مکان
 * دارد، گام چهارم تطبیق حرف، گام پنجم هیچ‌کدام. بازی «گیج‌کننده» گزارش شده
 * بود: معنی «ان» و رابطهٔ دکمه‌ها با جریان‌ها در متن دستورالعمل ناگویا بود
 * (نشست ۱۷).
 */
const STEP_SAMPLES: readonly { readonly letter: string; readonly cell: number }[] = [
  { letter: 'ب', cell: 0 },
  { letter: 'د', cell: 4 },
  { letter: 'س', cell: 0 },
  { letter: 'د', cell: 6 },
  { letter: 'ب', cell: 8 },
]

const PHASES: readonly {
  /** تا کدام گام نشان داده شود */
  readonly upto: number
  /** مختص کارت‌هایی که جریان حرفشان برجسته می‌شود */
  readonly letterOn: readonly number[]
  /** مختص کارت‌هایی که جریان مکانشان برجسته می‌شود */
  readonly cellOn: readonly number[]
  readonly caption: (sound: string) => string
  readonly ms: number
  /** کدام دکمه در این صحنه «تازه فشرده‌شده» نشان داده شود */
  readonly pressed: 'letter' | 'cell' | null
}[] = [
  {
    upto: 1,
    letterOn: [],
    cellOn: [],
    caption: () => 'در هر گام دو چیز هم‌زمان می‌آید: یک حرف و یک خانهٔ روشن.',
    ms: 2600,
    pressed: null,
  },
  {
    upto: 2,
    letterOn: [],
    cellOn: [],
    caption: () => 'گام بعد. هرکدام را جدا در ذهن نگه دار.',
    ms: 2200,
    pressed: null,
  },
  {
    upto: 3,
    letterOn: [],
    cellOn: [0, 2],
    caption: () => 'خانهٔ روشنِ این گام با خانهٔ دو گام قبل یکی است. دکمهٔ آبی «تطبیق مکان» را بزن.',
    ms: 3600,
    pressed: 'cell',
  },
  {
    upto: 4,
    letterOn: [1, 3],
    cellOn: [],
    caption: (sound) => `${sound} این گام با ${sound} دو گام قبل یکی است. دکمهٔ زرد را بزن.`,
    ms: 3600,
    pressed: 'letter',
  },
  {
    upto: 5,
    letterOn: [],
    cellOn: [],
    caption: () => 'این گام هیچ‌کدام با دو گام قبل یکی نیست. هیچ دکمه‌ای نزن.',
    ms: 3200,
    pressed: null,
  },
  {
    upto: 5,
    letterOn: [],
    cellOn: [],
    caption: () => 'هرکدام را جدا بسنج: ممکن است هر دو یکی باشد، فقط یکی، یا هیچ‌کدام.',
    ms: 3000,
    pressed: null,
  },
]

function StepCard({
  sample,
  letterMatch,
  cellMatch,
  now,
  auditory,
}: {
  sample: { readonly letter: string; readonly cell: number }
  letterMatch: boolean
  cellMatch: boolean
  now: boolean
  auditory: boolean
}) {
  return (
    <div className={`${guideStyles.card} ${now ? guideStyles.cardNow : ''}`}>
      <span className={`${guideStyles.letter} ${letterMatch ? guideStyles.letterMatch : ''}`}>
        {auditory ? <SpeakerGlyph size={18} /> : sample.letter}
      </span>
      <span className={guideStyles.mini}>
        {Array.from({ length: 9 }, (_, i) => (
          <span
            key={i}
            className={`${guideStyles.miniCell} ${i === sample.cell && cellMatch ? guideStyles.miniCellMatch : ''}`}
          >
            {i === sample.cell ? <span className={guideStyles.miniDot} /> : null}
          </span>
        ))}
      </span>
    </div>
  )
}

function DualScene({
  phase,
  auditory,
}: {
  phase: (typeof PHASES)[number]
  auditory: boolean
}) {
  return (
    <GuideStack>
      <div className={guideStyles.cards}>
        {STEP_SAMPLES.slice(0, phase.upto).map((sample, i) => (
          <StepCard
            key={i}
            sample={sample}
            letterMatch={phase.letterOn.includes(i)}
            cellMatch={phase.cellOn.includes(i)}
            now={i === phase.upto - 1}
            auditory={auditory}
          />
        ))}
      </div>
      <GuideNote>
        {auditory ? 'نشان بلندگو یعنی این‌جا یک صدا پخش می‌شود. ' : ''}
        {'کارت سمت راست، گامِ همین حالا است.'}
      </GuideNote>
      <div className={guideStyles.demoButtons}>
        <GuideDemo
          className={`${guideStyles.demoButton} ${styles.matchLetter} ${phase.pressed === 'letter' ? styles.matchClaimed : ''}`}
          picked={phase.pressed === 'letter'}
        >
          {phase.pressed === 'letter' ? 'ثبت شد' : auditory ? 'تطبیق صدا' : 'تطبیق حرف'}
        </GuideDemo>
        <GuideDemo
          className={`${guideStyles.demoButton} ${styles.matchCell} ${phase.pressed === 'cell' ? styles.matchClaimed : ''}`}
          picked={phase.pressed === 'cell'}
        >
          {phase.pressed === 'cell' ? 'ثبت شد' : 'تطبیق مکان'}
        </GuideDemo>
      </div>
    </GuideStack>
  )
}

/** قدم‌های راهنما برای یک گونه — صحنهٔ هر قدم تازه ساخته می‌شود (انیمیشن ورود) */
export function dualGuideSteps(auditory: boolean): readonly GuideStep[] {
  const sound = auditory ? 'صدا' : 'حرف'
  return PHASES.map((phase) => ({
    caption: phase.caption(sound),
    ms: phase.ms,
    scene: <DualScene phase={phase} auditory={auditory} />,
  }))
}

/** گونهٔ دیداری — صادرکنندهٔ پیش‌فرض */
export default function DualNBackGuide({ onFirstPlaybackEnd }: GuideHandleProps) {
  return <GameGuide steps={dualGuideSteps(false)} onFirstPlaybackEnd={onFirstPlaybackEnd} />
}
