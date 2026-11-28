import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «توالی اعداد» — منبع یگانه برای کاتالوگ (catalog.ts)،
 * رجیستری و فهرست مرجع (docs/GAMES-CATALOG.md). id/version/contentVersion
 * باید با engine یکی بماند — نگهبان: registry-invariants.test.ts.
 */
export const NUMBER_SEQUENCE_META_FA: ExerciseMeta = {
  id: 'number-sequence',
  nameFa: 'توالی اعداد',
  descriptionFa:
    'ارقام یکی‌یکی می‌آیند و محو می‌شوند. همان‌ها را به همان ترتیب از چپ به راست بنویس.',
  domain: 'working-memory',
  exerciseType: 'numeric',
  family: 'digit-span',
  nameEn: 'Number Sequence (Digit Span)',
  keywordsFa: ['دهانه ارقام', 'حافظه ارقام', 'بازسازی توالی'],
  effects: ['working-memory'],
  version: '1.0.0',
  contentVersion: '2',
  instructionsFa: [
    'ارقام یکی‌یکی و به ترتیب وسط صفحه می‌آیند و محو می‌شوند.',
    'ترتیبشان را به خاطر بسپار.',
    'وقتی تمام شد، همان‌ها را با صفحه‌کلید به همان ترتیب وارد کن. رقم اول در جای اول می‌نشیند، از چپ به راست.',
    'در سطح‌های بالاتر توالی بلندتر می‌شود و هر رقم کمتر می‌ماند.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 9,
  metricLabelsFa: {
    meanCorrectPositionRate: 'میانگین ارقام درست در جای درست (٪)',
    sequenceLength: 'طول توالی',
  },
}
