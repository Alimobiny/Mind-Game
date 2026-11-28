import { GameGuide } from '../../../../components/game/GameGuide'
import type { GuideHandleProps } from '../../../../components/game/GameGuide'
import { GuideChips, GuideDemo, GuideStack } from '../../../../components/game/GuideParts'
import styles from './attentional-blink.module.css'

/**
 * راهنمای بصری «پلک توجه» — یک جریان نمونه با کندیِ نمایشی: نشان تمرکز،
 * حرف‌های سیاه، حرف روشن‌آبی (هدف اول)، حرف سبز (هدف دوم)، و جدول بازیابی.
 * در بازی واقعی هر حرف فقط ۸۵ تا ۱۲۵ میلی‌ثانیه می‌ماند؛ سرعت عمدی است و
 * کاربر باید بداند چه چیزی را دنبال کند (نشست ۱۷).
 */
type Role = 'distractor' | 't1' | 't2'

const STREAM: readonly { readonly letter: string; readonly role: Role }[] = [
  { letter: 'م', role: 'distractor' },
  { letter: 'ت', role: 'distractor' },
  { letter: 'س', role: 'distractor' },
  { letter: 'ب', role: 't1' },
  { letter: 'د', role: 'distractor' },
  { letter: 'ف', role: 'distractor' },
  { letter: 'ل', role: 't2' },
  { letter: 'ر', role: 'distractor' },
  { letter: 'ن', role: 'distractor' },
]

const ROLE_CLASS: Readonly<Record<Role, string>> = {
  distractor: styles.itemDistractor,
  t1: styles.itemT1,
  t2: styles.itemT2,
}

const T1 = STREAM.find((item) => item.role === 't1')?.letter ?? ''
const T2 = STREAM.find((item) => item.role === 't2')?.letter ?? ''
/** حروف جدول بازیابی در راهنما — حرف‌های جریان + چند حرف پرکننده */
const GRID_LETTERS: readonly string[] = [...STREAM.map((item) => item.letter), 'گ', 'چ', 'ژ']

function StreamItem({ letter, role }: { letter: string; role: Role }) {
  return (
    <div className={styles.streamStage}>
      <span className={`${styles.item} ${ROLE_CLASS[role]}`}>
        <bdi>{letter}</bdi>
      </span>
    </div>
  )
}

export default function AttentionalBlinkGuide({ onFirstPlaybackEnd }: GuideHandleProps) {
  return (
    <GameGuide
      onFirstPlaybackEnd={onFirstPlaybackEnd}
      steps={[
        {
          caption: 'نشان تمرکز می‌آید. آماده باش.',
          ms: 1100,
          scene: (
            <div className={styles.streamStage}>
              <span className={styles.fixation}>+</span>
            </div>
          ),
        },
        ...STREAM.map((item, i) => ({
          caption:
            item.role === 't1'
              ? 'این یکی روشن‌آبی است: اولین حرف رنگی. به خاطر بسپار.'
              : item.role === 't2'
                ? 'و این یکی سبز: دومین حرف رنگی. آن را هم به خاطر بسپار.'
                : i === 0
                  ? 'حرف‌ها یکی‌یکی رد می‌شوند. اینجا آهسته نشان می‌دهیم؛ در بازی خیلی تندتر است.'
                  : 'حرف‌های سیاه فقط عبور می‌کنند. به آن‌ها کار نداشته باش.',
          ms: item.role !== 'distractor' ? 2600 : i === 0 ? 2600 : 1100,
          scene: <StreamItem letter={item.letter} role={item.role} />,
        })),
        {
          caption: 'جریان که تمام شد، اول حرف روشن‌آبی و بعد حرف سبز را از جدول انتخاب کن.',
          ms: 4800,
          scene: (
            <GuideStack>
              <div className={styles.pickRow}>
                <span className={`${styles.pickChip} ${styles.pickT1}`}>
                  هدف اول: <bdi>{T1}</bdi>
                </span>
                <span className={`${styles.pickChip} ${styles.pickT2}`}>
                  هدف دوم: <bdi>{T2}</bdi>
                </span>
              </div>
              <div className={styles.letterGrid}>
                {GRID_LETTERS.map((letter) => (
                  <GuideDemo
                    key={letter}
                    className={`${styles.letterCell} ${letter === T1 || letter === T2 ? styles.letterPicked : ''}`}
                  >
                    <bdi>{letter}</bdi>
                  </GuideDemo>
                ))}
              </div>
            </GuideStack>
          ),
        },
        {
          caption: 'اگر حرف سبز را ندیدی ناراحت نشو؛ وقتی دو حرف رنگی نزدیک‌اند، دیدن دومی برای همه سخت است.',
          ms: 3600,
          scene: (
            <GuideStack>
              <GuideChips items={[T1, 'د', 'ف', T2]} highlight={[0, 3]} tone="green" />
            </GuideStack>
          ),
        },
      ]}
    />
  )
}
