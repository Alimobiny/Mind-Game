import { e2e } from '../../../../utils/e2e'
import { getSharedSpeech } from '../../../verbal-auditory/audio/speech'
import { useLetterVoiceTier } from '../../../verbal-auditory/audio/useLetterVoiceTier'
import { GameGuide } from '../../../../components/game/GameGuide'
import type { GuideHandleProps } from '../../../../components/game/GameGuide'
import { dualGuideSteps } from './guide'
import guideStyles from './guide.module.css'

/**
 * راهنمای گونهٔ شنیداری — همان قدم‌های دوگانه با جریان صدا، به‌اضافهٔ
 * اعلام شفافِ وضعیت صدای دستگاه. کاربر بدون این اعلام نمی‌فهمید چرا صدایی
 * نمی‌شنود (نشست ۱۷: دستگاه بدون صدای فارسی، بازی بی‌هشدار بی‌صدا می‌شد).
 */
const TIER_NOTICE: Readonly<Record<'persian' | 'latin' | 'none', string>> = {
  persian: 'این دستگاه صدای فارسی دارد؛ حرف‌ها با صدای فارسی پخش می‌شوند.',
  latin: 'این دستگاه صدای فارسی ندارد؛ حرف‌ها با صدای انگلیسی خوانده می‌شوند. فقط صداها را با هم مقایسه کن.',
  none: 'این دستگاه هیچ صدای گفتاری ندارد؛ حرف‌ها به‌جای شنیدن نمایش داده می‌شوند.',
}

function VoiceNotice() {
  const { tier, voicesReady } = useLetterVoiceTier(getSharedSpeech())
  return (
    <p
      className={guideStyles.voiceNote}
      data-testid="speech-notice"
      data-tier={e2e(voicesReady ? tier : 'pending')}
    >
      {voicesReady ? TIER_NOTICE[tier] : 'در حال بررسی صداهای دستگاه…'}
    </p>
  )
}

export default function DualNBackAuditoryGuide({ onFirstPlaybackEnd }: GuideHandleProps) {
  return (
    <>
      <VoiceNotice />
      <GameGuide steps={dualGuideSteps(true)} onFirstPlaybackEnd={onFirstPlaybackEnd} />
    </>
  )
}
