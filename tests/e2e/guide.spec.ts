import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { openExerciseFromHome } from './helpers'
import { trackPageErrors } from './qa-helpers'

/**
 * E2E راهنمای بصری روی صفحهٔ دستورالعمل (نشست ۱۷) — سه بازی نماینده:
 * پخش خودکار و قدم بعد دستی، صحنهٔ معادله، و اعلام وضعیت صدا در گونهٔ
 * شنیداری. محتوای هر راهنما (موج اول ۸ + موج دوم ۶ — نشست ۲۱) در
 * guides.test (واحد) قفل شده است.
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
    // (قدم ۱ — در قدم تطبیق، همان دکمه «ثبت شد» نشان می‌دهد)
    const guide = page.getByTestId('game-guide')
    await expect(guide).toBeVisible({ timeout: 15_000 })
    await page.getByTestId('guide-next').click()
    await expect(guide).toContainText('تطبیق صدا')
    expect(getErrors()).toEqual([])
  })
})

test.describe('چیدمان راهنما در اندازهٔ گوشی (۳۹۰×۸۴۴)', () => {
  /**
   * نگهبان چیدمان — دو باگِ رأس‌شدهٔ نشست ۱۷ که هیچ تستی نمی‌گرفت:
   *  ۱) کلید تکراری صحنه/زیرنویس ⇒ صحنه‌ها روی‌هم انباشته می‌شدند؛
   *  ۲) ستونِ خودکارِ شبکهٔ صحنه به اندازهٔ بلندترین خط باز می‌شد ⇒ متن
   *     صحنه روی گوشی از دو طرف بریده می‌شد.
   * jsdom چیدمان ندارد؛ نگهبان واحد شمار صحنه را می‌سنجد و این‌جا
   * سرریزِ واقعی در مرورگر.
   */
  const GAMES: readonly { readonly name: RegExp }[] = [
    { name: /^ان-بک(?! دوگانه)/ },
    { name: /^ان-بک دوگانه(?!.*شنیداری)/ },
    { name: /ان-بک دوگانهٔ شنیداری/ },
    { name: /دهانهٔ عملیاتی/ },
    { name: /دهانهٔ جاری/ },
    { name: /^توالی اعداد/ },
    { name: /^بلندخوانی/ },
    { name: /پلک توجه/ },
    // موج دوم (نشست ۲۱) — پنج حوزه
    { name: /^حافظهٔ انجمنی/ },
    { name: /^زمان واکنش/ },
    { name: /^برو \/ نرو/ },
    { name: /^استرووپ/ },
    { name: /^منطق توالی/ },
    { name: /^تکمیل الگو/ },
  ]

  for (const game of GAMES) {
    test(`${game.name.source}: در هر قدم یک صحنه، بدون سرریز و بدون متن بریده`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await openInstructions(page, game.name)

      const guide = page.getByTestId('game-guide')
      await expect(guide).toBeVisible({ timeout: 15_000 })
      const steps = Number(await guide.getAttribute('data-steps'))
      expect(steps).toBeGreaterThanOrEqual(3)

      for (let step = 0; step < steps + 1; step += 1) {
        // در هر لحظه دقیقاً یک صحنه — انباشته‌شدن = باگ کلید تکراری
        expect(await page.getByTestId('guide-scene').count(), `قدم ${step + 1}: شمار صحنه‌ها`).toBe(1)
        expect(await page.getByTestId('guide-caption').count()).toBe(1)

        // بدون سرریز افقی صفحه و بدون متنِ بریده در صحنه
        const layout = await page.evaluate(() => ({
          pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
          sceneOverflow: (() => {
            const scene = document.querySelector('[data-testid="guide-scene"]')
            return scene ? scene.scrollWidth - scene.clientWidth : 0
          })(),
          captionOverflow: (() => {
            const caption = document.querySelector('[data-testid="guide-caption"]')
            return caption ? caption.scrollWidth - caption.clientWidth : 0
          })(),
        }))
        expect(layout.pageOverflow, 'سرریز افقی صفحه').toBeLessThanOrEqual(0)
        expect(layout.sceneOverflow, 'متن/محتوای بریده در صحنه').toBeLessThanOrEqual(0)
        expect(layout.captionOverflow, 'زیرنویس بریده').toBeLessThanOrEqual(0)

        // دکمه‌های کنترل تک‌خطی‌اند (مینیمم ۴۰px؛ دوه‌خطی ≈ ۵۶px)
        const nextBox = await page.getByTestId('guide-next').boundingBox()
        expect(nextBox?.height, 'ارتفاع دکمهٔ «قدم بعد»').toBeLessThanOrEqual(46)

        await page.getByTestId('guide-next').click()
      }
    })
  }
})
