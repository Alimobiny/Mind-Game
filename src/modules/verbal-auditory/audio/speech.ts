/**
 * زیرساخت گفتار — کاملاً محلی و آفلاین.
 *
 * تنها ابزار صوتی: SpeechSynthesis خود مرورگر که صدا را موتور نصب‌شدهٔ
 * «همان دستگاه» می‌سازد (مانند narator ویندوز). هیچ درخواست شبکه‌ای،
 * هیچ سرویس ابری، هیچ کلید API و هیچ هزینه‌ای در کار نیست — و تبدیل
 * گفتار به متن (SpeechRecognition) عمداً استفاده نمی‌شود.
 *
 * قرارداد بازی‌ها: موتورها خالص می‌مانند (محرک = متن)؛ فقط کامپوننت
 * از این پوشش استفاده می‌کند و در نبود صدای فارسی به «جبران نمایشی»
 * می‌رود (آیتم به‌جای شنیدن دیده می‌شود) تا بازی روی هر دستگاهی کار کند.
 *
 * پله‌های صدای «حرف» (نشست ۱۷): ویندوز بدون صدای فارسی نسخهٔ شنیداری
 * ان-بک دوگانه را بی‌صدا می‌کرد و بازی بی‌هیچ هشداری به نمایش حرف
 * برمی‌گشت. اکنون برای گفتنِ یک حرف سه پله هست: صدای فارسی ← صدای
 * انگلیسی (نام لاتین حرف) ← نمایش حرف. برای «واژه»‌های فارسی فقط پلهٔ
 * اول معنا دارد و رفتار قبلی (جبران نمایشی) دست‌نخورده می‌ماند.
 */

export interface SpeakOptions {
  /** سرعت گفتار — ۱ عادی؛ برای تمرین‌های شنیداری آهسته‌تر (۰٫۸-۰٫۹) */
  readonly rate?: number
  /** صدازدن پس از پایان گفتار (به best-effort؛ اگر رویداد نیامد، تایمر پشتیبان) */
  readonly onEnd?: () => void
  /** با صدای انگلیسی بخوان — متن باید نام لاتین باشد (پلهٔ پشتیبانِ حرف) */
  readonly latin?: boolean
}

/** پلهٔ صدای گفتنِ یک حرف — به‌ترتیب اولویت */
export type LetterVoiceTier = 'persian' | 'latin' | 'none'

export interface SpeechController {
  /** آیا مرورگر SpeechSynthesis دارد */
  readonly supported: boolean
  /** آیا صدای فارسی (fa-IR یا fa) در دسترس است */
  readonly persianVoiceAvailable: boolean
  /** فهرست صداها بارگذاری شده (یا API وجود ندارد) */
  readonly voicesResolved: boolean
  /** پلهٔ صدای حرف: فارسی ← لاتین ← هیچ */
  readonly letterVoiceTier: LetterVoiceTier
  /** خواندن متن با صدای دستگاه — اگر پشتیبانی نبود بی‌اثر */
  speak(text: string, options?: SpeakOptions): void
  /** قطع گفتار در حال پخش (پاک‌سازی در unmount/تغییر مرحله) */
  cancel(): void
  /**
   * رفع شدن فهرست صداها با انتظار محدود — کروم فهرست را ناهم‌زمان می‌دهد و
   * تصمیمِ «بی‌صدا» پیش از آن زودهنگام بود؛ با انقضای مهلت هم حل می‌شود
   */
  whenVoicesResolved(timeoutMs?: number): Promise<void>
}

/** پیدا کردن صدای فارسی از فهرست صداهای دستگاه */
function pickPersianVoice(voices: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const fa = voices.filter((v) => v.lang?.toLowerCase().startsWith('fa'))
  if (fa.length > 0) return fa[0] as SpeechSynthesisVoice
  // بعضی سیستم‌ها زبان را خالی یا با نام فارسی ثبت می‌کنند
  return voices.find((v) => /persian|farsi/i.test(v.name)) ?? null
}

/** پیدا کردن صدای انگلیسی — پلهٔ پشتیبانِ گفتن حرف */
function pickLatinVoice(voices: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  return voices.find((v) => v.lang?.toLowerCase().startsWith('en')) ?? null
}

/**
 * ارجاعِ زندهٔ آخرین utteranceها — در بعضی کروم‌ها utterance بدون ارجاع
 * زود GC می‌شود و رویدادهایش گم می‌شوند؛ دو تای آخر نگه داشته می‌شوند
 */
const liveUtterances: SpeechSynthesisUtterance[] = []

/**
 * ساخت کنترلر گفتار. `sync` فقط در تست‌ها false می‌شود تا بدون گوش‌دادن به
 * رویداد voiceschanged هم رفتار قطعی بماند.
 */
export function createSpeechController(sync = true): SpeechController {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined
  const hasApi = synth !== undefined && typeof SpeechSynthesisUtterance !== 'undefined'

  let persianVoice: SpeechSynthesisVoice | null = null
  let latinVoice: SpeechSynthesisVoice | null = null
  let resolved = !hasApi
  let settle: (() => void) | null = null
  const resolvedPromise = new Promise<void>((resolve) => {
    settle = resolve
  })
  let released = false
  const release = () => {
    if (released) return
    released = true
    settle?.()
  }
  if (resolved) release()

  const onVoicesChanged = (): void => {
    resolveVoice()
    if (resolved) synth?.removeEventListener?.('voiceschanged', onVoicesChanged)
  }

  function resolveVoice(): void {
    if (!synth || resolved) return
    const voices = synth.getVoices()
    if (voices.length > 0) {
      persianVoice = pickPersianVoice(voices)
      latinVoice = pickLatinVoice(voices)
      resolved = true
      release()
    }
  }

  if (hasApi && synth) {
    resolveVoice()
    if (!resolved && sync) {
      // کروم فهرست صداها را async می‌دهد — گوش می‌دهیم تا واقعاً برسد
      // (پیش‌تر { once: true } بود: اگر رویداد با فهرستِ هنوز خالی می‌آمد،
      // شنونده می‌رفت و صدا هرگز پیدا نمی‌شد)
      synth.addEventListener?.('voiceschanged', onVoicesChanged)
    }
  }

  return {
    supported: hasApi,
    get persianVoiceAvailable() {
      if (!hasApi) return false
      resolveVoice()
      return persianVoice !== null
    },
    get voicesResolved() {
      return resolved
    },
    get letterVoiceTier(): LetterVoiceTier {
      if (!hasApi) return 'none'
      resolveVoice()
      if (persianVoice !== null) return 'persian'
      return latinVoice !== null ? 'latin' : 'none'
    },
    speak(text: string, options: SpeakOptions = {}) {
      if (!hasApi || !synth) return
      resolveVoice()
      synth.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      if (options.latin) {
        utterance.lang = 'en-US'
        if (latinVoice) utterance.voice = latinVoice
      } else {
        utterance.lang = 'fa-IR'
        if (persianVoice) utterance.voice = persianVoice
      }
      utterance.rate = options.rate ?? 1
      if (options.onEnd) {
        let fired = false
        const fire = () => {
          if (fired) return
          fired = true
          options.onEnd?.()
        }
        utterance.onend = fire
        utterance.onerror = fire
        // پشتیبان: اگر رویداد پایان در بازهٔ سخنران‌طور نیامد (بعضی موتورها
        // رویداد نمی‌دهند)، تخمین زمانی پیش می‌رود تا بازی قفل نشود
        const fallbackMs = Math.max(1200, text.length * 130) / (options.rate ?? 1)
        window.setTimeout(fire, fallbackMs)
      } else {
        // بدون onEnd هم خطای موتور را می‌بلعیم تا console پر از خطای بی‌صدا نشود
        utterance.onerror = () => undefined
      }
      liveUtterances.push(utterance)
      if (liveUtterances.length > 2) liveUtterances.splice(0, liveUtterances.length - 2)
      synth.speak(utterance)
    },
    cancel() {
      synth?.cancel()
    },
    whenVoicesResolved(timeoutMs = 1500) {
      if (resolved) return Promise.resolve()
      return new Promise<void>((resolve) => {
        let done = false
        const finish = () => {
          if (done) return
          done = true
          window.clearTimeout(timer)
          resolve()
        }
        const timer = window.setTimeout(() => {
          // انقضای مهلت = تصمیم «بی‌صدا» قطعی است: بعضی مرورگرها هرگز
          // voiceschanged نمی‌فرستند و اگر این‌جا حل نشویم، نشان وضعیت
          // برای همیشه روی «در حال بررسی» می‌ماند (نگهبان: guide.spec)
          if (!resolved) {
            resolveVoice()
            if (!resolved) {
              persianVoice = null
              latinVoice = null
              resolved = true
              release()
            }
          }
          finish()
        }, timeoutMs)
        void resolvedPromise.then(finish)
      })
    },
  }
}

let sharedController: SpeechController | null = null

/**
 * کنترلر گفتار مشترک برنامه — یک نمونه برای همهٔ بازی‌های صوتی تا بارگذاری
 * فهرست صداها یک‌بار و زودهنگام انجام شود (نه وسط شمارش معکوس اولین مرحله).
 */
export function getSharedSpeech(): SpeechController {
  if (sharedController === null) sharedController = createSpeechController()
  return sharedController
}

/** فقط تست: دور ریختن نمونهٔ مشترک تا هر تست با stub سراسری تازه شروع شود */
export function resetSharedSpeech(): void {
  sharedController = null
}

/**
 * راه حالت ارائهٔ بازی‌های صوتی با «واژه»: گفتار دستگاه یا جبران نمایشی.
 * تصمیم یک‌بار در شروع بازی گرفته می‌شود تا رفتار مرحله‌ها یکنواخت بماند.
 */
export type PresentationMode = 'speech' | 'visual'

export function resolvePresentationMode(speech: SpeechController): PresentationMode {
  return speech.supported && speech.persianVoiceAvailable ? 'speech' : 'visual'
}
