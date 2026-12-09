import { PageHeader } from '../../design'
import { t } from '../../i18n'
import { usePracticeTimer } from '../../store/usePracticeTimer'
import { Tuner } from './Tuner'

export default function TunerPage() {
  usePracticeTimer()
  return (
    <div>
      <PageHeader title={t.tuner.title}>{t.tuner.intro}</PageHeader>
      <Tuner />
    </div>
  )
}
