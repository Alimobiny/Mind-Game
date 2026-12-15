import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LoadingBlock, LoadingRows } from './LoadingSkeleton'
import styles from './skeleton.module.css'

/**
 * نگهبانِ اسکلت‌بار درون‌صفحه (نشست ۲۱) — این دو جزء جای متن «در حال
 * آماده‌سازی…» را در گلوگاه‌های صفحهٔ تمرین و برنامه گرفتند. سه چیز باید
 * بماند: صفحه‌خوان همان متن وضعیت را می‌شنود (role=status + aria-label)،
 * testidهای تست‌ها دست‌نخورده‌اند، و اجزای تزئینی پشت aria-hidden می‌مانند تا
 * دوبار خوانده نشوند. نیمهٔ دوم، اتصال ورود پلکانی را نگه می‌دارد: کلاس
 * سراسری stagger در global.css و روی ظرف‌های فهرست‌ها، بدون انیمیشنِ رقیب در
 * CSS ماژول صفحه‌ها (وگرنه قاعدهٔ دیرتر بازنده می‌شود و پلکان بی‌اثر می‌گردد).
 */

const ROOT = join(process.cwd(), 'src')
const read = (...parts: string[]): string => readFileSync(join(ROOT, ...parts), 'utf8')

/** عناصری داخل وضعیت که در هیچ زیردرختِ aria-hidden نیستند — باید هیچ‌کدام نباشند */
function visibleToScreenReader(root: HTMLElement): Element[] {
  return Array.from(root.querySelectorAll('*')).filter(
    (el) => el.closest('[aria-hidden="true"]') === null,
  )
}

describe('LoadingBlock — بلوک کارت‌مانند', () => {
  it('وضعیت را اعلام می‌کند، مشغول‌بودن را می‌گوید و testid را حفظ می‌کند', () => {
    render(<LoadingBlock label="در حال آماده‌سازی بازی…" testId="engine-loading" />)

    const status = screen.getByRole('status', { name: 'در حال آماده‌سازی بازی…' })
    expect(status).toHaveAttribute('aria-busy', 'true')
    expect(status).toHaveAttribute('data-testid', 'engine-loading')
    expect(status).toHaveClass(styles.compact)
  })

  it('بدون testid هم رندر می‌شود (fallback سوسپانس) و فقط خودِ متنِ وضعیت را دارد', () => {
    const { container } = render(<LoadingBlock label="در حال آماده‌سازی بازی…" />)

    const status = screen.getByRole('status')
    expect(status).not.toHaveAttribute('data-testid')
    // متن وضعیت فقط در نامِ دسترس‌پذیر است — بارِ بصری هیچ متنی ندارد
    expect(status).toHaveTextContent(/^$/)
    expect(container.querySelector('[data-testid]')).toBeNull()
  })

  it('همهٔ قطعات بصری پشت aria-hidden می‌مانند', () => {
    const { container } = render(<LoadingBlock label="در حال آماده‌سازی…" testId="x" />)

    // نوار + بلوکِ پهن + گروهِ دو ردیف
    expect(container.querySelector(`.${styles.bar}`)).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector(`.${styles.blockWide}`)).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelectorAll(`.${styles.row}`)).toHaveLength(2)
    expect(visibleToScreenReader(screen.getByRole('status'))).toEqual([])
  })
})

describe('LoadingRows — ردیف‌های فهرست‌مانند', () => {
  it('سه ردیفِ فهرست‌مانند را اعلام‌کنندهٔ وضعیت می‌دهد', () => {
    const { container } = render(
      <LoadingRows label="در حال آماده‌سازی برنامه…" testId="program-loading" />,
    )

    const status = screen.getByRole('status', { name: 'در حال آماده‌سازی برنامه…' })
    expect(status).toHaveAttribute('aria-busy', 'true')
    expect(status).toHaveAttribute('data-testid', 'program-loading')
    expect(container.querySelectorAll(`.${styles.itemRow}`)).toHaveLength(3)
    expect(container.querySelector(`.${styles.block}`)).toBeNull()
    // صفحه‌خوان فقط «در حال آماده‌سازی برنامه…» می‌شنود، نه ردیف‌های تزئینی را
    expect(visibleToScreenReader(status)).toEqual([])
  })
})

describe('اتصال اسکلت‌بار به گلوگاه‌ها', () => {
  it('ظرف فشرده فرزندان را کشیده نگه می‌دارد — عرض نوار و ردیف‌ها از کشیده‌شدن می‌آید', () => {
    // jsdom چیدمان ندارد، پس قاعده را از متن CSS می‌خوانیم: نوار/بلوک/ردیف عرض
    // خودکار دارند و فقط با stretch (پیش‌فرض flex) عرض می‌گیرند. یک بار
    // align-items:center روی ظرف گذاشته شد و همهٔ قطعات عرض صفر گرفتند
    const css = read('components', 'skeleton', 'skeleton.module.css')
    const block = css.match(/\n\.compact\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(block, '.compact باید تعریف شده باشد').not.toBe('')
    expect(block).not.toMatch(/align-items/)
    // وسط‌افتادنِ افقیِ خودِ ظرف با margin auto است، نه با بستنِ فرزندان
    expect(block).toMatch(/margin:\s*var\(--space-6\) auto/)
    expect(block).toMatch(/display:\s*flex/)
  })

  it('صفحهٔ تمرین چهار نقطهٔ بارگذاری را با همان testidها اسکلت می‌کند', () => {
    const page = read('pages', 'ExercisePage.tsx')
    expect(page).toContain('<LoadingBlock label="در حال آماده‌سازی بازی…" testId="engine-loading" />')
    expect(page).toContain('<LoadingBlock label="در حال آماده‌سازی…" testId="recent-loading" />')
    expect(page).toContain('testId="run-loading"')
    // fallback سوسپانس (دانلود کامپوننت بازی) هم اسکلت است، نه متن ساده
    expect(page).toContain('<Suspense fallback={<LoadingBlock label="در حال آماده‌سازی بازی…" />}>')
    // کلاسِ پیامِ کهنه دیگر نه در صفحه هست و نه در CSS ماژول
    expect(page).not.toContain('styles.runLoading')
    expect(read('pages', 'exercise.module.css')).not.toContain('.runLoading')
  })

  it('صفحهٔ برنامه در حالت انتظار داده‌ها ردیف‌های اسکلت را نشان می‌دهد', () => {
    const page = read('pages', 'ProgramPage.tsx')
    expect(page).toContain('<LoadingRows label="در حال آماده‌سازی برنامه…" testId="program-loading" />')
    expect(page).not.toContain('<p className={styles.empty}>در حال آماده‌سازی برنامه…</p>')
  })
})

describe('ورود پلکانی (stagger)', () => {
  it('قاعدهٔ سراسری: ۴۰ms برای هر قدم و سقف هشت قدم', () => {
    const css = read('styles', 'global.css')
    expect(css).toMatch(/\.stagger > \*\s*\{[^}]*animation:\s*fade-up[^}]*\}/)
    expect(css).toMatch(/\.stagger > \*\s*\{[^}]*animation-delay:\s*calc\(var\(--i, 0\) \* 40ms\)/)
    // فرزندان بعد از قدم هشتم روی همان تأخیرِ سقف می‌مانند (نه «بی‌تأخیر»)
    expect(css).toMatch(/\.stagger > :nth-child\(n \+ 9\)\s*\{\s*--i:\s*8;\s*\}/)
  })

  it('فهرست‌های صفحه‌ها ظرف stagger را دارند و CSS ماژول‌شان انیمیشن رقیب ندارد', () => {
    // برنامهٔ روزانه
    expect(read('pages', 'ProgramPage.tsx')).toMatch(/className=\{`\$\{styles\.itemList\} stagger`\}/)
    // مسیر
    const journey = read('pages', 'JourneyPage.tsx')
    expect(journey).toMatch(/className=\{`\$\{styles\.cardsGrid\} stagger`\}/)
    expect(journey).toMatch(/className=\{`\$\{styles\.milestonesGrid\} stagger`\}/)
    // گزارش‌ها: کارت‌ها و ردیف‌های روند هر تمرین
    const reports = read('pages', 'ReportsPage.tsx')
    expect(reports).toMatch(/className=\{`\$\{styles\.cardsGrid\} stagger`\}/)
    expect(reports).toMatch(/<div className="stagger">/)

    // انیمیشنِ ردیف/کارت فقط از قاعدهٔ سراسری می‌آید — اگر ماژول‌ها دوباره
    // animation بگیرند، قاعدهٔ ماژول (دیرتر در باندل) بدون تأخیر برنده می‌شود
    for (const file of ['program.module.css', 'journey.module.css', 'reports.module.css']) {
      expect(read('pages', file), file).not.toContain('fade-up')
    }
  })

  it('خانه: فقط کتابخانه پلکان دارد — نمای جست‌وجو با هر کلید بازسازی می‌شود', () => {
    const home = read('pages', 'HomePage.tsx')
    expect(home.match(/className=\{`\$\{styles\.gameList\} stagger`\}/g)).toHaveLength(1)
    expect(home.match(/className=\{styles\.gameList\}/g)).toHaveLength(1)
    // فهرست خانه و مسیر/گزارش/برنامه بدون انیمیشنِ خودِ ردیف
    expect(read('pages', 'home.module.css')).not.toContain('fade-up')
  })
})
