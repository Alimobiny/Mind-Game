import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { makeGameCtx } from '../../../../components/game/gameTestCtx'
import { RuleDiscoveryCardSortingGame } from './RuleDiscoveryCardSortingGame'
import type { RuleDiscoveryTrial, SortDimension } from './engine'

/**
 * تست کامپوننت «کارت‌بندی قاعده» با هارنس makeGameCtx:
 * اعلام مجموعهٔ قاعده‌های ممکن در سطح ۱ (دو بُعد بدون «تعداد») در برابر
 * سطوح بالاتر (سه بُعد)، و ارسال جایگاه انتخاب‌شده به مدیر جلسه.
 */
function makeTrial(dimensions: readonly SortDimension[]): RuleDiscoveryTrial {
  return {
    trialIndex: 0,
    card: { color: 1, shape: 2, count: 0 },
    activeRule: 'color',
    correctPile: 1,
    dimensions,
    feedbackMs: 600,
    responseWindowMs: 8000,
  }
}

describe('RuleDiscoveryCardSortingGame — راهنمای ابعاد و ثبت پاسخ', () => {
  it('سطح ۱ (دو بُعد): راهنما فقط «رنگ» و «شکل» را می‌گوید و نامی از «تعداد» نمی‌آورد', () => {
    const h = makeGameCtx(makeTrial(['color', 'shape']))
    render(<RuleDiscoveryCardSortingGame ctx={h.ctx} />)
    const hint = screen.getByTestId('wcs-rule-hint').textContent ?? ''
    expect(hint).toContain('«رنگ» یا «شکل»')
    expect(hint).not.toContain('تعداد')
    expect(hint).toContain('اولین «غلط» پس از تعویض طبیعی است')
  })

  it('سطح ۲+ (سه بُعد): راهنما هر سه بُعد را می‌گوید و کلیک روی جایگاه، اندیس همان جایگاه را ثبت می‌کند', async () => {
    const user = userEvent.setup()
    const h = makeGameCtx(makeTrial(['color', 'shape', 'count']))
    h.respond = () => ({
      accepted: true,
      sessionCompleted: false,
      record: {
        trialIndex: 0,
        stimulus: { shownCorrect: true },
        expected: 1,
        given: 2,
        outcome: 'correct',
        correct: true,
        reactionTimeMs: 400,
      },
    })
    render(<RuleDiscoveryCardSortingGame ctx={h.ctx} />)

    const hint = screen.getByTestId('wcs-rule-hint').textContent ?? ''
    expect(hint).toContain('«رنگ»، «شکل» یا «تعداد»')

    const piles = screen.getAllByTestId('wcs-pile')
    expect(piles).toHaveLength(4)
    await user.click(piles[2] as HTMLElement)
    expect(h.submits).toEqual([2])
  })
})
