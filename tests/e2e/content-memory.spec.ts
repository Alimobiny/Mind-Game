import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { startExercise, waitForActive, waitForResults, waitProgressAdvance } from './helpers'
import { trackPageErrors } from './qa-helpers'

/**
 * حافظهٔ «دیده‌شده‌ها» — نشست ۱۸.
 *
 * گزارش کاربر: «در بازی‌هایی که جمله لازم دارند همهٔ جمله‌ها تکراری‌اند».
 * دو جلسهٔ پیاپی هر بازی در همان مرورگر (همان IndexedDB) اجرا می‌شود: متنی که
 * در جلسهٔ اول دیده شده نباید در جلسهٔ دوم بیاید. تنها مرورگر واقعی این را
 * کامل می‌سنجد — خواندن رویدادهای خام از IndexedDB و رساندنشان به جلسهٔ بعد.
 */

const FA = '۰۱۲۳۴۵۶۷۸۹'

/** شروع جلسهٔ بعدی پس از نتایج: «بازگشت به فهرست» → انتخاب سطح → شروع */
async function startNextSession(page: Page, difficulty = 1): Promise<void> {
  await page.getByRole('button', { name: 'بازگشت به فهرست' }).click()
  const continueButton = page.getByRole('button', { name: 'ادامه' })
  await expect(continueButton).toBeVisible()
  await page.getByRole('radio', { name: FA[difficulty] as string, exact: true }).click()
  await continueButton.click()
  await expect(page.getByTestId('instructions')).toBeVisible()
  await page.getByRole('button', { name: 'شروع تمرین' }).click()
  await waitForActive(page)
}

/** یک جلسهٔ شمارش هجا در سطح ۱ (۶ مرحله) — متن جمله‌ها را برمی‌گرداند */
async function playSyllableSession(page: Page): Promise<string[]> {
  const texts: string[] = []
  let progress = 0
  for (let i = 0; i < 6; i += 1) {
    const sentence = page.getByTestId('syllable-sentence')
    await expect(sentence).toBeVisible({ timeout: 10_000 })
    texts.push(((await sentence.textContent()) ?? '').trim())
    await page.getByRole('button', { name: FA[5], exact: true }).click()
    await page.getByRole('button', { name: 'تأیید' }).click()
    progress = await waitProgressAdvance(page, progress)
  }
  await waitForResults(page)
  return texts
}

/** یک جلسهٔ بلندخوانی در سطح ۱ (۲ متن، هرکدام ۲ سؤال) — متن‌ها را برمی‌گرداند */
async function playReadingSession(page: Page): Promise<string[]> {
  const texts: string[] = []
  let progress = 0
  for (let i = 0; i < 2; i += 1) {
    const passage = page.getByTestId('ra-passage')
    await expect(passage).toBeVisible({ timeout: 15_000 })
    texts.push(((await passage.textContent()) ?? '').trim())
    await page.getByTestId('ra-done').click()
    for (let q = 0; q < 2; q += 1) {
      await page
        .locator(`[data-testid="ra-option"][data-q-index="${q}"][data-correct="true"]`)
        .click()
    }
    await page.getByTestId('ra-submit').click()
    progress = await waitProgressAdvance(page, progress)
  }
  await waitForResults(page)
  return texts
}

test.describe('Seen content memory', () => {
  test('شمارش هجا: دو جلسهٔ پیاپی بدون جملهٔ تکراری — و فراتر از بانک ۱۰ جمله‌ای', async ({
    page,
  }) => {
    const getErrors = trackPageErrors(page)
    await startExercise(page, 'شمارش هجا', 1)
    const first = await playSyllableSession(page)
    expect(new Set(first).size, 'جمله‌های جلسهٔ اول یکتا').toBe(6)

    await startNextSession(page)
    const second = await playSyllableSession(page)
    for (const text of second) expect(first, `جملهٔ تکراری در جلسهٔ دوم: ${text}`).not.toContain(text)

    // ۱۲ جملهٔ متفاوت در دو جلسه: بانک دست‌چین این سطح ۱۰ جمله است،
    // پس سازندهٔ جمله در کار است و جمله‌ها از بانک بسته فراتر می‌روند
    const all = [...first, ...second]
    expect(new Set(all).size).toBe(12)
    for (const text of all) {
      expect(text.length, 'جملهٔ ناموس').toBeGreaterThan(5)
      expect(text.endsWith('.')).toBe(true)
    }
    expect(getErrors(), 'بدون خطای صفحه').toEqual([])
  })

  test('بلندخوانی: دو جلسهٔ پیاپی بدون متن تکراری', async ({ page }) => {
    const getErrors = trackPageErrors(page)
    await startExercise(page, 'بلندخوانی', 1)
    const first = await playReadingSession(page)
    expect(new Set(first).size, 'متن‌های جلسهٔ اول یکتا').toBe(2)

    await startNextSession(page)
    const second = await playReadingSession(page)
    for (const text of second) expect(first, 'متن تکراری در جلسهٔ دوم').not.toContain(text)
    expect(new Set([...first, ...second]).size).toBe(4)
    expect(getErrors(), 'بدون خطای صفحه').toEqual([])
  })
})
