import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «دنبال‌کردن اشیا» — منبع یگانه برای کاتالوگ، رجیستری و
 * فهرست مرجع. id/version/contentVersion باید با engine یکی بماند —
 * نگهبان: registry-invariants.test.ts.
 */
export const OBJECT_TRACKING_META_FA: ExerciseMeta = {
  id: 'object-tracking',
  nameFa: 'دنبال‌کردن اشیا',
  domain: 'visual-spatial',
  exerciseType: 'visual',
  family: 'mot',
  nameEn: 'Multiple Object Tracking (MOT)',
  keywordsFa: ['ردیابی اشیا', 'MOT', 'دنبال کردن توپ'],
  effects: ['visual-spatial', 'attention-control'],
  version: '1.0.0',
  contentVersion: '2',
  descriptionFa:
    'چند دایره چند لحظه روشن می‌شوند. وقتی همه شروع به حرکت کردند، همان‌ها را با چشم دنبال کن و در پایان بگو کدام‌ها بودند.',
  instructionsFa: [
    'چند دایره می‌بینی. چند تاشان چند لحظه روشن می‌شوند؛ همان‌ها هدف‌اند.',
    'بعد همهٔ دایره‌ها یکسان به حرکت درمی‌آیند و از دیواره‌ها برمی‌گردند. با چشم فقط هدف‌ها را دنبال کن.',
    'در پایان، دایره‌ها ثابت می‌شوند و شماره می‌گیرند. شمارهٔ هدف‌هایی را که به خاطر داری با دکمه‌های پایین انتخاب کن.',
    'وقتی به تعداد لازم انتخاب کردی، «تأیید» را بزن. پیش از تأیید می‌توانی انتخابی را برگردانی.',
    'در سطح‌های بالاتر دایره‌ها بیشتر و حرکت تندتر و طولانی‌تر می‌شود.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 6,
  metricLabelsFa: {
    targetOverlapRate: 'میانگین هدف‌های درست (٪)',
    objectCount: 'تعداد اشیا',
    targetCount: 'تعداد اهداف',
  },
}
