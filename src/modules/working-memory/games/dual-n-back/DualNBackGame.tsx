import { useEffect, useRef, useState } from 'react'
import type { ActiveGameContext } from '../../../../components/game/GameShell'
import { useTrialGuards } from '../../../../components/game/useTrialGuards'
import gameStyles from '../../../../components/game/game.module.css'
import { SpeakerGlyph } from '../../../../components/icons/UiGlyphs'
import { toFaDigits } from '../../../../utils/format'
import { e2e } from '../../../../utils/e2e'
import { NBACK_LETTER_LATIN } from '../../shared-letters'
import { getSharedSpeech } from '../../../verbal-auditory/audio/speech'
import type { LetterVoiceTier } from '../../../verbal-auditory/audio/speech'
import { useLetterVoiceTier } from '../../../verbal-auditory/audio/useLetterVoiceTier'
import type { DualNBackTrial } from './engine'
import styles from './dual-n-back.module.css'

/**
 * Dual N-Back — UI (گونهٔ دیداری و شنیداری)
 *
 * دو جریان هم‌زمان: حرف (بالای شبکه) + خانهٔ فعال شبکهٔ ۳×۳. در پنجرهٔ پاسخ،
 * «تطبیق حرف/صدا» و «تطبیق مکان» فقط ادعا ثبت می‌کنند (قفل یک‌بار هر جریان)؛
 * تایمر مهلت، یک submit با هر دو ادعا و زمان هر فشردن می‌فرستد — قرارداد
 * یک-submit-per-trial موتور. هر سه گارد الزامی + re-arm مهلت در
 * useTrialGuards است.
 *
 * نشست ۱۷ (بازخورد کاربر: «گیج‌کننده است»):
 *  - هر جریان و دکمهٔ آن هم‌رنگ‌اند (حرف/صدا: زرد · مکان: آبی) تا معلوم
 *    باشد هر دکمه برای کدام جریان است؛
 *  - دکمه پس از فشردن تا گام بعد روشن و قفل می‌ماند — پیش‌تر فشردن هیچ
 *    واکنش دیداری نداشت و کاربر فکر می‌کرد دکمه کار نکرد.
 *
 * گونهٔ شنیداری (prop auditory): جریان حرف با صدای محلی دستگاه گفته
 * می‌شود و به‌جای متن، نشان بلندگو دیده می‌شود؛ ریتم کاملاً تایمری و
 * مستقل از گفتار است. پله‌های صدا: فارسی ← لاتین (نام لاتین حرف با صدای
 * انگلیسی) ← نمایش حرف؛ وضعیت صدا با نشان «dnback-voice» اعلام می‌شود.
 * data-testidها در همهٔ حالت‌ها یکی‌اند.
 */
interface Claims {
  readonly letterClaimed: boolean
  readonly letterRtMs: number | null
  readonly cellClaimed: boolean
  readonly cellRtMs: number | null
}

const NO_CLAIMS: Claims = { letterClaimed: false, letterRtMs: null, cellClaimed: false, cellRtMs: null }

const VOICE_TIER_LABEL: Readonly<Record<LetterVoiceTier, string>> = {
  persian: 'صدای فارسی',
  latin: 'صدای لاتین',
  none: 'بدون صدا — حرف نمایش داده می‌شود',
}

export function DualNBackGame({
  ctx,
  auditory = false,
}: {
  ctx: ActiveGameContext
  auditory?: boolean
}) {
  const trial = ctx.trial as DualNBackTrial
  const [stimulusVisible, setStimulusVisible] = useState(true)
  const [claims, setClaims] = useState<Claims>(NO_CLAIMS)
  /** همان claims در ref — مسیر مهلت باید آخرین مقدار را ببیند */
  const claimsRef = useRef<Claims>(NO_CLAIMS)
  const guards = useTrialGuards(ctx, trial.trialIndex)
  const trialStartRef = useRef(0)

  // زیرساخت گفتار محلی — فقط در گونهٔ شنیداری؛ نمونهٔ مشترک (بارگذاری
  // زودهنگام صداها در ExercisePage) تا تصمیم صدا وسط بازی عوض نشود
  const speech = auditory ? getSharedSpeech() : null
  const { tier, voicesReady } = useLetterVoiceTier(speech)
  const tierRef = useRef(tier)
  tierRef.current = tier
  // پلهٔ صدا در شروع هر گام تثبیت می‌شود: رفتار درون یک گام یکنواخت می‌ماند
  const [activeTier, setActiveTier] = useState<LetterVoiceTier>(tier)
  const speakLetter = auditory && activeTier !== 'none'

  useEffect(() => {
    claimsRef.current = NO_CLAIMS
    setClaims(NO_CLAIMS)
    trialStartRef.current = performance.now()
    setActiveTier(tierRef.current)

    const remaining = ctx.timeRemainingMs()
    // در بازنصبِ پس از مکث: اگر نقطهٔ پنهان‌شدن گذشته باشد، جریان‌ها از
    // اول پنهان می‌مانند و حرف دوباره گفته نمی‌شود (مهلت واقعی ادامه دارد)
    const pastHide =
      remaining !== null && trial.responseWindowMs !== null
        ? remaining < trial.responseWindowMs - trial.stimulusMs
        : false
    setStimulusVisible(!pastHide)

    // گونهٔ شنیداری: گفتن حرف در شروع محرک — fire-and-forget؛ ریتم تایمری
    // خودش جلو می‌رود و به پایان گفتار وابسته نیست (الگوی یادآوری شنیداری).
    // پلهٔ لاتین: نام لاتینِ حرف با صدای انگلیسی خوانده می‌شود
    const nowTier = tierRef.current
    if (auditory && nowTier !== 'none' && !pastHide) {
      speech?.speak(nowTier === 'latin' ? (NBACK_LETTER_LATIN[trial.letter] ?? trial.letter) : trial.letter, {
        rate: 0.9,
        latin: nowTier === 'latin',
      })
    }

    if (!pastHide) {
      // پنهان‌شدن هر دو جریان بعد از stimulusMs (فاصله خالی تا محرک بعد)
      guards.setTrackedTimeout(() => setStimulusVisible(false), trial.stimulusMs)
    }

    // انقضای مهلت → یک submit با ادعاهای جمع‌شدهٔ هر دو جریان (با re-arm
    // پس از rollback ذخیره در useTrialGuards)
    if (remaining !== null) {
      guards.armDeadline(() => {
        const c = claimsRef.current
        const anyClaim = c.letterClaimed || c.cellClaimed
        return anyClaim
          ? { letterClaimed: c.letterClaimed, cellClaimed: c.cellClaimed, letterRtMs: c.letterRtMs, cellRtMs: c.cellRtMs }
          : null
      }, remaining)
    }
    return () => {
      speech?.cancel()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trial.trialIndex])

  // پاک‌سازی گفتار در unmount (قطع جلسه/خروج)
  useEffect(
    () => () => {
      speech?.cancel()
    },
    [speech],
  )

  /** ادعای یک جریان — فقط یک‌بار؛ فشردنِ دوبارهٔ همان دکمه بی‌اثر است */
  const claim = (stream: 'letter' | 'cell') => {
    if (guards.isSubmitted() || ctx.paused) return
    const rt = Math.round(performance.now() - trialStartRef.current)
    const current = claimsRef.current
    if (stream === 'letter' && !current.letterClaimed) {
      const next: Claims = { ...current, letterClaimed: true, letterRtMs: rt }
      claimsRef.current = next
      setClaims(next)
    }
    if (stream === 'cell' && !current.cellClaimed) {
      const next: Claims = { ...current, cellClaimed: true, cellRtMs: rt }
      claimsRef.current = next
      setClaims(next)
    }
  }

  const cells = Array.from({ length: 9 }, (_, i) => i)

  return (
    <div className={styles.stage}>
      {auditory ? (
        <span className={styles.voiceBadge} data-testid="dnback-voice" data-tier={e2e(activeTier)}>
          {voicesReady ? VOICE_TIER_LABEL[activeTier] : 'در حال بررسی صداهای دستگاه…'}
        </span>
      ) : null}

      <div className={styles.letterArea} data-testid="dnback-letter" data-is-letter-target={trial.isLetterTarget ? 'true' : 'false'}>
        {stimulusVisible ? (
          speakLetter ? (
            <span className={styles.speakerCue} aria-hidden="true">
              <SpeakerGlyph size={44} />
            </span>
          ) : (
            <span className={`${gameStyles.bigNumber} ${styles.letterText}`}>{trial.letter}</span>
          )
        ) : (
          <span className={styles.fixation}>+</span>
        )}
      </div>

      <div
        className={styles.grid}
        data-testid="dnback-grid"
        data-cell-index={trial.cell}
        data-is-cell-target={trial.isCellTarget ? 'true' : 'false'}
        aria-label="شبکه مکان"
      >
        {cells.map((i) => (
          <span
            key={i}
            className={`${styles.cell} ${i === trial.cell && stimulusVisible ? styles.cellActive : ''}`}
            data-cell-index={i}
          >
            {i === trial.cell && stimulusVisible ? (
              <span className={styles.cellDot} data-testid="dnback-cell" />
            ) : null}
          </span>
        ))}
      </div>

      <p className={gameStyles.hint}>
        حرف را با حرفِ {toFaDigits(trial.n)} گام قبل و خانهٔ روشن را با خانهٔ {toFaDigits(trial.n)} گام قبل بسنج
      </p>

      <div className={styles.buttonRow}>
        <button
          type="button"
          className={`${styles.matchButton} ${styles.matchLetter} ${claims.letterClaimed ? styles.matchClaimed : ''}`}
          onClick={() => claim('letter')}
          disabled={claims.letterClaimed}
          aria-pressed={claims.letterClaimed}
          data-testid="dnback-letter-match"
        >
          {claims.letterClaimed ? 'ثبت شد' : auditory ? 'تطبیق صدا' : 'تطبیق حرف'}
        </button>
        <button
          type="button"
          className={`${styles.matchButton} ${styles.matchCell} ${claims.cellClaimed ? styles.matchClaimed : ''}`}
          onClick={() => claim('cell')}
          disabled={claims.cellClaimed}
          aria-pressed={claims.cellClaimed}
          data-testid="dnback-cell-match"
        >
          {claims.cellClaimed ? 'ثبت شد' : 'تطبیق مکان'}
        </button>
      </div>
    </div>
  )
}
