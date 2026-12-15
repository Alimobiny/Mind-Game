import styles from './skeleton.module.css'

/**
 * اسکلت‌بار درون‌صفحه (نشست ۲۱) — جای متنِ «در حال آماده‌سازی…» در گلوگاه‌های
 * صفحهٔ تمرین و برنامه. همان واژگان بصری PageSkeleton (نوار + بلوک با درخشش
 * آرام) در اندازهٔ فشرده. متن قبلی به‌عنوان نامِ دسترس‌پذیر می‌ماند تا
 * صفحه‌خوان‌ها وضعیت را همچنان اعلام کنند؛ data-testidهای تست‌ها هم دست‌نخورده‌اند.
 */

interface LoadingSkeletonProps {
  /** متنِ وضعیت — فقط برای صفحه‌خوان دیده می‌شود */
  readonly label: string
  readonly testId?: string
}

/** یک بلوکِ کارت‌مانند — برای شکافِ صحنهٔ بازی و گیت‌های صفحهٔ تمرین */
export function LoadingBlock({ label, testId }: LoadingSkeletonProps) {
  return (
    <div className={styles.compact} role="status" aria-label={label} aria-busy="true" data-testid={testId}>
      <span className={styles.bar} aria-hidden="true" />
      <span className={`${styles.block} ${styles.blockWide}`} aria-hidden="true" />
      <span className={styles.rowGroup} aria-hidden="true">
        <span className={styles.row} />
        <span className={`${styles.row} ${styles.rowShort}`} />
      </span>
    </div>
  )
}

/** ردیف‌های فهرست‌مانند — برای بارگذاری برنامهٔ روزانه (جای متن ساده) */
export function LoadingRows({ label, testId }: LoadingSkeletonProps) {
  return (
    <div
      className={`${styles.compact} ${styles.rows}`}
      role="status"
      aria-label={label}
      aria-busy="true"
      data-testid={testId}
    >
      <span className={styles.rowGroup} aria-hidden="true">
        <span className={styles.itemRow} />
        <span className={styles.itemRow} />
        <span className={`${styles.itemRow} ${styles.rowShort}`} />
      </span>
    </div>
  )
}
