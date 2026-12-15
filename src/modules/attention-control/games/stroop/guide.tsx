import type { CSSProperties } from 'react'
import { GameGuide } from '../../../../components/game/GameGuide'
import type { GuideHandleProps } from '../../../../components/game/GameGuide'
import { GuideDemo, GuideStack } from '../../../../components/game/GuideParts'
import gameStyles from '../../../../components/game/game.module.css'
import { STROOP_COLORS, STROOP_COLOR_LABELS_FA, type StroopColorKey } from './engine'
import styles from './stroop.module.css'

/**
 * راهنمای بصری «استرووپ» (موج دوم راهنماها — نشست ۲۱) — با ظاهر واقعی
 * بازی: واژهٔ رنگی با جوهرِ دیگری روی قطرهٔ مرکب، و چهار دکمهٔ رنگ. همان
 * نمونهٔ دستورالعمل («سبز» با جوهر قرمز → قرمز) بازنمایی می‌شود.
 */

/** کلید رنگ → رنگ CSS — همان چهار رنگی که StroopGame با آن می‌کشد */
const INK_CSS_COLORS: Readonly<Record<StroopColorKey, string>> = {
  red: '#ef4444',
  blue: '#3b82f6',
  green: '#22c55e',
  yellow: '#eab308',
}

/** مسیر قطرهٔ مرکب — عیناً همان مسیر SVG بازی */
const INK_BLOB_PATH =
  'M100 8 C 138 8, 168 34, 172 72 C 176 112, 148 150, 100 152 C 52 150, 24 112, 28 72 C 32 34, 62 8, 100 8 Z M 60 30 C 44 44, 36 60, 38 80 C 40 96, 52 108, 66 112 C 56 96, 52 78, 58 58 C 62 46, 68 38, 78 32 C 70 28, 64 27, 60 30 Z'

/* اندازه‌های بازی برای صفحهٔ کامل‌اند؛ این‌جا به قاب راهنما جمع می‌شوند */
const WORD_BOX_STYLE = { position: 'relative', display: 'grid', placeItems: 'center', height: 150, width: '100%', maxWidth: 300 } as CSSProperties
const BLOB_STYLE = { width: 190 } as CSSProperties
const WORD_STYLE = { fontSize: '3rem' } as CSSProperties
const ANSWER_ROW_STYLE = { maxWidth: 300 } as CSSProperties

interface InkWordProps {
  /** واژه‌ای که نوشته شده */
  readonly word: StroopColorKey
  /** رنگ جوهرِ آن — این است که باید انتخاب شود */
  readonly ink: StroopColorKey
  /** گزینهٔ انتخاب‌شده — قاب روشن «این انتخاب شد» */
  readonly picked?: StroopColorKey
  /** پیل کوتاه نتیجه — مثل خودِ بازی پس از پاسخ */
  readonly correct?: boolean
}

/** واژهٔ رنگی روی قطرهٔ مرکب + چهار دکمهٔ رنگ — همان کلاس‌های بازی */
function InkWord({ word, ink, picked, correct = false }: InkWordProps) {
  return (
    <GuideStack>
      <div style={WORD_BOX_STYLE}>
        <svg className={styles.inkBlob} style={BLOB_STYLE} viewBox="0 0 200 160" aria-hidden="true">
          <path
            className={styles.inkBlobPath}
            style={{ fill: INK_CSS_COLORS[ink], fillOpacity: 0.14 }}
            d={INK_BLOB_PATH}
          />
        </svg>
        <div
          className={`${gameStyles.bigNumber} ${styles.word}`}
          style={{ ...WORD_STYLE, color: INK_CSS_COLORS[ink] }}
        >
          {STROOP_COLOR_LABELS_FA[word]}
        </div>
      </div>
      {correct ? <div className={styles.flashPill}>درست ✓</div> : null}
      <div className={styles.answerRow} style={ANSWER_ROW_STYLE}>
        {STROOP_COLORS.map((key) => (
          <GuideDemo key={key} className={styles.colorButton} picked={picked === key}>
            <span className={styles.chip} style={{ background: INK_CSS_COLORS[key] }} />
            <span>{STROOP_COLOR_LABELS_FA[key]}</span>
          </GuideDemo>
        ))}
      </div>
    </GuideStack>
  )
}

export default function StroopGuide({ onFirstPlaybackEnd }: GuideHandleProps) {
  return (
    <GameGuide
      onFirstPlaybackEnd={onFirstPlaybackEnd}
      steps={[
        {
          caption: 'وسط صفحه یک واژه می‌آید که با یک رنگ نوشته شده — اینجا «سبز» با جوهر قرمز.',
          ms: 3800,
          scene: <InkWord word="green" ink="red" />,
        },
        {
          caption: 'به معنی واژه نگاه نکن. رنگی را که واژه با آن نوشته شده انتخاب کن: اینجا قرمز.',
          ms: 4400,
          scene: <InkWord word="green" ink="red" picked="red" />,
        },
        {
          caption: 'بعضی واژه‌ها با رنگ خودشان نوشته شده‌اند و راحت‌اند. باز هم به رنگ جوهر اعتماد کن.',
          ms: 4400,
          scene: <InkWord word="blue" ink="blue" picked="blue" />,
        },
        {
          caption: 'بعد از هر انتخاب، درست یا غلط را همان لحظه می‌بینی و واژهٔ بعدی می‌آید.',
          ms: 3200,
          scene: <InkWord word="green" ink="red" picked="red" correct />,
        },
      ]}
    />
  )
}
