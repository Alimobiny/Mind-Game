import { clampCustomStageCount, policyStageCount } from '../core/difficulty/stage-counts'
import type { ExerciseConfig } from '../core/types'

// ─── سیاست شمار مرحله و گزینه‌های config — بدون هیچ import موتور ───
// دو مسیر از همین‌جا می‌خوانند: رجیستری همگام (modules/index.ts — برای
// تست‌ها) و بارگذار تنبل (modules/exercise-loaders.ts — مسیر اجرا؛ نشست ۲۱).
// نگهبانِ هم‌ارزی دو مسیر: modules/exercise-loaders.test.ts.

/**
 * فیلدهای شمارش مرحله که موتورها بسته به بازی به کار می‌برند —
 * totalTrials (رایج)، trials (بازی‌های کلامی-شنیداری) و trialCount (کارت‌مرتب‌سازی).
 */
export type StageCountConfig = ExerciseConfig & {
  readonly totalTrials?: number
  readonly trials?: number
  readonly trialCount?: number
}

/**
 * گزینه‌های اختیاری جلسه — تعداد مرحلهٔ «دلخواه» کاربر (ذخیره‌شده در
 * تنظیمات همان بازی) بر نردبان سیاست مقدم است.
 */
export interface CreateExerciseConfigOptions {
  readonly stageCount?: number
  /**
   * حافظهٔ «دیده‌شده‌ها» (نشست ۱۸) — متن محرک‌های دیده‌شده در جلسه‌های
   * اخیر همین سطح، از رویدادهای خام مراحل. بازی‌های دارای بانک متن آن را
   * به کار می‌برند (بلندخوانی، شمارش هجا — و از نشست ۲۰: ترکیب واژه و
   * یادآوری شنیداری)؛ نبودش = رفتار پیشین.
   */
  readonly recentTexts?: readonly string[]
}

/**
 * آرگومان‌هایی که یک موتور ممکن است لازم داشته باشد — هر موتور فقط همان
 * را می‌خواند که مربوط به خودش است (بقیه آرگومان را نادیده می‌گیرند).
 */
export interface BaseConfigContext {
  /**
   * نردبان سیاست «تعداد دسته» — فقط دو اسپن پیچیده (دهانهٔ عملیاتی و
   * تقارن) آن را می‌گیرند تا طرح جلسه با آن بازتولید شود؛ null یعنی
   * بازی موتور-مولف است.
   */
  readonly spanSetCount: number | null
  /** حافظهٔ «دیده‌شده‌ها» — فقط بازی‌های دارای بانک متن */
  readonly recentTexts?: readonly string[]
}

/** سازندهٔ config پایهٔ یک بازی — پیش از بازنویسی شمار مرحله */
export type BaseConfigFactory = (difficulty: number, context: BaseConfigContext) => ExerciseConfig

/**
 * شمار مرحلهٔ نهایی: دلخواه کاربر > نردبان استاندارد
 * (core/difficulty/stage-counts.ts، باند ۱٫۵-۳ دقیقه) > null (بازی موتور-مولف).
 */
export function resolveStageCount(
  exerciseId: string,
  difficulty: number,
  options?: CreateExerciseConfigOptions,
): number | null {
  return options?.stageCount !== undefined
    ? clampCustomStageCount(exerciseId, options.stageCount)
    : policyStageCount(exerciseId, difficulty)
}

/**
 * بازنویسی فیلد شمارش مرحله با مقدار نردبان سیاست — موتورها isComplete و
 * nextTrial را از config خودشان می‌خوانند، پس همین بازنویسی در سطح اتصال
 * کافی است و بدنهٔ موتورها دست نمی‌خورد. null یعنی بازی موتور-مولف است.
 */
export function applyStageCount(config: StageCountConfig, stageCount: number | null): StageCountConfig {
  if (stageCount === null) return config
  if (config.totalTrials !== undefined) return { ...config, totalTrials: stageCount }
  if (config.trials !== undefined) return { ...config, trials: stageCount }
  if (config.trialCount !== undefined) return { ...config, trialCount: stageCount }
  return config
}

/**
 * ساخت config کامل بازی برای سطح دشواری داده‌شده — نقطهٔ واحد اتصال
 * «difficulty انتخابی کاربر» به پیکربندی موتور همان بازی + اعمال تعداد مرحله.
 * `base` از مسیر همگام (رجیستری) یا تنبل (بارگذار) می‌آید؛ رفتار یکی است.
 */
export function buildExerciseConfig(
  base: BaseConfigFactory,
  exerciseId: string,
  difficulty: number,
  options?: CreateExerciseConfigOptions,
): ExerciseConfig {
  const stageCount = resolveStageCount(exerciseId, difficulty, options)
  const baseConfig = base(difficulty, { spanSetCount: stageCount, recentTexts: options?.recentTexts })
  return applyStageCount(baseConfig, stageCount)
}
