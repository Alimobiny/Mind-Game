/**
 * نگهبان‌های ساختاری هجای فارسی — نشست ۱۸؛ از تست واژه‌نامه به این‌جا منتقل شد.
 *
 * خط فارسی مصوت‌های کوتاه را نمی‌نویسد، پس هر واژهٔ هجاشمارده با آوانوشت کامل
 * ثبت می‌شود و «درست‌بودن» هجاها فقط از روی خود داده سنجیده می‌شود:
 *  ۱. کنار هم گذاشتن هجاها پس از حذف اعراب، نیم‌فاصله و فاصله = خود واژه
 *  ۲. هر هجا دقیقاً یک هستهٔ مصوت دارد (نه صفر، نه دو)
 * سه بانک (واژه‌نامهٔ شمارش هجا، بانک یادآوری شنیداری، قطعه‌های ترکیب واژه) از
 * همین دو سنجش استفاده می‌کنند — بدون کپی سه‌گانهٔ یک تابع ظریف زبانی.
 * این ماژول فقط تست‌ها import می‌کنند و در باندل تولیدی نمی‌آید.
 */

const DIACRITIC = /[\u064B-\u0652\u0670]/

export const isDiacritic = (ch: string): boolean => DIACRITIC.test(ch)

/** متن بدون اعراب، نیم‌فاصله و فاصله */
export const barePersian = (text: string): string => text.replace(/[\u064B-\u0652\u0670]/g, '').replace(/\u200C/g, '').replace(/ /g, '')

/**
 * شمار هستهٔ مصوت یک هجا — قاعده‌های تلفظ فارسی معیار:
 *  - اعراب کوتاه (َ ُ ِ) مصوت‌اند
 *  - «آ» همیشه مصوت است؛ «ا» مصوت است مگر در آغاز هجا پیش از مصوت یا
 *    نیم‌مصوت (او، ای، اَ) که همخوانِ آغاز است
 *  - «و» در آغاز هجا همخوان است (وا، وید) مگر اینکه تنها حرف هجا باشد (و)؛
 *    در ترکیب «خوا» مصوت نیست
 *  - «ی» در آغاز هجا همخوان است (یا، یَد)؛ پیش از مصوتِ بعدی همخوان است
 *    (ریا) و پس از «ا»ٔ شمرده‌شده دوجهته است (چای)
 *  - «ه»ٔ پایانی فقط وقتی مصوت است که هجا مصوت دیگری نداشته باشد
 * هر هجای بی‌مصوتِ نوشتاری (مانند «گل») هم مصوت کوتاهش باید نوشته شده باشد.
 */
export function countVowelNuclei(part: string): number {
  const chars = [...part]
  let count = 0
  let afterCountedAlef = false
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i] as string
    const previous = i > 0 ? (chars[i - 1] as string) : ''
    const next = i + 1 < chars.length ? (chars[i + 1] as string) : ''
    const countedBefore = afterCountedAlef
    afterCountedAlef = false
    if (isDiacritic(ch)) {
      count += 1
      continue
    }
    if (ch === 'ا' || ch === 'آ') {
      if (i === 0 && ch === 'ا' && (isDiacritic(next) || next === 'و' || next === 'ی')) continue
      count += 1
      afterCountedAlef = true
      continue
    }
    if (ch === 'و') {
      if (i === 0) {
        if (chars.length === 1) count += 1
        continue
      }
      if (previous === 'خ' && next === 'ا') continue
      if ((previous === 'ا' || previous === 'آ') && countedBefore) continue
      count += 1
      continue
    }
    if (ch === 'ی') {
      if (i === 0 || isDiacritic(previous)) continue
      if (next === 'ا' || next === 'آ' || next === 'و') continue
      if (previous === 'ا' && countedBefore) continue
      count += 1
    }
  }
  // «ه»ٔ پایانی بی‌مصوتِ پیشین، خودش مصوت است (سه، ده، به)
  if (chars[chars.length - 1] === 'ه' && count === 0) count += 1
  return count
}
