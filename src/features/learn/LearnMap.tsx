import { Link } from 'react-router'
import { Card, CheckIcon, ChevronRightIcon, LockIcon, PageHeader, ProgressBar } from '../../design'
import { t } from '../../i18n'
import { getStages, lessonsOfStage } from '../../content/violin'
import { currentLessonId, isLessonUnlocked, useProgress } from '../../store/progress'

export default function LearnMap() {
  const lessonsProgress = useProgress((s) => s.lessons)
  const unlockAll = useProgress((s) => s.unlockAll)
  const progress = { lessons: lessonsProgress }
  const current = currentLessonId(progress)

  return (
    <div>
      <PageHeader title={t.learn.title}>{t.learn.intro}</PageHeader>
      <p className="-mt-2 mb-6">
        <Link to="/luyen-tap" className="inline-flex min-h-11 items-center gap-1 font-semibold">
          {t.learn.practiceLibrary} <ChevronRightIcon size={18} />
        </Link>
      </p>
      <ol className="space-y-8">
        {getStages().map((stage) => {
          const items = lessonsOfStage(stage.id)
          const done = items.filter((l) => lessonsProgress[l.id]?.completedAt).length
          return (
            <li key={stage.id}>
              <div className="mb-3 flex items-center gap-3">
                <span className="w-9 shrink-0 text-center font-num text-4xl leading-none text-rosin-ink" aria-hidden="true">
                  {stage.id}
                </span>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.14em] text-ink-faint">{t.learn.stage(stage.id)}</p>
                  <h2>{stage.title}</h2>
                </div>
              </div>
              <p className="mb-3 text-ink-soft">{stage.summary}</p>

              {stage.comingSoon ? (
                <Card className="border-dashed bg-surface-2">
                  <p className="font-semibold">{t.learn.comingSoon}</p>
                  <p className="text-ink-soft">{t.learn.comingSoonBody}</p>
                </Card>
              ) : (
                <>
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex-1">
                      <ProgressBar value={done} max={items.length} label={`${t.learn.stage(stage.id)}: ${t.learn.lessonsDone(done, items.length)}`} />
                    </div>
                    <span className="text-sm text-ink-soft">{t.learn.lessonsDone(done, items.length)}</span>
                  </div>
                  <ul className="space-y-2.5">
                    {items.map((l) => {
                      const completed = !!lessonsProgress[l.id]?.completedAt
                      const unlocked = isLessonUnlocked(l.id, progress, unlockAll)
                      const isCurrent = current === l.id
                      const inner = (
                        <>
                          <span
                            className={[
                              'grid h-11 w-11 shrink-0 place-items-center rounded-full font-num text-lg',
                              completed ? 'bg-good text-accent-ink' : unlocked ? 'bg-accent-soft text-accent' : 'bg-surface-2 text-ink-faint',
                            ].join(' ')}
                          >
                            {completed ? <CheckIcon size={22} /> : unlocked ? l.id : <LockIcon size={20} />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold leading-snug">
                              {l.id} · {l.title}
                            </span>
                            <span className="block text-sm text-ink-soft">
                              {t.learn.minutesLong(l.minutes)}
                              {isCurrent && <strong className="ml-2 rounded-full bg-rosin-soft px-2 py-0.5 text-rosin-ink">{t.learn.goToCurrent}</strong>}
                              {!unlocked && ` · ${t.common.locked}`}
                            </span>
                          </span>
                          {unlocked ? <ChevronRightIcon className="shrink-0 text-ink-faint" /> : null}
                        </>
                      )
                      const base = 'flex min-h-16 items-center gap-3.5 rounded-[var(--radius-md)] border p-3 no-underline'
                      return (
                        <li key={l.id}>
                          {/* Bài chưa mở vẫn dẫn tới trang bài để giải thích vì sao khoá. */}
                          <Link to={`/hoc/${l.id}`} className={`${base} ${unlocked ? 'border-line bg-surface text-ink hover:border-accent' : 'border-dashed border-line bg-transparent text-ink-soft'} ${isCurrent ? 'border-rosin ring-2 ring-rosin/40' : ''}`}>
                            {inner}
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
