import { useEffect, useState } from 'react'
import type { ActiveGameContext } from '../../../../components/game/GameShell'
import { useTrialGuards } from '../../../../components/game/useTrialGuards'
import gameStyles from '../../../../components/game/game.module.css'
import { toFaDigits } from '../../../../utils/format'
import type { NBackTrial } from './engine'
import styles from './n-back.module.css'

/**
 * N-Back — UI
 *
 * جریان با ریتم ثابت: حرف برای stimulusMs دیده می‌شود، سپس فاصلهٔ خالی تا
 * پایان گام. اگر حرف فعلی با حرفِ n گام قبل یکی بود کاربر «تطبیق» را
 * می‌زند وگرنه هیچ نمی‌کند. پایان هر گام تایمری است — فشردنِ دکمه پاسخ
 * را ثبت می‌کند ولی گام بعد را زودتر نمی‌آورد (نشست ۱۷: پیش‌تر هر فشردن
 * بلافاصله حرف بعدی را می‌آورد، بقیهٔ نمایش و فاصله را می‌پراند و کاربر
 * فکر می‌کرد دکمه حرف را «عوض کرد»؛ الگوی Go/No-Go و Simon از نشست ۱۴).
 * منطق در engine است. سه گارد الزامی + re-arm مهلت در useTrialGuards است.
 */
export function NBackGame({ ctx }: { ctx: ActiveGameContext }) {
  const trial = ctx.trial as NBackTrial
  const [stimulusVisible, setStimulusVisible] = useState(true)
  // «ثبت شد»: دکمه تا گام بعد روشن و قفل می‌ماند — واکنش دیداری به فشردن
  const [claimed, setClaimed] = useState(false)
  const guards = useTrialGuards(ctx, trial.trialIndex)

  // با هر حرف جدید ریست می‌شود — در بازنصبِ پس از مکث اگر نقطهٔ پنهان‌شدن
  // گذشته باشد (remaining از ISI کمتر) حرف از اول پنهان می‌ماند، نه نمایش
  // دوبارهٔ کامل همراه با مهلتِ در حال انقضا
  useEffect(() => {
    // رفع ریس pause بین پذیرش پاسخ و advance: پاسخِ ثبت‌شدهٔ بدون پیشروی
    // را در بازنصب بلافاصله جلو ببر تا جلسه قفل نماند
    const outcome = ctx.lastOutcome
    if (outcome !== null && outcome.trialIndex === trial.trialIndex) {
      try {
        ctx.advance()
      } catch {
        // جلسه هم‌زمان قطع/تکمیل شده
      }
      return
    }

    setClaimed(false)
    const remaining = ctx.timeRemainingMs()
    const pastHide =
      remaining !== null && trial.responseWindowMs !== null
        ? remaining < trial.responseWindowMs - trial.stimulusMs
        : false
    setStimulusVisible(!pastHide)
    if (!pastHide) {
      // پنهان‌شدن حرف بعد از stimulusMs (فاصله خالی تا حرف بعد)
      guards.setTrackedTimeout(() => setStimulusVisible(false), trial.stimulusMs)
    }

    // انقضای مهلت پاسخ → ثبت بی‌پاسخی و رفتن به حرف بعد
    if (remaining !== null) {
      guards.armDeadline(() => null, remaining)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trial.trialIndex])

  const respond = () => {
    if (ctx.paused || guards.isSubmitted() || claimed) return
    setClaimed(true)
    void guards.submitOnce('match', {
      onAccepted: (result) => {
        // آخرین پاسخ جلسه: advanceای برای مرحله بعدی وجود ندارد
        if (result.sessionCompleted) return
        // SOA ثابت: advance در پایان پنجرهٔ پاسخ — پاسخ سریع محرک بعد را
        // زودتر نمی‌آورد؛ حداقلِ فاصله تا پایان پنجره رعایت می‌شود
        const rest = ctx.timeRemainingMs()
        guards.setTrackedTimeout(() => {
          try {
            ctx.advance()
          } catch {
            // جلسه هم‌زمان قطع/تکمیل شده — بی‌اثر
          }
        }, Math.max(rest ?? 0, 0))
      },
      autoAdvance: false,
    }).then(() => {
      // ردِ ذخیره (persist_failed): قفل باز شده — دکمه هم آزاد شود
      if (!guards.isSubmitted()) setClaimed(false)
    })
  }

  return (
    <div className={styles.stage}>
      <div
        className={styles.letterArea}
        data-testid="nback-letter"
        data-is-target={trial.isTarget ? 'true' : 'false'}
      >
        {stimulusVisible ? (
          <span key={trial.trialIndex} className={`${gameStyles.bigNumber} ${styles.letterPop}`}>
            {trial.letter}
          </span>
        ) : (
          <span className={styles.fixation}>+</span>
        )}
      </div>
      <p className={gameStyles.hint}>
        این حرف را با حرفِ {toFaDigits(trial.n)} گام قبل بسنج؛ اگر یکی بود «تطبیق» را بزن
      </p>
      <button
        type="button"
        className={`${styles.matchButton} ${claimed ? styles.matchClaimed : ''}`}
        onClick={respond}
        disabled={claimed}
        aria-pressed={claimed}
        data-testid="nback-match"
      >
        {claimed ? 'ثبت شد' : 'تطبیق'}
      </button>
      {/* نقطه‌های پیشرفت جلسه — یک نگاه سریع به جایگاه؛ از شمار واقعی گام‌ها */}
      <div className={styles.progressDots} aria-hidden="true" data-testid="nback-progress">
        {Array.from({ length: trial.totalTrials }, (_, i) => (
          <span key={i} className={`${styles.dot} ${i < ctx.answeredTrials ? styles.dotDone : ''}`} />
        ))}
      </div>
    </div>
  )
}
