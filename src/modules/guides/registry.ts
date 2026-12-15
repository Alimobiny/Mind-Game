import type { ComponentType } from 'react'
import type { ExerciseId } from '../catalog'
import type { GuideHandleProps } from '../../components/game/GameGuide'

/**
 * رجیستری راهنماهای بصری بازی‌ها — نشست ۱۷.
 *
 * هر بازی راهنمای خودش را در `guide.tsx` کنار موتورش دارد (ظاهر واقعی بازی
 * با کلاس‌های CSS همان بازی) و فقط هنگام نمایش صفحهٔ دستورالعمل بار می‌شود
 * (chunk جدا، مثل GAME_LOADERS). بازیِ بدون راهنما: میزبان هیچ چیزی
 * رندر نمی‌کند و تجربهٔ قبلی دست‌نخورده می‌ماند.
 *
 * کلید Partial است چون راهنماها موج‌به‌موج ساخته می‌شوند؛ کلیدها با
 * ExerciseId تایپ‌اند تا id غلط در زمان کامپیل خطا بدهد. نگهبان محتوای
 * راهنماها: guides.test.tsx.
 */
export type GuideComponent = ComponentType<GuideHandleProps>
export type GuideLoader = () => Promise<{ default: GuideComponent }>

/** موج اول (نشست ۱۷): هشت بازیِ گزارش‌شدهٔ کاربر */
export const GUIDE_LOADERS = {
  'number-sequence': () => import('../working-memory/games/number-sequence/guide'),
  'n-back': () => import('../working-memory/games/n-back/guide'),
  'dual-n-back': () => import('../working-memory/games/dual-n-back/guide'),
  'dual-n-back-auditory': () => import('../working-memory/games/dual-n-back/guide-auditory'),
  'operation-span': () => import('../working-memory/games/operation-span/guide'),
  'running-span': () => import('../working-memory/games/running-span/guide'),
  'reading-aloud': () => import('../verbal-auditory/games/reading-aloud/guide'),
  'attentional-blink': () => import('../attention-control/games/attentional-blink/guide'),
  // موج دوم (نشست ۲۱): پرتکرارترین بازی‌های بدون راهنما در برنامهٔ روزانه، با پوشش ۵ حوزه
  'associative-pairs': () => import('../long-term-memory/games/associative-pairs/guide'),
  'reaction-time': () => import('../sensorimotor/games/reaction-time/guide'),
  'go-no-go': () => import('../attention-control/games/go-no-go/guide'),
  stroop: () => import('../attention-control/games/stroop/guide'),
  'sequence-logic': () => import('../reasoning/games/sequence-logic/guide'),
  'pattern-completion': () => import('../reasoning/games/pattern-completion/guide'),
} satisfies Readonly<Partial<Record<ExerciseId, GuideLoader>>>

/** بارگذارِ راهنمای یک بازی — undefined یعنی راهنما ندارد */
export function guideLoaderFor(exerciseId: string): GuideLoader | undefined {
  return (GUIDE_LOADERS as Readonly<Record<string, GuideLoader | undefined>>)[exerciseId]
}

export function hasGuide(exerciseId: string): boolean {
  return guideLoaderFor(exerciseId) !== undefined
}
