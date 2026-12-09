import { ToolPageHeader } from '../../design'
import { t } from '../../i18n'
import { usePracticeTimer } from '../../store/usePracticeTimer'
import { Drone } from './Drone'

export default function DronePage() {
  usePracticeTimer()
  return (
    <div>
      <ToolPageHeader title={t.drone.title}>{t.drone.intro}</ToolPageHeader>
      <Drone />
    </div>
  )
}
