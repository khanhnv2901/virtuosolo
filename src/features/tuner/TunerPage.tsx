import { usePracticeTimer } from '../../store/usePracticeTimer'
import { Tuner } from './Tuner'

export default function TunerPage() {
  usePracticeTimer()
  return <Tuner pageHeader />
}
