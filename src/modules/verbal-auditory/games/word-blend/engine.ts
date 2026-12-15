import type {
  ExerciseConfig,
  ExerciseDefinition,
  ExerciseState,
  ExerciseSummary,
  ExerciseTrial,
  RecordedTrial,
} from '../../../../core/types'
import { SeededRandom } from '../../../../core/randomization/seeded-random'
import { deriveTrialSeed } from '../../../../core/randomization/derive-seed'
import { summarizeOutcomes } from '../../../../core/scoring/scoring'
import { GENERATED_BLEND_POOL } from './blend-generator'

/**
 * ترکیب واژه (Word Blend) — حوزهٔ زبانی-شنیداری؛ موج زبانی؛ نخستین بازیِ
 * ساخته‌شده روی زیرساخت صدای محلی (audio/speech).
 *
 * قطعات یک واژه (هجا/واحد معنایی) یکی‌یکی شنیده می‌شوند — یا در جبرانِ
 * نمایشی، یکی‌یکی دیده — و کاربر واژهٔ ساخته‌شده از آن قطعات را از میان
 * چهار گزینه انتخاب می‌کند: تمرین «ترکیب واجی»، پایهٔ خواندن و املای فارسی.
 *
 * هجاشکنی فارسی خودکار خطاپذیر است (صداهای کوتاه نوشته نمی‌شوند)، پس بانک
 * { word, parts } دست‌ساز و کامنت‌گذاری‌شده است — الگوی «بانک اعتبارسنجی‌شدهٔ»
 * شمارش هجا. موتور خالص است؛ پخش صدا فقط در کامپوننت.
 *
 * نشست ۲۰ — بانک بزرگ و حافظهٔ «دیده‌شده‌ها»: کنار بانک دست‌نویس (مرکب‌ها
 * و قطعه‌بندی‌های دست‌چین)، سطوح ۱ تا ۳ از واژه‌نامهٔ هجاشمارده مدخل می‌گیرند
 * (blend-generator.ts). واژه‌های هدفِ کل جلسه از پیش و از بذر جلسه ساخته
 * می‌شوند: در یک جلسه هیچ واژه‌ای دو بار نمی‌آید و واژه‌های جلسه‌های اخیر
 * (config.recentTexts) دور می‌مانند.
 */

/** یک مدخل بانک: واژه + قطعاتش (به ترتیب خوانده‌شدن) */
export interface BlendEntry {
  readonly word: string
  readonly parts: readonly string[]
  readonly level: number
}

/** حافظهٔ «دیده‌شده‌ها» — واژه‌های اخیر همین سطح، جدید → قدیم */
export type RecentTexts = readonly string[]

/**
 * بانک دست‌نویس — ۱۶۲ مدخل؛ همهٔ واژه‌ها دو قطعه دارند و اتصال قطعات (پس از
 * حذف اعراب و نیم‌فاصله) دوباره همان واژه را می‌سازد — تست تضمین می‌کند.
 * نردبان: قطعه‌بندی هجایی ساده → واژهٔ مرکب → مرکب‌های نیم‌فاصله‌ای.
 * سطوح ۱ تا ۳ علاوه بر این‌ها مدخل تولیدشده از واژه‌نامه دارند.
 */
export const BLEND_BANK_FA: readonly BlendEntry[] = [
  // ─── سطح ۱ — قطعه‌بندی هجایی ساده ───
  { word: 'کتاب', parts: ['کت', 'اب'], level: 1 }, // کت + اب
  { word: 'پنبه', parts: ['پن', 'به'], level: 1 }, // پن + به
  { word: 'ماهی', parts: ['ما', 'هی'], level: 1 }, // ما + هی
  { word: 'درخت', parts: ['دَر', 'خت'], level: 1 }, // دَر + خت
  { word: 'پرده', parts: ['پُر', 'ده'], level: 1 }, // پُر + ده
  { word: 'خانه', parts: ['خا', 'نه'], level: 1 }, // خا + نه
  { word: 'شیرین', parts: ['شی', 'رین'], level: 1 }, // شی + رین
  { word: 'آبشار', parts: ['آب', 'شار'], level: 1 }, // آب + شار
  // ─── سطح ۲ — دو قطعه، واژهٔ طولانی‌تر ───
  { word: 'پنجره', parts: ['پن', 'جره'], level: 2 }, // پن + جره
  { word: 'مدرسه', parts: ['مدر', 'سه'], level: 2 }, // مدر + سه
  { word: 'فرشته', parts: ['فرش', 'ته'], level: 2 }, // فرش + ته
  { word: 'ستاره', parts: ['ستا', 'ره'], level: 2 }, // ستا + ره
  { word: 'گلدان', parts: ['گل', 'دان'], level: 2 }, // گل + دان
  { word: 'خورشید', parts: ['خور', 'شید'], level: 2 }, // خور + شید
  { word: 'دوچرخه', parts: ['دو', 'چرخه'], level: 2 }, // دو + چرخه
  { word: 'سماور', parts: ['سما', 'ور'], level: 2 }, // سما + ور
  // ─── سطح ۳ — قطعهٔ ترکیبی سخت‌تر ───
  { word: 'پرتقال', parts: ['پُرَت', 'قال'], level: 3 }, // پُرَت + قال
  { word: 'گوسفند', parts: ['گو', 'سفند'], level: 3 }, // گو + سفند
  { word: 'هواپیما', parts: ['هوا', 'پیما'], level: 3 }, // هوا + پیما
  { word: 'کارخانه', parts: ['کار', 'خانه'], level: 3 }, // کار + خانه
  { word: 'دریاچه', parts: ['دریا', 'چه'], level: 3 }, // دریا + چه
  { word: 'نردبان', parts: ['نَرد', 'بان'], level: 3 }, // نَرد + بان
  { word: 'بادکنک', parts: ['باد', 'کنک'], level: 3 }, // باد + کنک
  { word: 'یخچال', parts: ['یَخ', 'چال'], level: 3 }, // یَخ + چال
  // ─── سطح ۴ — واژهٔ مرکبِ پیوسته (دو واحد معنایی) ───
  { word: 'گلخانه', parts: ['گل', 'خانه'], level: 4 }, // گل + خانه
  { word: 'کتابخانه', parts: ['کتاب', 'خانه'], level: 4 }, // کتاب + خانه
  { word: 'ماهواره', parts: ['ماه', 'واره'], level: 4 }, // ماه + واره
  { word: 'آبمیوه', parts: ['آب', 'میوه'], level: 4 }, // آب + میوه
  { word: 'شهربازی', parts: ['شهر', 'بازی'], level: 4 }, // شهر + بازی
  { word: 'سنگفرش', parts: ['سنگ', 'فرش'], level: 4 }, // سنگ + فرش
  { word: 'پرچمدار', parts: ['پرچم', 'دار'], level: 4 }, // پرچم + دار
  { word: 'هندوانه', parts: ['هندو', 'انه'], level: 4 }, // هندو + انه
  { word: 'آتشکده', parts: ['آتش', 'کده'], level: 4 }, // آتش + کده
  { word: 'شاهنامه', parts: ['شاه', 'نامه'], level: 4 }, // شاه + نامه
  { word: 'بارانداز', parts: ['بار', 'انداز'], level: 4 }, // بار + انداز
  { word: 'چهارپایه', parts: ['چهار', 'پایه'], level: 4 }, // چهار + پایه
  { word: 'مهماندار', parts: ['مهمان', 'دار'], level: 4 }, // مهمان + دار
  { word: 'هوانورد', parts: ['هوا', 'نورد'], level: 4 }, // هوا + نورد
  { word: 'خداحافظ', parts: ['خدا', 'حافظ'], level: 4 }, // خدا + حافظ
  { word: 'جوانمرد', parts: ['جوان', 'مرد'], level: 4 }, // جوان + مرد
  { word: 'چمنزار', parts: ['چمن', 'زار'], level: 4 }, // چمن + زار
  { word: 'گندمزار', parts: ['گندم', 'زار'], level: 4 }, // گندم + زار
  { word: 'توپخانه', parts: ['توپ', 'خانه'], level: 4 }, // توپ + خانه
  { word: 'خوابگاه', parts: ['خواب', 'گاه'], level: 4 }, // خواب + گاه
  { word: 'راهنما', parts: ['راه', 'نما'], level: 4 }, // راه + نما
  { word: 'گرمابه', parts: ['گرما', 'به'], level: 4 }, // گرما + به
  { word: 'گردنبند', parts: ['گردن', 'بند'], level: 4 }, // گردن + بند
  { word: 'یادگار', parts: ['یاد', 'گار'], level: 4 }, // یاد + گار
  { word: 'شاهکار', parts: ['شاه', 'کار'], level: 4 }, // شاه + کار
  { word: 'آبگوشت', parts: ['آب', 'گوشت'], level: 4 }, // آب + گوشت
  { word: 'بادگیر', parts: ['باد', 'گیر'], level: 4 }, // باد + گیر
  { word: 'راهرو', parts: ['راه', 'رو'], level: 4 }, // راه + رو
  { word: 'ورزشکار', parts: ['ورزش', 'کار'], level: 4 }, // ورزش + کار
  { word: 'خویشاوند', parts: ['خویش', 'اوند'], level: 4 }, // خویش + اوند
  { word: 'شاهراه', parts: ['شاه', 'راه'], level: 4 }, // شاه + راه
  { word: 'سودمند', parts: ['سود', 'مند'], level: 4 }, // سود + مند
  { word: 'توانمند', parts: ['توان', 'مند'], level: 4 }, // توان + مند
  { word: 'ثروتمند', parts: ['ثروت', 'مند'], level: 4 }, // ثروت + مند
  { word: 'هوشمند', parts: ['هوش', 'مند'], level: 4 }, // هوش + مند
  { word: 'دانشمند', parts: ['دانش', 'مند'], level: 4 }, // دانش + مند
  { word: 'هنرمند', parts: ['هنر', 'مند'], level: 4 }, // هنر + مند
  { word: 'اندوهگین', parts: ['اندوه', 'گین'], level: 4 }, // اندوه + گین
  { word: 'ناخدا', parts: ['نا', 'خدا'], level: 4 }, // نا + خدا
  { word: 'کمربند', parts: ['کمر', 'بند'], level: 4 }, // کمر + بند
  { word: 'دستبند', parts: ['دست', 'بند'], level: 4 }, // دست + بند
  { word: 'بازوبند', parts: ['بازو', 'بند'], level: 4 }, // بازو + بند
  { word: 'سرپناه', parts: ['سر', 'پناه'], level: 4 }, // سر + پناه
  { word: 'گلستان', parts: ['گل', 'ستان'], level: 4 }, // گل + ستان
  { word: 'کوهستان', parts: ['کوه', 'ستان'], level: 4 }, // کوه + ستان
  { word: 'دانشجو', parts: ['دانش', 'جو'], level: 4 }, // دانش + جو
  { word: 'دانشگاه', parts: ['دانش', 'گاه'], level: 4 }, // دانش + گاه
  { word: 'فروشگاه', parts: ['فروش', 'گاه'], level: 4 }, // فروش + گاه
  { word: 'فرودگاه', parts: ['فرود', 'گاه'], level: 4 }, // فرود + گاه
  { word: 'ورزشگاه', parts: ['ورزش', 'گاه'], level: 4 }, // ورزش + گاه
  { word: 'ایستگاه', parts: ['ایست', 'گاه'], level: 4 }, // ایست + گاه
  { word: 'آشپزخانه', parts: ['آشپز', 'خانه'], level: 4 }, // آشپز + خانه
  { word: 'بیمارستان', parts: ['بیمار', 'ستان'], level: 4 }, // بیمار + ستان
  { word: 'کارگردان', parts: ['کار', 'گردان'], level: 4 }, // کار + گردان
  { word: 'فیلمبردار', parts: ['فیلم', 'بردار'], level: 4 }, // فیلم + بردار
  { word: 'باغبان', parts: ['باغ', 'بان'], level: 4 }, // باغ + بان
  { word: 'چترباز', parts: ['چتر', 'باز'], level: 4 }, // چتر + باز
  { word: 'دریانورد', parts: ['دریا', 'نورد'], level: 4 }, // دریا + نورد
  { word: 'بازیگر', parts: ['بازی', 'گر'], level: 4 }, // بازی + گر
  { word: 'کشاورز', parts: ['کشا', 'ورز'], level: 4 }, // کشا + ورز
  { word: 'پدربزرگ', parts: ['پدر', 'بزرگ'], level: 4 }, // پدر + بزرگ
  { word: 'مادربزرگ', parts: ['مادر', 'بزرگ'], level: 4 }, // مادر + بزرگ
  { word: 'سرانجام', parts: ['سرا', 'نجام'], level: 4 }, // سر + آنجام
  { word: 'سرگذشت', parts: ['سر', 'گذشت'], level: 4 }, // سر + گذشت
  { word: 'سرمایه', parts: ['سر', 'مایه'], level: 4 }, // سر + مایه
  { word: 'دستمال', parts: ['دست', 'مال'], level: 4 }, // دست + مال
  { word: 'داروساز', parts: ['دارو', 'ساز'], level: 4 }, // دارو + ساز
  { word: 'داروخانه', parts: ['دارو', 'خانه'], level: 4 }, // دارو + خانه
  { word: 'مدادرنگی', parts: ['مداد', 'رنگی'], level: 4 }, // مداد + رنگی
  // ─── سطح ۵ — مرکب‌های نیم‌فاصله‌ای و کمتر رایج ───
  { word: 'چراغ‌دان', parts: ['چراغ', 'دان'], level: 5 }, // چراغ + دان
  { word: 'پنبه‌زن', parts: ['پنبه', 'زن'], level: 5 }, // پنبه + زن
  { word: 'چای‌دان', parts: ['چای', 'دان'], level: 5 }, // چای + دان
  { word: 'شتربان', parts: ['شتر', 'بان'], level: 5 }, // شتر + بان
  { word: 'کفشدوزن', parts: ['کفش', 'دوزن'], level: 5 }, // کفش + دوزن
  { word: 'دریانوردی', parts: ['دریا', 'نوردی'], level: 5 }, // دریا + نوردی
  { word: 'آتش‌نشانی', parts: ['آتش', 'نشانی'], level: 5 }, // آتش + نشانی
  { word: 'دستمال‌کاغذی', parts: ['دستمال', 'کاغذی'], level: 5 }, // دستمال + کاغذی
  { word: 'سیب‌زمینی', parts: ['سیب', 'زمینی'], level: 5 }, // سیب + زمینی
  { word: 'زیر‌زمینی', parts: ['زیر', 'زمینی'], level: 5 }, // زیر + زمینی
  { word: 'ماهی‌گیر', parts: ['ماهی', 'گیر'], level: 5 }, // ماهی + گیر
  { word: 'ماهی‌گیری', parts: ['ماهی', 'گیری'], level: 5 }, // ماهی + گیری
  { word: 'ستاره‌شناس', parts: ['ستاره', 'شناس'], level: 5 }, // ستاره + شناس
  { word: 'ستاره‌شناسی', parts: ['ستاره', 'شناسی'], level: 5 }, // ستاره + شناسی
  { word: 'گیاه‌شناس', parts: ['گیاه', 'شناس'], level: 5 }, // گیاه + شناس
  { word: 'گیاه‌شناسی', parts: ['گیاه', 'شناسی'], level: 5 }, // گیاه + شناسی
  { word: 'زمین‌شناس', parts: ['زمین', 'شناس'], level: 5 }, // زمین + شناس
  { word: 'زمین‌شناسی', parts: ['زمین', 'شناسی'], level: 5 }, // زمین + شناسی
  { word: 'زبان‌شناس', parts: ['زبان', 'شناس'], level: 5 }, // زبان + شناس
  { word: 'زبان‌شناسی', parts: ['زبان', 'شناسی'], level: 5 }, // زبان + شناسی
  { word: 'پرنده‌شناس', parts: ['پرنده', 'شناس'], level: 5 }, // پرنده + شناس
  { word: 'حشره‌شناس', parts: ['حشره', 'شناس'], level: 5 }, // حشره + شناس
  { word: 'حشره‌شناسی', parts: ['حشره', 'شناسی'], level: 5 }, // حشره + شناسی
  { word: 'شیرینی‌پز', parts: ['شیرینی', 'پز'], level: 5 }, // شیرینی + پز
  { word: 'شیرینی‌پزی', parts: ['شیرینی', 'پزی'], level: 5 }, // شیرینی + پزی
  { word: 'کباب‌پز', parts: ['کباب', 'پز'], level: 5 }, // کباب + پز
  { word: 'کفش‌دوز', parts: ['کفش', 'دوز'], level: 5 }, // کفش + دوز
  { word: 'خط‌کش', parts: ['خط', 'کش'], level: 5 }, // خط + کش
  { word: 'چای‌خانه', parts: ['چای', 'خانه'], level: 5 }, // چای + خانه
  { word: 'قهوه‌خانه', parts: ['قهوه', 'خانه'], level: 5 }, // قهوه + خانه
  { word: 'قهوه‌جوش', parts: ['قهوه', 'جوش'], level: 5 }, // قهوه + جوش
  { word: 'نمک‌دان', parts: ['نمک', 'دان'], level: 5 }, // نمک + دان
  { word: 'شکر‌دان', parts: ['شکر', 'دان'], level: 5 }, // شکر + دان
  { word: 'آب‌بازی', parts: ['آب', 'بازی'], level: 5 }, // آب + بازی
  { word: 'آب‌تنی', parts: ['آب', 'تنی'], level: 5 }, // آب + تنی
  { word: 'آب‌نما', parts: ['آب', 'نما'], level: 5 }, // آب + نما
  { word: 'آتش‌بازی', parts: ['آتش', 'بازی'], level: 5 }, // آتش + بازی
  { word: 'برف‌بازی', parts: ['برف', 'بازی'], level: 5 }, // برف + بازی
  { word: 'فیلم‌نامه', parts: ['فیلم', 'نامه'], level: 5 }, // فیلم + نامه
  { word: 'نامه‌نویس', parts: ['نامه', 'نویس'], level: 5 }, // نامه + نویس
  { word: 'ترانه‌سرا', parts: ['ترانه', 'سرا'], level: 5 }, // ترانه + سرا
  { word: 'روزنامه‌نگار', parts: ['روزنامه', 'نگار'], level: 5 }, // روزنامه + نگار
  { word: 'قصه‌خوانی', parts: ['قصه', 'خوانی'], level: 5 }, // قصه + خوانی
  { word: 'شعر‌خوانی', parts: ['شعر', 'خوانی'], level: 5 }, // شعر + خوانی
  { word: 'گل‌فروش', parts: ['گل', 'فروش'], level: 5 }, // گل + فروش
  { word: 'کتاب‌فروش', parts: ['کتاب', 'فروش'], level: 5 }, // کتاب + فروش
  { word: 'میوه‌فروش', parts: ['میوه', 'فروش'], level: 5 }, // میوه + فروش
  { word: 'شیرینی‌فروش', parts: ['شیرینی', 'فروش'], level: 5 }, // شیرینی + فروش
  { word: 'سبزی‌فروش', parts: ['سبزی', 'فروش'], level: 5 }, // سبزی + فروش
  { word: 'گل‌فروشی', parts: ['گل', 'فروشی'], level: 5 }, // گل + فروشی
  { word: 'کتاب‌فروشی', parts: ['کتاب', 'فروشی'], level: 5 }, // کتاب + فروشی
  { word: 'راه‌آهن', parts: ['راه', 'آهن'], level: 5 }, // راه + آهن
  { word: 'کار‌آگاه', parts: ['کار', 'آگاه'], level: 5 }, // کار + آگاه
  { word: 'کار‌آموز', parts: ['کار', 'آموز'], level: 5 }, // کار + آموز
  { word: 'دانش‌آموز', parts: ['دانش', 'آموز'], level: 5 }, // دانش + آموز
  { word: 'هفت‌سین', parts: ['هفت', 'سین'], level: 5 }, // هفت + سین
  { word: 'قطب‌نما', parts: ['قطب', 'نما'], level: 5 }, // قطب + نما
  { word: 'ساعت‌شنی', parts: ['ساعت', 'شنی'], level: 5 }, // ساعت + شنی
  { word: 'سپیده‌دم', parts: ['سپیده', 'دم'], level: 5 }, // سپیده + دم
  { word: 'پیش‌خدمت', parts: ['پیش', 'خدمت'], level: 5 }, // پیش + خدمت
  { word: 'فیلم‌برداری', parts: ['فیلم', 'برداری'], level: 5 }, // فیلم + برداری
  { word: 'خوش‌نویسی', parts: ['خوش', 'نویسی'], level: 5 }, // خوش + نویسی
  { word: 'آتش‌نشان', parts: ['آتش', 'نشان'], level: 5 }, // آتش + نشان
  { word: 'ستاره‌باران', parts: ['ستاره', 'باران'], level: 5 }, // ستاره + باران
  { word: 'تخم‌مرغ', parts: ['تخم', 'مرغ'], level: 5 }, // تخم + مرغ
  { word: 'سوت‌زن', parts: ['سوت', 'زن'], level: 5 }, // سوت + زن
  { word: 'کیک‌شکلاتی', parts: ['کیک', 'شکلاتی'], level: 5 }, // کیک + شکلاتی
  { word: 'کشتی‌ران', parts: ['کشتی', 'ران'], level: 5 }, // کشتی + ران
  { word: 'مشق‌نویسی', parts: ['مشق', 'نویسی'], level: 5 }, // مشق + نویسی
]

export interface WordBlendConfig extends ExerciseConfig {
  /** سطح زیربانک */
  readonly blendLevel: number
  /** سرعت گفتار قطعات (نسبت) — در سطوح بالا تندتر */
  readonly speechRate: number
  /** فاصلهٔ بین قطعات (ms) */
  readonly partGapMs: number
  /** تعداد گزینه‌ها */
  readonly choiceCount: number
  readonly trials: number
  /** واژه‌های دیده‌شده در جلسه‌های اخیر — دور می‌مانند؛ نبودش = رفتار پیشین */
  readonly recentTexts?: RecentTexts
}

export interface WordBlendState extends ExerciseState<WordBlendConfig> {
  readonly currentTrial: WordBlendTrial | null
}

export interface WordBlendTrial extends ExerciseTrial {
  readonly trialIndex: number
  /** مدخل هدف */
  readonly entry: BlendEntry
  /** گزینه‌ها — عنصر correctIndex درست است */
  readonly choices: readonly string[]
  readonly correctIndex: number
  readonly partGapMs: number
  /** سرعت گفتار قطعات از config — کامپوننت TTS از همین می‌خواند (v2) */
  readonly speechRate: number
}

export type WordBlendAnswer = number | null

export const WORD_BLEND_ID = 'word-blend'
export const WORD_BLEND_VERSION = '1.0.0'
export const WORD_BLEND_CONTENT_VERSION = '4' // v4: بانک ۱۶۲ مدخل دست‌نویس + استخر تولیدی از واژه‌نامه + بی‌تکراری در جلسه + حافظهٔ «دیده‌شده‌ها» (نشست ۲۰) · v3: RT از شروع فاز پاسخ سنجیده می‌شود نه شروع ارائهٔ قطعات (§۲-۲ ممیزی) · v2: املای درست مرکب‌ها با نیم‌فاصله + سیم‌کشی speechRate به کامپوننت

const TOTAL_TRIALS = 12
const PART_GAP_MS_BY_DIFFICULTY: readonly number[] = [1200, 1000, 900, 800, 700]
/** مدخل دست‌نویس در ترتیب جلسه چند برابر احتمال می‌آید — تا در استخر بزرگ غرق نشود */
const HANDCRAFTED_WEIGHT = 5

export function configForDifficulty(difficulty: number, recentTexts?: RecentTexts): WordBlendConfig {
  if (difficulty < 1 || difficulty > 5) {
    throw new RangeError('دشواری باید بین ۱ تا ۵ باشد')
  }
  const level = difficulty - 1
  return {
    difficulty,
    blendLevel: difficulty,
    speechRate: 0.8 + 0.05 * level,
    partGapMs: PART_GAP_MS_BY_DIFFICULTY[level] as number,
    choiceCount: 4,
    trials: TOTAL_TRIALS,
    recentTexts,
  }
}

/** زیربانک یک سطح: مدخل‌های دست‌نویس + تولیدشده از واژه‌نامه؛ هر واژه یک مدخل (دست‌نویس مقدم) */
export function levelPool(level: number): readonly BlendEntry[] {
  const handcrafted = BLEND_BANK_FA.filter((entry) => entry.level === level)
  const words = new Set(handcrafted.map((entry) => entry.word))
  const generated: BlendEntry[] = []
  for (const entry of GENERATED_BLEND_POOL) {
    if (entry.level !== level || words.has(entry.word)) continue
    words.add(entry.word)
    generated.push(entry)
  }
  return [...handcrafted, ...generated]
}

/**
 * واژه‌های هدفِ کل جلسه — بی‌تکرار در جلسه و دور از واژه‌های اخیر.
 * الگوی بلندخوانی (freshPassageIndices): اول همهٔ واژه‌های تازه؛ اگر برای
 * شمار کامل مرحله‌ها کافی نبود، کهنه‌ترین واژه‌های اخیر یکی‌یکی آزاد می‌شوند
 * تا جلسه هرگز با مرحلهٔ کم نمی‌ماند. استخر هر سطح ≥ ۵۷ و سقف حافظه ۴۰ است،
 * پس در عمل آزادسازی پیش نمی‌آید.
 */
export function planSessionEntries(config: WordBlendConfig, seed: number): readonly BlendEntry[] {
  const pool = levelPool(config.blendLevel)
  if (pool.length === 0) {
    throw new Error(`مدخلی برای سطح ${config.blendLevel} در بانک نیست`)
  }
  const recent = config.recentTexts ?? []
  const fresh = pool.filter((entry) => !recent.includes(entry.word))
  const freed: BlendEntry[] = []
  for (let k = recent.length - 1; fresh.length + freed.length < config.trials && k >= 0; k -= 1) {
    const word = recent[k]
    const hit = word === undefined ? undefined : pool.find((entry) => entry.word === word)
    if (hit !== undefined && !fresh.includes(hit) && !freed.includes(hit)) freed.push(hit)
  }
  const rng = new SeededRandom(seed)
  // ترتیب تصادفی برابرِ یک جای‌به‌جایی یکنواخت است؛ مدخل دست‌نویس با کلید کوچکتر زودتر می‌آید
  const keyed = fresh.map((entry) => ({ entry, key: rng.next() / (isHandcrafted(entry) ? HANDCRAFTED_WEIGHT : 1) }))
  keyed.sort((a, b) => a.key - b.key)
  // تازه‌ها مقدم‌اند؛ آزادشده‌ها فقط تا کامل‌شدن جلسه
  const ordered = [...keyed.map((item) => item.entry), ...rng.shuffle(freed)]
  return Array.from({ length: config.trials }, (_, t) => ordered[t % ordered.length] as BlendEntry)
}

const isHandcrafted = (entry: BlendEntry): boolean => BLEND_BANK_FA.some((item) => item.word === entry.word)

export const wordBlendDefinition: ExerciseDefinition<
  WordBlendConfig,
  WordBlendState,
  WordBlendTrial,
  WordBlendAnswer
> = {
  id: WORD_BLEND_ID,
  version: WORD_BLEND_VERSION,
  contentVersion: WORD_BLEND_CONTENT_VERSION,
  domain: 'verbal-auditory',

  createSession(sessionId, config, seed) {
    return {
      sessionId,
      config,
      seed,
      nextTrialIndex: 0,
      currentTrial: null,
      results: [],
    }
  },

  nextTrial(state) {
    if (state.nextTrialIndex >= state.config.trials) {
      throw new Error('همه مراحل جلسه تولید شده‌اند')
    }
    const rng = new SeededRandom(deriveTrialSeed(state.seed, state.nextTrialIndex))
    const plan = planSessionEntries(state.config, state.seed)
    const entry = plan[state.nextTrialIndex] as BlendEntry
    // گزینه‌های فریب: واژه‌های دیگرِ همین سطح که در این جلسه هدف نیستند؛ اگر کافی
    // نبود از بانک دست‌نویسِ سطح‌های دیگر — هیچ فریبی واژهٔ هدفِ همین جلسه نیست
    const sessionWords = new Set(plan.map((item) => item.word))
    const sameLevel = levelPool(entry.level).filter((item) => !sessionWords.has(item.word))
    const elsewhere = BLEND_BANK_FA.filter(
      (item) => item.level !== entry.level && !sessionWords.has(item.word),
    )
    const need = state.config.choiceCount - 1
    const distractors = rng.sample(sameLevel, Math.min(need, sameLevel.length)).map((item) => item.word)
    if (distractors.length < need) {
      const extra = rng.sample(
        elsewhere.filter((item) => !distractors.includes(item.word)),
        need - distractors.length,
      )
      distractors.push(...extra.map((item) => item.word))
    }
    const choices = rng.shuffle([entry.word, ...distractors])
    const trial: WordBlendTrial = {
      trialIndex: state.nextTrialIndex,
      entry,
      choices,
      correctIndex: choices.indexOf(entry.word),
      partGapMs: state.config.partGapMs,
      speechRate: state.config.speechRate,
      responseWindowMs: null,
    }
    return {
      state: { ...state, nextTrialIndex: trial.trialIndex + 1, currentTrial: trial },
      trial,
    }
  },

  submitAnswer(state, answer, reactionTimeMs) {
    const trial = state.currentTrial
    if (!trial) throw new Error('مرحله فعلی برای ثبت پاسخ وجود ندارد')
    const correct = answer === trial.correctIndex
    const record: RecordedTrial = {
      trialIndex: trial.trialIndex,
      // text = متن محرک برای حافظهٔ «دیده‌شده‌ها»
      stimulus: { text: trial.entry.word, word: trial.entry.word, parts: trial.entry.parts, choices: trial.choices },
      expected: trial.correctIndex,
      given: answer,
      outcome: answer === null ? 'omission' : correct ? 'correct' : 'incorrect',
      correct,
      reactionTimeMs,
    }
    return { ...state, currentTrial: null, results: [...state.results, record] }
  },

  isComplete(state) {
    return state.results.length >= state.config.trials
  },

  getSummary(state): ExerciseSummary {
    const totals = summarizeOutcomes(state.results)
    const answered = state.results.filter((r) => r.given !== null)
    const meanMs =
      answered.length === 0
        ? 0
        : Math.round(
            answered.reduce((acc, r) => acc + (r.reactionTimeMs ?? 0), 0) / answered.length,
          )
    return {
      exerciseId: WORD_BLEND_ID,
      sessionId: state.sessionId,
      exerciseVersion: WORD_BLEND_VERSION,
      contentVersion: WORD_BLEND_CONTENT_VERSION,
      domain: 'verbal-auditory',
      difficulty: state.config.difficulty,
      ...totals,
      metrics: {
        meanAnswerTimeMs: meanMs,
      },
    }
  },
}
