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

/** یک جلسهٔ یادآوری شنیداری در سطح ۱ (۴ مرحله × ۳ واژه) — واژه‌های مطالعه را برمی‌گرداند */
async function playAudioRecallSession(page: Page): Promise<string[]> {
  const words: string[] = []
  let progress = 0
  for (let i = 0; i < 4; i += 1) {
    // فاز ارائه خودکار پیش می‌رود (ریتم تایمری) — تا فاز بازیابی صبر
    const recall = page.getByTestId('ar-recall')
    await expect(recall).toBeVisible({ timeout: 30_000 })
    const order = ((await recall.getAttribute('data-expected-order')) ?? '').split(',')
    expect(order).toHaveLength(3)
    words.push(...order)
    for (const word of order) {
      await page.locator(`[data-testid="ar-option"][data-word="${word}"]`).click()
    }
    await page.getByTestId('ar-submit').click()
    progress = await waitProgressAdvance(page, progress)
  }
  await waitForResults(page)
  return words
}

/** یک جلسهٔ ترکیب واژه در سطح ۱ (۱۱ مرحله) — واژه‌های هدف را برمی‌گرداند */
async function playWordBlendSession(page: Page): Promise<string[]> {
  const words: string[] = []
  let progress = 0
  for (let i = 0; i < 11; i += 1) {
    await expect(page.getByTestId('wb-choices')).toBeVisible({ timeout: 30_000 })
    const target = page.locator('[data-testid="wb-option"][data-correct="true"]')
    words.push(((await target.textContent()) ?? '').trim())
    await target.click()
    progress = await waitProgressAdvance(page, progress)
  }
  await waitForResults(page)
  return words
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

  test('یادآوری شنیداری: دو جلسهٔ پیاپی بدون واژهٔ تکراری — و فراتر از بانک ۲۴ واژه‌ای', async ({
    page,
  }) => {
    const getErrors = trackPageErrors(page)
    await startExercise(page, 'یادآوری شنیداری', 1)
    const first = await playAudioRecallSession(page)
    // پیش از نشست ۲۰، ۱۲ واژه از بانک ۲۴تایی با نمونه‌گیری تصادفی در هر مرحله می‌آمد و تکرار در جلسه عادی بود
    expect(new Set(first).size, 'واژه‌های جلسهٔ اول یکتا').toBe(12)

    await startNextSession(page)
    const second = await playAudioRecallSession(page)
    for (const word of second) expect(first, `واژهٔ تکراری در جلسهٔ دوم: ${word}`).not.toContain(word)
    expect(new Set([...first, ...second]).size).toBe(24)
    expect(getErrors(), 'بدون خطای صفحه').toEqual([])
  })

  test('ترکیب واژه: دو جلسهٔ پیاپی بدون واژهٔ تکراری — و فراتر از ۸ واژهٔ سطح ۱', async ({
    page,
  }) => {
    const getErrors = trackPageErrors(page)
    await startExercise(page, 'ترکیب واژه', 1)
    const first = await playWordBlendSession(page)
    expect(first.length, 'یازده مرحله').toBe(11)
    expect(new Set(first).size, 'واژه‌های جلسهٔ اول یکتا').toBe(11)
    for (const word of first) expect(word.length, 'واژهٔ ناموس').toBeGreaterThan(1)

    await startNextSession(page)
    const second = await playWordBlendSession(page)
    for (const word of second) expect(first, `واژهٔ تکراری در جلسهٔ دوم: ${word}`).not.toContain(word)
    expect(new Set([...first, ...second]).size).toBe(22)
    expect(getErrors(), 'بدون خطای صفحه').toEqual([])
  })
})
