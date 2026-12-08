import { PASSAGES_LEVEL_1 } from './passages-level-1'
import { PASSAGES_LEVEL_2 } from './passages-level-2'
import { PASSAGES_LEVEL_3 } from './passages-level-3'
import { PASSAGES_LEVEL_4 } from './passages-level-4'
import { PASSAGES_LEVEL_5 } from './passages-level-5'

/**
 * بانک متن‌های بلندخوانی — نشست ۱۸.
 *
 * گزارش کاربر: «همهٔ متن‌ها تکراری‌اند؛ سطح یک فقط یک جمله است». ریشه،
 * بانک ۱۵ متنی (۳ متن در هر سطح) بود: هر جلسه همان ۲ متنِ همیشگی را
 * نشان می‌داد. بانک از پنج فایل سطح‌بندی‌شده ساخته می‌شود و همهٔ متن‌ها
 * دست‌نویس‌اند — هیچ پیکره، مجموعهٔ بیرونی یا پایگاه داده‌ای در کار نیست.
 *
 * قواعد بانک (نگهبان: engine.test):
 *  - دست‌کم ۲۴ متن در هر سطح؛ متن‌ها یکتا
 *  - شمار واژهٔ هر متن داخل باند همان سطح (READING_LEVEL_WORD_BANDS)
 *  - هر متن دو سؤال چهارگزینه‌ای؛ پاسخ درست «عیناً» در متن آمده است
 *  - فقط نویسهٔ فارسی؛ بدون لاتین و بدون رقم
 */

/** یک سؤال فهم با چهار گزینه */
export interface ReadingQuestion {
  readonly prompt: string
  readonly choices: readonly string[]
  readonly correctIndex: number
}

/** یک متن بلندخوانی با سؤال‌های آن */
export interface ReadingPassage {
  readonly text: string
  readonly level: number
  readonly questions: readonly ReadingQuestion[]
}

/**
 * باند شمار واژهٔ هر سطح — کفِ هر سطح از کفِ سطح قبل بیشتر است تا
 * طول متن با سطح یکنواخت زیاد شود.
 */
export const READING_LEVEL_WORD_BANDS: Readonly<Record<number, readonly [number, number]>> = {
  1: [18, 32],
  2: [24, 44],
  3: [36, 60],
  4: [50, 84],
  5: [66, 110],
}

/** کل بانک — متن‌های هر سطح پشت سر هم */
export const PASSAGE_BANK_FA: readonly ReadingPassage[] = [
  ...PASSAGES_LEVEL_1,
  ...PASSAGES_LEVEL_2,
  ...PASSAGES_LEVEL_3,
  ...PASSAGES_LEVEL_4,
  ...PASSAGES_LEVEL_5,
]
