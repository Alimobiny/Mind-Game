import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { openExerciseFromHome } from './helpers'
import { trackPageErrors } from './qa-helpers'

/**
 * E2E راهنمای بصری روی صفحهٔ دستورالعمل (نشست ۱۷) — سه بازی نماینده:
 * پخش خودکار و قدم بعد دستی، صحنهٔ معادله، و اعلام وضعیت صدا در گونهٔ
 * شنیداری. محتوای هر هشت راهنما در guides.test (واحد) قفل شده است.
 */

async function openInstructions(page: Page, name: RegExp): Promise<void> {
  await openExerciseFromHome(page, name)
  await page.getByRole('radio', { name: '۱', exact: true }).click()
  await page.getByRole('button', { name: 'ادامه' }).click()
  await expect(page.getByTestId('instructions')).toBeVisible()
}

test.describe('راهنمای بصری روی دستورالعمل', () => {
  test('ان-بک: پخش خودکار، صحنهٔ تطبیق، قدم بعد و توقف', async ({ page }) => {
    const getErrors = trackPageErrors(page)
    await openInstructions(page, /^ان-بک(?! دوگانه)/)

    const guide = page.getByTestId('game-guide')
    await expect(guide).toBeVisible({ timeout: 15_000 })
    expect(await guide.getAttribute('data-steps')).toBe('6')

    // پخش خودکار: زیرنویس قدم اول و بعد تعویض
    const caption = page.getByTestId('guide-caption')
    const first = (await caption.textContent()) ?? ''
    expect(first).toContain('حرف‌ها یکی‌یکی')
    await expect(caption).not.toHaveText(first, { timeout: 8_000 })

    // قدم سوم: حرف فعلی و حرفِ دو گام قبل برجسته‌اند — معنی «ان»
    await expect(caption).toContainText('دو گام قبل آمد یکی است', { timeout: 10_000 })
    await expect(page.locator('[data-guide-chip][data-on="true"]')).toHaveCount(2)

    // قدم بعد دستی: پخش خودکار متوقف می‌شود و زیرنویس ثابت می‌ماند
    const before = (await caption.textContent()) ?? ''
    await page.getByTestId('guide-next').click()
    await expect(caption).not.toHaveText(before)
    await expect(page.getByTestId('guide-toggle')).toHaveText('پخش')
    const paused = (await caption.textContent()) ?? ''
    await page.waitForTimeout(3500)
    await expect(caption).toHaveText(paused)

    // پخش دوباره
    await page.getByTestId('guide-toggle').click()
    await expect(page.getByTestId('guide-toggle')).toHaveText('توقف')
    await expect(caption).not.toHaveText(paused, { timeout: 8_000 })

    // دستورالعمل و دکمهٔ شروع کنار راهنما سر جایشان است
    await expect(page.getByTestId('game-start')).toBeVisible()
    expect(getErrors(), 'بدون خطای صفحه با راهنمای ان-بک').toEqual([])
  })

  test('دهانهٔ عملیاتی: صحنهٔ معادله چپ‌به‌راست است و چرخهٔ معادله/واژه/بازیابی دیده می‌شود', async ({
    page,
  }) => {
    const getErrors = trackPageErrors(page)
    await openInstructions(page, /دهانهٔ عملیاتی/)

    const guide = page.getByTestId('game-guide')
    await expect(guide).toBeVisible({ timeout: 15_000 })
    const caption = page.getByTestId('guide-caption')
    await expect(caption).toContainText('اول یک معادله', { timeout: 5_000 })

    // معادلهٔ راهنما هم چپ‌به‌راست است — مثل خود بازی
    const equation = guide.locator('[dir="ltr"]').first()
    await expect(equation).toBeVisible()
    expect(await equation.evaluate((el) => getComputedStyle(el).direction)).toBe('ltr')

    const seen: string[] = []
    for (let step = 0; step < 6; step += 1) {
      seen.push((await caption.textContent()) ?? '')
      await page.getByTestId('guide-next').click()
    }
    expect(seen.some((text) => text.includes('واژه می‌آید'))).toBe(true)
    expect(seen.some((text) => text.includes('به همان ترتیب انتخاب کن'))).toBe(true)
    expect(getErrors()).toEqual([])
  })

  test('ان-بک دوگانهٔ شنیداری: وضعیت صدای دستگاه اعلام می‌شود', async ({ page }) => {
    const getErrors = trackPageErrors(page)
    await openInstructions(page, /ان-بک دوگانهٔ شنیداری/)

    const notice = page.getByTestId('speech-notice')
    await expect(notice).toBeVisible({ timeout: 15_000 })
    // سه پلهٔ ممکن؛ در محیط بدون صدای فارسی هرگز «صدای فارسی» نیست مگر نصب باشد
    await expect(notice).toHaveAttribute('data-tier', /^(none|latin|persian)$/, { timeout: 8_000 })
    expect(((await notice.textContent()) ?? '').length).toBeGreaterThan(20)

    // راهنما با جریان صدا: دکمهٔ «تطبیق صدا» در صحنه دیده می‌شود
    const guide = page.getByTestId('game-guide')
    await expect(guide).toBeVisible({ timeout: 15_000 })
    await page.getByTestId('guide-next').click()
    await page.getByTestId('guide-next').click()
    await page.getByTestId('guide-next').click()
    await expect(guide).toContainText('تطبیق صدا')
    expect(getErrors()).toEqual([])
  })
})
