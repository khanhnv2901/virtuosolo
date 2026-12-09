import { Suspense, useContext } from 'react'
import { useWakeLock } from '../../audio/useWakeLock'
import { Link, useParams } from 'react-router'
import { ExerciseEmbedContext, ToolEmbedContext } from '../../app/embedContext'
import { diagramComponents } from '../../content/violin/diagrams'
import { getExercise, getLesson, nextLesson, previousLesson, type Block, type Lesson } from '../../content/violin'
import { AlertIcon, ArrowLeftIcon, Button, Card, CheckIcon, ChevronRightIcon, InfoIcon, LockIcon, Notice, PageHeader, ProgressBar } from '../../design'
import { t } from '../../i18n'
import { isLessonUnlocked, useProgress } from '../../store/progress'
import { usePracticeTimer } from '../../store/usePracticeTimer'

function BlockView({ block }: { block: Block }) {
  const embeds = useContext(ToolEmbedContext)
  const exerciseEmbed = useContext(ExerciseEmbedContext)
  switch (block.type) {
    case 'heading':
      return <h2 className="!mt-10">{block.text}</h2>
    case 'p':
      return <p>{block.text}</p>
    case 'steps':
      return (
        <div>
          {block.title && <h3 className="mb-2">{block.title}</h3>}
          <ol className="space-y-2.5">
            {block.items.map((item, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent-soft font-num text-sm font-semibold text-accent">{i + 1}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      )
    case 'list':
      return (
        <div>
          {block.title && <h3 className="mb-2">{block.title}</h3>}
          <ul className="list-disc space-y-1.5 pl-6 marker:text-rosin-ink">
            {block.items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      )
    case 'warning':
      return (
        <Notice tone="warn" title={block.title}>
          <span className="sr-only">{t.learn.warning}: </span>
          {block.text}
        </Notice>
      )
    case 'tip':
      return (
        <div className="flex gap-3 rounded-[var(--radius-md)] border border-line bg-accent-soft/50 p-4">
          <InfoIcon size={22} className="mt-0.5 shrink-0 text-accent" />
          <div>
            <p className="font-semibold">{block.title ?? t.learn.tip}</p>
            <p>{block.text}</p>
          </div>
        </div>
      )
    case 'diagram': {
      const Diagram = diagramComponents[block.id]
      return (
        <figure className="rounded-[var(--radius-lg)] border border-line bg-surface p-3 sm:p-5">
          <Diagram />
          <figcaption className="mt-3 text-center text-sm text-ink-soft">{block.caption}</figcaption>
        </figure>
      )
    }
    case 'exercise': {
      if (!exerciseEmbed) return null
      const exercise = getExercise(block.exerciseId)
      return (
        <section aria-label={`${t.learn.exerciseEmbed}: ${block.caption}`} className="rounded-[var(--radius-lg)] border-2 border-accent/40 bg-surface-2 p-3 sm:p-6">
          <p className="mb-1 text-sm font-semibold uppercase tracking-[0.12em] text-rosin-ink">{t.learn.exerciseEmbed}</p>
          <p className="font-semibold">{exercise?.title}</p>
          <p className="mb-4 text-ink-soft">{block.caption}</p>
          <Suspense fallback={<p>{t.app.loading}</p>}>
            <exerciseEmbed.Player exerciseId={block.exerciseId} />
          </Suspense>
          <p className="mt-3">
            <Link to={`/luyen-tap/${block.exerciseId}`} className="font-semibold">
              {t.learn.openExercise}
            </Link>
          </p>
        </section>
      )
    }
    case 'tool': {
      const Tool = embeds[block.tool]
      if (!Tool) return null
      return (
        <section aria-label={`${t.learn.toolEmbed}: ${block.caption}`} className="rounded-[var(--radius-lg)] border-2 border-rosin/50 bg-surface-2 p-4 sm:p-6">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-rosin-ink">
            {t.learn.toolEmbed} · {block.caption}
          </p>
          <Suspense fallback={<p>{t.app.loading}</p>}>
            <Tool preset={block.preset} />
          </Suspense>
        </section>
      )
    }
  }
}

const NO_CHECKS: readonly string[] = []

function SelfCheck({ lesson }: { lesson: Lesson }) {
  const checks = useProgress((s) => s.lessons[lesson.id]?.checks ?? NO_CHECKS)
  const toggle = useProgress((s) => s.toggleCheck)
  const done = lesson.selfCheck.filter((c) => checks.includes(c.id)).length
  return (
    <Card>
      <h2>{t.learn.selfCheck}</h2>
      <p className="mt-1 text-ink-soft">{t.learn.selfCheckHint}</p>
      <ul className="mt-4 space-y-1">
        {lesson.selfCheck.map((c) => {
          const checked = checks.includes(c.id)
          return (
            <li key={c.id}>
              <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-[var(--radius-sm)] p-2 hover:bg-surface-2">
                <input type="checkbox" checked={checked} onChange={() => toggle(lesson.id, c.id)} className="peer sr-only" />
                <span
                  aria-hidden="true"
                  className={[
                    'mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md border-2 transition-colors peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--c-focus)]',
                    checked ? 'border-accent bg-accent text-accent-ink' : 'border-ink-faint bg-surface',
                  ].join(' ')}
                >
                  {checked && <CheckIcon size={18} strokeWidth={3} />}
                </span>
                <span className={checked ? 'text-ink-soft line-through decoration-accent/60 decoration-2' : 'text-ink'}>{c.text}</span>
              </label>
            </li>
          )
        })}
      </ul>
      <div className="mt-3 flex items-center gap-3">
        <div className="flex-1">
          <ProgressBar value={done} max={lesson.selfCheck.length} label={t.learn.selfCheck} />
        </div>
        <span className="text-sm text-ink-soft">{t.learn.checkedOf(done, lesson.selfCheck.length)}</span>
      </div>
    </Card>
  )
}

export default function LessonPage() {
  const { lessonId = '' } = useParams()
  usePracticeTimer()
  useWakeLock(true)
  const lesson = getLesson(lessonId)
  const lessonsProgress = useProgress((s) => s.lessons)
  const unlockAll = useProgress((s) => s.unlockAll)
  const complete = useProgress((s) => s.completeLesson)
  const uncomplete = useProgress((s) => s.uncompleteLesson)

  if (!lesson) {
    return (
      <div>
        <PageHeader title={t.learn.notFoundTitle} />
        <Link to="/hoc" className="font-semibold">
          {t.learn.backToMap}
        </Link>
      </div>
    )
  }

  const unlocked = isLessonUnlocked(lesson.id, { lessons: lessonsProgress }, unlockAll)
  if (!unlocked) {
    const prev = previousLesson(lesson.id)
    return (
      <div>
        <PageHeader title={`${lesson.id} · ${lesson.title}`} eyebrow={t.learn.lockedTitle} />
        <Notice tone="warn" title={t.learn.lockedTitle} action={prev && <Link to={`/hoc/${prev.id}`} className="font-semibold">{`${prev.id} · ${prev.title}`}</Link>}>
          <span className="inline-flex items-center gap-2"><LockIcon size={18} />{t.learn.lockedBody}</span>
        </Notice>
        <p className="mt-6">
          <Link to="/hoc" className="font-semibold">
            {t.learn.backToMap}
          </Link>
        </p>
      </div>
    )
  }

  const progress = lessonsProgress[lesson.id]
  const checks = progress?.checks ?? []
  const left = lesson.selfCheck.filter((c) => !checks.includes(c.id)).length
  const completed = !!progress?.completedAt
  const next = nextLesson(lesson.id)

  return (
    <article className="space-y-6">
      <Link to="/hoc" className="inline-flex min-h-11 items-center gap-1.5 font-semibold no-underline">
        <ArrowLeftIcon size={18} /> {t.learn.backToMap}
      </Link>
      <PageHeader title={lesson.title} eyebrow={`${t.learn.stage(lesson.stage)} · ${lesson.id} · ${t.learn.minutesLong(lesson.minutes)}`} />

      <Card className="bg-accent-soft/40">
        <h2>{t.learn.goals}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-6 marker:text-rosin-ink">
          {lesson.goals.map((g, i) => (
            <li key={i}>{g}</li>
          ))}
        </ul>
      </Card>

      <div className="space-y-5">
        {lesson.blocks.map((b, i) => (
          <BlockView key={i} block={b} />
        ))}
      </div>

      <SelfCheck lesson={lesson} />

      <Card>
        <h2>{t.learn.practice}</h2>
        <p className="mt-2">{lesson.practice.text}</p>
        <p className="mt-1 text-sm text-ink-soft">{t.learn.minutesLong(lesson.practice.minutes)}</p>
      </Card>

      <Card>
        <h2>{t.learn.passCriteria}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-6 marker:text-rosin-ink">
          {lesson.passCriteria.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
        <div className="mt-5">
          {completed ? (
            <div className="space-y-3">
              <Notice tone="good" role="status" title={t.learn.completed} />
              <div className="flex flex-wrap gap-3">
                {next && (
                  <Link to={`/hoc/${next.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-md)] bg-accent px-5 font-semibold text-accent-ink no-underline">
                    {t.learn.nextLesson}: {next.id} <ChevronRightIcon size={18} />
                  </Link>
                )}
                <Button variant="ghost" onClick={() => uncomplete(lesson.id)}>
                  {t.learn.reopen}
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <Button size="lg" disabled={left > 0} onClick={() => complete(lesson.id)} icon={<CheckIcon />}>
                {t.learn.markDone}
              </Button>
              {left > 0 && (
                <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-soft">
                  <AlertIcon size={16} /> {t.learn.markDoneNeedChecks(left)}
                </p>
              )}
            </div>
          )}
        </div>
      </Card>
    </article>
  )
}
