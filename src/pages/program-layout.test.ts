import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * نگهبان چیدمان صفحهٔ برنامه (نشست ۲۲). jsdom چیدمان ندارد؛ سنجشِ واقعیِ
 * «هیچ چیز بیرون از صفحه نیست» در مرورگر است (tests/e2e/program-mobile.spec.ts).
 * این‌جا فقط قلاب‌های ساختاریِ همان اصلاح قفل می‌شوند:
 *  ۱) ریشهٔ بریدگی دکمهٔ شروع: فهرستِ grid ستونِ ضمنیِ auto داشت که به اندازهٔ
 *     بلندترین خطِ nowrap باز می‌شد (≈۴۷۷px)؛ ردیف روی گوشی از لبهٔ چپ بیرون
 *     می‌زد و overflow-x: clip دکمه را می‌بُرد. ستون باید minmax(0, 1fr) بماند.
 *  ۲) چیدمان موبایل (≤ ۶۳۹px): دکمهٔ گرد ۴۸px (هدف لمس) و برچسبش برای صفحه‌خوان.
 */

const ROOT = join(process.cwd(), 'src', 'pages')
const read = (file: string): string => readFileSync(join(ROOT, file), 'utf8')

/** متن بلوکی که با «selector {» شروع می‌شود — تا آکولادِ جفت‌کننده */
function block(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {`)
  expect(start, `بلوکِ ${selector}`).toBeGreaterThanOrEqual(0)
  let depth = 0
  for (let i = css.indexOf('{', start); i < css.length; i += 1) {
    if (css[i] === '{') depth += 1
    else if (css[i] === '}') {
      depth -= 1
      if (depth === 0) return css.slice(start, i + 1)
    }
  }
  throw new Error(`آکولاد بسته‌نشده در ${selector}`)
}

describe('صفحهٔ برنامه — چیدمان ردیف‌ها', () => {
  const css = read('program.module.css')
  const page = read('ProgramPage.tsx')

  it('ستون فهرست از min-content ردیف باریک‌تر می‌شود (ریشهٔ بریدگی دکمهٔ شروع)', () => {
    expect(block(css, '.itemList')).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\)/)
    // خودِ ردیف هم نگذارد حداقلِ خودکارِ grid آن را پهن نگه دارد
    expect(css).toMatch(/\.item,\s*\.itemDone\s*\{[^}]*min-width:\s*0/)
    // انیمیشنِ رقیبِ پلکانِ سراسری در این ماژول نیست (نگهبان LoadingSkeleton)
    expect(css).not.toContain('fade-up')
  })

  it('چیدمان موبایل: دکمهٔ گرد ۴۸px، کاشی پنهان، نام و زیرنویسِ شکندنی', () => {
    const mobile = block(css, '@media (max-width: 639px)')
    expect(mobile).toMatch(
      /\.startLink,\s*\.startLinkSecondary\s*\{[^}]*width:\s*48px;[^}]*height:\s*48px/,
    )
    expect(mobile).toMatch(/\.itemTile\s*\{\s*display:\s*none/)
    expect(mobile).toMatch(/\.itemName,\s*\.itemMeta\s*\{[^}]*white-space:\s*normal/)
  })

  it('برچسب دکمهٔ شروع برای صفحه‌خوان می‌ماند و testidهای e2e دست‌نخورده‌اند', () => {
    expect(page).toMatch(/data-testid="program-start"[\s\S]*?<span className=\{styles\.startLabel\}>/)
    expect(page).toContain('data-testid="program-item"')
    expect(page).toContain('data-testid="program-run-start"')
  })
})
