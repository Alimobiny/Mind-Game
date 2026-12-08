/**
 * واژه‌نامهٔ هجاشماردهٔ فارسی — نشست ۱۸.
 *
 * گزارش کاربر: «همهٔ جمله‌ها تکراری‌اند». بانک شمارش هجا ۵۰ جملهٔ دست‌نویس
 * با هجای پیش‌شمارش بود. خط فارسی مصوت‌های کوتاه را نمی‌نویسد، پس
 * هجاشکنی خودکار از روی املا خطاپذیر است؛ اما بانک بسته یعنی جملهٔ تکراری.
 *
 * راه حل: هجا از روی «واژه» شمرده می‌شود، نه از روی «جمله». هر واژه یک‌بار
 * با هجاهای آشکارش ثبت می‌شود و جمله‌ها از این واژه‌ها ساخته می‌شوند.
 * شمار هجای جمله = مجموع شمار هجای واژه‌هایش. نگهبان‌ها در
 * syllable-lexicon.test.ts هستند: هر part دقیقاً یک هستهٔ مصوت دارد و
 * کنار هم گذاشتن partها همان واژه را می‌سازد.
 *
 * این واژه‌نامه دست‌ساز است — هیچ پایگاه داده یا ابزار بیرونی‌ای در کار نیست.
 */

export interface SyllableWord {
  /** شکل نوشتاری — می‌تواند چندواژه باشد (مانند «بازی کرد») */
  readonly text: string
  /** هجاها به ترتیب تلفظ با مصوت‌های کوتاه — شمار هجا = طول همین آرایه */
  readonly parts: readonly string[]
}

const BY_TEXT = new Map<string, SyllableWord>()

/** ثبت واژه — یک واژه با دو آوانوشت متفاوت در زمان بارگذاری خطا می‌دهد */
const w = (text: string, vocalized: string): SyllableWord => {
  const parts = vocalized.split('-')
  const seen = BY_TEXT.get(text)
  if (seen !== undefined) {
    if (seen.parts.join('-') !== parts.join('-')) {
      throw new Error(`واژهٔ «${text}» با دو آوانوشت: «${seen.parts.join('-')}» و «${vocalized}»`)
    }
    return seen
  }
  const entry: SyllableWord = { text, parts }
  BY_TEXT.set(text, entry)
  return entry
}

/** همهٔ واژه‌های ثبت‌شده — متن → واژه */
export const LEXICON_BY_TEXT: ReadonlyMap<string, SyllableWord> = BY_TEXT

/** مصوت‌آغاز است؟ — «و» پیش از واژهٔ مصوت‌آغاز نمی‌آید تا هجایی جابه‌جا نشود */
export function isVowelInitial(word: SyllableWord): boolean {
  const first = word.text[0] ?? ''
  return first === 'ا' || first === 'آ' || first === 'ع'
}

/** واژه‌های ساختاری: فعل کمکی، حرف اضافه، ربط */
export const F = {
  est: w('است', 'است'),
  bud: w('بود', 'بود'),
  shod: w('شد', 'شُد'),
  ra: w('را', 'را'),
  o: w('و', 'و'),
  be: w('به', 'بِه'),
  dar: w('در', 'دَر'),
  az: w('از', 'اَز'),
  ba: w('با', 'با'),
  dard: w('دارد', 'دا-رَد'),
  hast: w('هست', 'هَست'),
  khi: w('خیلی', 'خی-لی'),
  har: w('هر', 'هَر'),
  yek: w('یک', 'یِک'),
  anja: w('آن‌جا', 'آن-جا'),
  darAnja: w('در آن‌جا', 'دَر-آن-جا'),
  ta: w('تا', 'تا'),
  sepas: w('سپس', 'سِ-پَس'),
  khane: w('خانه', 'خا-نِه'),
} as const

/** انسان — نام‌ها، خویشاوندان و صاحبان مشغل */
export const HUM: readonly SyllableWord[] = [
  w('او', 'او'),
  w('نیکی', 'نی-کی'),
  w('سارا', 'سا-را'),
  w('امیر', 'اَ-میر'),
  w('مریم', 'مَ-ریم'),
  w('رضا', 'رِ-ضا'),
  w('علی', 'عَ-لی'),
  w('بابک', 'با-بَک'),
  w('شیرین', 'شی-رین'),
  w('کیان', 'کِ-یان'),
  w('پویا', 'پو-یا'),
  w('مهسا', 'مَه-سا'),
  w('لیلا', 'لی-لا'),
  w('آرش', 'آ-رِش'),
  w('بهزاد', 'بِه-زاد'),
  w('حمید', 'حَ-مید'),
  w('زهرا', 'زَه-را'),
  w('نازنین', 'نا-زِ-نین'),
  w('ترانه', 'تَ-را-نِه'),
  w('مادرم', 'ما-دُ-رَم'),
  w('پدرم', 'پِ-دَ-رَم'),
  w('خواهرم', 'خوا-هَ-رَم'),
  w('دوستم', 'دوس-تَم'),
  w('خاله‌ام', 'خا-لِه-اَم'),
  w('عمویم', 'عَ-مو-یَم'),
  w('پسرم', 'پِ-سَ-رَم'),
  w('دخترم', 'دُخ-تَ-رَم'),
  w('پسرک', 'پِ-سَ-رَک'),
  w('بچه', 'بَ-چِه'),
  w('پسر', 'پِ-سَر'),
  w('دختر', 'دُخ-تَر'),
  w('مادر', 'ما-دَر'),
  w('پدر', 'پِ-دَر'),
  w('برادرم', 'بِ-را-دُ-رَم'),
  w('خواهر', 'خوا-هَر'),
  w('برادر', 'بَ-را-دَر'),
  w('معلممان', 'مُ-عَ-لِم-مان'),
  w('پدربزرگ', 'پِ-دَر-بُز-رُگ'),
  w('مادربزرگ', 'ما-دَر-بُز-رُگ'),
  w('همسایه‌مان', 'هَم-سا-یِه-مان'),
  w('معلم', 'مُ-عَ-لِم'),
  w('آشپز', 'آش-پَز'),
  w('دکتر', 'دُک-تُر'),
  w('مهندس', 'مُ-هَن-دِس'),
  w('خلبان', 'خَ-لِ-بان'),
  w('راننده', 'را-نَن-دِه'),
  w('کشاورز', 'کِ-شا-وَرز'),
  w('کارگر', 'کار-گِر'),
  w('پزشک', 'پِ-زِشک'),
  w('دانشجو', 'دا-نِش-جو'),
]

/** جانور — فاعل جمله‌های ساده */
export const ANI: readonly SyllableWord[] = [
  w('گربه', 'گُر-بِه'),
  w('سگ', 'سَگ'),
  w('خرگوش', 'خَر-گوش'),
  w('موش', 'موش'),
  w('سنجاب', 'سَن-جاب'),
  w('فیل', 'فیل'),
  w('شتر', 'شُ-تُر'),
  w('گاو', 'گاو'),
  w('روباه', 'رو-باه'),
  w('جوجه', 'جو-جِه'),
  w('پلنگ', 'پَ-لَنگ'),
  w('لاک‌پشت', 'لاک-پُشت'),
  w('اسب', 'اَسب'),
  w('بزغاله', 'بُز-غا-لِه'),
  w('قورباغه', 'قور-با-غِه'),
  w('گوسفند', 'گوس-فَند'),
  w('خروس', 'خُ-روس'),
  w('ماهی', 'ما-هی'),
  w('پرنده', 'پَ-رَن-دِه'),
  w('عصفور', 'عُص-فور'),
  w('کبوتر', 'کَ-بو-تَر'),
  w('اردک', 'اُر-دَک'),
  w('خرس', 'خِرس'),
  w('گرگ', 'گُرگ'),
  w('زرافه', 'زِ-را-فِه'),
  w('میمون', 'می-مون'),
  w('خر', 'خَر'),
]

/** جانورانی که «چمن/علف» می‌خورند */
export const HERBIVORE_TEXTS: readonly string[] = ['گاو', 'اسب', 'بزغاله', 'گوسفند', 'شتر', 'خر', 'خرگوش']

/** جمع انسان — فاعل جمع */
export const HUM_PL: readonly SyllableWord[] = [
  w('بچه‌ها', 'بَ-چِه-ها'),
  w('دوستانم', 'دوس-تا-نَم'),
  w('دوستانش', 'دوس-تا-نَش'),
  w('همکلاسی‌ها', 'هَم-کلا-سی-ها'),
  w('مسافران', 'مُ-سا-فِ-ران'),
  w('دانش‌آموزان', 'دا-نِش-آ-مو-زان'),
  w('کارگران', 'کار-گِ-ران'),
  w('کشاورزان', 'کِ-شا-وَر-زان'),
]

/** جمع جانور — فاعل جمع */
export const ANI_PL: readonly SyllableWord[] = [
  w('پرنده‌ها', 'پَ-رَن-دِه-ها'),
  w('گربه‌ها', 'گُر-بِه-ها'),
  w('ماهی‌ها', 'ما-هی-ها'),
]

/** فعل گذشته — انسان (ناگذرا یا عبارت فعلی) */
export const VI_PERSON: readonly SyllableWord[] = [
  w('آمد', 'آ-مَد'),
  w('رسید', 'رِ-سید'),
  w('رفت', 'رَفت'),
  w('خوابید', 'خوا-بید'),
  w('بیدار شد', 'بی-دار-شُد'),
  w('برگشت', 'بَر-گَشت'),
  w('ماند', 'ماند'),
  w('دوید', 'دِ-وید'),
  w('پرید', 'پَ-رید'),
  w('خندید', 'خَن-دید'),
  w('بازی کرد', 'با-زی-کَرد'),
  w('قدم زد', 'قَ-دَم-زَد'),
  w('سفر کرد', 'سَ-فَر-کَرد'),
  w('نشست', 'نَ-شَست'),
  w('ایستاد', 'ایس-تاد'),
  w('چرت زد', 'چِرت-زَد'),
  w('سوت زد', 'سوت-زَد'),
  w('دست تکان داد', 'دَست-تِ-کان-داد'),
  w('استراحت کرد', 'اِس-تَ-را-حَت-کَرد'),
  w('فریاد زد', 'فَ-ریاد-زَد'),
]

/** فعل گذشته — جانور */
export const VI_ANIMAL: readonly SyllableWord[] = [
  w('آمد', 'آ-مَد'),
  w('رسید', 'رِ-سید'),
  w('رفت', 'رَفت'),
  w('خوابید', 'خوا-بید'),
  w('دوید', 'دِ-وید'),
  w('پرید', 'پَ-رید'),
  w('نشست', 'نَ-شَست'),
  w('برگشت', 'بَر-گَشت'),
  w('ماند', 'ماند'),
  w('بازی کرد', 'با-زی-کَرد'),
  w('قدم زد', 'قَ-دَم-زَد'),
  w('غذا خورد', 'غَ-ذا-خورد'),
]

/** فعل جمع گذشته — انسان */
export const V_PL_PERSON: readonly SyllableWord[] = [
  w('آمدند', 'آ-مَ-دَند'),
  w('رفتند', 'رَف-تَند'),
  w('رسیدند', 'رِ-سید-نَد'),
  w('خندیدند', 'خَن-دید-نَد'),
  w('دویدند', 'دِ-وید-نَد'),
  w('برگشتند', 'بَر-گَش-تَند'),
  w('نشستند', 'نَ-شَس-تَند'),
  w('خوابیدند', 'خوا-بید-نَد'),
  w('پریدند', 'پَ-رید-نَد'),
  w('بازی کردند', 'با-زی-کَرد-نَد'),
  w('خواندند', 'خواند-نَد'),
  w('دیدند', 'دید-نَد'),
  w('شنیدند', 'شِ-نید-نَد'),
  w('ماندند', 'مان-دَند'),
]

/** فعل جمع گذشته — جانور */
export const V_PL_ANIMAL: readonly SyllableWord[] = [
  w('رسیدند', 'رِ-سید-نَد'),
  w('رفتند', 'رَف-تَند'),
  w('پریدند', 'پَ-رید-نَد'),
  w('خوابیدند', 'خوا-بید-نَد'),
  w('برگشتند', 'بَر-گَش-تَند'),
  w('ماندند', 'مان-دَند'),
  w('بازی کردند', 'با-زی-کَرد-نَد'),
]

/** عبارت فعلی گذشته — انسان (گذرا) */
export const VP_PERSON_PAST: readonly SyllableWord[] = [
  w('نان خورد', 'نان-خورد'),
  w('چای نوشید', 'چای-نو-شید'),
  w('سیب خورد', 'سیب-خورد'),
  w('آب خورد', 'آب-خورد'),
  w('شیر نوشید', 'شیر-نو-شید'),
  w('قهوه خورد', 'قَه-وِه-خورد'),
  w('کتاب خواند', 'کِ-تاب-خواند'),
  w('قصه گفت', 'قِ-صِه-گُفت'),
  w('آواز خواند', 'آ-واز-خواند'),
  w('بستنی خورد', 'بِس-تَ-نی-خورد'),
  w('نامه نوشت', 'نا-مِه-نِ-وِشت'),
  w('عکس گرفت', 'عَکس-گِ-رِفت'),
  w('شام پخت', 'شام-پَخت'),
  w('غذا پخت', 'غَ-ذا-پَخت'),
  w('توپ زد', 'توپ-زَد'),
  w('چای ریخت', 'چای-ریخت'),
  w('شعر خواند', 'شِعر-خواند'),
  w('درس خواند', 'دَرس-خواند'),
  w('دستش را شست', 'دَس-تَش-را-شُست'),
  w('در را بست', 'دَر-را-بَست'),
  w('پنجره را باز کرد', 'پَن-جَ-رِه-را-باز-کَرد'),
  w('لباس پوشید', 'لِ-باس-پو-شید'),
  w('نان خرید', 'نان-خَ-رید'),
  w('کتاب خرید', 'کِ-تاب-خَ-رید'),
  w('میوه خرید', 'می-وِه-خَ-رید'),
  w('بلیط خرید', 'بِ-لیط-خَ-رید'),
  w('تلفن زد', 'تِ-لِ-فَن-زَد'),
  w('چراغ را روشن کرد', 'چَ-راغ-را-رو-شَن-کَرد'),
  w('چراغ را خاموش کرد', 'چَ-راغ-را-خا-موش-کَرد'),
  w('فیلم دید', 'فیلم-دید'),
  w('شام خورد', 'شام-خورد'),
  w('غذا خورد', 'غَ-ذا-خورد'),
  w('زنگ زد', 'زَنگ-زَد'),
  w('شعر گفت', 'شِعر-گُفت'),
  w('سفره پهن کرد', 'سُف-رِه-پَهن-کَرد'),
  w('شنا کرد', 'شِ-نا-کَرد'),
  w('ناهار خورد', 'نا-هار-خورد'),
  w('سبزی خرید', 'سَب-زی-خَ-رید'),
  w('لباس خرید', 'لِ-باس-خَ-رید'),
  w('کفش خرید', 'کَفش-خَ-رید'),
  w('شیرینی خرید', 'شی-ری-نی-خَ-رید'),
  w('کتاب قرض گرفت', 'کِ-تاب-قَرض-گِ-رِفت'),
  w('صحبت کرد', 'صُح-بَت-کَرد'),
  w('رقصید', 'رَق-صید'),
]

/** عبارت فعلی حال ساده — انسان (گذرا) */
export const VP_PERSON_PRESENT: readonly SyllableWord[] = [
  w('درس می‌خواند', 'دَرس-می-خوا-نَد'),
  w('نان می‌خورد', 'نان-می-خورد'),
  w('چای می‌نوشد', 'چای-می-نو-شَد'),
  w('ورزش می‌کند', 'وَر-زِش-می-کُ-نَد'),
  w('کار می‌کند', 'کار-می-کُ-نَد'),
  w('قصه می‌گوید', 'قِ-صِه-می-گو-یَد'),
  w('آواز می‌خواند', 'آ-واز-می-خوا-نَد'),
  w('استراحت می‌کند', 'اِس-تَ-را-حَت-می-کُ-نَد'),
  w('شنا می‌کند', 'شِ-نا-می-کُ-نَد'),
  w('سفر می‌کند', 'سَ-فَر-می-کُ-نَد'),
  w('تمیز می‌کند', 'تَ-میز-می-کُ-نَد'),
  w('غذا می‌پزد', 'غَ-ذا-می-پَ-زَد'),
  w('قدم می‌زند', 'قَ-دَم-می-زَ-نَد'),
]

/** فعل حال ساده — ناگذرا */
export const PRESENT_VI: readonly SyllableWord[] = [
  w('می‌رود', 'می-رَ-وَد'),
  w('می‌آید', 'می-آ-یَد'),
  w('می‌خوابد', 'می-خوا-بَد'),
  w('می‌خندد', 'می-خَن-دَد'),
  w('می‌ماند', 'می-ما-نَد'),
  w('می‌ایستد', 'می-ایس-تَد'),
  w('برمی‌گردد', 'بَر-می-گَر-دَد'),
]

/** گروه فاعل + فعل‌های سازگار با آن */
export interface ActorGroup {
  readonly subjects: readonly SyllableWord[]
  readonly verbs: readonly SyllableWord[]
}

const CAME: SyllableWord = w('آمد', 'آ-مَد')
const ARRIVED: SyllableWord = w('رسید', 'رِ-سید')
const LEFT: SyllableWord = w('رفت', 'رَفت')
const PASSED: SyllableWord = w('گذشت', 'گَ-ذَشت')
const STOOD: SyllableWord = w('ایستاد', 'ایس-تاد')
const STARTED: SyllableWord = w('شروع شد', 'شُ-روع-شُد')
const SHONE: SyllableWord = w('درخشید', 'دِ-رَخ-شید')
const MOVED: SyllableWord = w('حرکت کرد', 'حَ-رَ-کَت-کَرد')

/** طبیعت و زمان — فاعل‌های غیرجاندار با فعل‌های سازگار */
export const WEATHER: readonly ActorGroup[] = [
  {
    subjects: [w('باران', 'با-ران'), w('برف', 'بَرف')],
    verbs: [CAME, w('بارید', 'با-رید'), PASSED, STARTED],
  },
  {
    subjects: [w('باد', 'باد'), w('توفان', 'تو-فان')],
    verbs: [w('وزید', 'وِ-زید'), CAME, PASSED],
  },
  {
    subjects: [w('خورشید', 'خور-شید'), w('ماه', 'ماه'), w('آفتاب', 'آف-تاب')],
    verbs: [SHONE, w('طلوع کرد', 'طُ-لوع-کَرد'), w('غروب کرد', 'غُ-روب-کَرد')],
  },
  { subjects: [w('ستاره', 'سِ-تا-رِه')], verbs: [SHONE] },
  {
    subjects: [
      w('صبح', 'صُبح'),
      w('ظهر', 'ظُهر'),
      w('عصر', 'عَصر'),
      w('شب', 'شَب'),
      w('بهار', 'بَ-هار'),
      w('تابستان', 'تاب-سِ-تان'),
      w('پاییز', 'پا-ییز'),
      w('زمستان', 'زِمس-تان'),
    ],
    verbs: [CAME, ARRIVED, PASSED, STARTED],
  },
]

/** وسیلهٔ نقلیه با فعل‌های سازگار */
export const VEHICLES: readonly ActorGroup[] = [
  {
    subjects: [
      w('قطار', 'قَ-طار'),
      w('اتوبوس', 'ا-تو-بوس'),
      w('ماشین', 'ما-شین'),
      w('مترو', 'مِت-رو'),
      w('تاکسی', 'تاک-سی'),
      w('آمبولانس', 'آم-بو-لانس'),
    ],
    verbs: [
      ARRIVED,
      CAME,
      LEFT,
      STOOD,
      PASSED,
      MOVED,
      w('بوق زد', 'بوق-زَد'),
      w('ترمز کرد', 'تُر-مُز-کَرد'),
    ],
  },
  {
    subjects: [w('قایق', 'قا-یِق'), w('کشتی', 'کَش-تی'), w('دوچرخه', 'دو-چَر-خِه')],
    verbs: [ARRIVED, CAME, LEFT, PASSED, STOOD, MOVED],
  },
  {
    subjects: [w('هواپیما', 'هَ-وا-پی-ما')],
    verbs: [
      ARRIVED,
      CAME,
      LEFT,
      w('پرواز کرد', 'پَر-واز-کَرد'),
      w('بلند شد', 'بُ-لَند-شُد'),
      w('فرود آمد', 'فُ-رود-آ-مَد'),
    ],
  },
]

/** صفت‌های همخوان‌پایان — با «است/بود/شد» می‌آیند */
const A = {
  sard: w('سرد', 'سَرد'),
  garm: w('گرم', 'گَرم'),
  khoshhal: w('خوشحال', 'خوش-حال'),
  narahat: w('ناراحت', 'نا-را-حَت'),
  bozorg: w('بزرگ', 'بُز-رُگ'),
  koochak: w('کوچک', 'کو-چَک'),
  boland: w('بلند', 'بُ-لَند'),
  kutah: w('کوتاه', 'کو-تاه'),
  sefid: w('سفید', 'سِ-فید'),
  ghermez: w('قرمز', 'قَر-مَز'),
  zard: w('زرد', 'زَرد'),
  sabz: w('سبز', 'سَبز'),
  siah: w('سیاه', 'سِ-یاه'),
  shirin: w('شیرین', 'شی-رین'),
  talkh: w('تلخ', 'تِلخ'),
  teresh: w('ترش', 'تِرش'),
  khoshk: w('خشک', 'خَشک'),
  tamiz: w('تمیز', 'تَ-میز'),
  kasif: w('کثیف', 'کَ-ثیف'),
  shologh: w('شلوغ', 'شُ-لوغ'),
  saket: w('ساکت', 'سا-کِت'),
  aram: w('آرام', 'آ-رام'),
  sangin: w('سنگین', 'سَن-گین'),
  sakht: w('سخت', 'سَخت'),
  asan: w('آسان', 'آ-سان'),
  zirang: w('زرنگ', 'زِ-رَنگ'),
  tarik: w('تاریک', 'تا-ریک'),
  ghashang: w('قشنگ', 'قَ-شَنگ'),
  khoshmazeh: w('خوشمزه', 'خوش-مَ-زِه'),
  tarsnak: w('ترسناک', 'تَر-سَ-ناک'),
  bad: w('بد', 'بَد'),
  khoob: w('خوب', 'خوب'),
  shad: w('شاد', 'شاد'),
  narm: w('نرم', 'نَرم'),
  baz: w('باز', 'باز'),
  tang: w('تنگ', 'تَنگ'),
  rahat: w('راحت', 'را-حَت'),
  now: w('نو', 'نو'),
}

export interface TopicAdjectives {
  readonly topic: SyllableWord
  readonly adjectives: readonly SyllableWord[]
}

/** موضوع + صفت‌هایی که معنا شوند — هر جفت جداگانه دست‌چین شده */
export const TOPIC_ADJ: readonly TopicAdjectives[] = [
  { topic: w('هوا', 'هَ-وا'), adjectives: [A.sard, A.garm] },
  { topic: w('چای', 'چای'), adjectives: [A.sard, A.garm, A.shirin, A.talkh] },
  { topic: w('قهوه', 'قَه-وِه'), adjectives: [A.talkh, A.garm, A.shirin] },
  { topic: w('شیر', 'شیر'), adjectives: [A.sard] },
  { topic: w('آب', 'آب'), adjectives: [A.sard, A.garm] },
  { topic: w('غذا', 'غَ-ذا'), adjectives: [A.khoshmazeh, A.sard, A.garm, A.bad, A.khoob] },
  { topic: w('سوپ', 'سوپ'), adjectives: [A.garm, A.sard, A.khoshmazeh] },
  { topic: w('شام', 'شام'), adjectives: [A.khoshmazeh, A.garm] },
  { topic: w('نان', 'نان'), adjectives: [A.khoshmazeh, A.garm] },
  { topic: w('میوه', 'می-وِه'), adjectives: [A.khoshmazeh, A.shirin, A.sard, A.teresh] },
  { topic: w('بستنی', 'بِس-تَ-نی'), adjectives: [A.khoshmazeh, A.sard, A.shirin] },
  { topic: w('انگور', 'اَن-گور'), adjectives: [A.shirin, A.teresh, A.khoshmazeh] },
  { topic: w('سیب', 'سیب'), adjectives: [A.ghermez, A.zard, A.sabz, A.shirin, A.teresh, A.khoshmazeh] },
  { topic: w('گل', 'گُل'), adjectives: [A.ghermez, A.zard, A.sefid, A.ghashang] },
  { topic: w('توپ', 'توپ'), adjectives: [A.ghermez, A.sefid, A.siah, A.koochak, A.bozorg, A.sabz, A.zard] },
  {
    topic: w('اتاق', 'ا-تاق'),
    adjectives: [A.bozorg, A.koochak, A.tamiz, A.kasif, A.sard, A.garm, A.saket],
  },
  { topic: w('کلاس', 'کِ-لاس'), adjectives: [A.bozorg, A.koochak, A.tamiz, A.shologh, A.saket] },
  { topic: w('جاده', 'جا-دِه'), adjectives: [A.boland, A.kutah, A.shologh, A.saket] },
  { topic: w('درخت', 'دِ-رَخت'), adjectives: [A.boland, A.bozorg, A.koochak, A.sabz, A.khoshk] },
  { topic: w('کتاب', 'کِ-تاب'), adjectives: [A.ghashang, A.khoob, A.bad] },
  { topic: w('قصه', 'قِ-صِه'), adjectives: [A.ghashang, A.kutah, A.boland] },
  { topic: w('فیلم', 'فیلم'), adjectives: [A.ghashang, A.khoob, A.bad, A.kutah, A.boland] },
  { topic: w('بچه', 'بَ-چِه'), adjectives: [A.khoshhal, A.narahat, A.zirang, A.shad] },
  { topic: w('گربه', 'گُر-بِه'), adjectives: [A.koochak, A.siah, A.sefid, A.ghashang] },
  { topic: w('سگ', 'سَگ'), adjectives: [A.koochak, A.bozorg, A.siah, A.sefid, A.tarsnak] },
  { topic: w('خرگوش', 'خَر-گوش'), adjectives: [A.koochak, A.sefid, A.siah, A.ghashang] },
  {
    topic: w('ماشین', 'ما-شین'),
    adjectives: [A.koochak, A.bozorg, A.ghermez, A.sefid, A.siah, A.now],
  },
  {
    topic: w('لباس', 'لِ-باس'),
    adjectives: [A.tamiz, A.kasif, A.koochak, A.bozorg, A.ghermez, A.sefid, A.now],
  },
  { topic: w('کفش', 'کَفش'), adjectives: [A.tamiz, A.koochak, A.bozorg, A.now] },
  { topic: w('کیف', 'کیف'), adjectives: [A.koochak, A.bozorg, A.sangin, A.now, A.sabz] },
  { topic: w('امتحان', 'اِم-تِ-حان'), adjectives: [A.asan, A.sakht] },
  { topic: w('راه', 'راه'), adjectives: [A.boland, A.kutah, A.sakht, A.asan, A.shologh] },
  { topic: w('کوه', 'کوه'), adjectives: [A.boland, A.bozorg, A.sabz, A.khoshk] },
  { topic: w('سنگ', 'سَنگ'), adjectives: [A.bozorg, A.koochak, A.sangin, A.sakht] },
  { topic: w('دریا', 'دَ-ریا'), adjectives: [A.aram, A.bozorg] },
  { topic: w('صندلی', 'صَن-دَ-لی'), adjectives: [A.koochak, A.bozorg, A.tamiz, A.rahat] },
  { topic: w('تخته', 'تَخ-تِه'), adjectives: [A.tamiz, A.bozorg, A.koochak, A.sabz] },
  { topic: w('باغچه', 'باغ-چِه'), adjectives: [A.bozorg, A.koochak, A.ghashang, A.sabz] },
  { topic: w('پنجره', 'پَن-جَ-رِه'), adjectives: [A.baz, A.koochak, A.bozorg, A.tamiz] },
  { topic: w('خواب', 'خواب'), adjectives: [A.aram] },
  { topic: w('دفتر', 'دَف-تَر'), adjectives: [A.tamiz, A.koochak, A.bozorg, A.now] },
  { topic: w('کار', 'کار'), adjectives: [A.asan, A.sakht, A.khoob, A.bad] },
  { topic: w('بازی', 'با-زی'), adjectives: [A.ghashang, A.khoob, A.bad] },
  { topic: w('جعبه', 'جَع-بِه'), adjectives: [A.koochak, A.bozorg, A.sabz, A.ghermez] },
  { topic: w('شب', 'شَب'), adjectives: [A.sard, A.tarik, A.aram] },
  { topic: w('سالن', 'سا-لُن'), adjectives: [A.bozorg, A.koochak, A.shologh, A.saket, A.tamiz] },
  { topic: w('آینه', 'آ-یِ-نِه'), adjectives: [A.tamiz, A.koochak, A.bozorg] },
  { topic: w('ساعت', 'سا-عَت'), adjectives: [A.koochak, A.now, A.ghermez] },
  { topic: w('چتر', 'چَ-تَر'), adjectives: [A.ghermez, A.siah, A.koochak, A.bozorg, A.now] },
  { topic: w('پل', 'پُل'), adjectives: [A.boland, A.kutah, A.bozorg] },
  { topic: w('استخر', 'اِس-تَ-خُر'), adjectives: [A.bozorg, A.koochak, A.tamiz, A.shologh] },
  { topic: w('باغ', 'باغ'), adjectives: [A.bozorg, A.ghashang, A.sabz] },
  { topic: w('جنگل', 'جَن-گَل'), adjectives: [A.bozorg, A.sabz, A.ghashang] },
  { topic: w('شهر', 'شَهر'), adjectives: [A.bozorg, A.koochak, A.shologh, A.ghashang] },
  { topic: w('روستا', 'روس-تا'), adjectives: [A.koochak, A.ghashang, A.sabz, A.saket] },
  { topic: w('اتوبوس', 'ا-تو-بوس'), adjectives: [A.koochak, A.bozorg, A.ghermez, A.now, A.shologh] },
  { topic: w('قطار', 'قَ-طار'), adjectives: [A.boland, A.bozorg, A.ghermez, A.now, A.shologh] },
  { topic: w('هواپیما', 'هَ-وا-پی-ما'), adjectives: [A.bozorg, A.now, A.sefid] },
  { topic: w('دست', 'دَست'), adjectives: [A.koochak, A.bozorg, A.tamiz, A.kasif] },
]

/** بازیابی واژهٔ قبلاً ثبت‌شده با متن — برای فهرست‌هایی که به واژهٔ موجود ارجاع می‌دهند */
const byText = (text: string): SyllableWord => {
  const entry = BY_TEXT.get(text)
  if (entry === undefined) throw new Error(`واژهٔ «${text}» پیش از این ثبت نشده است`)
  return entry
}

/** مفعول عمومی — با فعل‌های «خرید/دید/یافت/برد/گم کرد/فروخت/بخشید/انداخت» */
export const OBJECTS: readonly SyllableWord[] = [
  byText('نان'),
  byText('شیر'),
  byText('سیب'),
  byText('آب'),
  byText('چای'),
  byText('کتاب'),
  byText('توپ'),
  byText('گل'),
  byText('انگور'),
  w('پنیر', 'پَ-نیر'),
  w('کلید', 'کَ-لید'),
  byText('چتر'),
  byText('کفش'),
  w('عسل', 'عَ-سَل'),
  w('برنج', 'بِ-رَنج'),
  w('بادام', 'با-دام'),
  w('پرتقال', 'پُر-تِ-قال'),
  w('موز', 'موز'),
  w('هویج', 'هَ-ویج'),
  byText('بستنی'),
  w('شکلات', 'شُ-کُ-لات'),
  w('نامه', 'نا-مِه'),
  w('عکس', 'عَکس'),
  w('مداد', 'مِ-داد'),
  byText('کیف'),
  byText('ساعت'),
  w('قاشق', 'قا-شِق'),
  w('چنگال', 'چَن-گال'),
  w('بشقاب', 'بَش-قاب'),
  w('لیوان', 'لی-وان'),
  w('شمع', 'شَمع'),
  w('تخم‌مرغ', 'تُخم-مُرغ'),
  w('سبزی', 'سَب-زی'),
  w('بادمجان', 'با-دَم-جان'),
  w('خیار', 'خَ-یار'),
  byText('گربه'),
  byText('سگ'),
  byText('خرگوش'),
  byText('پرنده'),
]

/** خوراکی — فقط با «خورد» */
export const FOODS: readonly SyllableWord[] = [
  byText('نان'),
  byText('سیب'),
  byText('پرتقال'),
  byText('موز'),
  byText('هویج'),
  byText('بستنی'),
  byText('شکلات'),
  byText('برنج'),
  w('انار', 'اَ-نار'),
  byText('انگور'),
  byText('بادام'),
  byText('خیار'),
  w('خرما', 'خُر-ما'),
  byText('غذا'),
  byText('شام'),
  w('ماست', 'ماست'),
  byText('پنیر'),
]

/** نوشیدنی — فقط با «نوشید» */
export const DRINKS: readonly SyllableWord[] = [
  byText('آب'),
  byText('شیر'),
  byText('چای'),
  byText('قهوه'),
  w('دوغ', 'دوغ'),
  w('شربت', 'شِر-بَت'),
  w('آبمیوه', 'آب-می-وِه'),
]

/** فعل گذشتهٔ گذرا — با هر مفعول عمومی معنا می‌شود */
export const VT_GENERAL: readonly SyllableWord[] = [
  w('خرید', 'خَ-رید'),
  w('دید', 'دید'),
  w('یافت', 'یا-فَت'),
  w('برد', 'بُرد'),
  w('گم کرد', 'گَم-کَرد'),
  w('فروخت', 'فُ-روخت'),
  w('بخشید', 'بَخ-شید'),
  w('انداخت', 'اَن-داخت'),
]

/** جای «به … رفت» */
export const PLACES: readonly SyllableWord[] = [
  byText('خانه'),
  w('مدرسه', 'مُد-رِ-سِه'),
  w('پارک', 'پارک'),
  w('بازار', 'با-زار'),
  w('کتابخانه', 'کِ-تاب-خا-نِه'),
  w('نانوایی', 'نان-وا-یی'),
  byText('استخر'),
  byText('کلاس'),
  byText('دفتر'),
  w('اداره', 'اِ-دا-رِه'),
  w('بیمارستان', 'بی-ما-رِس-تان'),
  w('ایستگاه', 'ایس-تگاه'),
  byText('روستا'),
  byText('شهر'),
  byText('کوه'),
  byText('جنگل'),
  byText('دریا'),
  w('مزرعه', 'مَز-رِع-هِ'),
  byText('باغ'),
  byText('باغچه'),
  w('میدان', 'مِی-دان'),
  w('کوچه', 'کو-چِه'),
  w('فروشگاه', 'فُ-روش-گاه'),
  w('کارخانه', 'کار-خا-نِه'),
  w('سینما', 'سی-نِ-ما'),
  w('موزه', 'مو-زِه'),
  w('آشپزخانه', 'آش-پَز-خا-نِه'),
  w('حیاط', 'حَ-یاط'),
  w('انبار', 'اَن-بار'),
  w('دانشگاه', 'دا-نِش-گاه'),
  w('شهربازی', 'شَهر-با-زی'),
  w('ورزشگاه', 'وَر-زِش-گاه'),
  w('کافه', 'کا-فِه'),
  w('رستوران', 'رِس-تو-ران'),
  w('فرودگاه', 'فُ-رود-گاه'),
]

/** کاری که انسان در هر جای می‌کند — «به … رفت و …» */
export const PLACE_ACTIVITY: Readonly<Record<string, readonly SyllableWord[]>> = {
  خانه: [byText('استراحت کرد'), byText('چرت زد'), byText('شام پخت'), byText('چای نوشید'), byText('غذا پخت')],
  مدرسه: [byText('درس خواند'), byText('بازی کرد'), byText('ناهار خورد')],
  پارک: [byText('قدم زد'), byText('دوید'), byText('بازی کرد')],
  بازار: [byText('نان خرید'), byText('میوه خرید'), byText('سبزی خرید'), byText('قدم زد')],
  کتابخانه: [byText('کتاب خواند'), byText('درس خواند'), byText('کتاب قرض گرفت')],
  دانشگاه: [byText('درس خواند'), byText('کتاب قرض گرفت')],
  نانوایی: [byText('نان خرید'), byText('شیرینی خرید')],
  استخر: [byText('شنا کرد')],
  کوه: [byText('قدم زد')],
  جنگل: [byText('قدم زد')],
  مزرعه: [byText('قدم زد')],
  باغ: [byText('قدم زد')],
  باغچه: [byText('قدم زد')],
  حیاط: [byText('بازی کرد'), byText('قدم زد')],
  فروشگاه: [byText('میوه خرید'), byText('لباس خرید'), byText('کفش خرید')],
  سینما: [byText('فیلم دید')],
  کافه: [byText('چای نوشید'), byText('قهوه خورد')],
  رستوران: [byText('غذا خورد'), byText('شام خورد'), byText('چای نوشید')],
  آشپزخانه: [byText('چای نوشید'), byText('شام پخت'), byText('غذا پخت')],
}

/** کار عادتی در هر جای — «هر روز به … می‌رود و …» */
export const PLACE_PRESENT_ACTIVITY: Readonly<Record<string, readonly SyllableWord[]>> = {
  مدرسه: [byText('درس می‌خواند')],
  دانشگاه: [byText('درس می‌خواند')],
  استخر: [byText('شنا می‌کند')],
  خانه: [byText('استراحت می‌کند')],
  اداره: [byText('کار می‌کند')],
  دفتر: [byText('کار می‌کند')],
  پارک: [byText('قدم می‌زند')],
  ورزشگاه: [w('ورزش می‌کند', 'وَر-زِش-می-کُ-نَد')],
}

/** چیزی که از هر جای می‌خرند — «از … … خرید/آورد» */
export const BUY_PLACE_OBJECTS: Readonly<Record<string, readonly SyllableWord[]>> = {
  بازار: [byText('نان'), byText('میوه'), byText('سبزی'), byText('خرما'), byText('انار')],
  نانوایی: [byText('نان'), w('شیرینی', 'شی-ری-نی')],
  فروشگاه: [byText('شیر'), byText('ماست'), byText('پنیر'), byText('کفش'), byText('لباس')],
}

/** همراه — پس از «با» */
export const PERSONS: readonly SyllableWord[] = [
  byText('دوستم'),
  byText('برادرم'),
  byText('خواهرم'),
  w('پسرش', 'پِ-سَ-رَش'),
  w('دخترش', 'دُخ-تَ-رَش'),
  w('مادرش', 'ما-دَ-رَش'),
  w('پدرش', 'پِ-دَ-رَش'),
  w('خاله‌اش', 'خا-لِه-اَش'),
  w('عمویش', 'عَ-مو-یِش'),
  byText('همسایه‌مان'),
  byText('معلممان'),
  byText('دوستانش'),
  byText('بچه‌ها'),
  byText('همکلاسی‌ها'),
  byText('نیکی'),
  byText('سارا'),
  byText('امیر'),
  byText('مریم'),
  byText('رضا'),
  byText('علی'),
  byText('کیان'),
  byText('لیلا'),
  byText('مهسا'),
  byText('حمید'),
  byText('زهرا'),
]

/** کاری که انسان با همراهش می‌کند */
export const SOCIAL_VP: readonly SyllableWord[] = [
  byText('بازی کرد'),
  byText('صحبت کرد'),
  byText('قدم زد'),
  byText('خندید'),
  byText('رقصید'),
  byText('غذا خورد'),
  byText('چای نوشید'),
  byText('فیلم دید'),
  byText('درس خواند'),
]

/** قید زمان — با فعل گذشته */
export const TIME_PAST: readonly SyllableWord[] = [
  w('دیروز', 'دی-روز'),
  w('امروز', 'اِم-روز'),
  w('دیشب', 'دی-شَب'),
  w('امشب', 'اَم-شَب'),
  byText('صبح'),
  byText('ظهر'),
  byText('عصر'),
  byText('شب'),
  w('شنبه', 'شَن-بِه'),
  w('یکشنبه', 'یِک-شَن-بِه'),
  w('جمعه', 'جُ-مِعه'),
  w('دوشنبه', 'دو-شَن-بِه'),
  w('پارسال', 'پار-سال'),
  w('امسال', 'اَم-سال'),
]

/** قید زمان عادتی — با فعل حال */
export const TIME_HABIT: readonly SyllableWord[] = [
  w('هر روز', 'هَر-روز'),
  w('هر هفته', 'هَر-هَف-تِه'),
  w('هر سال', 'هَر-سال'),
  w('همیشه', 'هَ-می-شِه'),
]

/** قیدهای «صبح زود» و «تا ظهر» */
export const EARLY: SyllableWord = w('صبح زود', 'صُبح-زود')
export const UNTIL_NOON: SyllableWord = w('تا ظهر', 'تا-ظُهر')

const SLOW: SyllableWord = w('سریع', 'سِ-ریع')
const SECRETLY: SyllableWord = w('پنهانی', 'پَن-ها-نی')
const QUIETLY: SyllableWord = w('به‌آرامی', 'بِه-آ-را-می')
const SILENTLY: SyllableWord = w('بی‌صدا', 'بی-صِ-دا')
const ALOT: SyllableWord = w('زیاد', 'زی-اد')
const LITTLE: SyllableWord = w('کم', 'کَم')
const GLADLY: SyllableWord = w('با خوشحالی', 'با-خوش-حا-لی')

export interface MannerGroup {
  /** فعل‌هایی که این قیدها با آن‌ها معنا می‌شوند — مفرد */
  readonly verbs: readonly SyllableWord[]
  /** همان فعل‌ها در جمع */
  readonly pluralVerbs: readonly SyllableWord[]
  readonly adverbs: readonly SyllableWord[]
}

/** فعل + قید قیاس که با هم سازگارند */
export const MANNER_GROUPS: readonly MannerGroup[] = [
  {
    verbs: [byText('رسید'), byText('رفت'), byText('برگشت'), byText('دوید')],
    pluralVerbs: [byText('رسیدند'), byText('رفتند'), byText('برگشتند'), byText('دویدند')],
    adverbs: [A.aram, SLOW, SECRETLY, QUIETLY, SILENTLY],
  },
  // «کم نشست» و «آرام ماند» نمی‌سازد — هر فعل قیدهای خودش را دارد
  {
    verbs: [byText('خوابید')],
    pluralVerbs: [byText('خوابیدند')],
    adverbs: [A.aram, F.khi, ALOT, LITTLE, QUIETLY],
  },
  {
    verbs: [byText('نشست')],
    pluralVerbs: [byText('نشستند')],
    adverbs: [A.aram, F.khi, QUIETLY],
  },
  {
    verbs: [byText('ماند')],
    pluralVerbs: [byText('ماندند')],
    adverbs: [F.khi],
  },
  {
    verbs: [byText('خندید'), byText('بازی کرد'), byText('رقصید')],
    pluralVerbs: [byText('خندیدند'), byText('بازی کردند'), byText('پریدند')],
    adverbs: [F.khi, ALOT, A.aram, GLADLY],
  },
]

/** عدد — پیش از اسم شمارشی */
export const NUMBERS: readonly SyllableWord[] = [
  F.yek,
  w('دو', 'دو'),
  w('سه', 'سه'),
  w('پنج', 'پَنج'),
  w('شش', 'شِش'),
  w('هفت', 'هَفت'),
  w('هشت', 'هَشت'),
  w('ده', 'دِه'),
  w('بیست', 'بیست'),
  w('سی', 'سی'),
  w('صد', 'صَد'),
]

/** اسم شمارشی — «دو … دارد» */
export const COUNT_NOUNS: readonly SyllableWord[] = [
  byText('گربه'),
  byText('کتاب'),
  byText('توپ'),
  byText('گل'),
  byText('سیب'),
  byText('کلید'),
  w('خاله', 'خا-لِه'),
  w('عمو', 'عَ-مو'),
  byText('برادر'),
  byText('خواهر'),
  w('دوست', 'دوست'),
  byText('پسر'),
  byText('دختر'),
  byText('خروس'),
  w('مرغ', 'مُرغ'),
  w('میز', 'میز'),
  w('گلدان', 'گُل-دان'),
  byText('گوسفند'),
  byText('بادام'),
  byText('سگ'),
]

/** جای با پیوند مالکیت — «در … یک … هست» */
export const PLACE_POSS: readonly SyllableWord[] = [
  w('جعبه‌اش', 'جَع-بِه-اَش'),
  w('کیفش', 'کی-فَش'),
  w('دستش', 'دَس-تَش'),
  w('اتاقش', 'ا-تا-قَش'),
  w('اتاقم', 'ا-تا-قَم'),
  w('جیبش', 'جی-بَش'),
  w('خانه‌اش', 'خا-نِه-اَش'),
  w('باغچه‌اش', 'باغ-چِه-اَش'),
  w('ماشینش', 'ما-شی-نَش'),
]

/** «خرید» و «آورد» برای الگوی «از … …» */
export const BROUGHT: SyllableWord = w('آورد', 'آ-وَرد')
export const KHAND: SyllableWord = w('خورد', 'خورد')
export const NUSHID: SyllableWord = w('نوشید', 'نو-شید')

/** گیاه‌خواران و فعل مخصوصشان */
export const HERBIVORES: readonly SyllableWord[] = ANI.filter((animal) => HERBIVORE_TEXTS.includes(animal.text))
export const HERBIVORE_VERBS: readonly SyllableWord[] = [
  w('چمن خورد', 'چَ-مَن-خورد'),
  w('علف خورد', 'عَ-لَف-خورد'),
]

/** حرکت — «به … رفت/رسید/آمد/برگشت» */
export const MOTION_PAST: readonly SyllableWord[] = [
  byText('رفت'),
  byText('رسید'),
  byText('آمد'),
  byText('برگشت'),
]

/** صفت‌هایی که با «شد» هم معنا می‌شوند — تغییر حالت */
export const CHANGEABLE_ADJ_TEXTS: readonly string[] = [
  'سرد',
  'گرم',
  'شلوغ',
  'تاریک',
  'باز',
  'خوشحال',
  'ناراحت',
  'شاد',
  'تمیز',
  'کثیف',
]

/** بزرگسال — برای کارهایی که با کودک ناموزون است */
export const ADULTS: readonly SyllableWord[] = HUM.filter(
  (human) => !['بچه', 'پسرک', 'پسر', 'دختر', 'پسرم', 'دخترم'].includes(human.text),
)

/** در هر جای پیوندی چه چیزی می‌تواند باشد — «یک … هست» و «دو … دارد» */
export const THERE_IS_TABLE: Readonly<Record<string, readonly SyllableWord[]>> = {
  'جعبه‌اش': [byText('کلید'), byText('مداد'), byText('عکس'), byText('قاشق')],
  کیفش: [byText('کلید'), byText('مداد'), byText('عکس'), byText('کتاب')],
  دستش: [byText('کلید'), byText('قاشق'), byText('مداد')],
  اتاقش: [byText('میز'), byText('آینه'), byText('ساعت'), byText('توپ'), byText('گلدان'), byText('چتر'), byText('گربه')],
  اتاقم: [byText('میز'), byText('آینه'), byText('ساعت'), byText('توپ'), byText('گلدان'), byText('چتر'), byText('گربه')],
  جیبش: [byText('کلید'), byText('مداد'), byText('عکس')],
  'خانه‌اش': [byText('میز'), byText('آینه'), byText('ساعت'), byText('گلدان'), byText('جعبه'), byText('گربه'), byText('سگ'), byText('خروس')],
  'باغچه‌اش': [byText('گلدان'), byText('توپ'), byText('کفش'), byText('خروس'), byText('گوسفند')],
  ماشینش: [byText('توپ'), byText('کتاب'), byText('کفش'), byText('چتر')],
}

/** حالت‌های احساسی — ادامهٔ هم‌خوان برای «امتحان سخت/آسان بود و …» */
export const NARAHAT_SHOD: SyllableWord = w('ناراحت شد', 'نا-را-حَت-شُد')
export const KHOSHHAL_SHOD: SyllableWord = w('خوشحال شد', 'خوش-حال-شُد')

/** «دیر» — قید زمان */
export const LATE: SyllableWord = w('دیر', 'دیر')
