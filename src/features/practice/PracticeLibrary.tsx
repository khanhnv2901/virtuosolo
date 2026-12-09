import { Link } from 'react-router'
import { exercisesOfStage, stages } from '../../content/violin'
import { Card, ChevronRightIcon, PageHeader } from '../../design'
import { t } from '../../i18n'
import { useProgress } from '../../store/progress'

/** `/luyen-tap` — thư viện bài tập theo chặng, kèm kết quả tốt nhất. */
export default function PracticeLibrary() {
  const results = useProgress((s) => s.exercises)
  const groups = stages.map((s) => ({ stage: s, items: exercisesOfStage(s.id) })).filter((g) => g.items.length > 0)

  return (
    <div>
      <PageHeader title={t.practice.libraryTitle}>{t.practice.libraryIntro}</PageHeader>
      <div className="space-y-8">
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
