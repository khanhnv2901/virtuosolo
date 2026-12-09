import { PageHeader } from '../../design'
import { t } from '../../i18n'
import { usePracticeTimer } from '../../store/usePracticeTimer'
import { Metronome } from './Metronome'

export default function MetronomePage() {
  usePracticeTimer()
  return (
    <div>
      <PageHeader title={t.metronome.title}>{t.metronome.intro}</PageHeader>
      <Metronome />
    </div>
  )
}
