import { Link, useParams } from 'react-router'
import { useWakeLock } from '../../audio/useWakeLock'
import { getExercise } from '../../content/violin'
import { ArrowLeftIcon, PageHeader } from '../../design'
import { t } from '../../i18n'
import { usePracticeTimer } from '../../store/usePracticeTimer'
import { ExercisePlayer } from './ExercisePlayer'

/** `/luyen-tap/:exerciseId` — trình chơi bài tập toàn trang. */
export default function PracticePage() {
  const { exerciseId = '' } = useParams()
  usePracticeTimer()
  useWakeLock(true)
  const exercise = getExercise(exerciseId)

  if (!exercise) {
    return (
      <div>
        <PageHeader title={t.practice.notFoundTitle} />
        <Link to="/luyen-tap" className="font-semibold">
          {t.practice.backToLibrary}
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Link to="/luyen-tap" className="inline-flex min-h-11 items-center gap-1.5 font-semibold no-underline">
        <ArrowLeftIcon size={18} /> {t.practice.backToLibrary}
      </Link>
      <PageHeader title={exercise.title} eyebrow={t.practice.kinds[exercise.kind]}>
        {exercise.origin}
      </PageHeader>
      <ExercisePlayer key={exercise.id} exercise={exercise} />
    </div>
  )
}
