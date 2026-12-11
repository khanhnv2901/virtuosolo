import { Suspense, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useWakeLock } from '../../audio/useWakeLock'
import { Link, useParams } from 'react-router'
import { ExerciseEmbedContext, ToolEmbedContext } from '../../app/embedContext'
import { diagramComponents } from '../../content/violin/diagrams'
import { getExercise, getLesson, nextLesson, previousLesson, type Block, type Lesson } from '../../content/violin'
import { AlertIcon, ArrowLeftIcon, Button, Card, CheckIcon, ChecklistItems, ChevronRightIcon, InfoIcon, Notice, PageHeader, ProgressBar } from '../../design'
import { t } from '../../i18n'
import { isLessonUnlocked, useProgress } from '../../store/progress'
import { usePracticeTimer } from '../../store/usePracticeTimer'
import { QuickSteps } from './QuickSteps'

function BlockView({ block, lessonId, headingId }: { block: Block; lessonId: string; headingId?: string }) {
  const embeds = useContext(ToolEmbedContext)
  const exerciseEmbed = useContext(ExerciseEmbedContext)
  switch (block.type) {
    case 'heading':
      return (
        <h2 id={headingId} tabIndex={-1} className="!mt-10 scroll-mt-20 focus:outline-none lg:scroll-mt-8">
          {block.text}
        </h2>
      )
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
        <figure className="mx-auto max-w-xl rounded-[var(--radius-lg)] border border-line bg-surface p-3 sm:p-5">
          <Diagram />
          <figcaption className="mt-3 text-left text-sm text-ink-soft">{block.caption}</figcaption>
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
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-rosin-ink">{t.learn.toolEmbed}</p>
          <p className="mb-4 mt-1">{block.caption}</p>
          <Suspense fallback={<p>{t.app.loading}</p>}>
            <Tool preset={block.preset} lessonId={lessonId} />
          </Suspense>
        </section>
      )
    }
  }
}

const NO_CHECKS: readonly string[] = []

function SelfCheck({ lesson, id }: { lesson: Lesson; id: string }) {
  const checks = useProgress((s) => s.lessons[lesson.id]?.checks ?? NO_CHECKS)
  const toggle = useProgress((s) => s.toggleCheck)
  const done = lesson.selfCheck.filter((c) => checks.includes(c.id)).length
  return (
    <Card>
      <h2 id={id} tabIndex={-1} className="scroll-mt-20 focus:outline-none lg:scroll-mt-8">
        {t.learn.selfCheck}
      </h2>
      <p className="mt-1 text-ink-soft">{t.learn.selfCheckHint}</p>
      <div className="mt-4">
        <ChecklistItems items={lesson.selfCheck} checked={checks} onToggle={(id) => toggle(lesson.id, id)} />
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="flex-1">
          <ProgressBar value={done} max={lesson.selfCheck.length} label={t.learn.selfCheck} />
        </div>
        <span className="text-sm text-ink-soft">{t.learn.checkedOf(done, lesson.selfCheck.length)}</span>
      </div>
    </Card>
  )
}

/** Thanh tiến độ đọc mảnh (mobile/tablet, trang trí) — cập nhật trực tiếp qua ref, không re-render trang bài học. */
function ReadingProgress({ lessonId }: { lessonId: string }) {
  const barRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = barRef.current
      if (!el) return
      const doc = document.documentElement
      const maxScroll = doc.scrollHeight - window.innerHeight
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0
      el.style.transform = `scaleX(${ratio})`
    }
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }
    raf = window.requestAnimationFrame(update)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [lessonId])

  return (
    <div
      aria-hidden="true"
      data-testid="reading-progress"
      className="pointer-events-none fixed inset-x-0 top-[calc(4rem+env(safe-area-inset-top))] z-20 h-[3px] bg-line/40 md:left-20 md:top-0 lg:hidden short:left-[4.5rem] short:top-0"
    >
      <div ref={barRef} className="h-full origin-left bg-accent will-change-transform" style={{ transform: 'scaleX(0)' }} />
    </div>
  )
}

/**
 * Mục lục dính bên phải (desktop ≥ 1024 px) — tự theo dõi mục đang đọc, tách khỏi state của LessonPage.
 * Nghe `scroll` (passive, gộp theo rAF) chỉ khi ≥ 1024 px: bắt được cuộn chậm, cuộn mượt sau khi bấm mục lục
 * và nhảy thẳng xuống cuối trang. `setActiveId` cùng giá trị không render lại.
 */
function LessonToc({ items }: { items: readonly { id: string; text: string }[] }) {
  const [activeId, setActiveId] = useState('')

  useEffect(() => {
    if (items.length === 0 || typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia('(min-width: 1024px)')
    let raf = 0
    let listening = false

    const pickActive = () => {
      raf = 0
      const first = items[0]
      const last = items[items.length - 1]
      if (!first || !last) return
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      if (maxScroll > 0 && window.scrollY >= maxScroll - 24) {
        setActiveId(last.id)
        return
      }
      let current = first.id
      for (const item of items) {
        const el = document.getElementById(item.id)
        if (el && el.getBoundingClientRect().top <= 160) current = item.id
      }
      setActiveId(current)
    }

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(pickActive)
    }

    const teardown = () => {
      if (raf) window.cancelAnimationFrame(raf)
      raf = 0
      if (listening) {
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', onScroll)
        listening = false
      }
    }

    const setup = () => {
      teardown()
      if (!mq.matches) return
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onScroll, { passive: true })
      listening = true
      onScroll()
    }

    setup()
    mq.addEventListener('change', setup)
    return () => {
      mq.removeEventListener('change', setup)
      teardown()
    }
  }, [items])

  const currentTocId = activeId || items[0]?.id || ''

  function jumpToSection(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
    e.preventDefault()
    const el = document.getElementById(id)
    if (!el) return
    const reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
    el.focus({ preventScroll: true })
    setActiveId(id)
  }

  return (
    <div data-testid="lesson-toc" className="hidden lg:sticky lg:top-8 lg:block lg:self-start">
      <nav aria-label={t.learn.tocTitle} className="border-l border-line pl-3">
        <p className="mb-2 pl-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-faint">{t.learn.tocTitle}</p>
        <ul className="space-y-0.5 text-sm">
          {items.map((item) => {
            const isActive = currentTocId === item.id
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => jumpToSection(e, item.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={[
                    'flex min-h-11 items-center gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 leading-snug no-underline transition-colors',
                    isActive ? 'bg-accent-soft/60 font-semibold text-ink' : 'text-ink-soft hover:bg-surface-2 hover:text-ink',
                  ].join(' ')}
                >
                  <span
                    aria-hidden="true"
                    className={[
                      'h-2 w-2 shrink-0 rounded-full transition-colors',
                      isActive ? 'bg-accent ring-2 ring-accent/30' : 'border border-ink-faint/60 bg-transparent',
                    ].join(' ')}
                  />
                  <span>{item.text}</span>
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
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

  const tocItems = useMemo(() => {
    if (!lesson) return [] as { id: string; text: string }[]
    const headings = lesson.blocks
      .map((b, i) => (b.type === 'heading' ? { id: `sec-${i}`, text: b.text } : null))
      .filter((x): x is { id: string; text: string } => x !== null)
    return [...headings, { id: 'sec-self-check', text: t.learn.selfCheck }]
  }, [lesson])

  const completionRef = useRef<HTMLDivElement>(null)
  const markDoneRef = useRef<HTMLButtonElement>(null)
  const shouldFocusCompletion = useRef(false)
  const shouldFocusMarkDone = useRef(false)
  const completed = !!(lesson && lessonsProgress[lesson.id]?.completedAt)

  useEffect(() => {
    if (completed && shouldFocusCompletion.current) {
      shouldFocusCompletion.current = false
      completionRef.current?.focus()
    } else if (!completed && shouldFocusMarkDone.current) {
      shouldFocusMarkDone.current = false
      markDoneRef.current?.focus()
    }
  }, [completed])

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
      <div className="space-y-6">
        <PageHeader title={`${lesson.id} · ${lesson.title}`} eyebrow={t.learn.stage(lesson.stage)} />
        <Notice
          tone="warn"
          title={t.learn.lockedTitle}
          action={
            prev && (
              <Link to={`/hoc/${prev.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-md)] bg-accent px-5 font-semibold text-accent-ink no-underline hover:bg-accent-hover">
                {t.learn.lockedPrereq(`${prev.id} · ${prev.title}`)}
              </Link>
            )
          }
        >
          {t.learn.lockedBodyA}
          <Link to="/cai-dat" className="font-semibold">
            {t.nav.settings}
          </Link>
          {t.learn.lockedBodyB}
        </Notice>
        <p>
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
  const next = nextLesson(lesson.id)
  const prevLesson = previousLesson(lesson.id)
  const nextOpen = !!next && isLessonUnlocked(next.id, { lessons: lessonsProgress }, unlockAll)

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,54ch)_12rem] lg:justify-between lg:gap-6 xl:grid-cols-[minmax(0,54ch)_13.5rem] xl:gap-8">
      <ReadingProgress lessonId={lesson.id} />

      <article className="mx-auto w-full max-w-[54ch] space-y-6 lg:mx-0">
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

        {lesson.quickSteps && lesson.quickSteps.length > 0 && <QuickSteps steps={lesson.quickSteps} />}

        <div className="space-y-5">
          {lesson.blocks.map((b, i) => (
            <BlockView key={i} block={b} lessonId={lesson.id} headingId={b.type === 'heading' ? `sec-${i}` : undefined} />
          ))}
        </div>

        <SelfCheck lesson={lesson} id="sec-self-check" />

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
              <div
                ref={completionRef}
                tabIndex={-1}
                role="status"
                data-testid="lesson-completed-card"
                className="smooth-panel rounded-[var(--radius-lg)] border-2 border-good bg-good-soft/45 p-5 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[var(--c-focus)]"
              >
                <div className="flex items-start gap-3.5">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-good text-accent-ink" aria-hidden="true">
                    <CheckIcon size={24} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-xl font-semibold leading-snug text-ink">{t.learn.completed}</p>
                    {lesson.goals.length > 0 && (
                      <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-sm text-ink-soft marker:text-good">
                        {lesson.goals.map((g, i) => (
                          <li key={i}>{g}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {next && nextOpen ? (
                    <Link
                      to={`/hoc/${next.id}`}
                      className="inline-flex min-h-12 items-center gap-2 rounded-[var(--radius-md)] bg-accent px-6 text-base font-semibold text-accent-ink no-underline shadow-[0_2px_0_color-mix(in_srgb,var(--c-accent)_60%,black)] hover:bg-accent-hover"
                    >
                      {t.learn.nextLessonCta} <ChevronRightIcon size={20} />
                    </Link>
                  ) : !next ? (
                    <Link
                      to="/hoc"
                      className="inline-flex min-h-12 items-center gap-2 rounded-[var(--radius-md)] bg-accent px-6 text-base font-semibold text-accent-ink no-underline shadow-[0_2px_0_color-mix(in_srgb,var(--c-accent)_60%,black)] hover:bg-accent-hover"
                    >
                      <ArrowLeftIcon size={20} /> {t.learn.backToMap}
                    </Link>
                  ) : null}
                  <Button
                    variant="ghost"
                    onClick={() => {
                      shouldFocusMarkDone.current = true
                      uncomplete(lesson.id)
                    }}
                  >
                    {t.learn.reopen}
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <Button
                  ref={markDoneRef}
                  size="lg"
                  disabled={left > 0}
                  onClick={() => {
                    shouldFocusCompletion.current = true
                    complete(lesson.id)
                  }}
                  icon={<CheckIcon />}
                >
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
        <nav aria-label={t.learn.lessonNav} className="flex flex-wrap items-center justify-between gap-3">
          {prevLesson ? (
            <Link to={`/hoc/${prevLesson.id}`} className="inline-flex min-h-11 items-center gap-1.5 font-semibold no-underline">
              <ArrowLeftIcon size={18} /> {t.learn.prevLessonLink}
            </Link>
          ) : (
            <span />
          )}
          {next && nextOpen && (
            <Link to={`/hoc/${next.id}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-md)] bg-accent px-5 font-semibold text-accent-ink no-underline hover:bg-accent-hover">
              {t.learn.nextLessonLink} <ChevronRightIcon size={18} />
            </Link>
          )}
        </nav>
      </article>

      <LessonToc items={tocItems} />
    </div>
  )
}
