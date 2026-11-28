/**
 * مدت شمارش خودکارِ حالت زنجیرهٔ برنامهٔ روزانه — از طول متن دستورالعمل
 * حساب می‌شود، نه ثابت.
 *
 * نشست ۱۷: شمارش ثابت ۵ ثانیه بود و فرصت خواندن دستورالعمل نمی‌داد.
 * مبنای محافظه‌کارانه ۲٫۵ واژه بر ثانیه + ۶ ثانیه وقفه برای نگاه به سطح و
 * دکمه‌ها؛ کف و سقف هم می‌دانند متن‌های خیلی کوتاه/بلند.
 */

export const AUTO_START_MIN_SECONDS = 15
export const AUTO_START_MAX_SECONDS = 40
const WORDS_PER_SECOND = 2.5
const SLACK_SECONDS = 6

/** ثانیهٔ شمارش خودکار برای متن با «شمار واژهٔ» داده‌شده */
export function autoStartSecondsFor(wordCount: number): number {
  const safeCount = Number.isFinite(wordCount) ? Math.max(0, wordCount) : 0
  const reading = Math.ceil(safeCount / WORDS_PER_SECOND)
  return Math.min(AUTO_START_MAX_SECONDS, Math.max(AUTO_START_MIN_SECONDS, reading + SLACK_SECONDS))
}
