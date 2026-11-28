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
 * راهنماها: guides.test.ts.
 */
export type GuideComponent = ComponentType<GuideHandleProps>
export type GuideLoader = () => Promise<{ default: GuideComponent }>

export const GUIDE_LOADERS = {} as Readonly<Partial<Record<ExerciseId, GuideLoader>>>

/** بارگذارِ راهنمای یک بازی — undefined یعنی راهنما ندارد */
export function guideLoaderFor(exerciseId: string): GuideLoader | undefined {
  return (GUIDE_LOADERS as Readonly<Record<string, GuideLoader | undefined>>)[exerciseId]
}

export function hasGuide(exerciseId: string): boolean {
  return guideLoaderFor(exerciseId) !== undefined
}
