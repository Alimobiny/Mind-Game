import { GameGuide } from '../../../../components/game/GameGuide'
import type { GuideHandleProps } from '../../../../components/game/GameGuide'
import { GuideDemo, GuideStack } from '../../../../components/game/GuideParts'
import gameStyles from '../../../../components/game/game.module.css'
import styles from './operation-span.module.css'

/**
 * راهنمای بصری «دهانهٔ عملیاتی» — یک دستهٔ نمونه: معادله → واژه → معادله →
 * واژه → جدول بازیابی، با ظاهر واقعی بازی. معادله‌ها چپ‌به‌راست‌اند مثل
 * خود بازی (نشست ۱۷).
 */
const WORDS = ['سیب', 'پل'] as const
const DISTRACTORS = ['ماه', 'کتاب'] as const

function MathScene({ text, picked }: { text: string; picked: 'درست' | 'غلط' | null }) {
  return (
    <div className={styles.processingArea}>
      <p className={gameStyles.hint}>آیا این معادله درست است؟</p>
      <div className={styles.equation} dir="ltr">
        {text}
      </div>
      <div className={styles.judgeRow}>
        <GuideDemo className={styles.judgeButton} picked={picked === 'درست'}>
          درست
        </GuideDemo>
        <GuideDemo className={styles.judgeButton} picked={picked === 'غلط'}>
          غلط
        </GuideDemo>
      </div>
    </div>
  )
}

function WordScene({ word }: { word: string }) {
  return (
    <div className={styles.memoryArea}>
      <p className={gameStyles.hint}>این واژه را به خاطر بسپار</p>
      <div className={gameStyles.bigNumber}>{word}</div>
    </div>
  )
}

export default function OperationSpanGuide({ onFirstPlaybackEnd }: GuideHandleProps) {
  return (
    <GameGuide
      onFirstPlaybackEnd={onFirstPlaybackEnd}
      steps={[
        {
          caption: 'اول یک معادله می‌آید. بگو درست است یا غلط. این یکی درست است.',
          ms: 3200,
          scene: <MathScene text="۷ + ۵ = ۱۲" picked="درست" />,
        },
        {
          caption: 'جوابت در یک نگاه تأیید می‌شود…',
          ms: 1400,
          scene: (
            <div className={styles.processingArea}>
              <p className={gameStyles.hint}>قضاوت ثبت شد</p>
              <div className={`${styles.feedbackFlash} ${styles.feedbackCorrect}`}>درست ✓</div>
            </div>
          ),
        },
        {
          caption: '…و بلافاصله یک واژه می‌آید. آن را به خاطر بسپار.',
          ms: 2600,
          scene: <WordScene word={WORDS[0]} />,
        },
        {
          caption: 'باز یک معادله، و بعد باز یک واژه. این یکی هم درست است.',
          ms: 3200,
          scene: <MathScene text="۹ − ۴ = ۵" picked="درست" />,
        },
        {
          caption: 'و واژهٔ دوم می‌آید. هر دو واژه را به همان ترتیبی که آمدند به خاطر بسپار.',
          ms: 2600,
          scene: <WordScene word={WORDS[1]} />,
        },
        {
          caption: 'وقتی دسته تمام شد، واژه‌هایی را که دیدی به همان ترتیب انتخاب کن و «تأیید» را بزن.',
          ms: 4800,
          scene: (
            <GuideStack>
              <div className={styles.selectedRow} aria-label="ترتیب انتخاب‌شده">
                {WORDS.map((word, i) => (
                  <span key={word} className={styles.chip}>
                    <span className={styles.chipNumber}>{i + 1}</span> {word}
                  </span>
                ))}
              </div>
              <div className={styles.choiceGrid}>
                {[...WORDS, ...DISTRACTORS].map((word) => (
                  <GuideDemo
                    key={word}
                    className={`${styles.choiceButton} ${(WORDS as readonly string[]).includes(word) ? styles.choiceSelected : ''}`}
                  >
                    {word}
                  </GuideDemo>
                ))}
              </div>
            </GuideStack>
          ),
        },
      ]}
    />
  )
}
