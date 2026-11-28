import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «دهانهٔ جاری» — موج نهم؛ سنجش به‌روزرسانی خالص. منبع یگانه
 * برای کاتالوگ، رجیستری و فهرست مرجع. id/version/contentVersion باید با
 * engine یکی بماند — نگهبان: registry-invariants.test.ts.
 */
export const RUNNING_SPAN_META_FA: ExerciseMeta = {
  id: 'running-span',
  nameFa: 'دهانهٔ جاری',
  descriptionFa:
    'ارقام سریع می‌گذرند و نمی‌دانی کی تمام می‌شوند. همان لحظه که ایستادند، چند رقم آخر را به ترتیب بنویس.',
  domain: 'working-memory',
  exerciseType: 'numeric',
  family: 'running-span',
  nameEn: 'Running Span',
  keywordsFa: ['به روزرسانی', 'ارقام آخر', 'پایان پیش بینی ناپذیر'],
  effects: ['working-memory'],
  version: '1.0.0',
  contentVersion: '2',
  instructionsFa: [
    'ارقام یکی‌یکی و سریع می‌آیند.',
    'نمی‌گویند چند تا هستند. پس همیشه آخرین ارقام را تازه در ذهن نگه دار.',
    'همان لحظه که ایستادند، سه رقم آخر را به همان ترتیب وارد کن و «تأیید» را بزن. در سطح‌های بالاتر تعداد رقم‌های آخر بیشتر می‌شود.',
    'از اول شمردن کمکی نمی‌کند؛ باید آخرین‌ها را مدام به‌روز نگه داری.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 5,
  metricLabelsFa: {
    lastNInOrderRate: 'میانگین ارقام درست در جای درست از دنبالهٔ انتظار (٪)',
    partialCreditScore: 'ارقام درست در جای درست (٪)',
    itemErrors: 'ارقامی که در آخرین‌ها نبودند',
    orderErrors: 'خطای ترتیب (رقم درست در جای غلط)',
    primacyIntrusionRate: 'ارقام بخش اول جریان به‌جای آخرین‌ها (٪)',
    recallDepth: 'عمق یادآوری',
  },
}
