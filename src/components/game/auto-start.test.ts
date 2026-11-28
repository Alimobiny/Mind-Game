import { describe, expect, it } from 'vitest'
import {
  AUTO_START_MAX_SECONDS,
  AUTO_START_MIN_SECONDS,
  autoStartSecondsFor,
} from './auto-start'

describe('autoStartSecondsFor — مدت شمارش از طول متن', () => {
  it('متن کوتاه به کف می‌چسبد؛ متن بلند به سقف', () => {
    expect(autoStartSecondsFor(0)).toBe(AUTO_START_MIN_SECONDS)
    expect(autoStartSecondsFor(10)).toBe(AUTO_START_MIN_SECONDS)
    expect(autoStartSecondsFor(500)).toBe(AUTO_START_MAX_SECONDS)
  })

  it('دستورالعمل معمولی ۵ مرحله‌ای (~۶۰ واژه) حدود نیم‌دقیقه فرصت می‌دهد', () => {
    // ۶۰ واژه ÷ ۲٫۵ = ۲۴ث خواندن + ۶ث وقفه
    expect(autoStartSecondsFor(60)).toBe(30)
    expect(autoStartSecondsFor(80)).toBe(38)
  })

  it('یکنوا و صحیح؛ ورودی نامعتبر بی‌اثر', () => {
    let prev = 0
    for (let words = 0; words <= 120; words += 1) {
      const seconds = autoStartSecondsFor(words)
      expect(Number.isInteger(seconds)).toBe(true)
      expect(seconds).toBeGreaterThanOrEqual(prev)
      expect(seconds).toBeGreaterThanOrEqual(AUTO_START_MIN_SECONDS)
      expect(seconds).toBeLessThanOrEqual(AUTO_START_MAX_SECONDS)
      prev = seconds
    }
    expect(autoStartSecondsFor(Number.NaN)).toBe(AUTO_START_MIN_SECONDS)
    expect(autoStartSecondsFor(-5)).toBe(AUTO_START_MIN_SECONDS)
  })
})
