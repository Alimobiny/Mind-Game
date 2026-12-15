import type { SessionRepository, TrialEventRepository } from '../../data/repositories/types'

/**
 * حافظهٔ «دیده‌شده‌ها» — نشست ۱۸؛ گسترش نشست ۲۰.
 *
 * گزارش کاربر: «همهٔ جمله‌ها تکراری‌اند». دو ریشه داشت: بانک‌های کوچک و
 * نبودِ هرگونه حافظه از آنچه کاربر دیده است — بذر هر جلسه تازه و تصادفی
 * است و موتورها خالص‌اند، پس دو جلسهٔ پیاپی می‌توانستند یک متن را دوباره
 * نشان دهند. متن محرک هر مرحله از قبل در رویدادهای خام مراحل ثبت می‌شود؛
 * همین‌جا خوانده می‌شود و به‌صورت فهرست «اخیراً دیده‌شده» به پیکربندی
 * موتور می‌رسد. هیچ ذخیره‌گاه تازه‌ای ساخته نمی‌شود: فقط خواندن از داده‌ای
 * که از قبل بود.
 *
 * موتورها خالص می‌مانند — فهرست را فقط در config می‌بینند.
 *
 * نشست ۲۰: دو بازی صوتیِ دارای بانک کوچک (ترکیب واژه، یادآوری شنیداری)
 * به همین حافظه وصل شدند. یادآوری شنیداری چند متن در هر مرحله دارد و آن‌ها
 * در stimulus.texts ثبت می‌کند — خواننده هر دو شکل را می‌فهمد.
 */

/**
 * سقف فهرست — کهنه‌تر از این از انتهای فهرست می‌افتد. نشست ۲۰: از ۴۰ به ۴۸
 * رسید تا یک جلسهٔ کاملِ سطح ۵ یادآوری شنیداری (۶ × ۷ = ۴۲ واژه) و سه جلسهٔ
 * کاملِ سطح ۵ ترکیب واژه (۳ × ۱۶) پوشش داده شود؛ برای بازی‌های قبلی که هر
 * جلسه کمتر از ۴۸ متن دارند، رفتار تغییری نمی‌کند.
 */
export const RECENT_TEXTS_CAP = 48

/** بازی‌هایی که حافظهٔ «دیده‌شده‌ها» را در موتور خود به کار می‌برند */
export const RECENT_CONTENT_EXERCISE_IDS: Readonly<Record<string, number>> = {
  // بانک ۲۴تاییِ هر سطح و ۲ متن در جلسه: هیچ متنی تا حدود یازده جلسه بعد تکرار نمی‌شود
  'reading-aloud': 12,
  // جمله‌ها از واژه‌نامه ساخته می‌شوند و انبوه‌اند؛ سه جلسه فاصله کافی است
  'syllable-counting': 3,
  // هر جلسه ۱۱ تا ۱۶ واژه؛ سقف ۴۸ ≈ سه جلسهٔ کامل در هر سطح
  'word-blend': 4,
  // هر جلسه ۱۲ تا ۴۲ واژه؛ سقف ۴۸ کل جلسهٔ اخیر را در هر سطح می‌پوشاند
  'audio-recall': 4,
}

export interface RecentStimulusDeps {
  readonly sessions: Pick<SessionRepository, 'listByExercise'>
  readonly trialEvents: Pick<TrialEventRepository, 'listBySession'>
}

/**
 * متن محرک‌های یک رویداد اگر رکورد آن‌ها را به‌صورت رشته در stimulus.text
 * (یک متن) یا فهرست رشته در stimulus.texts (چند متن — مثل واژه‌های
 * مطالعهٔ یادآوری شنیداری) داشته باشد
 */
function stimulusTexts(stimulus: unknown): readonly string[] {
  if (typeof stimulus !== 'object' || stimulus === null) return []
  const record = stimulus as { readonly text?: unknown; readonly texts?: unknown }
  const out: string[] = []
  if (typeof record.text === 'string' && record.text.length > 0) out.push(record.text)
  if (Array.isArray(record.texts)) {
    for (const item of record.texts) {
      if (typeof item === 'string' && item.length > 0) out.push(item)
    }
  }
  return out
}

/**
 * متن محرک‌های آخرین جلسه‌های یک بازی در یک سطح — جدید → قدیم، بدون تکرار.
 * جلسه‌های ناتمام هم به‌عنوان «دیده‌شده» حساب می‌شوند، چون متنشان نمایش
 * خورده است. خطای خواندن به فهرست خالی می‌رسد تا شروع جلسه هرگز قفل نشود.
 */
export async function recentStimulusTexts(
  deps: RecentStimulusDeps,
  exerciseId: string,
  difficulty: number,
  sessionsBack: number,
): Promise<readonly string[]> {
  if (sessionsBack <= 0) return []
  const history = await deps.sessions.listByExercise(exerciseId)
  const recentSessions = history
    .filter((session) => session.difficulty === difficulty)
    .slice(-sessionsBack)
    .reverse()
  const texts: string[] = []
  for (const session of recentSessions) {
    if (texts.length >= RECENT_TEXTS_CAP) break
    const events = await deps.trialEvents.listBySession(session.id)
    // رویدادهای یک جلسه قدیمی → جدید؛ برعکس خوانده می‌شود تا تازه‌ترین متن اول بیفتد.
    // سقف درون جلسه هم دقیق است — جلسهٔ ۴۲ واژه‌ای فهرست را از ۴۸ نگذراند
    for (let i = events.length - 1; i >= 0 && texts.length < RECENT_TEXTS_CAP; i -= 1) {
      for (const text of stimulusTexts(events[i]?.stimulus)) {
        if (texts.length >= RECENT_TEXTS_CAP) break
        if (!texts.includes(text)) texts.push(text)
      }
    }
  }
  return texts
}

/**
 * فهرست «دیده‌شده‌ها» برای یک بازی — برای بازی‌های بی‌این حافظه و در خطا،
 * فهرست خالی برمی‌گردد تا رفتار پیشین دست‌نخورده بماند.
 */
export async function loadRecentStimulusTexts(
  deps: RecentStimulusDeps,
  exerciseId: string,
  difficulty: number,
): Promise<readonly string[]> {
  const sessionsBack = RECENT_CONTENT_EXERCISE_IDS[exerciseId]
  if (sessionsBack === undefined) return []
  try {
    return await recentStimulusTexts(deps, exerciseId, difficulty, sessionsBack)
  } catch {
    return []
  }
}
