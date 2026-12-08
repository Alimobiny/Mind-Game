import type { SessionRepository, TrialEventRepository } from '../../data/repositories/types'

/**
 * حافظهٔ «دیده‌شده‌ها» — نشست ۱۸.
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
 */

/** سقف فهرست — کهنه‌تر از این از انتهای فهرست می‌افتد */
export const RECENT_TEXTS_CAP = 40

/** بازی‌هایی که حافظهٔ «دیده‌شده‌ها» را در موتور خود به کار می‌برند */
export const RECENT_CONTENT_EXERCISE_IDS: Readonly<Record<string, number>> = {
  // بانک ۲۴تاییِ هر سطح و ۲ متن در جلسه: هیچ متنی تا حدود یازده جلسه بعد تکرار نمی‌شود
  'reading-aloud': 12,
  // جمله‌ها از واژه‌نامه ساخته می‌شوند و انبوه‌اند؛ سه جلسه فاصله کافی است
  'syllable-counting': 3,
}

export interface RecentStimulusDeps {
  readonly sessions: Pick<SessionRepository, 'listByExercise'>
  readonly trialEvents: Pick<TrialEventRepository, 'listBySession'>
}

/** متن محرک اگر رکورد آن را به‌صورت رشته در stimulus.text دارد */
function stimulusText(stimulus: unknown): string | null {
  if (typeof stimulus !== 'object' || stimulus === null) return null
  const text = (stimulus as { readonly text?: unknown }).text
  return typeof text === 'string' && text.length > 0 ? text : null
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
    // رویدادهای یک جلسه قدیمی → جدید؛ برعکس خوانده می‌شود تا تازه‌ترین متن اول بیفتد
    for (let i = events.length - 1; i >= 0; i -= 1) {
      const text = stimulusText(events[i]?.stimulus)
      if (text !== null && !texts.includes(text)) texts.push(text)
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
