import { ToolPageHeader } from '../../design'
import { t } from '../../i18n'
import { usePracticeTimer } from '../../store/usePracticeTimer'
import { Metronome } from './Metronome'

export default function MetronomePage() {
  usePracticeTimer()
  return (
    <div>
      <ToolPageHeader title={t.metronome.title}>{t.metronome.intro}</ToolPageHeader>
      <Metronome />
    </div>
  )
}
