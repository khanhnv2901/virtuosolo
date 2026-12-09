import { ToolPageHeader } from '../../design'
import { t } from '../../i18n'
import { usePracticeTimer } from '../../store/usePracticeTimer'
import { Fingerboard } from './Fingerboard'

export default function FingerboardPage() {
  usePracticeTimer()
  return (
    <div>
      <ToolPageHeader title={t.fingerboard.title}>{t.fingerboard.intro}</ToolPageHeader>
      <Fingerboard />
    </div>
  )
}
