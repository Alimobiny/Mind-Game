import type { ComponentType } from 'react'
import { GameRegistry } from '../core/registry/game-registry'
import type { AnyExerciseDefinition, RegisteredExercise } from '../core/registry/game-registry'
import type { ActiveGameContext } from '../components/game/GameShell'
import { catalogById } from './catalog'
import type { ExerciseId } from './catalog'
import type { BaseConfigFactory } from './exercise-config'

// ─── بارگذارهای تنبل صفحهٔ تمرین (نشست ۲۱) ───
// این فایل هیچ موتوری را ایستا import نمی‌کند؛ فقط import پویا دارد. تا پیش
// از این، صفحهٔ تمرین از modules/index.ts می‌خواند و آن فایل هر ۳۷ موتور و
// بانک‌های متنیِشان را ایستا می‌کشید — chunk صفحه ~۳۲۸KB خام / ~۸۶KB gzip
// بود در حالی که هر بازی به موتورِ فقط خودش نیاز دارد (بدهی بخش ۵ HANDOFF).
// حالا موتورِ همان بازیِ انتخابی، درست مثل کامپوننتش، جدا بار می‌شود.
// نگهبان‌ها: exercise-loaders.test.ts (هم‌ارزی با مسیر همگام + نبودِ import ایستا).

/** پراپ کامپوننت بازی — ctx پوستهٔ مشترک؛ auditory فقط ان-بک شنیداری */
export type GameComponent = ComponentType<{ ctx: ActiveGameContext; auditory?: boolean }>

/**
 * بارگذاری تنبل هر بازی — به‌جای این‌که هر ۳۷ کامپوننت در یک chunk تمرینِ
 * ۱۳۵KB بسته شوند، فقط بازیِ در حال اجرا دانلود و parse می‌شود (~۳-۶KB).
 * پیش‌واکشی در مونت صفحه (ExercisePage) حین انتخاب سطح/دستورالعمل، سوسپنس را
 * عملاً نامرئی می‌کند. تایپ Record<ExerciseId, …> یعنی جاماندن loader هر
 * بازی در زمان کامپایل خطا می‌دهد (نه در زمان اجرا).
 */
export const GAME_LOADERS: Readonly<Record<ExerciseId, () => Promise<{ default: GameComponent }>>> = {
  'number-sequence': () => import('./working-memory/games/number-sequence/NumberSequenceGame').then((m) => ({ default: m.NumberSequenceGame })),
  'n-back': () => import('./working-memory/games/n-back/NBackGame').then((m) => ({ default: m.NBackGame })),
  'dual-n-back': () => import('./working-memory/games/dual-n-back/DualNBackGame').then((m) => ({ default: m.DualNBackGame })),
  'dual-n-back-auditory': () => import('./working-memory/games/dual-n-back/DualNBackGame').then((m) => ({ default: m.DualNBackGame })),
  'pasat': () => import('./processing-speed/games/pasat/PasatGame').then((m) => ({ default: m.PasatGame })),
  'associative-pairs': () => import('./long-term-memory/games/associative-pairs/AssociativePairsGame').then((m) => ({ default: m.AssociativePairsGame })),
  'go-no-go': () => import('./attention-control/games/go-no-go/GoNoGoGame').then((m) => ({ default: m.GoNoGoGame })),
  'stroop': () => import('./attention-control/games/stroop/StroopGame').then((m) => ({ default: m.StroopGame })),
  'calculation-20': () => import('./processing-speed/games/calculation-20/Calculation20Game').then((m) => ({ default: m.Calculation20Game })),
  'calculation-100': () => import('./processing-speed/games/calculation-100/Calculation100Game').then((m) => ({ default: m.Calculation100Game })),
  'continuous-countdown': () => import('./processing-speed/games/continuous-countdown/ContinuousCountdownGame').then((m) => ({ default: m.ContinuousCountdownGame })),
  'missing-operator': () => import('./processing-speed/games/missing-operator/MissingOperatorGame').then((m) => ({ default: m.MissingOperatorGame })),
  'number-comparison': () => import('./processing-speed/games/number-comparison/NumberComparisonGame').then((m) => ({ default: m.NumberComparisonGame })),
  'memorise-grid': () => import('./visual-spatial/games/memorise-grid/MemoriseGridGame').then((m) => ({ default: m.MemoriseGridGame })),
  'spatial-sequence': () => import('./visual-spatial/games/spatial-sequence/SpatialSequenceGame').then((m) => ({ default: m.SpatialSequenceGame })),
  'reaction-time': () => import('./sensorimotor/games/reaction-time/ReactionTimeGame').then((m) => ({ default: m.ReactionTimeGame })),
  'word-memory': () => import('./verbal-auditory/games/word-memory/WordMemoryGame').then((m) => ({ default: m.WordMemoryGame })),
  'syllable-counting': () => import('./verbal-auditory/games/syllable-counting/SyllableCountingGame').then((m) => ({ default: m.SyllableCountingGame })),
  'sequence-logic': () => import('./reasoning/games/sequence-logic/SequenceLogicGame').then((m) => ({ default: m.SequenceLogicGame })),
  'pattern-completion': () => import('./reasoning/games/pattern-completion/PatternCompletionGame').then((m) => ({ default: m.PatternCompletionGame })),
  'object-tracking': () => import('./visual-spatial/games/object-tracking/ObjectTrackingGame').then((m) => ({ default: m.ObjectTrackingGame })),
  'mental-rotation': () => import('./visual-spatial/games/mental-rotation/MentalRotationGame').then((m) => ({ default: m.MentalRotationGame })),
  'mirror-clock': () => import('./visual-spatial/games/mirror-clock/MirrorClockGame').then((m) => ({ default: m.MirrorClockGame })),
  'block-height': () => import('./visual-spatial/games/block-height/BlockHeightGame').then((m) => ({ default: m.BlockHeightGame })),
  'task-switching': () => import('./attention-control/games/task-switching/TaskSwitchingGame').then((m) => ({ default: m.TaskSwitchingGame })),
  'operation-span': () => import('./working-memory/games/operation-span/OperationSpanGame').then((m) => ({ default: m.OperationSpanGame })),
  'symmetry-span': () => import('./visual-spatial/games/symmetry-span/SymmetrySpanGame').then((m) => ({ default: m.SymmetrySpanGame })),
  'rule-discovery-card-sorting': () => import('./reasoning/games/rule-discovery-card-sorting/RuleDiscoveryCardSortingGame').then((m) => ({ default: m.RuleDiscoveryCardSortingGame })),
  'reading-aloud': () => import('./verbal-auditory/games/reading-aloud/ReadingAloudGame').then((m) => ({ default: m.ReadingAloudGame })),
  'word-scramble': () => import('./verbal-auditory/games/word-scramble/WordScrambleGame').then((m) => ({ default: m.WordScrambleGame })),
  'audio-recall': () => import('./verbal-auditory/games/audio-recall/AudioRecallGame').then((m) => ({ default: m.AudioRecallGame })),
  'word-blend': () => import('./verbal-auditory/games/word-blend/WordBlendGame').then((m) => ({ default: m.WordBlendGame })),
  'simon-task': () => import('./attention-control/games/simon/SimonGame').then((m) => ({ default: m.SimonGame })),
  'attentional-blink': () => import('./attention-control/games/attentional-blink/AttentionalBlinkGame').then((m) => ({ default: m.AttentionalBlinkGame })),
  'running-span': () => import('./working-memory/games/running-span/RunningSpanGame').then((m) => ({ default: m.RunningSpanGame })),
  'change-detection': () => import('./visual-spatial/games/change-detection/ChangeDetectionGame').then((m) => ({ default: m.ChangeDetectionGame })),
  'progressive-matrices': () => import('./reasoning/games/progressive-matrices/ProgressiveMatricesGame').then((m) => ({ default: m.ProgressiveMatricesGame })),
}

/**
 * موتور یک بازی — تعریف (برای ExerciseSessionManager) و سازندهٔ config
 * پایه. آرگومان‌های هر مدخل عیناً همان است که case همان بازی در
 * baseExerciseConfig (modules/index.ts) می‌دهد: دو اسپن پیچیده «تعداد
 * دسته» را می‌گیرند و چهار بازیِ دارای بانک متن «دیده‌شده‌ها» را.
 */
export interface ExerciseEngine {
  readonly definition: AnyExerciseDefinition
  readonly createConfig: BaseConfigFactory
}

type EngineLoader = () => Promise<ExerciseEngine>

/**
 * بارگذاری تنبل موتور هر بازی — کنار GAME_LOADERS و با همان تضمین تایپی.
 * این نگاشت باید با baseExerciseConfig هم‌قدم بماند؛ نگهبانِ
 * exercise-loaders.test.ts برای هر بازی، هر سطح و هر حالت گزینه، خروجی
 * این مسیر را با مسیر همگام مقایسه می‌کند.
 */
export const ENGINE_LOADERS: Readonly<Record<ExerciseId, EngineLoader>> = {
  'number-sequence': async () => {
    const m = await import('./working-memory/games/number-sequence/engine')
    return { definition: m.numberSequenceDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'n-back': async () => {
    const m = await import('./working-memory/games/n-back/engine')
    return { definition: m.nBackDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'dual-n-back': async () => {
    const m = await import('./working-memory/games/dual-n-back/engine')
    return { definition: m.dualNBackDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'dual-n-back-auditory': async () => {
    const m = await import('./working-memory/games/dual-n-back/engine')
    return { definition: m.dualNBackAuditoryDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'pasat': async () => {
    const m = await import('./processing-speed/games/pasat/engine')
    return { definition: m.pasatDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'associative-pairs': async () => {
    const m = await import('./long-term-memory/games/associative-pairs/engine')
    return { definition: m.associativePairsDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'go-no-go': async () => {
    const m = await import('./attention-control/games/go-no-go/engine')
    return { definition: m.goNoGoDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'stroop': async () => {
    const m = await import('./attention-control/games/stroop/engine')
    return { definition: m.stroopDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'calculation-20': async () => {
    const m = await import('./processing-speed/games/calculation-20/engine')
    return { definition: m.calculation20Definition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'calculation-100': async () => {
    const m = await import('./processing-speed/games/calculation-100/engine')
    return { definition: m.calculation100Definition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'continuous-countdown': async () => {
    const m = await import('./processing-speed/games/continuous-countdown/engine')
    return { definition: m.continuousCountdownDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'missing-operator': async () => {
    const m = await import('./processing-speed/games/missing-operator/engine')
    return { definition: m.missingOperatorDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'number-comparison': async () => {
    const m = await import('./processing-speed/games/number-comparison/engine')
    return { definition: m.numberComparisonDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'memorise-grid': async () => {
    const m = await import('./visual-spatial/games/memorise-grid/engine')
    return { definition: m.memoriseGridDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'spatial-sequence': async () => {
    const m = await import('./visual-spatial/games/spatial-sequence/engine')
    return { definition: m.spatialSequenceDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'reaction-time': async () => {
    const m = await import('./sensorimotor/games/reaction-time/engine')
    return { definition: m.reactionTimeDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'word-memory': async () => {
    const m = await import('./verbal-auditory/games/word-memory/engine')
    return { definition: m.wordMemoryDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'syllable-counting': async () => {
    const m = await import('./verbal-auditory/games/syllable-counting/engine')
    return {
      definition: m.syllableCountingDefinition,
      createConfig: (difficulty, { recentTexts }) => m.configForDifficulty(difficulty, recentTexts),
    }
  },
  'sequence-logic': async () => {
    const m = await import('./reasoning/games/sequence-logic/engine')
    return { definition: m.sequenceLogicDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'pattern-completion': async () => {
    const m = await import('./reasoning/games/pattern-completion/engine')
    return { definition: m.patternCompletionDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'object-tracking': async () => {
    const m = await import('./visual-spatial/games/object-tracking/engine')
    return { definition: m.objectTrackingDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'mental-rotation': async () => {
    const m = await import('./visual-spatial/games/mental-rotation/engine')
    return { definition: m.mentalRotationDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'mirror-clock': async () => {
    const m = await import('./visual-spatial/games/mirror-clock/engine')
    return { definition: m.mirrorClockDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'block-height': async () => {
    const m = await import('./visual-spatial/games/block-height/engine')
    return { definition: m.blockHeightDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'task-switching': async () => {
    const m = await import('./attention-control/games/task-switching/engine')
    return { definition: m.taskSwitchingDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  // دو اسپن پیچیده: نردبان سیاست «تعداد دسته» است و به خود موتور می‌رسد
  'operation-span': async () => {
    const m = await import('./working-memory/games/operation-span/engine')
    return {
      definition: m.operationSpanDefinition,
      createConfig: (difficulty, { spanSetCount }) => m.configForDifficulty(difficulty, spanSetCount ?? undefined),
    }
  },
  'symmetry-span': async () => {
    const m = await import('./visual-spatial/games/symmetry-span/engine')
    return {
      definition: m.symmetrySpanDefinition,
      createConfig: (difficulty, { spanSetCount }) => m.configForDifficulty(difficulty, spanSetCount ?? undefined),
    }
  },
  'rule-discovery-card-sorting': async () => {
    const m = await import('./reasoning/games/rule-discovery-card-sorting/engine')
    return { definition: m.ruleDiscoveryCardSortingDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'reading-aloud': async () => {
    const m = await import('./verbal-auditory/games/reading-aloud/engine')
    return {
      definition: m.readingAloudDefinition,
      createConfig: (difficulty, { recentTexts }) => m.configForDifficulty(difficulty, recentTexts),
    }
  },
  'word-scramble': async () => {
    const m = await import('./verbal-auditory/games/word-scramble/engine')
    return { definition: m.wordScrambleDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'audio-recall': async () => {
    const m = await import('./verbal-auditory/games/audio-recall/engine')
    return {
      definition: m.audioRecallDefinition,
      createConfig: (difficulty, { recentTexts }) => m.configForDifficulty(difficulty, recentTexts),
    }
  },
  'word-blend': async () => {
    const m = await import('./verbal-auditory/games/word-blend/engine')
    return {
      definition: m.wordBlendDefinition,
      createConfig: (difficulty, { recentTexts }) => m.configForDifficulty(difficulty, recentTexts),
    }
  },
  'simon-task': async () => {
    const m = await import('./attention-control/games/simon/engine')
    return { definition: m.simonDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'attentional-blink': async () => {
    const m = await import('./attention-control/games/attentional-blink/engine')
    return { definition: m.attentionalBlinkDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'running-span': async () => {
    const m = await import('./working-memory/games/running-span/engine')
    return { definition: m.runningSpanDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'change-detection': async () => {
    const m = await import('./visual-spatial/games/change-detection/engine')
    return { definition: m.changeDetectionDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
  'progressive-matrices': async () => {
    const m = await import('./reasoning/games/progressive-matrices/engine')
    return { definition: m.progressiveMatricesDefinition, createConfig: (difficulty) => m.configForDifficulty(difficulty) }
  },
}

/** موتور بارگذاری‌شده در قالب همان RegisteredExerciseای که GameShell می‌خواهد + سازندهٔ config */
export interface LoadedExerciseEngine extends RegisteredExercise {
  readonly createConfig: BaseConfigFactory
}

/** کش نویدها — هر موتور در عمر اپ یک‌بار بار می‌شود؛ جلسهٔ بعدی همان بازی فوری است */
const engineCache = new Map<ExerciseId, Promise<LoadedExerciseEngine>>()

/**
 * بارگذاری موتور یک بازی: chunk موتور (و بانک متنی‌اش) دانلود می‌شود و همان
 * اعتبارسنجیِ زمان ثبتِ رجیستری — تطابق id متادیتا↔موتور، نوع/خانواده/اثرهای
 * معتبر — با استفادهٔ دوباره از GameRegistry.register اجرا می‌شود (بدون کپیِ
 * منطق). خطا در کش نمی‌ماند تا «تلاش دوباره» از نو امتحان کند.
 */
export function loadExerciseEngine(exerciseId: ExerciseId): Promise<LoadedExerciseEngine> {
  const cached = engineCache.get(exerciseId)
  if (cached !== undefined) return cached
  const pending = ENGINE_LOADERS[exerciseId]().then((engine): LoadedExerciseEngine => {
    const meta = catalogById(exerciseId)
    if (meta === undefined) throw new Error(`متادیتای تمرین ${exerciseId} در کاتالوگ نیست`)
    const registry = new GameRegistry()
    registry.register({ definition: engine.definition, meta })
    return { definition: engine.definition, meta, createConfig: engine.createConfig }
  })
  engineCache.set(exerciseId, pending)
  void pending.catch(() => {
    engineCache.delete(exerciseId)
  })
  return pending
}
