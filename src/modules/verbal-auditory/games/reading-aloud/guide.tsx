import { GameGuide } from '../../../../components/game/GameGuide'
import type { GuideHandleProps } from '../../../../components/game/GameGuide'
import { GuideDemo, GuideStack } from '../../../../components/game/GuideParts'
import gameStyles from '../../../../components/game/game.module.css'
import { toFaDigits } from '../../../../utils/format'
import styles from './reading-aloud.module.css'

/**
 * راهنمای بصری «بلندخوانی» — متن نمونه با زمان‌سنجِ خودکار، دکمهٔ «خواندم»
 * و سؤال فهم. زمان‌سنج با نمایش متن شروع می‌شود و کاربر فقط پایان خواندن را
 * می‌زند (نشست ۱۷ — دکمهٔ دومِ «آماده‌ام» حذف شد).
 */
const PASSAGE = 'صبح که شد، هوا روشن شد. نیکی پنجره را باز کرد.'
const QUESTION = 'نیکی صبح چه کرد؟'
const CHOICES = ['پنجره را باز کرد', 'بیرون دوید', 'چای نوشید', 'به خواب رفت'] as const

function PassageScene({ seconds, done }: { seconds: number; done: boolean }) {
  return (
    <GuideStack>
      <div className={styles.passageCard}>
        <p className={styles.passageText}>{PASSAGE}</p>
        <p className={styles.passageMeta}>
          {toFaDigits(10)} واژه · {toFaDigits(seconds)} ثانیه
        </p>
      </div>
      <GuideDemo className={styles.primaryButton} picked={done}>
        خواندم — پایان خواندن
      </GuideDemo>
    </GuideStack>
  )
}

export default function ReadingAloudGuide({ onFirstPlaybackEnd }: GuideHandleProps) {
  return (
    <GameGuide
      onFirstPlaybackEnd={onFirstPlaybackEnd}
      steps={[
        {
          caption: 'متن که ظاهر شود زمان‌سنج خودکار شروع می‌شود. همین حالا با صدای بلند بخوان.',
          ms: 3200,
          scene: <PassageScene seconds={1} done={false} />,
        },
        {
          caption: 'وقتی به آخر متن رسیدی، دکمهٔ «خواندم» را بزن.',
          ms: 3000,
          scene: <PassageScene seconds={9} done />,
        },
        {
          caption: 'متن پنهان می‌شود و دو سؤال از همان متن می‌آید. از حفظ پاسخ بده.',
          ms: 4000,
          scene: (
            <div className={styles.questionsArea}>
              <p className={gameStyles.hint}>متن را به یاد بیار و پاسخ بده</p>
              <div className={styles.questionBlock}>
                <p className={styles.questionPrompt}>{QUESTION}</p>
                <div className={styles.choiceGrid}>
                  {CHOICES.map((choice, i) => (
                    <GuideDemo
                      key={choice}
                      className={`${styles.choiceButton} ${i === 0 ? styles.choiceSelected : ''}`}
                    >
                      {choice}
                    </GuideDemo>
                  ))}
                </div>
              </div>
            </div>
          ),
        },
        {
          caption: 'در پایان، سرعت خواندن و دقت فهمت جداگانه گزارش می‌شوند.',
          ms: 2800,
          scene: (
            <GuideStack>
              <div className={gameStyles.resultsGrid} style={{ width: '100%' }}>
                <div className={gameStyles.metricCard}>
                  <div className={gameStyles.metricValue}>{toFaDigits(120)}</div>
                  <div className={gameStyles.metricLabel}>واژه در دقیقه</div>
                </div>
                <div className={gameStyles.metricCard}>
                  <div className={gameStyles.metricValue}>{toFaDigits(100)}٪</div>
                  <div className={gameStyles.metricLabel}>دقت فهم</div>
                </div>
              </div>
            </GuideStack>
          ),
        },
      ]}
    />
  )
}
