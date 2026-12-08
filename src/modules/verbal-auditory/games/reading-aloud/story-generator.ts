import type { SeededRandom } from '../../../../core/randomization/seeded-random'
import { countPersianWords, normalizePersian } from '../../../../utils/persian'
import type { ReadingPassage, ReadingQuestion } from './passage-bank'
import { READING_LEVEL_WORD_BANDS } from './passage-bank'

/**
 * داستان‌ساز بلندخوانی — سطح‌های ۱ تا ۳ — نشست ۱۸.
 *
 * پرسش کاربر: «همان ۱۲۰ متن هم کم نیست؟». بانک دست‌نویس کف است، نه سقف.
 * این‌جا متن از الگوهای داستان ساخته می‌شود: هر الگو چند جملهٔ کوتاه با
 * جای خالی دارد که از فهرست‌های سازگار پر می‌شوند (چه کسی، کجا، چه چیزی).
 * پرسش‌های فهم به همان جای‌ها گره خورده‌اند، پس پاسخ درست همیشه عیناً در
 * متن هست — درست مثل بانک دست‌نویس، با این تفاوت که شمار متن‌های ممکن
 * عملاً بی‌پایان است.
 *
 * سطح ۴ و ۵ متن‌های علمیِ پیوسته‌اند که با جای خالی خوب از آب درنمی‌آیند؛
 * آن دو سطح فقط بانک دست‌نویس دارند.
 *
 * سازنده خالص است: فقط از مولد قطعی می‌خواند.
 */

export interface StorySlot {
  /** شمارهٔ جمله‌ای که پاسخ در آن است — پرسش فقط وقتی می‌ماند که جمله مانده باشد */
  readonly sentence: number
  readonly prompt: string
  readonly answer: string
  /** کل فهرستِ همان دسته — انحرافی‌ها از همین‌جا برگزیده می‌شوند */
  readonly options: readonly string[]
}

interface StoryDraft {
  readonly sentences: readonly string[]
  /** شمار جمله‌های اجباری از ابتدای فهرست — بقیه اختیاری‌اند و به ترتیب اضافه می‌شوند */
  readonly mandatory: number
  readonly questions: readonly StorySlot[]
}

interface StoryTemplate {
  readonly name: string
  readonly build: (rng: SeededRandom) => StoryDraft
}

/** سطح‌هایی که داستان‌ساز برایشان می‌سازد */
export const STORY_LEVELS: readonly number[] = [1, 2, 3]

/** بیشینهٔ تلاش برای ساخت متنی داخل باند واژگان سطح */
export const MAX_STORY_ATTEMPTS = 80

/** شمار جمله‌های اختیاری برای هر سطح: کوتاه برای سطح ۱، بلند برای سطح ۳ */
const OPTIONAL_SENTENCES: Readonly<Record<number, readonly [number, number]>> = {
  1: [0, 0],
  2: [1, 2],
  3: [2, 3],
}

/* ─── فهرست‌های جای خالی ─────────────────────────────────────────── */

const NAMES = [
  'نیکی',
  'سارا',
  'امیر',
  'مریم',
  'رضا',
  'علی',
  'بابک',
  'شیرین',
  'کیان',
  'پویا',
  'مهسا',
  'لیلا',
  'آرش',
  'بهزاد',
  'حمید',
  'زهرا',
  'نازنین',
  'ترانه',
]
const KIN = ['مادرم', 'پدرم', 'خواهرم', 'برادرم', 'دوستم', 'خاله‌ام', 'عمویم', 'پدربزرگ', 'مادربزرگ', 'همسایه‌مان']
const PEOPLE: readonly string[] = [...NAMES, ...KIN]
/** دانش‌آموز — «بعد از مدرسه …» با پدربزرگ نمی‌سازد */
const STUDENTS: readonly string[] = NAMES

const pick = <T>(rng: SeededRandom, pool: readonly T[]): T => rng.pick(pool)

/** عضوی از فهرست که با «نه» یکی نیست — دو نقش به یک نفر نمی‌رسد */
function other<T>(rng: SeededRandom, pool: readonly T[], not: T): T {
  const candidates = pool.filter((item) => item !== not)
  return rng.pick(candidates.length > 0 ? candidates : pool)
}

/* ─── الگوهای داستان ─────────────────────────────────────────────── */

const MARKETS = ['بازار', 'فروشگاه', 'نانوایی']
const MARKET_ITEMS: Readonly<Record<string, readonly string[]>> = {
  بازار: ['میوه', 'سبزی', 'خرما', 'انار'],
  فروشگاه: ['شیر', 'ماست', 'پنیر', 'کفش'],
  نانوایی: ['نان', 'شیرینی', 'کلوچه'],
}
const ALL_ITEMS = ['میوه', 'سبزی', 'خرما', 'انار', 'شیر', 'ماست', 'پنیر', 'کفش', 'نان', 'شیرینی', 'کلوچه']
const SHOP_TIMES = ['', 'دیروز ', 'صبح ', 'عصر ']
// شخصیت‌های فرعی با پیوند سوم‌شخص — «امیر با همکلاسی‌ام» ساخته نمی‌شود
const COMPANIONS = ['دوستش', 'خاله‌اش', 'عمویش', 'همسایه‌شان', 'پسرش', 'دخترش']

const shopping: StoryTemplate = {
  name: 'خرید',
  build: (rng) => {
    const who = pick(rng, PEOPLE)
    const market = pick(rng, MARKETS)
    const item = pick(rng, MARKET_ITEMS[market] ?? [])
    const companion = other(rng, COMPANIONS, who)
    return {
      mandatory: 4,
      sentences: [
        `${pick(rng, SHOP_TIMES)}${who} به ${market} رفت.`,
        `او ${item} خرید و راه خانه افتاد.`,
        `در راه خانه ${companion} را دید.`,
        'آن‌ها چند دقیقه صحبت کردند.',
        'بعد هر دو به خانه رفتند.',
        `${who} خیلی خسته بود ولی روز خوبی داشت.`,
      ],
      questions: [
        { sentence: 0, prompt: `${who} به کجا رفت؟`, answer: market, options: MARKETS },
        { sentence: 1, prompt: `${who} چه چیزی خرید؟`, answer: item, options: ALL_ITEMS },
        { sentence: 2, prompt: `${who} در راه خانه چه کسی را دید؟`, answer: companion, options: COMPANIONS },
      ],
    }
  },
}

const PETS = ['گربه', 'سگ', 'خرگوش', 'همستر']
const PET_NAMES = ['پیشی', 'مشکی', 'پشمالو', 'بلوط', 'کاکل', 'نارگل']
const PET_TRAITS = ['بامزه', 'بازیگوش', 'مهربان', 'تنبل', 'شرور']

const pet: StoryTemplate = {
  name: 'حیوان خانگی',
  build: (rng) => {
    const who = pick(rng, PEOPLE)
    const animal = pick(rng, PETS)
    const petName = pick(rng, PET_NAMES)
    const trait = pick(rng, PET_TRAITS)
    return {
      mandatory: 4,
      sentences: [
        `${who} یک ${animal} دارد.`,
        `اسم ${animal} ${petName} است.`,
        `${petName} خیلی ${trait} است.`,
        `${who} هر روز صبح به آن غذا می‌دهد.`,
        `${petName} دوست دارد در آفتاب بخوابد.`,
        `بعضی وقت‌ها ${petName} با ${who} بازی می‌کند.`,
        `${who} این حیوان را خیلی دوست دارد.`,
      ],
      questions: [
        { sentence: 1, prompt: `اسم حیوان خانگی ${who} چیست؟`, answer: petName, options: PET_NAMES },
        { sentence: 2, prompt: `${petName} چطور است؟`, answer: trait, options: PET_TRAITS },
        { sentence: 0, prompt: `${who} چه حیوانی دارد؟`, answer: animal, options: PETS },
      ],
    }
  },
}

const WEATHERS = ['باران آمد', 'برف بارید', 'باد وزید']
/** پس از هر آب‌وهوا، بیرون چه دیده می‌شود */
const WEATHER_SCENE: Readonly<Record<string, string>> = {
  'باران آمد': 'باران',
  'برف بارید': 'برف',
  'باد وزید': 'درختان',
}
const HOME_ACTIVITIES = ['کتاب خواند', 'چای نوشید', 'فیلم دید', 'آشپزی کرد', 'استراحت کرد']
const DRINKS = ['چای', 'شیر', 'آبمیوه']
const TODAYS = ['سرد', 'آفتابی', 'گرم']

const rainyDay: StoryTemplate = {
  name: 'روز بارانی',
  build: (rng) => {
    const who = pick(rng, PEOPLE)
    const weather = pick(rng, WEATHERS)
    const activity = pick(rng, HOME_ACTIVITIES)
    const drink = pick(rng, DRINKS)
    const today = pick(rng, TODAYS)
    return {
      mandatory: 4,
      sentences: [
        `دیروز ${weather}.`,
        `${who} در خانه ماند و ${activity}.`,
        'او پنجره را باز کرد.',
        `از دیدن ${WEATHER_SCENE[weather] ?? 'باران'} خیلی خوشحال شد.`,
        `بعد یک لیوان ${drink} نوشید.`,
        `امروز هوا ${today} است.`,
        'شاید فردا هم در خانه بماند.',
      ],
      questions: [
        { sentence: 0, prompt: 'دیروز چه شد؟', answer: weather, options: WEATHERS },
        { sentence: 1, prompt: `${who} در خانه چه کرد؟`, answer: activity, options: HOME_ACTIVITIES },
        { sentence: 4, prompt: `او بعداً چه چیزی نوشید؟`, answer: drink, options: DRINKS },
        { sentence: 5, prompt: 'امروز هوا چطور است؟', answer: today, options: TODAYS },
      ],
    }
  },
}

const SCHOOL_TIMES = ['امروز ', 'دیروز ', 'صبح ']
const LESSONS = ['ریاضی', 'علوم', 'فارسی', 'تاریخ', 'جغرافیا', 'هنر']
const CLASSMATES = ['دوستش', 'همکلاسی‌اش', 'سارا', 'امیر', 'مریم', 'کیان', 'لیلا', 'حمید']
const TALKS = ['فوتبال', 'کارتون', 'فیلم', 'بازی']
const GUARDIANS = ['مادرش', 'پدرش', 'خاله‌اش', 'عمویش']
const SNACKS = ['بستنی', 'شکلات', 'میوه']

const schoolDay: StoryTemplate = {
  name: 'مدرسه',
  build: (rng) => {
    const who = pick(rng, STUDENTS)
    const lesson = pick(rng, LESSONS)
    const friend = other(rng, CLASSMATES, who)
    const talk = pick(rng, TALKS)
    const guardian = pick(rng, GUARDIANS)
    const snack = pick(rng, SNACKS)
    return {
      mandatory: 4,
      sentences: [
        `${pick(rng, SCHOOL_TIMES)}${who} به مدرسه رفت.`,
        `در کلاس معلم دربارهٔ ${lesson} صحبت کرد.`,
        `زنگ تفریح ${who} با ${friend} در حیاط بود.`,
        `آن‌ها دربارهٔ ${talk} حرف زدند.`,
        `بعد از مدرسه ${who} با ${guardian} به خانه برگشت.`,
        `در راه خانه ${guardian} برای او ${snack} خرید.`,
        `${who} از این کار خیلی خوشحال شد.`,
      ],
      questions: [
        { sentence: 1, prompt: 'معلم در کلاس دربارهٔ چه درسی صحبت کرد؟', answer: lesson, options: LESSONS },
        { sentence: 2, prompt: `${who} زنگ تفریح با چه کسی بود؟`, answer: friend, options: CLASSMATES },
        { sentence: 3, prompt: 'آن‌ها دربارهٔ چه چیزی حرف زدند؟', answer: talk, options: TALKS },
        {
          sentence: 4,
          prompt: `${who} بعد از مدرسه با چه کسی به خانه برگشت؟`,
          answer: guardian,
          options: GUARDIANS,
        },
        { sentence: 5, prompt: 'در راه خانه چه چیزی خرید؟', answer: snack, options: SNACKS },
      ],
    }
  },
}

const DISHES = ['برنج', 'خورشت لوبیا', 'ماکارونی', 'سوپ', 'کوکو سبزی']
const TASTERS = ['پدربزرگش', 'مادربزرگش', 'خواهرش', 'برادرش', 'عمویش']
const TASTES = ['خوشمزه', 'سرد', 'گرم']

const cooking: StoryTemplate = {
  name: 'آشپزی',
  build: (rng) => {
    const who = pick(rng, PEOPLE)
    const dish = pick(rng, DISHES)
    const taster = other(rng, TASTERS, who)
    const taste = pick(rng, TASTES)
    return {
      mandatory: 4,
      sentences: [
        `امروز ${who} برای شام ${dish} پخت.`,
        'غذا آماده شد و همه دور سفره نشستند.',
        `${taster} اولین قاشق را چشید.`,
        `او گفت غذا خیلی ${taste} است.`,
        'همه با هم شام خوردند.',
        `${who} از این حرف خیلی خوشحال شد.`,
        `بعد از شام ${taster} ظرف‌ها را شست.`,
      ],
      questions: [
        { sentence: 0, prompt: `${who} چه چیزی پخت؟`, answer: dish, options: DISHES },
        { sentence: 3, prompt: 'غذا چطور بود؟', answer: taste, options: TASTES },
        { sentence: 2, prompt: 'چه کسی اولین قاشق را چشید؟', answer: taster, options: TASTERS },
      ],
    }
  },
}

const TRIP_TIMES = ['پارسال ', 'امسال ', 'سال گذشته ']
const CITIES = ['شیراز', 'اصفهان', 'مشهد', 'تبریز', 'رشت', 'کرمان', 'یزد', 'کیش']
const STAYS = ['هتل', 'خانهٔ پدربزرگش', 'خانهٔ خاله‌اش']
/** در هر شهر چه چیزی دیدنی است — «دریای مشهد» ساخته نمی‌شود */
const CITY_SIGHTS: Readonly<Record<string, readonly string[]>> = {
  شیراز: ['باغ', 'موزه', 'بازار'],
  اصفهان: ['موزه', 'بازار', 'باغ'],
  مشهد: ['موزه', 'بازار'],
  تبریز: ['بازار', 'موزه', 'کوه'],
  رشت: ['دریا', 'کوه', 'باغ'],
  کرمان: ['بازار', 'موزه', 'کوه'],
  یزد: ['باغ', 'موزه', 'بازار'],
  کیش: ['دریا', 'بازار'],
}
const SIGHTS = ['دریا', 'باغ', 'موزه', 'بازار', 'کوه']
const GIFT_FOR = ['دوستش', 'خواهرش', 'برادرش', 'معلمش']
const SOUVENIRS = ['کلاه', 'آینه', 'دفتر', 'تی‌شرت']

const trip: StoryTemplate = {
  name: 'سفر',
  build: (rng) => {
    const who = pick(rng, NAMES)
    const city = pick(rng, CITIES)
    const stay = pick(rng, STAYS)
    const sight = pick(rng, CITY_SIGHTS[city] ?? SIGHTS)
    const giftFor = pick(rng, GIFT_FOR)
    const souvenir = pick(rng, SOUVENIRS)
    return {
      mandatory: 4,
      sentences: [
        `${pick(rng, TRIP_TIMES)}${who} با خانواده به ${city} سفر کرد.`,
        `آن‌ها سه شب در ${stay} ماندند.`,
        'هر روز به یک جای تازه می‌رفتند.',
        `${who} از همه بیشتر ${sight} را دوست داشت.`,
        `او برای ${giftFor} سوغاتی خرید.`,
        `برای خودش یک ${souvenir} گرفت.`,
        'آن‌ها گفتند سال بعد دوباره می‌آیند.',
      ],
      questions: [
        { sentence: 0, prompt: `${who} با خانواده به کجا سفر کرد؟`, answer: city, options: CITIES },
        { sentence: 1, prompt: 'آن‌ها سه شب کجا ماندند؟', answer: stay, options: STAYS },
        { sentence: 3, prompt: `${who} چه چیزی را از همه بیشتر دوست داشت؟`, answer: sight, options: SIGHTS },
        { sentence: 4, prompt: `${who} برای چه کسی سوغاتی خرید؟`, answer: giftFor, options: GIFT_FOR },
        { sentence: 5, prompt: 'او برای خودش چه چیزی گرفت؟', answer: souvenir, options: SOUVENIRS },
      ],
    }
  },
}

const BOOK_TOPICS = ['حیوانات', 'فضا', 'دایناسورها', 'دریا', 'پرندگان', 'گیاهان']
const READ_SPOTS = ['کنار پنجره', 'پشت میز', 'روی نیمکت']
const BOOK_ADJECTIVES = ['جالب', 'کوتاه', 'طولانی', 'قشنگ']
const TOLD_TO = ['دوستش', 'خواهرش', 'برادرش', 'همسایه‌شان']

const library: StoryTemplate = {
  name: 'کتابخانه',
  build: (rng) => {
    const who = pick(rng, STUDENTS)
    const topic = pick(rng, BOOK_TOPICS)
    const spot = pick(rng, READ_SPOTS)
    const adjective = pick(rng, BOOK_ADJECTIVES)
    const toldTo = other(rng, TOLD_TO, who)
    return {
      mandatory: 4,
      sentences: [
        `بعد از مدرسه ${who} به کتابخانه رفت.`,
        `او یک کتاب دربارهٔ ${topic} پیدا کرد.`,
        `${who} کتاب را ${spot} خواند.`,
        `کتاب خیلی ${adjective} بود.`,
        `بعد از خواندن آن را به ${toldTo} معرفی کرد.`,
        'آن‌ها قرار گذاشتند هفتهٔ بعد دربارهٔ کتاب حرف بزنند.',
        `برای ${who} این روز خیلی خوب بود.`,
      ],
      questions: [
        { sentence: 1, prompt: 'کتاب دربارهٔ چه بود؟', answer: topic, options: BOOK_TOPICS },
        { sentence: 2, prompt: `${who} کتاب را کجا خواند؟`, answer: spot, options: READ_SPOTS },
        { sentence: 3, prompt: 'کتاب چطور بود؟', answer: adjective, options: BOOK_ADJECTIVES },
        { sentence: 4, prompt: `${who} کتاب را به چه کسی معرفی کرد؟`, answer: toldTo, options: TOLD_TO },
      ],
    }
  },
}

const PARK_GAMES = ['توپ', 'فوتبال', 'بدمینتون', 'قایم‌موشک']
const RIDES = ['تابه', 'سرسره', 'الاکلنگ', 'بارفیکس']
const PARK_FRIENDS: readonly string[] = [...NAMES, 'خواهرش', 'برادرش', 'دوستش', 'همسایه‌شان']

const park: StoryTemplate = {
  name: 'پارک',
  build: (rng) => {
    const who = pick(rng, NAMES)
    const friend = other(rng, PARK_FRIENDS, who)
    const game = pick(rng, PARK_GAMES)
    const ride = pick(rng, RIDES)
    const snack = pick(rng, SNACKS)
    return {
      mandatory: 4,
      sentences: [
        `عصر ${who} با ${friend} به پارک رفت.`,
        `آن‌ها اول ${game} بازی کردند.`,
        `بعد روی ${ride} نشستند و خندیدند.`,
        `آن‌ها کنار حوض ${snack} خوردند.`,
        'سپس تا غروب در پارک ماندند.',
        `هنگام برگشت ${friend} گفت امروز خیلی خوش گذشت.`,
        'آن‌ها قرار گذاشتند هفتهٔ بعد دوباره بیایند.',
      ],
      questions: [
        { sentence: 0, prompt: `${who} با چه کسی به پارک رفت؟`, answer: friend, options: PARK_FRIENDS },
        { sentence: 1, prompt: 'آن‌ها اول چه بازی کردند؟', answer: game, options: PARK_GAMES },
        { sentence: 2, prompt: 'بعد روی چه چیزی نشستند؟', answer: ride, options: RIDES },
        { sentence: 3, prompt: 'آن‌ها کنار حوض چه چیزی خوردند؟', answer: snack, options: SNACKS },
      ],
    }
  },
}

const LOST_PLACES = ['پارک', 'مدرسه', 'بازار', 'اتوبوس']
const BAG_CONTENTS = ['کتاب', 'کلید خانه', 'دفترچه', 'عینک']
const FINDERS = ['همسایه‌مان', 'یک راننده', 'پدربزرگ', 'یک فروشنده']
// یافتهٔ کیف نمی‌تواند خودِ پدربزرگ باشد — قهرمان این الگو جوان است
const BAG_OWNERS: readonly string[] = [...NAMES, 'دوستم', 'خواهرم', 'برادرم']

const lostBag: StoryTemplate = {
  name: 'کیف گم‌شده',
  build: (rng) => {
    const who = pick(rng, BAG_OWNERS)
    const place = pick(rng, LOST_PLACES)
    const content = pick(rng, BAG_CONTENTS)
    const finder = other(rng, FINDERS, who)
    return {
      mandatory: 4,
      sentences: [
        `${who} در ${place} کیفش را گم کرد.`,
        `در کیفش ${content} بود.`,
        `بعد از یک ساعت ${finder} کیف را پیدا کرد.`,
        `او کیف را به ${who} داد.`,
        `${who} خیلی خوشحال شد.`,
        `او از ${finder} تشکر کرد.`,
        'دیگر هرگز کیفش را جا نمی‌گذارد.',
      ],
      questions: [
        { sentence: 0, prompt: `${who} کیفش را کجا گم کرد؟`, answer: place, options: LOST_PLACES },
        { sentence: 1, prompt: 'در کیفش چه بود؟', answer: content, options: BAG_CONTENTS },
        { sentence: 2, prompt: 'کیف را چه کسی پیدا کرد؟', answer: finder, options: FINDERS },
      ],
    }
  },
}

const PLANTS = ['گل', 'ریحان', 'خیار', 'گوجه‌فرنگی', 'نعناع']
const GARDEN_FRIENDS = ['همسایه‌مان', 'خاله‌ام', 'مادربزرگ', 'دوستم']

const garden: StoryTemplate = {
  name: 'باغچه',
  build: (rng) => {
    const who = pick(rng, PEOPLE)
    const plant = pick(rng, PLANTS)
    const admirer = other(rng, GARDEN_FRIENDS, who)
    const receiver = other(rng, GARDEN_FRIENDS.filter((person) => person !== admirer), who)
    return {
      mandatory: 4,
      sentences: [
        `بهار ${who} در باغچه ${plant} کاشت.`,
        'هر روز صبح به آن آب داد.',
        'بعد از دو هفته جوانه‌های کوچکی بیرون آمدند.',
        `${admirer} از باغچه تعریف کرد.`,
        `${who} مقداری از ${plant} را به ${receiver} داد.`,
        `${receiver} خیلی خوشحال شد.`,
        'همه این کار او را تحسین کردند.',
      ],
      questions: [
        { sentence: 0, prompt: `${who} در باغچه چه کاشت؟`, answer: plant, options: PLANTS },
        { sentence: 3, prompt: 'چه کسی از باغچه تعریف کرد؟', answer: admirer, options: GARDEN_FRIENDS },
        { sentence: 4, prompt: `${who} مقداری از ${plant} را به چه کسی داد؟`, answer: receiver, options: GARDEN_FRIENDS },
      ],
    }
  },
}

const TEMPLATES: readonly StoryTemplate[] = [shopping, pet, rainyDay, schoolDay, cooking, trip, library, park, lostBag, garden]

/* ─── سرهم‌بندی متن و پرسش‌ها ────────────────────────────────────── */

/** نشانه‌های نگارشی که در مقایسهٔ واژه‌به‌واژه کنار می‌روند */
const PUNCTUATION = new Set(['،', '؛', '.', '؟', '!', ':', '«', '»', '"', '(', ')'])

/** واژه‌های نرمال‌شدهٔ یک متن — نیم‌فاصله جزء واژه می‌ماند */
function wordsOf(text: string): string[] {
  return normalizePersian(text)
    .split(' ')
    .map((word) => [...word].filter((ch) => !PUNCTUATION.has(ch)).join(''))
    .filter((word) => word.length > 0)
}

/** آیا عبارت به‌صورت یک ردیف پیوستهٔ واژه در متن آمده است */
export function occursAsWords(text: string, phrase: string): boolean {
  const haystack = wordsOf(text)
  const needle = wordsOf(phrase)
  if (needle.length === 0) return false
  for (let i = 0; i + needle.length <= haystack.length; i += 1) {
    if (needle.every((word, j) => haystack[i + j] === word)) return true
  }
  return false
}

/**
 * ساخت یک متن داستانی داخل باند واژگان سطح — با نمونه‌گیری رد شدنی.
 * هر پرسش سه گزینهٔ انحرافی از همان دسته می‌گیرد که در متن نیامده‌اند؛
 * اگر سه انحرافیِ پاک پیدا نشد، متن کنار می‌رود. null = ناکام.
 */
export function generateStory(rng: SeededRandom, level: number): ReadingPassage | null {
  const band = READING_LEVEL_WORD_BANDS[level]
  const optionalRange = OPTIONAL_SENTENCES[level]
  if (band === undefined || optionalRange === undefined) return null
  for (let attempt = 0; attempt < MAX_STORY_ATTEMPTS; attempt += 1) {
    const draft = rng.pick(TEMPLATES).build(rng)
    const taken = draft.mandatory + rng.int(optionalRange[0], optionalRange[1])
    const text = draft.sentences.slice(0, taken).join(' ')
    const words = countPersianWords(text)
    if (words < band[0] || words > band[1]) continue
    // سه انحرافی از همان دسته که در متن نیامده‌اند و با پاسخ یکی نیستند
    const buildable = draft.questions.filter((slot) => slot.sentence < taken)
    const usable = buildable.filter((slot) => {
      if (!occursAsWords(text, slot.answer)) return false
      return slot.options.filter((option) => option !== slot.answer && !occursAsWords(text, option)).length >= 3
    })
    if (usable.length < 2) continue
    const chosen = rng.sample(usable, 2)
    const questions: ReadingQuestion[] = chosen.map((slot) => {
      const distractors = slot.options.filter(
        (option) => option !== slot.answer && !occursAsWords(text, option),
      )
      return { prompt: slot.prompt, choices: [slot.answer, ...rng.sample(distractors, 3)], correctIndex: 0 }
    })
    if (new Set(questions.map((question) => question.prompt)).size !== 2) continue
    return { text, level, questions }
  }
  return null
}
