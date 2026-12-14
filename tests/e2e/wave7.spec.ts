import { expect, test } from '@playwright/test'
import { openExerciseFromHome, startExercise, waitForResults, waitProgressAdvance } from './helpers'
import { trackPageErrors } from './qa-helpers'

/**
 * E2E موج هفتم — سه بازی سند پژوهش: دهانهٔ عملیاتی، دهانهٔ تقارن، کارت‌بندی قاعده.
 * همهٔ جلسه‌ها کامل اجرا می‌شوند؛ سنکرون پیشروی با data-trial-index.
 */

test.describe('Operation Span', () => {
  test('۲ دسته: قضاوت معادله‌ها + بازیابی ترتیبی واژه‌ها', async ({ page }) => {
    const getErrors = trackPageErrors(page)
    await startExercise(page, 'دهانهٔ عملیاتی', 1)

    // سطح ۱: ۲ دسته؛ طول هر دسته از {۲،۳} نمونه‌گیری می‌شود (نشست ۱۷) —
    // تا فاز بازیابی پیش می‌رویم، بدون فرضِ تعداد آیتم
    let progress = 0
    for (let set = 0; set < 2; set++) {
      const recall = page.getByTestId('ospan-recall')
      while (!(await recall.isVisible())) {
        const math = page.getByTestId('ospan-math')
        await expect(math).toBeVisible({ timeout: 15_000 })
        // عبارت ریاضی چپ‌به‌راست است — در راست‌چین، تفریق و تقسیم جابه‌جا
        // دیده می‌شدند و معادلهٔ دیگری جلوی چشم می‌آمد (نشست ۱۷)
        const equation = page.getByTestId('ospan-equation')
        await expect(equation).toHaveAttribute('dir', 'ltr')
        expect(await equation.evaluate((el) => getComputedStyle(el).direction)).toBe('ltr')
        const isTrue = (await math.getAttribute('data-math-true')) === 'true'
        await page.getByTestId(isTrue ? 'ospan-judge-true' : 'ospan-judge-false').click()
        // فلش بازخورد و نمایش واژه خودکار پیش می‌روند — تا معادلهٔ بعدی یا بازیابی
        await expect(
          page.locator('[data-testid="ospan-math"], [data-testid="ospan-recall"]').first(),
        ).toBeVisible({ timeout: 15_000 })
      }
      const order = ((await recall.getAttribute('data-expected-order')) ?? '').split(',')
      expect(order.length).toBeGreaterThanOrEqual(2)
      expect(order.length).toBeLessThanOrEqual(3)
      for (const word of order) {
        await page.locator(`[data-testid="ospan-choice"][data-word="${word}"]`).click()
      }
      await page.getByTestId('ospan-submit').click()
      progress = await waitProgressAdvance(page, progress)
    }

    await waitForResults(page)
    expect(getErrors(), 'بدون خطای صفحه در جلسهٔ دهانهٔ عملیاتی').toEqual([])
  })

  test('پیش‌تنظیم تعداد: «کوتاه» وقتی با استاندارد یکی است نمایش داده نمی‌شود', async ({ page }) => {
    await openExerciseFromHome(page, 'دهانهٔ عملیاتی')
    // سطح ۱ و ۲: استاندارد ۲ دسته = کفِ تعداد دلخواه → «کوتاه» معنا ندارد
    for (const level of ['۱', '۲'] as const) {
      await page.getByRole('radio', { name: level, exact: true }).click()
      await expect(page.getByTestId('stage-preset-short')).toHaveCount(0)
      await expect(page.getByTestId('stage-preset-standard')).toHaveText('استاندارد (۲)')
      await expect(page.getByTestId('stage-preset-long')).toHaveText('بلند (۳)')
    }
    // سطح ۳: استاندارد ۳ دسته → «کوتاه» واقعاً کوتاه‌تر است
    await page.getByRole('radio', { name: '۳', exact: true }).click()
    await expect(page.getByTestId('stage-preset-short')).toHaveText('کوتاه (۲)')
    await expect(page.getByTestId('stage-preset-standard')).toHaveText('استاندارد (۳)')
    await expect(page.getByTestId('stage-preset-long')).toHaveText('بلند (۴)')
  })
})

test.describe('Symmetry Span', () => {
  test('۳ دسته: قضاوت تقارن + بازیابی ترتیبی مکان‌ها', async ({ page }) => {
    const getErrors = trackPageErrors(page)
    await startExercise(page, 'دهانهٔ تقارن', 1)

    // سطح ۱: ۳ دسته × ۳ آیتم
    let progress = 0
    for (let set = 0; set < 3; set++) {
      for (let item = 0; item < 3; item++) {
        const pattern = page.getByTestId('symspan-pattern')
        await expect(pattern).toBeVisible({ timeout: 15_000 })
        const symmetric = (await pattern.getAttribute('data-symmetric')) === 'true'
        await page
          .getByTestId(symmetric ? 'symspan-judge-symmetric' : 'symspan-judge-asymmetric')
          .click()
      }
      const recall = page.getByTestId('symspan-recall')
      await expect(recall).toBeVisible({ timeout: 15_000 })
      const order = ((await recall.getAttribute('data-expected-order')) ?? '').split(',')
      expect(order).toHaveLength(3)
      for (const cell of order) {
        await recall.locator(`[data-cell-index="${cell}"]`).click()
      }
      await page.getByTestId('symspan-submit').click()
      progress = await waitProgressAdvance(page, progress)
    }

    await waitForResults(page)
    expect(getErrors(), 'بدون خطای صفحه در جلسهٔ دهانهٔ تقارن').toEqual([])
  })
})

test.describe('Rule Discovery Card Sorting', () => {
  test('۲۲ کارت: دسته‌بندی کاملِ درست + تعویض‌های قاعده + راهنمای دو بُعدی سطح ۱', async ({ page }) => {
    const getErrors = trackPageErrors(page)
    await startExercise(page, 'کارت‌بندی قاعده', 1)

    // سطح ۱ فقط دو بُعد دارد — راهنمای درون‌بازی «تعداد» را نیاورد
    const ruleHint = page.getByTestId('wcs-rule-hint')
    await expect(ruleHint).toContainText('«رنگ» یا «شکل»')
    await expect(ruleHint).not.toContainText('تعداد')

    // بازی بی‌نقص: هر کارت زیر جایگاهِ data-expected — قاعده‌ها خودشان می‌چرخند
    let progress = 0
    for (let i = 0; i < 22; i++) {
      const board = page.getByTestId('wcs-board')
      await expect(board).toBeVisible({ timeout: 15_000 })
      const expected = Number(await board.getAttribute('data-expected'))
      await page.locator(`[data-testid="wcs-pile"][data-pile-index="${expected}"]`).click()
      progress = await waitProgressAdvance(page, progress)
    }

    await waitForResults(page)
    expect(getErrors(), 'بدون خطای صفحه در ۲۲ کارت').toEqual([])
  })

  test('انتخابگر سطح: حد نصاب ۷۵٪ برای کارت‌بندی قاعده و ۸۰٪ برای بازی‌های دیگر', async ({ page }) => {
    await openExerciseFromHome(page, 'کارت‌بندی قاعده')
    await expect(page.getByTestId('picker-levelup-rule')).toContainText('۷۵٪')

    await openExerciseFromHome(page, 'دهانهٔ عملیاتی')
    await expect(page.getByTestId('picker-levelup-rule')).toContainText('۸۰٪')
  })
})
