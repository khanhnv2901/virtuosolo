import { ToolBackLink } from '../../design'
import { usePracticeTimer } from '../../store/usePracticeTimer'
import { Tuner } from './Tuner'

export default function TunerPage() {
  usePracticeTimer()
  return (
    <div>
      <ToolBackLink />
      <Tuner pageHeader />
    </div>
  )
}
