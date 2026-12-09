import { PageHeader } from '../../design'
import { t } from '../../i18n'
import { usePracticeTimer } from '../../store/usePracticeTimer'
import { Drone } from './Drone'

export default function DronePage() {
  usePracticeTimer()
  return (
    <div>
      <PageHeader title={t.drone.title}>{t.drone.intro}</PageHeader>
      <Drone />
    </div>
  )
}
