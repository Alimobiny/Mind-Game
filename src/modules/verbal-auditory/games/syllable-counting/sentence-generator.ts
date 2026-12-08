import type { SeededRandom } from '../../../../core/randomization/seeded-random'
import { LEXICON_BY_TEXT } from './syllable-lexicon'
import {
  ADULTS,
  ANI,
  ANI_PL,
  BROUGHT,
  BUY_PLACE_OBJECTS,
  CHANGEABLE_ADJ_TEXTS,
  COUNT_NOUNS,
  DRINKS,
  EARLY,
  F,
  FOODS,
  HERBIVORES,
  HERBIVORE_VERBS,
  HUM,
  HUM_PL,
  KHAND,
  KHOSHHAL_SHOD,
  LATE,
  MANNER_GROUPS,
  MOTION_PAST,
  NARAHAT_SHOD,
  NUMBERS,
  NUSHID,
  OBJECTS,
  PERSONS,
  PLACE_ACTIVITY,
  PLACE_POSS,
  PLACE_PRESENT_ACTIVITY,
  PLACES,
  SOCIAL_VP,
  THERE_IS_TABLE,
  TIME_HABIT,
  TIME_PAST,
  TOPIC_ADJ,
  UNTIL_NOON,
  V_PL_ANIMAL,
  VEHICLES,
  VT_GENERAL,
  VI_ANIMAL,
  VI_PERSON,
  VP_PERSON_PAST,
  WEATHER,
  isVowelInitial,
} from './syllable-lexicon'
import type { MannerGroup, SyllableWord } from './syllable-lexicon'

/**
 * سازندهٔ جمله برای شمارش هجا — نشست ۱۸.
 *
 * گزارش «همهٔ جمله‌ها تکراری‌اند»: بانک ۵۰ جمله‌ای هر سطح را ده جمله می‌داد و
 * هر جلسه دوازده مرحله داشت — یعنی تکرار در هر جلسه. این‌جا جمله از
 * واژه‌نامهٔ هجاشمارده ساخته می‌شود: هر الگو چند جای خالی دارد که از
 * فهرست‌های سازگار پر می‌شوند. شمار هجای جمله = مجموع شمار هجای واژه‌ها.
 *
 * قاعده‌های زبانی که سازنده رعایت می‌کند:
 *  - هیچ کسرهٔ اضافهٔ نانوشتنی ساخته نمی‌شود: اسم و صفت فقط با «است/بود/شد»،
 *    مفعول فقط با «را»، و دو اسم هرگز پشت سر هم نمی‌آیند
 *  - «و» ربط فقط پیش از واژهٔ همخوان‌آغاز می‌آید تا هجا جابه‌جا نشود
 *  - هر الگو فقط چیزهایی را کنار هم می‌گذارد که با هم معنا شوند: فعلی با
 *    فاعلش، فعلی با قیدش، کاری با جای آن، و در جمله‌های دوبندی بند دوم با
 *    بند اول (هوای سرد → ماندن در خانه؛ امتحان سخت → ناراحت شدن)
 *
 * سازنده خالص است: فقط از مولد قطعی می‌خواند.
 */

export interface GeneratedSentence {
  readonly text: string
  readonly syllableCount: number
  /** سطح هجایی — برابر سطح درخواستی */
  readonly level: number
}

/** باند هجای هر سطح — همان باند بانک دست‌چین */
export const SYLLABLE_LEVEL_BANDS: Readonly<Record<number, readonly [number, number]>> = {
  1: [3, 5],
  2: [6, 8],
  3: [9, 11],
  4: [12, 15],
  5: [16, 21],
}

/** بیشینهٔ تلاش برای ساخت جمله‌ای داخل باند */
export const MAX_GENERATION_ATTEMPTS = 100

const byText = (text: string): SyllableWord => {
  const word = LEXICON_BY_TEXT.get(text)
  if (word === undefined) throw new Error(`واژهٔ «${text}» در واژه‌نامه نیست`)
  return word
}

const consonantInitial = (pool: readonly SyllableWord[]): readonly SyllableWord[] =>
  pool.filter((word) => !isVowelInitial(word))

/** واژه‌ای از فهرست که با «نه» یکی نیست */
function otherThan(rng: SeededRandom, pool: readonly SyllableWord[], not: SyllableWord): SyllableWord {
  const candidates = pool.filter((word) => word.text !== not.text)
  return rng.pick(candidates.length > 0 ? candidates : pool)
}

/** انسانی که کار با او می‌سازد — قهوه برای کودک نه */
function humanFor(rng: SeededRandom, activity: SyllableWord): SyllableWord {
  return rng.pick(activity.text.includes('قهوه') ? ADULTS : HUM)
}

type Builder = (rng: SeededRandom) => readonly SyllableWord[]

// ─── جمله‌های ساده ────────────────────────────────────────────────

// فاعل + فعل — انسان
const humanVerb: Builder = (rng) => [rng.pick(HUM), rng.pick(VI_PERSON)]

// فاعل + فعل — جانور
const animalVerb: Builder = (rng) => [rng.pick(ANI), rng.pick(VI_ANIMAL)]

// گیاه‌خوار + چمن/علف خورد
const graze: Builder = (rng) => [rng.pick(HERBIVORES), rng.pick(HERBIVORE_VERBS)]

// طبیعت و زمان
const weather: Builder = (rng) => {
  const group = rng.pick(WEATHER)
  return [rng.pick(group.subjects), rng.pick(group.verbs)]
}

// وسیلهٔ نقلیه
const vehicle: Builder = (rng) => {
  const group = rng.pick(VEHICLES)
  return [rng.pick(group.subjects), rng.pick(group.verbs)]
}

// موضوع + صفت + است/بود/شد — «شد» فقط با صفت‌های تغییر حالت
const copula: Builder = (rng) => {
  const { topic, adjectives } = rng.pick(TOPIC_ADJ)
  const adjective = rng.pick(adjectives)
  const copulas = CHANGEABLE_ADJ_TEXTS.includes(adjective.text) ? [F.est, F.bud, F.shod] : [F.est, F.bud]
  return [topic, adjective, rng.pick(copulas)]
}

// زمان + فاعل + فعل
const timeSubjectVerb: Builder = (rng) => [rng.pick(TIME_PAST), rng.pick(HUM), rng.pick(VI_PERSON)]

// فاعل + به + جای + رفت/رسید/آمد/برگشت
const wentTo: Builder = (rng) => [rng.pick(HUM), F.be, rng.pick(PLACES), rng.pick(MOTION_PAST)]

// فاعل + قید + فعل
const manner: Builder = (rng) => {
  const group = rng.pick(MANNER_GROUPS)
  return [rng.pick(HUM), rng.pick(group.adverbs), rng.pick(group.verbs)]
}

// جمع + قید + فعل جمع
const pluralManner: Builder = (rng) => {
  const group = rng.pick(MANNER_GROUPS)
  return [rng.pick(HUM_PL), rng.pick(group.adverbs), rng.pick(group.pluralVerbs)]
}

// جمع جانور + فعل جمع
const animalPlural: Builder = (rng) => [rng.pick(ANI_PL), rng.pick(V_PL_ANIMAL)]

// فاعل + زمان + عبارت فعلی
const timeActivity: Builder = (rng) => {
  const activity = rng.pick(VP_PERSON_PAST)
  return [humanFor(rng, activity), rng.pick(TIME_PAST), activity]
}

// فاعل + مفعول + را + فعل
const objectVerb: Builder = (rng) => [rng.pick(HUM), rng.pick(OBJECTS), F.ra, rng.pick(VT_GENERAL)]

// فاعل + خوراکی + را + خورد
const eat: Builder = (rng) => [rng.pick(HUM), rng.pick(FOODS), F.ra, KHAND]

// فاعل + نوشیدنی + را + نوشید
const drink: Builder = (rng) => {
  const beverage = rng.pick(DRINKS)
  return [humanFor(rng, beverage), beverage, F.ra, NUSHID]
}

// فاعل + با + همراه + کار
const withPerson: Builder = (rng) => {
  const subject = rng.pick(HUM)
  return [subject, F.ba, otherThan(rng, PERSONS, subject), rng.pick(SOCIAL_VP)]
}

const KIN_TEXTS = ['خاله', 'عمو', 'برادر', 'خواهر', 'دوست', 'پسر', 'دختر']
const SMALL_NUMBERS = NUMBERS.filter((number) => ['یک', 'دو', 'سه'].includes(number.text))

// فاعل + عدد + اسم + دارد — شمار زیاد فقط برای چیزها، نه خویشاوند
const hasCount: Builder = (rng) => {
  const subject = rng.pick(HUM)
  const noun = otherThan(rng, COUNT_NOUNS, subject)
  return [subject, rng.pick(KIN_TEXTS.includes(noun.text) ? SMALL_NUMBERS : NUMBERS), noun, F.dard]
}

// در + جای پیوندی + یک + اسم + هست
const thereIs: Builder = (rng) => {
  const place = rng.pick(PLACE_POSS)
  return [F.dar, place, F.yek, rng.pick(THERE_IS_TABLE[place.text] ?? []), F.hast]
}

// سوم‌شخص: جای پیوندیِ اول‌شخص «اتاقم» با «او … دارد» نمی‌سازد
const PLACE_POSS_OTHER = PLACE_POSS.filter((place) => place.text !== 'اتاقم')

// فاعل + در + جای پیوندی + عدد کوچک + اسم + دارد
const hasIn: Builder = (rng) => {
  const place = rng.pick(PLACE_POSS_OTHER)
  return [rng.pick(HUM), F.dar, place, rng.pick(SMALL_NUMBERS), rng.pick(THERE_IS_TABLE[place.text] ?? []), F.dard]
}

// ─── جمله‌های دوبندی — هر بند با بند پیشین هم‌خوان ──────────────────

const SEASON_TEXTS = new Set(['صبح', 'ظهر', 'عصر', 'شب', 'بهار', 'تابستان', 'پاییز', 'زمستان'])
// فقط پدیده‌های طبیعت: «ماه درخشید و تابستان آمد» نمی‌سازد
const NATURE_GROUPS = WEATHER.filter((group) => !group.subjects.some((word) => SEASON_TEXTS.has(word.text)))

// دو رخداد طبیعت با «و» — رخداد دوم همخوان‌آغاز
const twoNature: Builder = (rng) => {
  const first = rng.pick(NATURE_GROUPS)
  const second = rng.pick(NATURE_GROUPS)
  const firstSubject = rng.pick(first.subjects)
  return [
    firstSubject,
    rng.pick(first.verbs),
    F.o,
    otherThan(rng, consonantInitial(second.subjects), firstSubject),
    rng.pick(second.verbs),
  ]
}

// موضوع + زمان + خیلی + صفت + بود — فقط صفت‌های حالت، که با قید زمان می‌سازند
const CHANGEABLE_TOPICS = TOPIC_ADJ.map((item) => ({
  topic: item.topic,
  adjectives: item.adjectives.filter((adjective) => CHANGEABLE_ADJ_TEXTS.includes(adjective.text)),
})).filter((item) => item.adjectives.length > 0)

const topicTime: Builder = (rng) => {
  const { topic, adjectives } = rng.pick(CHANGEABLE_TOPICS)
  return [topic, rng.pick(TIME_PAST), F.khi, rng.pick(adjectives), F.bud]
}

/** پس از هر رخداد طبیعت، چه وضعی پیش می‌آید */
const WEATHER_TAIL: Readonly<Record<string, readonly SyllableWord[]>> = {
  باران: [byText('هوا'), F.khi, byText('سرد'), F.shod],
  برف: [byText('هوا'), F.khi, byText('سرد'), F.shod],
  باد: [byText('هوا'), F.khi, byText('سرد'), F.shod],
  توفان: [byText('هوا'), F.khi, byText('سرد'), F.shod],
  خورشید: [byText('هوا'), F.khi, byText('گرم'), F.shod],
  آفتاب: [byText('هوا'), F.khi, byText('گرم'), F.shod],
  ماه: [byText('شب'), F.khi, byText('تاریک'), F.bud],
  ستاره: [byText('شب'), F.khi, byText('تاریک'), F.bud],
  صبح: [byText('هوا'), F.khi, byText('گرم'), F.bud],
  ظهر: [byText('هوا'), F.khi, byText('گرم'), F.bud],
  عصر: [byText('هوا'), F.khi, byText('سرد'), F.bud],
  شب: [byText('هوا'), F.khi, byText('سرد'), F.bud],
  بهار: [byText('هوا'), F.khi, byText('گرم'), F.shod],
  تابستان: [byText('هوا'), F.khi, byText('گرم'), F.shod],
  پاییز: [byText('هوا'), F.khi, byText('سرد'), F.shod],
  زمستان: [byText('هوا'), F.khi, byText('سرد'), F.shod],
}

const SEASON_ONLY = new Set(['بهار', 'تابستان', 'پاییز', 'زمستان'])

// رخداد طبیعت + زمان + فعل + و + وضعِ هم‌خوان — «باران بارید و هوا سرد شد»
const natureAndTopic: Builder = (rng) => {
  const group = rng.pick(WEATHER)
  const subject = rng.pick(group.subjects)
  const tail = WEATHER_TAIL[subject.text] ?? WEATHER_TAIL['باران'] ?? []
  // «بهار دیروز رسید» نمی‌سازد — فصل قید زمان نمی‌گیرد
  const time = SEASON_ONLY.has(subject.text) ? [] : [rng.pick(TIME_PAST)]
  return [subject, ...time, rng.pick(group.verbs), F.o, ...tail]
}

interface TopicReaction {
  readonly topic: string
  readonly adjectives: readonly string[]
  /** بند دوم — واژه‌های همخوان با بند اول */
  readonly reaction: readonly SyllableWord[]
}

/** پس از هر وضع، انسان چه می‌کند */
const TOPIC_REACTIONS: readonly TopicReaction[] = [
  { topic: 'هوا', adjectives: ['سرد'], reaction: [F.dar, F.khane, byText('ماند')] },
  { topic: 'هوا', adjectives: ['گرم'], reaction: [F.dar, byText('استخر'), byText('شنا کرد')] },
  { topic: 'امتحان', adjectives: ['سخت'], reaction: [NARAHAT_SHOD] },
  { topic: 'امتحان', adjectives: ['آسان'], reaction: [KHOSHHAL_SHOD] },
  { topic: 'جاده', adjectives: ['شلوغ'], reaction: [LATE, byText('رسید')] },
  { topic: 'فیلم', adjectives: ['قشنگ', 'خوب'], reaction: [byText('بلند'), byText('خندید')] },
  { topic: 'قصه', adjectives: ['قشنگ'], reaction: [byText('بلند'), byText('خندید')] },
  { topic: 'خواب', adjectives: ['آرام'], reaction: [LATE, byText('بیدار شد')] },
  { topic: 'شب', adjectives: ['سرد'], reaction: [F.dar, F.khane, byText('چرت زد')] },
]

// «خواب دوشنبه» نمی‌سازد — فقط زمان‌های نرم
const SOFT_TIMES = TIME_PAST.filter((time) => ['دیروز', 'امروز', 'دیشب', 'امشب'].includes(time.text))

// موضوع + زمان + خیلی + صفت + بود + و + انسان + واکنشِ هم‌خوان
const topicThen: Builder = (rng) => {
  const { topic, adjectives, reaction } = rng.pick(TOPIC_REACTIONS)
  return [
    byText(topic),
    rng.pick(SOFT_TIMES),
    F.khi,
    byText(rng.pick(adjectives)),
    F.bud,
    F.o,
    rng.pick(consonantInitial(HUM)),
    ...reaction,
  ]
}

const movementGroup = MANNER_GROUPS.find((group) => group.verbs.some((verb) => verb.text === 'رسید')) as MannerGroup
const joyGroup = MANNER_GROUPS.find((group) => group.verbs.some((verb) => verb.text === 'خندید')) as MannerGroup
const JOY_PLACES = ['پارک', 'حیاط', 'میدان', 'باغ', 'شهربازی', 'استخر', 'سالن', 'ورزشگاه', 'کوچه']

// «آرام به شهربازی دویدند» نمی‌سازد — رسیدن و رفتن با قید تند و آهسته
const ARRIVE_ADVERBS = movementGroup.adverbs.filter((adverb) => ['سریع', 'آرام'].includes(adverb.text))
const ARRIVE_VERBS = movementGroup.pluralVerbs.filter((verb) => verb.text !== 'دویدند')

// زمان + جمع + قید حرکت + به + جای + فعل جمع — «دیروز بچه‌ها سریع به مدرسه رسیدند»
const arrivePlace: Builder = (rng) => [
  rng.pick(TIME_PAST),
  rng.pick(HUM_PL),
  rng.pick(ARRIVE_ADVERBS),
  F.be,
  rng.pick(PLACES),
  rng.pick(ARRIVE_VERBS),
]

// زمان + جمع + در + جای بازی + قید + فعل جمع — بازی فقط در جای بازی
const pluralPlace: Builder = (rng) => {
  const adverbs = joyGroup.adverbs.filter((adverb) => adverb.text !== 'خیلی')
  const verbs = joyGroup.pluralVerbs.filter((verb) => verb.text !== 'پریدند')
  return [rng.pick(TIME_PAST), rng.pick(HUM_PL), F.dar, byText(rng.pick(JOY_PLACES)), rng.pick(adverbs), rng.pick(verbs)]
}

// ─── جمله‌های بلند ─────────────────────────────────────────────────

// فاعل + زمان + به + جای + حرکت
const timeWentTo: Builder = (rng) => [
  rng.pick(HUM),
  rng.pick(TIME_PAST),
  F.be,
  rng.pick(PLACES),
  rng.pick(MOTION_PAST),
]

// فاعل + با + همراه + به + جای + رفت
const withWentTo: Builder = (rng) => {
  const subject = rng.pick(HUM)
  return [subject, F.ba, otherThan(rng, PERSONS, subject), F.be, rng.pick(PLACES), byText('رفت')]
}

const BUY_PLACES = Object.keys(BUY_PLACE_OBJECTS)
const ACTIVITY_PLACES = Object.keys(PLACE_ACTIVITY)
const PRESENT_PLACES = Object.keys(PLACE_PRESENT_ACTIVITY)
// «هر سال … می‌رود و کار می‌کند» نمی‌سازد — عادتِ روز و هفته
const HABIT_TIMES = TIME_HABIT.filter((time) => time.text !== 'هر سال')

// فاعل + از + جای خرید + چیز + خرید/آورد
const boughtFrom: Builder = (rng) => {
  const place = rng.pick(BUY_PLACES)
  return [
    rng.pick(HUM),
    F.az,
    byText(place),
    rng.pick(BUY_PLACE_OBJECTS[place] ?? []),
    rng.bool() ? byText('خرید') : BROUGHT,
  ]
}

// فاعل + زمان + مفعول + را + فعل
const timeObjectVerb: Builder = (rng) => [
  rng.pick(HUM),
  rng.pick(TIME_PAST),
  rng.pick(OBJECTS),
  F.ra,
  rng.pick(VT_GENERAL),
]

// فاعل + قید عادت + به + جای + می‌رود
const habitGoesTo: Builder = (rng) => [
  rng.pick(HUM),
  rng.pick(HABIT_TIMES),
  F.be,
  rng.pick(PLACES),
  byText('می‌رود'),
]

// فاعل + زمان + به + جای + رفت + و + کارِ آن جا
const wentAndDid: Builder = (rng) => {
  const place = rng.pick(ACTIVITY_PLACES)
  const activity = rng.pick(consonantInitial(PLACE_ACTIVITY[place] ?? []))
  return [humanFor(rng, activity), rng.pick(TIME_PAST), F.be, byText(place), byText('رفت'), F.o, activity]
}

// فاعل + با + همراه + به + جای + رفت + و + کارِ آن جا
const withWentAndDid: Builder = (rng) => {
  const place = rng.pick(ACTIVITY_PLACES)
  const activity = rng.pick(consonantInitial(PLACE_ACTIVITY[place] ?? []))
  const subject = humanFor(rng, activity)
  return [
    subject,
    F.ba,
    otherThan(rng, PERSONS, subject),
    F.be,
    byText(place),
    byText('رفت'),
    F.o,
    activity,
  ]
}

// سفر خرید: به … رفت، … را خرید و سپس به خانه برگشت
const shoppingTrip: Builder = (rng) => {
  const place = rng.pick(BUY_PLACES)
  return [
    rng.pick(HUM),
    rng.pick(TIME_PAST),
    F.be,
    byText(place),
    byText('رفت'),
    F.o,
    rng.pick(consonantInitial(BUY_PLACE_OBJECTS[place] ?? [])),
    F.ra,
    byText('خرید'),
    F.o,
    F.sepas,
    F.be,
    F.khane,
    byText('برگشت'),
  ]
}

const LEARNER_TEXTS = ['دانشجو', 'بچه', 'پسرک', 'دختر', 'پسرم', 'دخترم', 'او']

// چه کسی هر روز به این جای می‌رود — دانشجو به دانشگاه، بزرگسال به اداره
function regularOf(rng: SeededRandom, place: string): SyllableWord {
  if (place === 'مدرسه' || place === 'دانشگاه') return rng.pick(HUM.filter((human) => LEARNER_TEXTS.includes(human.text)))
  if (place === 'اداره' || place === 'دفتر') return rng.pick(ADULTS)
  return rng.pick(HUM)
}

// فاعل + قید عادت + به + جای + می‌رود + و + کارِ حال
/** «هر روز به خانه می‌رود» نه — به خانه برمی‌گردد */
const goingVerb = (place: string): SyllableWord => (place === 'خانه' ? byText('برمی‌گردد') : byText('می‌رود'))

/** «و» پیش از کارِ مصوت‌آغاز نمی‌آید — «و سپس استراحت می‌کند» */
const linkTo = (activity: SyllableWord): readonly SyllableWord[] =>
  isVowelInitial(activity) ? [F.o, F.sepas] : [F.o]

// فاعل + قید عادت + به + جای + می‌رود + و + کارِ حال
const habitGoesAndDoes: Builder = (rng) => {
  const place = rng.pick(PRESENT_PLACES)
  const activity = rng.pick(PLACE_PRESENT_ACTIVITY[place] ?? [])
  return [
    regularOf(rng, place),
    rng.pick(HABIT_TIMES),
    F.be,
    byText(place),
    goingVerb(place),
    ...linkTo(activity),
    activity,
  ]
}

// زمان + فاعل + با + همراه + به + جای + رفت + و + کارِ آن جا
const timeWithWentAndDid: Builder = (rng) => {
  const place = rng.pick(ACTIVITY_PLACES)
  const activity = rng.pick(consonantInitial(PLACE_ACTIVITY[place] ?? []))
  const subject = humanFor(rng, activity)
  return [
    rng.pick(TIME_PAST),
    subject,
    F.ba,
    otherThan(rng, PERSONS, subject),
    F.be,
    byText(place),
    byText('رفت'),
    F.o,
    activity,
  ]
}

// فاعل + قید عادت + صبح زود + به + جای + می‌رود + و + [تا ظهر آن‌جا] + کارِ حال
const PRESENT_PLACES_OUT = PRESENT_PLACES.filter((place) => place !== 'خانه')

// فاعل + قید عادت + صبح زود + به + جای + می‌رود + و + [تا ظهر آن‌جا] + کارِ حال
const habitEarly: Builder = (rng) => {
  const place = rng.pick(PRESENT_PLACES_OUT)
  const activity = rng.pick(PLACE_PRESENT_ACTIVITY[place] ?? [])
  const middle = rng.bool() ? [UNTIL_NOON, F.anja] : []
  const bridge = middle.length > 0 ? [F.o, ...middle] : linkTo(activity)
  return [regularOf(rng, place), rng.pick(HABIT_TIMES), EARLY, F.be, byText(place), goingVerb(place), ...bridge, activity]
}

/** الگوهای هر سطح — همه داخل باند همان سطح جا می‌شوند */
const PATTERNS_BY_LEVEL: Readonly<Record<number, readonly Builder[]>> = {
  1: [humanVerb, animalVerb, graze, weather, vehicle, copula, timeSubjectVerb, wentTo],
  2: [
    humanVerb,
    animalVerb,
    graze,
    weather,
    vehicle,
    copula,
    timeSubjectVerb,
    wentTo,
    manner,
    timeActivity,
    objectVerb,
    eat,
    drink,
    withPerson,
    hasCount,
    thereIs,
    twoNature,
    pluralManner,
    animalPlural,
    timeWentTo,
    withWentTo,
    boughtFrom,
  ],
  3: [
    manner,
    timeActivity,
    objectVerb,
    eat,
    drink,
    withPerson,
    twoNature,
    pluralManner,
    topicTime,
    timeWentTo,
    withWentTo,
    boughtFrom,
    timeObjectVerb,
    habitGoesTo,
    hasIn,
    wentAndDid,
    withWentAndDid,
    natureAndTopic,
    topicThen,
  ],
  4: [
    pluralManner,
    topicTime,
    withWentTo,
    timeObjectVerb,
    habitGoesTo,
    hasIn,
    wentAndDid,
    withWentAndDid,
    shoppingTrip,
    habitGoesAndDoes,
    arrivePlace,
    pluralPlace,
    natureAndTopic,
    topicThen,
    timeWithWentAndDid,
    habitEarly,
  ],
  5: [
    arrivePlace,
    pluralPlace,
    topicThen,
    natureAndTopic,
    timeWithWentAndDid,
    habitEarly,
    shoppingTrip,
    habitGoesAndDoes,
  ],
}

/** متن نمایشی از ردیف واژه‌ها */
const sentenceText = (words: readonly SyllableWord[]): string =>
  `${words.map((word) => word.text).join(' ')}.`

/** شمار هجای ردیف واژه = مجموع شمار هجای هر واژه */
export const syllablesOf = (words: readonly SyllableWord[]): number =>
  words.reduce((sum, word) => sum + word.parts.length, 0)

/**
 * ساخت یک جملهٔ داخل باند سطح — با نمونه‌گیری رد شدنی: الگویی تصادفی
 * انتخاب و پر می‌شود تا شمار هجا در باند بیفتد. null فقط اگر پس از
 * بیشینهٔ تلاش چیزی در باند نیفتد.
 */
export function generateSentence(rng: SeededRandom, level: number): GeneratedSentence | null {
  const band = SYLLABLE_LEVEL_BANDS[level]
  const patterns = PATTERNS_BY_LEVEL[level]
  if (band === undefined || patterns === undefined) return null
  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt += 1) {
    const words = rng.pick(patterns)(rng)
    const syllableCount = syllablesOf(words)
    if (syllableCount >= band[0] && syllableCount <= band[1]) {
      return { text: sentenceText(words), syllableCount, level }
    }
  }
  return null
}
