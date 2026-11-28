import type { ExerciseMeta } from '../../../../core/registry/game-registry'

/**
 * متادیتای کامل «یادآوری شنیداری» — موج زبانی. منبع یگانه برای کاتالوگ،
 * رجیستری و فهرست مرجع. id/version/contentVersion باید با engine یکی
 * بماند — نگهبان: registry-invariants.test.ts.
 */
export const AUDIO_RECALL_META_FA: ExerciseMeta = {
  id: 'audio-recall',
  nameFa: 'یادآوری شنیداری',
  descriptionFa:
    'چند واژه را یکی‌یکی بشنو و بعد همان‌ها را به همان ترتیب از بین گزینه‌ها انتخاب کن.',
  domain: 'verbal-auditory',
  exerciseType: 'verbal',
  family: 'auditory-word-span',
  nameEn: 'Audio Recall (Auditory Word Span)',
  keywordsFa: ['دهانه شنیداری', 'یادآوری صوتی', 'حافظه شنیداری'],
  effects: ['verbal-auditory', 'working-memory'],
  version: '1.0.0',
  contentVersion: '2',
  instructionsFa: [
    'چند واژه یکی‌یکی و با فاصله با صدای دستگاه خوانده می‌شود. به ترتیبشان به خاطر بسپار.',
    'وقتی تمام شد، جدولی از واژه‌ها می‌آید. واژه‌هایی را که شنیدی به همان ترتیب انتخاب کن و «تأیید» را بزن.',
    'ترتیب مهم است؛ فقط واژه در جای درست امتیاز دارد.',
    'اگر دستگاه صدای فارسی نداشته باشد، واژه‌ها به‌جای شنیدن یکی‌یکی نوشته می‌شوند. چالش همان است.',
    'در سطح‌های بالاتر واژه‌ها بیشتر و سریع‌تر می‌آیند.',
  ],
  difficultyLevels: [1, 2, 3, 4, 5],
  plannedTrials: 4,
  metricLabelsFa: {
    spanCount: 'تعداد واژه‌ها',
    positionMatchRate: 'واژه‌های درست در جای درست (٪)',
    exactSequences: 'توالی‌های کامل',
  },
}
