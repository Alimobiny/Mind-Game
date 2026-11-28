import type { ReactNode } from 'react'
import { e2e } from '../../utils/e2e'
import styles from './guide-parts.module.css'

/**
 * قطعات مشترک صحنه‌های راهنمای بصری — عناصر نمایشیِ بدون تعامل. راهنمای
 * هر بازی با همین‌ها و کلاس‌های CSS خودِ بازی صحنه می‌سازد (نشست ۱۷).
 */

/** ستون عمودی با فاصلهٔ یکنواخت */
export function GuideStack({ children }: { children: ReactNode }) {
  return <div className={styles.stack}>{children}</div>
}

/** ردیف چپ‌به‌راست برای توالی‌های زمانی — قدیمی‌ترین در چپ، تازه‌ترین در راست */
export function GuideRow({ children }: { children: ReactNode }) {
  return <div className={styles.row}>{children}</div>
}

/** متن کم‌رنگ توضیحی زیر صحنه */
export function GuideNote({ children }: { children: ReactNode }) {
  return <p className={styles.note}>{children}</p>
}

export type GuideTone = 'blue' | 'amber' | 'green'

const TONE_CLASS: Readonly<Record<GuideTone, string>> = {
  blue: styles.chipBlue,
  amber: styles.chipAmber,
  green: styles.chipGreen,
}

export interface GuideChipsProps {
  /** عناصر توالی به ترتیب (چپ به راست) */
  readonly items: readonly string[]
  /** مختص‌های برجسته — مثلاً حرف فعلی و حرفِ n گام قبل */
  readonly highlight?: readonly number[]
  /** رنگ برجستگی — هم‌رنگ جریانِ مربوط در بازی */
  readonly tone?: GuideTone
  /** مختص‌هایی که کم‌رنگ دیده می‌شوند (پیش‌فرض: همهٔ غیربرجسته‌ها) */
  readonly dim?: readonly number[]
}

/** ردیف چیپِ یک توالی با برجسته‌سازی عناصر دلخواه */
export function GuideChips({ items, highlight = [], tone = 'blue', dim }: GuideChipsProps) {
  return (
    <GuideRow>
      {items.map((item, i) => {
        const on = highlight.includes(i)
        const dimmed = dim ? dim.includes(i) : highlight.length > 0 && !on
        return (
          <span
            key={`${item}-${i}`}
            className={`${styles.chip} ${on ? TONE_CLASS[tone] : ''} ${dimmed ? styles.chipDim : ''}`}
            data-guide-chip=""
            data-on={e2e(on ? 'true' : 'false')}
          >
            {item}
          </span>
        )
      })}
    </GuideRow>
  )
}

/** برچسب کوچک — «الان»، «۲ گام قبل» */
export function GuideTag({ children }: { children: ReactNode }) {
  return <span className={styles.tag}>{children}</span>
}

/**
 * دکمهٔ نمایشی — فقط شکلِ دکمهٔ واقعی (با کلاس CSS خود بازی) بدون هیچ
 * رفتار؛ در صحنهٔ راهنما pointer-events خاموش است.
 */
export function GuideDemo({
  children,
  className,
  picked = false,
}: {
  children: ReactNode
  /** کلاس دکمهٔ واقعی بازی */
  className?: string
  /** قاب روشنِ «این انتخاب شد» */
  picked?: boolean
}) {
  return (
    <span className={`${styles.demo} ${className ?? ''} ${picked ? styles.pick : ''}`} aria-hidden="true">
      {children}
    </span>
  )
}
