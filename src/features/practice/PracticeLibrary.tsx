import { useState } from 'react'
import { Link } from 'react-router'
import { exercisesOfStage, getExercises, getStages } from '../../content/violin'
import { Card, ChevronRightIcon, PageHeader, Segmented } from '../../design'
import type { ExerciseKind } from '../../music/exercise'
import { t } from '../../i18n'
import { localDateKey, useProgress } from '../../store/progress'
import { reviewCandidate } from '../../store/session'

const KIND_ORDER: readonly ExerciseKind[] = ['open', 'pattern', 'scale', 'arpeggio', 'song']

/** `/luyen-tap` — thư viện bài tập theo chặng, kèm kết quả tốt nhất. */
export default function PracticeLibrary() {
  const results = useProgress((s) => s.exercises)
  const lessons = useProgress((s) => s.lessons)
  const unlockAll = useProgress((s) => s.unlockAll)
  const startStage = useProgress((s) => s.settings.startStage)
  const today = localDateKey(new Date())
  // Cùng đầu vào và cùng bộ lọc với bước ôn của buổi tập (`pickReview`): nhãn chỉ hiện ở bài có thể được ôn.
  const reviewInput = { lessons, exercises: results, startStage: unlockAll ? startStage : null }
  const [kind, setKind] = useState<ExerciseKind | 'all'>('all')
  const kinds = KIND_ORDER.filter((k) => getExercises().some((e) => e.kind === k))
  const groups = getStages()
    .map((s) => ({ stage: s, items: exercisesOfStage(s.id).filter((e) => kind === 'all' || e.kind === kind) }))
    .filter((g) => g.items.length > 0)

  return (
    <div>
      <PageHeader title={t.practice.libraryTitle}>{t.practice.libraryIntro}</PageHeader>
      <Segmented<ExerciseKind | 'all'>
        className="mb-6"
        label={t.practice.kindFilterLabel}
        value={kind}
        onChange={setKind}
        options={[{ value: 'all', label: t.practice.kindAll }, ...kinds.map((k) => ({ value: k, label: t.practice.kinds[k] }))]}
      />
      <div className="space-y-8">
        {groups.length === 0 && <p className="text-ink-soft">{t.practice.kindEmpty}</p>}
        {groups.map(({ stage, items }) => (
          <section key={stage.id} aria-labelledby={`stage-${stage.id}`}>
            <h2 id={`stage-${stage.id}`} className="mb-3">
              {t.learn.stage(stage.id)} · {stage.title}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {items.map((ex) => {
                const r = results[ex.id]
                return (
                  <li key={ex.id}>
                    <Link
                      to={`/luyen-tap/${ex.id}`}
                      className="card-shadow flex min-h-20 items-center gap-3 rounded-[var(--radius-lg)] border border-line bg-surface p-4 text-ink no-underline transition-colors hover:border-accent"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-rosin-ink">{t.practice.kinds[ex.kind]}</span>
                        <span className="block font-semibold leading-snug">{ex.title}</span>
                        {reviewCandidate(reviewInput, ex, today) && (
                          <span className="mt-1 inline-block rounded-full bg-rosin-soft px-2.5 py-0.5 text-sm font-semibold text-rosin-ink" data-testid="due-badge">
                            {t.practice.dueForReview}
                          </span>
                        )}
                        {ex.origin && <span className="block text-sm text-ink-soft">{ex.origin}</span>}
                        <span className="mt-1 block text-sm text-ink-soft">
                          {r ? `${t.practice.bestResult(Math.round(r.best.accuracy * 100), r.best.bpm)} · ${t.practice.runs(r.runs)}` : t.practice.notPlayed}
                        </span>
                      </span>
                      <ChevronRightIcon className="shrink-0 text-ink-faint" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
      <Card className="mt-8 bg-surface-2 text-sm text-ink-soft">{t.mic.privacy}</Card>
    </div>
  )
}
