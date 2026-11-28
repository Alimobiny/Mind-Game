import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «ساعت آینه‌ای» — منبع یگانه برای کاتالوگ، رجیستری و فهرست
 * مرجع. id/version/contentVersion باید با engine یکی بماند — نگهبان:
 * registry-invariants.test.ts.
 */
export const MIRROR_CLOCK_META_FA: ExerciseMeta = {
  id: 'mirror-clock',
  nameFa: 'ساعت آینه‌ای',
  domain: 'visual-spatial',
  exerciseType: 'spatial',
  family: 'mirror-reading',
  nameEn: 'Mirror Clock (Mirror Reading)',
  keywordsFa: ['آینه', 'ساعت آنالوگ', 'بازتاب'],
  effects: ['visual-spatial', 'reasoning'],
  version: '1.0.0',
  contentVersion: '1',
  descriptionFa:
    'ساعتی را می‌بینی که در آینه بازتاب یافته. زمان واقعی را در ذهنت بازسازی کن و از بین چهار گزینه انتخاب کن.',
  instructionsFa: [
    'در هر مرحله یک ساعت عقربه‌ای می‌بینی که کامل آینه‌ای است: صفحه، اعداد و عقربه‌ها همه برعکس.',
    'زمان واقعی را در ذهنت بازسازی کن؛ انگار آینه را کنار می‌زنی.',
    'از بین چهار گزینه فقط یکی درست است. آن را انتخاب کن.',
    'دقت مهم‌تر از سرعت است. گزینه‌های نزدیک به هم، خطاهای رایج خواندن آینه‌اند.',
    'در سطح‌های بالاتر آینهٔ افقی و مورب، دقیقه‌های تک‌دار و مهلت زمانی اضافه می‌شود.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 7,
  metricLabelsFa: {
    naiveMirrorErrorCount: 'خطای خوانش آینه‌ای (انتخاب زمانِ آینه‌ای)',
    swapErrorCount: 'خطای جابه‌جایی نقش عقربه‌ها',
  },
}
