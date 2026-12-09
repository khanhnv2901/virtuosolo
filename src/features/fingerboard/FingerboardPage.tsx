import { PageHeader } from '../../design'
import { t } from '../../i18n'
import { usePracticeTimer } from '../../store/usePracticeTimer'
import { Fingerboard } from './Fingerboard'

export default function FingerboardPage() {
  usePracticeTimer()
  return (
    <div>
      <PageHeader title={t.fingerboard.title}>{t.fingerboard.intro}</PageHeader>
      <Fingerboard />
    </div>
  )
}
