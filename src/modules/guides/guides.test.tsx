import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { GAME_CATALOG } from '../catalog'
import { GUIDE_LOADERS, guideLoaderFor, hasGuide } from './registry'
import type { GuideLoader } from './registry'

/**
 * نگهبان راهنماهای بصری (نشست ۱۷):
 *  - هر راهنما متعلق به بازیِ ثبت‌شده در کاتالوگ است و رجیستری هیچ کلید
 *    جعلی ندارد؛
 *  - هر راهنما دست‌کم سه قدم دارد، همهٔ زیرنویس‌ها خوانا و فارسی‌اند (بدون
 *    حرف لاتین — همان چیزی که متن را ناگویا کرده بود) و شمار مرحلهٔ ثابت
 *    نمی‌گویند (شمار واقعی را پوسته روی دستورالعمل نشان می‌دهد)؛
 *  - با کلیک «قدم بعد» همهٔ قدم‌ها قابل پیمایش‌اند و بعد از آخر برمی‌گردد.
 */

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const LATIN = /[A-Za-z]/
/** شمار ثابتِ جلسه در متن — «۲۵ محرک در هر جلسه» و مانند آن */
const STAGE_COUNT_CLAIM = /[۰-۹0-9][^،.؟]*در هر جلسه/

describe('رجیستری راهنماها', () => {
  it('کلیدها بازی‌های ثبت‌شده در کاتالوگ‌اند و بارگذارها تابع‌اند', () => {
    const ids = Object.keys(GUIDE_LOADERS)
    const catalogIds = new Set(GAME_CATALOG.map((meta) => meta.id))
    expect(ids.length).toBeGreaterThanOrEqual(14)
    for (const id of ids) {
      expect(catalogIds.has(id), `${id}: عضو کاتالوگ`).toBe(true)
      expect(typeof guideLoaderFor(id)).toBe('function')
      expect(hasGuide(id)).toBe(true)
    }
    // بازیِ بدون راهنما هنوز هم هست — میزبان باید برایش چیزی رندر نکند
    expect(hasGuide('task-switching')).toBe(false)
    expect(guideLoaderFor('game-of-the-future')).toBeUndefined()
  })
})

describe('محتوای راهنماها', () => {
  const entries = Object.entries(GUIDE_LOADERS) as readonly [string, GuideLoader][]

  it.for(entries)('%s: قدم‌ها خوانا و فارسی‌اند و همهٔ قابل پیمایش‌اند', async ([id, load]) => {
    const Guide = (await load()).default
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const onFirstPlaybackEnd = vi.fn()
    render(<Guide onFirstPlaybackEnd={onFirstPlaybackEnd} />)

    const guide = screen.getByTestId('game-guide')
    const count = Number(guide.getAttribute('data-steps'))
    expect(count, `${id}: شمار قدم‌ها`).toBeGreaterThanOrEqual(3)

    const captions: string[] = []
    for (let step = 0; step < count; step += 1) {
      const caption = screen.getByTestId('guide-caption').textContent?.trim() ?? ''
      expect(caption.length, `${id}: زیرنویس قدم ${step + 1}`).toBeGreaterThan(12)
      expect(LATIN.test(caption), `${id}: حرف لاتین در «${caption}»`).toBe(false)
      expect(STAGE_COUNT_CLAIM.test(caption), `${id}: شمار ثابت جلسه در «${caption}»`).toBe(false)
      captions.push(caption)
      // در هر لحظه دقیقاً یک صحنه: صحنهٔ قدم‌های قبل نمانده‌اند
      expect(screen.getAllByTestId('guide-scene'), `${id}: شمار صحنه‌ها در قدم ${step + 1}`).toHaveLength(1)
      fireEvent.click(screen.getByTestId('guide-next'))
    }
    // کلید تکراری = صحنه‌های انباشته (باگ رأس‌شدهٔ نشست ۱۷) — نباید رخ دهد
    expect(
      consoleError.mock.calls.some((call) => String(call[0]).includes('same key')),
      `${id}: هشدار کلید تکراری`,
    ).toBe(false)
    consoleError.mockRestore()
    // نخستین دستکاری کاربر «پایان انتظار» را یک‌بار گزارش می‌کند
    expect(onFirstPlaybackEnd).toHaveBeenCalledTimes(1)
    // قدم‌ها متن یکسان ندارند (دست‌کم سه زیرنویس مختلف) و بعد از آخر برمی‌گردد
    expect(new Set(captions).size, `${id}: تنوع زیرنویس‌ها`).toBeGreaterThanOrEqual(3)
    expect(screen.getByTestId('guide-caption').textContent).toBe(captions[0])
  })
})
