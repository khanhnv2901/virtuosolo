import { ToolPageHeader } from '../../design'
import { t } from '../../i18n'
import { usePracticeTimer } from '../../store/usePracticeTimer'
import { Mirror } from './Mirror'

export default function MirrorPage() {
  usePracticeTimer()
  return (
    <div>
      <ToolPageHeader title={t.mirror.title}>{t.mirror.intro}</ToolPageHeader>
      <Mirror />
    </div>
  )
}
