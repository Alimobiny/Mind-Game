import { expect, test, type Locator, type Page } from '@playwright/test'

/**
 * E2E چیدمان موبایل صفحهٔ «برنامه امروز من» (نشست ۲۲).
 *
 * باگِ ریشه‌شده: ردیفِ یک‌خطی در یک ستونِ grid با حداقلِ min-content (≈۴۷۷px)
 * بود؛ روی گوشی از لبهٔ چپ بیرون می‌زد و `overflow-x: clip` دکمهٔ «شروع تمرین»
 * را می‌بُرد — بدون هیچ اسکرول افقی. پس `scrollWidth` صفحه این باگ را نمی‌گیرد
 * (همیشه برابر عرض صفحه می‌ماند) و بازبینی بصریِ نشست ۲۱ هم آن را ندیده بود؛
 * تنها سنجشِ مطمئن مختصاتِ خودِ عناصر است. jsdom چیدمان ندارد — این نگهبان فقط
 * این‌جا معنا دارد.
 */

// پلکانِ ورود (global.css) روی سنجش اثر نگذارد
test.use({ reducedMotion: 'reduce' })

const PHONE_WIDTHS = [320, 360, 390, 430] as const
/** لبهٔ بلوک موبایل: ۶۳۹ هنوز چیدمان گوشی، ۶۴۰ ردیف یک‌خطیِ دسکتاپ */
const EDGE_WIDTHS = [639, 640] as const
const ALL_WIDTHS: readonly number[] = [...PHONE_WIDTHS, ...EDGE_WIDTHS, 1280]

/**
 * عنصر باید کاملاً داخل کادر viewport باشد — با overflow-x: clip چیزی که بیرون
 * بزند نه دیده می‌شود نه لمس می‌شود.
 */
async function expectInsideViewport(page: Page, locator: Locator, label: string): Promise<void> {
  const box = await locator.boundingBox()
  expect(box, `باکسِ ${label}`).not.toBeNull()
  const viewport = page.viewportSize()
  expect(viewport).not.toBeNull()
  if (!box || !viewport) return
  expect(box.x, `لبهٔ چپِ ${label}`).toBeGreaterThanOrEqual(-1)
  expect(box.x + box.width, `لبهٔ راستِ ${label}`).toBeLessThanOrEqual(viewport.width + 1)
}

async function openProgram(page: Page, width: number): Promise<void> {
  await page.setViewportSize({ width, height: 800 })
  await page.goto('/program')
  await expect(page.getByRole('heading', { name: 'برنامه امروز من' })).toBeVisible()
  await expect(page.getByTestId('program-item').first()).toBeVisible({ timeout: 15_000 })
}

test.describe('چیدمان موبایل برنامهٔ روزانه', () => {
  for (const width of ALL_WIDTHS) {
    test(`عرض ${width}: هر ردیف، دکمهٔ شروع و کارت اجرا کاملاً داخل صفحه`, async ({ page }) => {
      await openProgram(page, width)

      const items = page.getByTestId('program-item')
      const starts = page.getByTestId('program-start')
      const count = await items.count()
      expect(count).toBeGreaterThanOrEqual(3)
      await expect(starts).toHaveCount(count)

      for (let i = 0; i < count; i += 1) {
        await expectInsideViewport(page, items.nth(i), `ردیف ${i + 1}`)
        await expectInsideViewport(page, starts.nth(i), `دکمهٔ شروع ${i + 1}`)
      }
      await expectInsideViewport(page, page.getByTestId('program-run-start'), 'کارت شروع خودکار')
      await expectInsideViewport(page, page.getByRole('link', { name: 'تمرین‌ها' }), 'لینک بازگشت')

      if (width <= 639) {
        // هدف لمس ≥ ۴۸px (README)؛ برچسب دکمه فقط بصری پنهان است و نام دسترس‌پذیر می‌ماند
        for (let i = 0; i < count; i += 1) {
          const box = await starts.nth(i).boundingBox()
          expect(box?.width, `عرض دکمهٔ شروع ${i + 1}`).toBeGreaterThanOrEqual(48)
          expect(box?.height, `ارتفاع دکمهٔ شروع ${i + 1}`).toBeGreaterThanOrEqual(48)
        }
        await expect(starts.first()).toHaveText(/شروع تمرین|تمرین دوباره/)
      }

      // هیچ متنِ بریده‌ای داخل ردیف‌ها (به‌جز برچسب پنهانِ صفحه‌خوان با عرض ۱px)
      const clipped = await page.evaluate(() =>
        [...document.querySelectorAll('[data-testid="program-item"] *')]
          .filter((el) => el.clientWidth > 1 && el.scrollWidth > el.clientWidth + 1)
          .map((el) => `${el.tagName.toLowerCase()} «${(el.textContent ?? '').slice(0, 24)}»`),
      )
      expect(clipped, 'متن بریده در ردیف‌ها').toEqual([])

      // سرریز افقی صفحه هم نباشد — ولی به‌تنهایی برای این باگ کافی نیست (بالا)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, 'سرریز افقی صفحه').toBeLessThanOrEqual(1)

      await page.screenshot({ path: `test-results/program-mobile-${width}.png`, fullPage: true })
    })
  }

  test('روی گوشی: دکمهٔ گرد هر ردیف همان بازی را باز می‌کند و «تمرین‌ها» به خانه برمی‌گردد', async ({
    page,
  }) => {
    await openProgram(page, 390)

    await page.getByTestId('program-start').first().click()
    await expect(page).toHaveURL(/\/play\//)

    await openProgram(page, 390)
    await page.getByRole('link', { name: 'تمرین‌ها' }).click()
    await expect(page).toHaveURL(/\/$/)
  })
})
