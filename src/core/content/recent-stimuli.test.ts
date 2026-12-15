import { describe, expect, it } from 'vitest'
import { InMemorySessionRepository, InMemoryTrialEventRepository } from '../../data/repositories/in-memory-repositories'
import {
  RECENT_CONTENT_EXERCISE_IDS,
  RECENT_TEXTS_CAP,
  loadRecentStimulusTexts,
  recentStimulusTexts,
} from './recent-stimuli'
import { toTrialEventRecord } from '../types/trial'
import type { SessionRecord } from '../types/session'

/**
 * حافظهٔ «دیده‌شده‌ها» — نشست ۱۸.
 * گزارش «همهٔ جمله‌ها تکراری‌اند» دو ریشه داشت: بانک‌های کوچک و نبودِ
 * هرگونه حافظه از آنچه کاربر دیده است. این‌جا خواندنِ متن محرک‌های جلسه‌های
 * اخیر از رویدادهای خام مراحل سنجیده می‌شود — همان داده‌ای که از قبل ثبت
 * می‌شد ولی هیچ‌کس نمی‌خواندش.
 */

function session(
  id: string,
  exerciseId: string,
  difficulty: number,
  startedAt: number,
  status: SessionRecord['status'] = 'completed',
): SessionRecord {
  return {
    id,
    exerciseId,
    exerciseVersion: '1.0.0',
    contentVersion: '5',
    domain: 'verbal-auditory',
    difficulty,
    seed: startedAt,
    status,
    startedAt,
    endedAt: startedAt + 60_000,
    durationMs: 60_000,
    trialCount: 2,
    summary: null,
  }
}

/** درج یک مرحله با متن محرک — مثل آنچه موتور در ثبت پاسخ می‌نویسد */
async function addTrial(
  events: InMemoryTrialEventRepository,
  sessionId: string,
  difficulty: number,
  trialIndex: number,
  text: string,
): Promise<void> {
  await events.append(
    toTrialEventRecord(
      sessionId,
      difficulty,
      '1.0.0',
      {
        trialIndex,
        stimulus: { text, level: difficulty },
        expected: 1,
        given: 1,
        outcome: 'correct',
        correct: true,
        reactionTimeMs: 1000,
      },
      trialIndex,
    ),
  )
}

async function seed() {
  const sessions = new InMemorySessionRepository()
  const trialEvents = new InMemoryTrialEventRepository()
  await sessions.create(session('a', 'reading-aloud', 1, 10))
  await sessions.create(session('b', 'reading-aloud', 1, 20))
  await sessions.create(session('c', 'reading-aloud', 2, 30))
  await sessions.create(session('d', 'reading-aloud', 1, 40, 'aborted'))
  await sessions.create(session('x', 'syllable-counting', 1, 50))
  await addTrial(trialEvents, 'a', 1, 0, 'متن آ یک')
  await addTrial(trialEvents, 'a', 1, 1, 'متن آ دو')
  await addTrial(trialEvents, 'b', 1, 0, 'متن ب یک')
  await addTrial(trialEvents, 'b', 1, 1, 'متن آ یک') // تکرار در دو جلسه
  await addTrial(trialEvents, 'c', 2, 0, 'متن سطح دو')
  await addTrial(trialEvents, 'd', 1, 0, 'متن د یک')
  await addTrial(trialEvents, 'x', 1, 0, 'جمله هجایی')
  return { sessions, trialEvents }
}

describe('recentStimulusTexts', () => {
  it('متن‌های آخرین جلسه‌های همان بازی و همان سطح را جدید → قدیم و یکتا برمی‌گرداند', async () => {
    const { sessions, trialEvents } = await seed()
    // دو جلسهٔ اخیر سطح ۱: d (ناتمام) و b — هر دو «دیده‌شده» حساب می‌شوند
    const recent = await recentStimulusTexts({ sessions, trialEvents }, 'reading-aloud', 1, 2)
    expect(recent).toEqual(['متن د یک', 'متن آ یک', 'متن ب یک'])
  })

  it('جلسه‌های سطح دیگر و بازی دیگر دیده نمی‌شوند', async () => {
    const { sessions, trialEvents } = await seed()
    const recent = await recentStimulusTexts({ sessions, trialEvents }, 'reading-aloud', 2, 5)
    expect(recent).toEqual(['متن سطح دو'])
    expect(recent).not.toContain('جمله هجایی')
  })

  it('بدون جلسه یا با صفر جلسه، فهرست خالی است', async () => {
    const { sessions, trialEvents } = await seed()
    expect(await recentStimulusTexts({ sessions, trialEvents }, 'reading-aloud', 5, 3)).toEqual([])
    expect(await recentStimulusTexts({ sessions, trialEvents }, 'reading-aloud', 1, 0)).toEqual([])
  })

  it('فهرست از سقف بیشتر نمی‌شود — کهنه‌ترین‌ها می‌افتند', async () => {
    const sessions = new InMemorySessionRepository()
    const trialEvents = new InMemoryTrialEventRepository()
    for (let i = 0; i < 30; i += 1) {
      const id = `s${i}`
      await sessions.create(session(id, 'syllable-counting', 1, i))
      for (let t = 0; t < 4; t += 1) await addTrial(trialEvents, id, 1, t, `جمله ${i}-${t}`)
    }
    const recent = await recentStimulusTexts({ sessions, trialEvents }, 'syllable-counting', 1, 30)
    expect(recent).toHaveLength(RECENT_TEXTS_CAP)
    // تازه‌ترین متن اول
    expect(recent[0]).toBe('جمله 29-3')
  })

  it('رویدادی بدون متن محرک نادیده گرفته می‌شود', async () => {
    const sessions = new InMemorySessionRepository()
    const trialEvents = new InMemoryTrialEventRepository()
    await sessions.create(session('q', 'reading-aloud', 1, 1))
    await trialEvents.append(
      toTrialEventRecord('q', 1, '1.0.0', {
        trialIndex: 0,
        stimulus: { shown: [1, 2, 3] },
        expected: 4,
        given: 4,
        outcome: 'correct',
        correct: true,
        reactionTimeMs: 900,
      }, 1),
    )
    expect(await recentStimulusTexts({ sessions, trialEvents }, 'reading-aloud', 1, 3)).toEqual([])
  })
})

describe('نشست ۲۰ — متن‌های چندگانه و دو بازی صوتی', () => {
  /** درج یک مرحله با چند متن — مثل واژه‌های مطالعهٔ یادآوری شنیداری */
  async function addMultiTrial(
    events: InMemoryTrialEventRepository,
    sessionId: string,
    trialIndex: number,
    texts: readonly string[],
  ): Promise<void> {
    await events.append(
      toTrialEventRecord(
        sessionId,
        1,
        '1.0.0',
        {
          trialIndex,
          stimulus: { texts, studyWords: texts },
          expected: texts,
          given: texts,
          outcome: 'correct',
          correct: true,
          reactionTimeMs: 1000,
        },
        trialIndex,
      ),
    )
  }

  it('هر متنِ stimulus.texts خوانده می‌شود — تازه‌ترین رویداد اول، ترتیب متن‌ها در رویداد حفظ می‌شود', async () => {
    const sessions = new InMemorySessionRepository()
    const trialEvents = new InMemoryTrialEventRepository()
    await sessions.create(session('a', 'audio-recall', 1, 10))
    await addMultiTrial(trialEvents, 'a', 0, ['آب', 'ماه', 'کوه'])
    await addMultiTrial(trialEvents, 'a', 1, ['گل', 'آب', 'سیب']) // «آب» تکرار در دو مرحله
    const recent = await recentStimulusTexts({ sessions, trialEvents }, 'audio-recall', 1, 4)
    expect(recent).toEqual(['گل', 'آب', 'سیب', 'ماه', 'کوه'])
  })

  it('ترکیب واژه و یادآوری شنیداری در فهرست بازی‌های دارای حافظه‌اند — چهار جلسه', () => {
    expect(RECENT_CONTENT_EXERCISE_IDS['word-blend']).toBe(4)
    expect(RECENT_CONTENT_EXERCISE_IDS['audio-recall']).toBe(4)
  })

  it('loadRecentStimulusTexts برای ترکیب واژه فهرست را برمی‌گرداند', async () => {
    const sessions = new InMemorySessionRepository()
    const trialEvents = new InMemoryTrialEventRepository()
    await sessions.create(session('w', 'word-blend', 2, 10))
    await addTrial(trialEvents, 'w', 2, 0, 'کتابخانه')
    expect(await loadRecentStimulusTexts({ sessions, trialEvents }, 'word-blend', 2)).toEqual(['کتابخانه'])
  })

  it('سقف درون یک جلسه هم دقیق است — جلسهٔ ۶۰ واژه‌ای فهرست را از سقف نگذراند', async () => {
    const sessions = new InMemorySessionRepository()
    const trialEvents = new InMemoryTrialEventRepository()
    await sessions.create(session('a', 'audio-recall', 5, 10))
    for (let t = 0; t < 20; t += 1) {
      await addMultiTrial(trialEvents, 'a', t, [`واژهٔ ${t}-۱`, `واژهٔ ${t}-۲`, `واژهٔ ${t}-۳`])
    }
    const recent = await recentStimulusTexts({ sessions, trialEvents }, 'audio-recall', 5, 4)
    expect(recent).toHaveLength(RECENT_TEXTS_CAP)
    expect(recent[0]).toBe('واژهٔ 19-۱')
    // ۴۸ متن = ۱۶ مرحله × ۳: از مرحلهٔ ۱۹ تا مرحلهٔ ۴ — کهنه‌ترین، متن سومِ مرحلهٔ ۴
    expect(recent.at(-1)).toBe('واژهٔ 4-۳')
  })
})

describe('loadRecentStimulusTexts', () => {
  it('برای بازیِ بی‌حافظه فهرست خالی برمی‌گرداند', async () => {
    const { sessions, trialEvents } = await seed()
    expect(await loadRecentStimulusTexts({ sessions, trialEvents }, 'n-back', 1)).toEqual([])
  })

  it('خطای ذخیره‌گاه جلسه را قفل نمی‌کند — فهرست خالی', async () => {
    const { trialEvents } = await seed()
    const broken = {
      listByExercise: async (): Promise<SessionRecord[]> => {
        throw new Error('ذخیره‌گاه در دسترس نیست')
      },
    }
    expect(await loadRecentStimulusTexts({ sessions: broken, trialEvents }, 'reading-aloud', 1)).toEqual([])
  })
})
