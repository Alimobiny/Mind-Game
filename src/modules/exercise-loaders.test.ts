// @vitest-environment node
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { stageCountBounds } from '../core/difficulty/stage-counts'
import { ALL_EXERCISE_IDS, catalogById } from './catalog'
import { ENGINE_LOADERS, GAME_LOADERS, loadExerciseEngine } from './exercise-loaders'
import { buildExerciseConfig, type CreateExerciseConfigOptions } from './exercise-config'
import { createAppRegistry, createExerciseConfig } from './index'

/**
 * نگهبانِ بارگذار تنبل موتورها (نشست ۲۱) — صفحهٔ تمرین موتور هر بازی را از
 * ENGINE_LOADERS می‌آورد، نه از رجیستری همگام. این تست دو مسیر را برای هر
 * بازی، هر سطح و هر حالت گزینه «هم‌ارز» نگه می‌دارد تا جابه‌جایی آرگومان در
 * یکی و نه آن دیگری (مثل recentTexts یا تعداد دسته) بی‌صدا رفتار بازی را
 * عوض نکند — و می‌گیرد اگر کسی موتورها را دوباره ایستا به chunk صفحهٔ تمرین
 * برگرداند.
 */

const ROOT = join(process.cwd(), 'src')
const read = (...parts: string[]): string => readFileSync(join(ROOT, ...parts), 'utf8')

/** حالت‌های گزینه که هر دو مسیر باید یکسان جواب بدهند */
function optionVariants(exerciseId: string): (CreateExerciseConfigOptions | undefined)[] {
  const { min, max } = stageCountBounds(exerciseId)
  return [
    undefined,
    { stageCount: max },
    { stageCount: min },
    // خارج از محدوده → clamp باید در هر دو مسیر یکسان باشد
    { stageCount: max + 50 },
    { recentTexts: ['نمونهٔ دیده‌شده'] },
    { stageCount: max, recentTexts: ['نمونهٔ دیده‌شده'] },
  ]
}

describe('بارگذار تنبل موتورها', () => {
  // این تست باید پیش از تست‌هایِ همهٔ بازی‌ها بماند: کشِ نویدها را پاک‌کردنی
  // نکردیم تا ساده بماند، پس بار اولِ همین id این‌جا مصرف می‌شود
  it('بارگذاری شکست‌خورده در کش نمی‌ماند — «تلاش دوباره» از نو امتحان می‌کند', async () => {
    const id = 'go-no-go'
    const spy = vi.spyOn(ENGINE_LOADERS, id).mockRejectedValueOnce(new Error('offline'))
    await expect(loadExerciseEngine(id)).rejects.toThrow('offline')
    const loaded = await loadExerciseEngine(id)
    expect(loaded.definition.id).toBe(id)
    spy.mockRestore()
  })

  it('هر بازی هم loader کامپوننت دارد و هم loader موتور', () => {
    expect(ALL_EXERCISE_IDS).toHaveLength(37)
    for (const id of ALL_EXERCISE_IDS) {
      expect(GAME_LOADERS[id], `${id} component loader`).toBeTypeOf('function')
      expect(ENGINE_LOADERS[id], `${id} engine loader`).toBeTypeOf('function')
    }
  })

  it('بارگذاری دوم همان نویدِ کش‌شده را برمی‌گرداند', () => {
    expect(loadExerciseEngine('n-back')).toBe(loadExerciseEngine('n-back'))
  })

  it('موتور بارگذاری‌شده همان تعریف و متادیتای رجیستری همگام است', async () => {
    const registry = createAppRegistry()
    for (const id of ALL_EXERCISE_IDS) {
      const lazy = await loadExerciseEngine(id)
      const sync = registry.get(id)
      expect(sync, id).toBeDefined()
      expect(lazy.definition, id).toBe(sync?.definition)
      expect(lazy.meta, id).toBe(catalogById(id))
      expect(sync?.meta, id).toBe(lazy.meta)
    }
  })

  it('config مسیر تنبل با مسیر همگام برابر است — هر بازی × هر سطح × هر حالت گزینه', async () => {
    let compared = 0
    for (const id of ALL_EXERCISE_IDS) {
      const { createConfig } = await loadExerciseEngine(id)
      const meta = catalogById(id)
      expect(meta, id).toBeDefined()
      for (const level of meta?.difficultyLevels ?? []) {
        for (const options of optionVariants(id)) {
          const label = `${id} L${level} ${JSON.stringify(options ?? {})}`
          expect(buildExerciseConfig(createConfig, id, level, options), label).toEqual(
            createExerciseConfig(id, level, options),
          )
          compared += 1
        }
      }
    }
    // اگر حلقه‌ها خالی می‌چرخیدند (مثلاً difficultyLevels گم شده بود) این عدد می‌گرفت
    expect(compared).toBeGreaterThanOrEqual(37 * 5 * 6)
  })

  it('صفحهٔ تمرین و بارگذارها موتور را ایستا import نمی‌کنند (نگهبان chunk)', () => {
    const page = read('pages', 'ExercisePage.tsx')
    expect(page).not.toMatch(/from '\.\.\/modules'/)
    expect(page).not.toMatch(/from '\.\.\/modules\/index'/)
    expect(page).not.toMatch(/from '\.\.\/modules\/[^']*\/engine'/)

    const loaders = read('modules', 'exercise-loaders.ts')
    // importهای ایستا (خطِ آغازش با import، بدون type) نباید به موتور یا بازی برسند
    for (const line of loaders.split('\n')) {
      if (!/^import\s/.test(line) || /^import\s+type/.test(line)) continue
      expect(line, line).not.toMatch(/\/engine'|\/games\//)
    }
    // و همهٔ importهای پویا هم همان ۳۷ موتور و ۳۷ کامپوننت هستند
    const dynamicImports = [...loaders.matchAll(/import\('([^']+)'\)/g)].map((m) => m[1])
    expect(dynamicImports.filter((p) => p.endsWith('/engine'))).toHaveLength(37)
    expect(dynamicImports.filter((p) => p.includes('/games/') && !p.endsWith('/engine'))).toHaveLength(37)

    // سیاست شمار مرحله هم باید بدون موتور بماند
    expect(read('modules', 'exercise-config.ts')).not.toMatch(/from '\.\//)
  })
})
