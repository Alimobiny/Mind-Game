import { lazy, Suspense, useEffect, useMemo } from 'react'
import { guideLoaderFor } from '../../modules/guides/registry'

/**
 * میزبان راهنمای بصری در صفحهٔ دستورالعمل — راهنمای بازی را تنبل بار
 * می‌کند (chunk جدا) و برای بازیِ بدون راهنما هیچ چیزی رندر نمی‌کند.
 * پیش‌واکشی در مونت: سوسپنس عملاً دیده نمی‌شود (الگوی GAME_LOADERS).
 */
export function GameGuideHost({
  exerciseId,
  onFirstPlaybackEnd,
}: {
  readonly exerciseId: string
  readonly onFirstPlaybackEnd?: () => void
}) {
  const load = guideLoaderFor(exerciseId)
  const Lazy = useMemo(() => (load ? lazy(load) : null), [load])
  useEffect(() => {
    void load?.()
  }, [load])
  if (Lazy === null) return null
  return (
    <Suspense fallback={null}>
      <Lazy onFirstPlaybackEnd={onFirstPlaybackEnd} />
    </Suspense>
  )
}
