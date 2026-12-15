import { GameGuide } from '../../../../components/game/GameGuide'
import type { GuideHandleProps } from '../../../../components/game/GameGuide'
import { GuideDemo, GuideNote, GuideStack } from '../../../../components/game/GuideParts'
import gameStyles from '../../../../components/game/game.module.css'
import type { PatternCell } from './engine'
import styles from './pattern-completion.module.css'

/**
 * راهنمای بصری «تکمیل الگو» (موج دوم راهنماها — نشست ۲۱) — با ظاهر واقعی
 * بازی: جدول ۳×۳ با خانهٔ خالی و چهار گزینه. نمونهٔ ساده و بی‌ابهام: هر
 * سطر یک شکل و هر ستون یک رنگ؛ خانهٔ خالی = مثلث سبز.
 */

/** کلید رنگ → رنگ CSS — همان چهار رنگی که بازی با آن می‌کشد */
const CELL_CSS_COLORS: Readonly<Record<PatternCell['color'], string>> = {
  red: '#ef4444',
  blue: '#3b82f6',
  green: '#22c55e',
  yellow: '#eab308',
}

const SHAPE_BY_ROW: readonly PatternCell['shape'][] = ['circle', 'square', 'triangle']
const COLOR_BY_COLUMN: readonly PatternCell['color'][] = ['red', 'blue', 'green']

/** خانهٔ پاسخ — سطر سوم (مثلث) و ستون سوم (سبز) */
const ANSWER: PatternCell = { shape: 'triangle', color: 'green', count: 1 }

/** نمونهٔ جدول — خانهٔ آخر (پایین راست) خالی */
const SAMPLE: readonly (PatternCell | null)[] = SHAPE_BY_ROW.flatMap((shape) =>
  COLOR_BY_COLUMN.map((color): PatternCell => ({ shape, color, count: 1 })),
).map((cell, i) => (i === 8 ? null : cell))

/** گزینه‌ها — پاسخ درست + سه فریب که هر کدام فقط در یک ویژگی می‌خوانند */
const OPTIONS: readonly PatternCell[] = [
  ANSWER,
  { shape: 'triangle', color: 'red', count: 1 },
  { shape: 'circle', color: 'green', count: 1 },
  { shape: 'square', color: 'blue', count: 1 },
]

/** ترسیم یک خانه — همان SVG بازی: «شمار» عدد شکل کوچک، کاملاً هندسی */
function CellArt({ cell }: { readonly cell: PatternCell }) {
  const fill = CELL_CSS_COLORS[cell.color]
  return (
    <span className={styles.cellShapes} aria-hidden="true">
      {Array.from({ length: cell.count }, (_, i) => (
        <svg key={i} className={styles.shape} viewBox="0 0 24 24" focusable="false">
          {cell.shape === 'circle' ? (
            <circle cx="12" cy="12" r="9" fill={fill} />
          ) : cell.shape === 'square' ? (
            <rect x="4" y="4" width="16" height="16" rx="2" fill={fill} />
          ) : (
            <polygon points="12,3.5 21,20 3,20" fill={fill} />
          )}
        </svg>
      ))}
    </span>
  )
}

/** جدول ۳×۳ — با completed خانهٔ خالی هم پر می‌شود */
function Matrix({ completed = false }: { readonly completed?: boolean }) {
  return (
    <div className={styles.matrix} style={{ width: '100%', maxWidth: 250 }} aria-label="ماتریس الگو">
      {SAMPLE.map((cell, i) =>
        cell === null && !completed ? (
          <div key={i} className={`${styles.cell} ${styles.emptyCell}`}>
            <span className={styles.questionMark}>؟</span>
          </div>
        ) : (
          <div key={i} className={styles.cell}>
            <CellArt cell={cell ?? ANSWER} />
          </div>
        ),
      )}
    </div>
  )
}

/** چهار گزینه — با picked گزینهٔ درست قاب روشن دارد */
function Options({ picked = false }: { readonly picked?: boolean }) {
  return (
    <div className={styles.options} style={{ width: '100%', maxWidth: 220 }}>
      {OPTIONS.map((option, index) => (
        <GuideDemo key={index} className={styles.optionButton} picked={picked && index === 0}>
          <CellArt cell={option} />
        </GuideDemo>
      ))}
    </div>
  )
}

export default function PatternCompletionGuide({ onFirstPlaybackEnd }: GuideHandleProps) {
  return (
    <GameGuide
      onFirstPlaybackEnd={onFirstPlaybackEnd}
      steps={[
        {
          caption: 'یک جدول ۳×۳ از شکل‌های رنگی می‌آید. خانهٔ آخرش خالی است.',
          ms: 3400,
          scene: (
            <GuideStack>
              <p className={gameStyles.hint}>خانه خالی با کدام گزینه کامل می‌شود؟</p>
              <Matrix />
            </GuideStack>
          ),
        },
        {
          caption: 'ببین شکل‌ها در هر سطر و هر ستون با چه قاعده‌ای چیده شده‌اند: تعداد، رنگ یا شکل.',
          ms: 4600,
          scene: (
            <GuideStack>
              <Matrix />
              <GuideNote>اینجا هر سطر یک شکل دارد و هر ستون یک رنگ</GuideNote>
            </GuideStack>
          ),
        },
        {
          caption: 'از بین گزینه‌ها آن‌که را انتخاب کن که خانهٔ خالی را کامل می‌کند: مثلث سبز.',
          ms: 4200,
          scene: (
            <GuideStack>
              <Matrix />
              <Options picked />
            </GuideStack>
          ),
        },
        {
          caption: 'با انتخاب گزینه، پاسخ ثبت می‌شود و جدول بعدی می‌آید.',
          ms: 2800,
          scene: (
            <GuideStack>
              <Matrix completed />
              <Options picked />
            </GuideStack>
          ),
        },
      ]}
    />
  )
}
