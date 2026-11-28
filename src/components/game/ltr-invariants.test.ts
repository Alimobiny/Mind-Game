// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { join, sep } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * نگهبان جهت متن در بازی‌ها — ریشهٔ دو ایراد گزارش‌شده در نشست ۱۷:
 *  - ریل «توالی درست» جهت نداشت و از صفحهٔ راست‌چین ارث می‌برد؛ ارقامِ
 *    پاسخ برعکسِ چیزی که کاربر دیده و وارد کرده بود چیده می‌شدند
 *    (توالی اعداد، دهانهٔ جاری)؛
 *  - معادلهٔ دهانهٔ عملیاتی صراحتاً راست‌به‌چپ شده بود؛ برای تفریق و تقسیم
 *    معادلهٔ دیگری جلوی چشم می‌آمد.
 *
 * قاعده: هر محتوای «ترتیب‌دار» — توالی ارقام، عبارت ریاضی — جزیرهٔ
 * چپ‌به‌راست دارد. ریشهٔ اپ خودش rtl است، پس در کد بازی‌ها جهت صریح
 * راست‌به‌چین جایی لازم نیست. این تست متن منبع را می‌خواند (jsdom چیدمان
 * ندارد)؛ ترتیب بصریِ واقعی در e2e (visualRailOrder) قفل شده است.
 */

const ROOT = join(process.cwd(), 'src')
const GAME_ROOTS = [join(ROOT, 'modules'), join(ROOT, 'components', 'game')]

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else if (/\.(ts|tsx|css)$/.test(entry.name) && !/\.test\.(ts|tsx)$/.test(entry.name)) {
      out.push(full)
    }
  }
  return out
}

/** مسیر نرمال‌شده با / برای انطباق مستقل از سیستم‌عامل */
const normalize = (path: string): string => path.split(sep).join('/')

const gameSources = GAME_ROOTS.flatMap((root) => walk(root)).map(normalize)

/** بازی‌هایی که عبارت ریاضی ترتیب‌دار نمایش می‌دهند — هرکدام باید جزیرهٔ چپ‌به‌راست داشته باشد */
const MATH_GAMES = [
  'calculation-20',
  'calculation-100',
  'continuous-countdown',
  'missing-operator',
  'number-comparison',
  'pasat',
  'operation-span',
] as const

const LTR_MARK = /direction:\s*'?ltr'?|dir="ltr"/

function sourcesOfGame(id: string): string[] {
  return gameSources.filter((path) => path.includes(`/games/${id}/`))
}

describe('نگهبان جهت متن در بازی‌ها', () => {
  it('هیچ بازی جهت صریح راست‌به‌چین نمی‌گذارد — ریشه rtl است', () => {
    const offenders: string[] = []
    for (const path of gameSources) {
      const text = readFileSync(path, 'utf8')
      if (/dir="rtl"|direction:\s*'?rtl'?/.test(text)) offenders.push(path)
    }
    expect(offenders).toEqual([])
  })

  it('ریل توالی درست: کلاس مشترک چپ‌به‌راست — توالی اعداد و دهانهٔ جاری', () => {
    const shared = readFileSync(join(ROOT, 'components', 'game', 'game.module.css'), 'utf8')
    const rail = shared.match(/\.sequenceRail\s*\{[^}]*\}/)?.[0] ?? ''
    expect(rail).toMatch(/direction:\s*ltr/)

    for (const id of ['number-sequence', 'running-span']) {
      const sources = sourcesOfGame(id)
      expect(sources.length, `${id}: فایل‌های بازی`).toBeGreaterThan(0)
      const joined = sources.map((p) => readFileSync(p, 'utf8')).join('\n')
      expect(joined, `${id}: استفاده از sequenceRail`).toContain('sequenceRail')
      // کلاس محلیِ بدون‌جهت نباید برگردد
      expect(joined, `${id}: بدون correctRail محلی`).not.toContain('correctRail')
    }
  })

  it('بازی‌های ریاضی جزیرهٔ چپ‌به‌راست دارند', () => {
    for (const id of MATH_GAMES) {
      const sources = sourcesOfGame(id)
      expect(sources.length, `${id}: فایل‌های بازی`).toBeGreaterThan(0)
      const hasLtr = sources.some((p) => LTR_MARK.test(readFileSync(p, 'utf8')))
      expect(hasLtr, `${id}: عبارت ریاضی باید direction ltr یا dir="ltr" داشته باشد`).toBe(true)
    }
  })

  it('معادلهٔ دهانهٔ عملیاتی صراحتاً چپ‌به‌راست رندر می‌شود', () => {
    const component = readFileSync(
      join(ROOT, 'modules', 'working-memory', 'games', 'operation-span', 'OperationSpanGame.tsx'),
      'utf8',
    )
    expect(component).toMatch(/className=\{styles\.equation\} dir="ltr"/)
  })
})
