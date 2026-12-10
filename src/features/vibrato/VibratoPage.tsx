import { ToolPageHeader } from '../../design'
import { t } from '../../i18n'
import { usePracticeTimer } from '../../store/usePracticeTimer'
import { VibratoMeter } from './VibratoMeter'

export default function VibratoPage() {
  usePracticeTimer()
  return (
    <div>
      <ToolPageHeader title={t.vibrato.title}>{t.vibrato.intro}</ToolPageHeader>
      <VibratoMeter />
    </div>
  )
}
