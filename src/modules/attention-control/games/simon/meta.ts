import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «تداخل مکانی» (تکلیف سایمون) — موج نهم. منبع یگانه برای
 * کاتالوگ، رجیستری و فهرست مرجع. id/version/contentVersion باید با engine
 * یکی بماند — نگهبان: registry-invariants.test.ts.
 */
export const SIMON_META_FA: ExerciseMeta = {
  id: 'simon-task',
  nameFa: 'تداخل مکانی',
  descriptionFa:
    'دایرهٔ آبی یا قرمز، چپ یا راست، وسط صفحه روشن می‌شود. فقط به رنگش توجه کن و دکمهٔ هم‌رنگش را بزن؛ جای دایره فریب است.',
  domain: 'attention-control',
  exerciseType: 'reaction',
  family: 'simon',
  nameEn: 'Simon Task',
  keywordsFa: ['سایمون', 'اثر سایمون', 'تداخل مکان و رنگ'],
  effects: ['attention-control'],
  version: '1.0.0',
  contentVersion: '2',
  instructionsFa: [
    'وسط صفحه یک دایره روشن می‌شود: آبی یا قرمز، سمت چپ یا سمت راست.',
    'فقط به رنگ نگاه کن. دایرهٔ آبی یعنی دکمهٔ آبی و دایرهٔ قرمز یعنی دکمهٔ قرمز.',
    'جای دایره فریب است. گاهی همان سمتی است که دکمهٔ هم‌رنگش است و گاهی سمت مقابل.',
    'وقتی جای دایره و جای دکمه یکی نیست، همه کمی کندتر می‌شوند. همین کندی سنجیده می‌شود؛ اشکالی ندارد.',
    'در سطح ۵ وسط بازی جای دو دکمه عوض می‌شود و یک نشان این را اعلام می‌کند.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 40,
  metricLabelsFa: {
    rtCongruentMs: 'میانه واکنش وقتی جای دایره با دکمهٔ هم‌رنگ یکی است (میلی‌ثانیه)',
    rtIncongruentMs: 'میانه واکنش وقتی جای دایره مقابل دکمهٔ هم‌رنگ است (میلی‌ثانیه)',
    simonEffectMs: 'کندی اضافه وقتی جای دایره مقابل دکمه است (میلی‌ثانیه)',
    congruencySequenceEffectMs: 'سرعت مرحله، بسته به اینکه مرحلهٔ قبل هم‌جهت بوده یا مقابل (میلی‌ثانیه)',
    congruentTrials: 'مراحل با جای هم‌جهت',
    incongruentTrials: 'مراحل با جای مقابل',
    accuracyCongruent: 'دقت مراحل با جای هم‌جهت (٪)',
    accuracyIncongruent: 'دقت مراحل با جای مقابل (٪)',
    omissionErrors: 'بی‌پاسخی‌ها',
  },
}
