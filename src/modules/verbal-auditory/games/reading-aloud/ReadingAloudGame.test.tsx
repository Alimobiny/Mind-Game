import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { makeGameCtx } from '../../../../components/game/gameTestCtx'
import { ReadingAloudGame } from './ReadingAloudGame'
import type { ReadingAloudTrial } from './engine'

/**
 * بلندخوانی در سطح کامپوننت — قرارداد شروع خودکار زمان‌سنج (نشست ۱۷):
 * متن که ظاهر می‌شود زمان‌سنج بدون هیچ دکمه‌ای شروع می‌شود؛ کاربر فقط پایان
 * خواندن را می‌زند و یک submit با زمان خواندن + پاسخ‌ها ثبت می‌شود.
 */

const TEXT = 'صبح که شد، هوا روشن شد. نیکی پنجره را باز کرد.'

function makeTrial(): ReadingAloudTrial {
  const questions = [
    { prompt: 'نیکی صبح چه کرد؟', choices: ['پنجره را باز کرد', 'بیرون دوید', 'چای نوشید', 'به خواب رفت'], correctIndex: 0 },
    { prompt: 'نیکی چه صدایی شنید؟', choices: ['پرندگان', 'باران', 'ماشین', 'زنگ مدرسه'], correctIndex: 2 },
  ] as const
  return {
    trialIndex: 0,
    passage: { level: 1, text: TEXT, questions },
    questions,
    wordCount: 10,
    responseWindowMs: null,
  }
}

describe('ReadingAloudGame — شروع خودکار زمان‌سنج', () => {
  it('متن بلافاصله نمایش می‌یابد؛ دکمهٔ شروعِ جدا ندارد و فاز پاسخ علامت نمی‌خورد', () => {
    const h = makeGameCtx(makeTrial())
    render(<ReadingAloudGame ctx={h.ctx} />)

    expect(screen.getByTestId('ra-passage').textContent).toContain(TEXT)
    expect(screen.queryByTestId('ra-start')).toBeNull()
    expect(screen.getByTestId('ra-done')).toBeInTheDocument()
    expect(screen.queryByTestId('ra-questions')).toBeNull()
    // خواندن فاز پاسخ نیست — RT از بازشدن سؤال‌ها سنجیده می‌شود
    expect(h.responsePhaseMarks).toBe(0)
    // شروع خودکار در انبار پیشرفت ثبت شد (بازنصبِ پس از مکث از «خواندن» ادامه می‌یابد)
    expect(h.store.get('progress')).toMatchObject({ phase: 'reading', readingMs: 0 })
  })

  it('«خواندم» متن را پنهان می‌کند، سؤال‌ها را می‌آورد و فاز پاسخ را علامت می‌زند', async () => {
    const user = userEvent.setup()
    const h = makeGameCtx(makeTrial())
    render(<ReadingAloudGame ctx={h.ctx} />)

    await user.click(screen.getByTestId('ra-done'))

    expect(screen.queryByTestId('ra-passage')).toBeNull()
    expect(screen.getByTestId('ra-questions')).toBeInTheDocument()
    expect(h.responsePhaseMarks).toBe(1)
    // دکمهٔ تأیید تا پاسخ هر دو سؤال قفل است
    expect(screen.getByTestId('ra-submit')).toBeDisabled()
  })

  it('یک submit با زمان خواندن و پاسخ‌های انتخاب‌شده', async () => {
    const user = userEvent.setup()
    const h = makeGameCtx(makeTrial())
    render(<ReadingAloudGame ctx={h.ctx} />)

    await user.click(screen.getByTestId('ra-done'))
    // سؤال اول: گزینهٔ دوم · سؤال دوم: گزینهٔ سوم
    for (const [qIndex, cIndex] of [[0, 1], [1, 2]] as const) {
      const option = screen
        .getAllByTestId('ra-option')
        .find((el) => el.getAttribute('data-q-index') === String(qIndex) && el.getAttribute('data-index') === String(cIndex))
      expect(option).toBeDefined()
      await user.click(option as HTMLElement)
    }
    await user.click(screen.getByTestId('ra-submit'))

    expect(h.submits).toHaveLength(1)
    const answer = h.submits[0] as { readingMs: number; answers: readonly (number | null)[] }
    expect(Number.isFinite(answer.readingMs)).toBe(true)
    expect(answer.readingMs).toBeGreaterThanOrEqual(0)
    expect(answer.answers).toEqual([1, 2])
  })
})
