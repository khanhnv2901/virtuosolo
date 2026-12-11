import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button, Card, CheckIcon, ChevronRightIcon, ClockIcon, InfoIcon, Notice, PlayIcon } from '../../design'
import { getStages, type StageId } from '../../content/violin'
import { t } from '../../i18n'
import { localDateKey, minutesByDate, NOTE_MAX, useProgress, type LogItem } from '../../store/progress'
import { buildSession, type SessionStep } from '../../store/session'
import { sessionFor, useTodaySession } from '../../store/todaySession'

const hrefFor = (step: SessionStep) => `${step.href}?buoi=${encodeURIComponent(step.id)}`

function logKind(step: SessionStep): LogItem['kind'] {
  return step.kind === 'tool' ? 'tool' : step.kind === 'exercise' ? 'exercise' : 'lesson'
}

/** Phụ đề buổi tập nền tảng khớp các bước thật có trong buổi (SPEC §14.5.2). */
function foundationParts(steps: readonly SessionStep[]): ('tune' | 'lesson' | 'review')[] {
  return steps.map((s) => (s.kind === 'tool' ? 'tune' : s.kind === 'review' ? 'review' : 'lesson'))
}

/** Màn "Hôm nay": buổi tập dựng sẵn → các bước → thả lỏng giữa các khối → cảm nhận + ghi chú → nhật ký. */
export function TodaySession() {
  const navigate = useNavigate()
  const lessons = useProgress((s) => s.lessons)
  const exercises = useProgress((s) => s.exercises)
  const unlockAll = useProgress((s) => s.unlockAll)
  const startStage = useProgress((s) => s.settings.startStage)
  const sessions = useProgress((s) => s.sessions)
  const sessionMinutes = useProgress((s) => s.settings.sessionMinutes)
  const addLogEntry = useProgress((s) => s.addLogEntry)
  const updateSettings = useProgress((s) => s.updateSettings)
  const stored = useTodaySession()
  const [finishing, setFinishing] = useState(false)
  const [feel, setFeel] = useState<1 | 2 | 3 | undefined>(undefined)
  const [note, setNote] = useState('')

  const todayKey = localDateKey(new Date())
  const todayMinutes = minutesByDate(sessions).get(todayKey) ?? 0
  const active = sessionFor(stored, todayKey)
  const preview = useMemo(() => buildSession({ lessons, exercises, startStage: unlockAll ? startStage : null }, todayKey, sessionMinutes), [lessons, exercises, unlockAll, startStage, todayKey, sessionMinutes])
  const plan = active ?? preview
  const resolved = (id: string) => id in stored.done || stored.skipped.includes(id)
  const allResolved = !!active && plan.steps.every((s) => resolved(s.id))
  const doneCount = plan.steps.filter((s) => s.id in stored.done).length

  function start() {
    stored.start(preview, todayMinutes)
    const first = preview.steps[0]
    if (first) void navigate(hrefFor(first))
  }

  function save() {
    if (!active) return
    const items: LogItem[] = plan.steps
      .filter((s) => s.id in stored.done)
      .map((s) => {
        const item: LogItem = { kind: logKind(s), ref: s.ref }
        const accuracy = stored.done[s.id]?.accuracy
        if (accuracy !== undefined) item.accuracy = accuracy
        return item
      })
    addLogEntry({ date: todayKey, minutes: Math.max(0, todayMinutes - stored.baseMinutes), items, ...(feel ? { feel } : {}), ...(note.trim() ? { note } : {}) })
    stored.markFinished()
    setFinishing(false)
  }

  const title = (
    <div className="flex items-start gap-3">
      <span className="mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-rosin-soft text-rosin-ink">
        <ClockIcon />
      </span>
      <div>
        <h2>{t.today.sessionTitle}</h2>
        <p className="text-ink-soft">{t.today.sessionIntro(plan.minutes)}</p>
        <p className="text-sm text-ink-soft">{plan.phase === 'foundation' ? t.today.phaseFoundation(foundationParts(plan.steps).map((p) => t.today.foundationParts[p])) : t.today.phasePractice}</p>
      </div>
    </div>
  )

  // Đã mở khoá hết nhưng chưa học bài nào trong app: hỏi một lần "Bạn đang ở chặng nào?" (SPEC §10.7).
  if (unlockAll && startStage === null && !active) {
    return (
      <Card className="space-y-4" data-testid="stage-question">
        <div>
          <h2>{t.today.stageQuestionTitle}</h2>
          <p className="text-ink-soft">{t.today.stageQuestionBody}</p>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {getStages()
            .filter((s) => !s.comingSoon)
            .map((s) => (
              <li key={s.id}>
                <Button variant="secondary" className="w-full justify-start text-left" onClick={() => updateSettings({ startStage: s.id as StageId })} data-testid={`stage-choice-${s.id}`}>
                  {s.id === 0 ? `${t.today.stageQuestionBeginner} — ${t.today.stageQuestionOption(s.id, s.title)}` : t.today.stageQuestionOption(s.id, s.title)}
                </Button>
              </li>
            ))}
        </ul>
      </Card>
    )
  }

  // Đã ghi nhật ký hôm nay.
  if (active && stored.finished) {
    return (
      <Card className="space-y-3 border-good bg-good-soft/40" data-testid="today-finished">
        {title}
        <Notice tone="good" role="status" title={t.today.saved}>
          {t.today.savedSummary(Math.max(0, todayMinutes - stored.baseMinutes), doneCount)}
        </Notice>
        <p className="text-ink-soft">{t.today.againTomorrow}</p>
        <Link to="/tien-do" className="font-semibold">
          {t.nav.progress}
        </Link>
      </Card>
    )
  }

  return (
    <Card className="space-y-4" data-testid="today-session">
      {title}
      {unlockAll && startStage !== null && (
        <p className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
          {t.today.stageQuestionCurrent(startStage)}
          {!active && (
            <Button variant="ghost" onClick={() => updateSettings({ startStage: null })}>
              {t.today.stageQuestionChange}
            </Button>
          )}
        </p>
      )}
      <ol className="space-y-2">
        {plan.steps.map((step, i) => {
          const isDone = step.id in stored.done
          const isSkipped = stored.skipped.includes(step.id)
          const prev = plan.steps[i - 1]
          const newBlock = prev && prev.block !== step.block
          const accuracy = stored.done[step.id]?.accuracy
          return (
            <li key={step.id}>
              {newBlock && active && (
                <div className="mb-2 flex items-start gap-2 rounded-[var(--radius-md)] bg-surface-2 p-3 text-sm">
                  <InfoIcon size={18} className="mt-0.5 shrink-0 text-ink-soft" />
                  <p>
                    <strong>{t.today.relaxTitle}.</strong> {t.today.relax[i % t.today.relax.length]}
                  </p>
                </div>
              )}
              {(!prev || newBlock) && <p className="mb-1 text-sm font-semibold uppercase tracking-[0.12em] text-rosin-ink">{plan.phase === 'foundation' && step.kind === 'lesson' ? t.today.blocks.lesson : t.today.blocks[step.block]}</p>}
              <div className={['flex min-h-16 items-center gap-3 rounded-[var(--radius-md)] border p-3', isDone ? 'border-good bg-good-soft/40' : 'border-line bg-surface'].join(' ')}>
                <span
                  aria-hidden="true"
                  className={['grid h-9 w-9 shrink-0 place-items-center rounded-full font-num text-lg', isDone ? 'bg-good text-accent-ink' : 'bg-accent-soft text-accent'].join(' ')}
                >
                  {isDone ? <CheckIcon size={20} /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  {step.reviewBox !== undefined && (
                    <span className="mb-1 inline-block rounded-full bg-rosin-soft px-2.5 py-0.5 text-sm font-semibold text-rosin-ink" data-testid="review-badge">
                      {t.today.reviewLabel(step.reviewBox)}
                    </span>
                  )}
                  <span className={['block font-semibold leading-snug', isSkipped ? 'text-ink-soft line-through' : ''].join(' ')}>{step.title}</span>
                  <span className="block text-sm text-ink-soft">
                    {t.today.stepMinutes(step.minutes)}
                    {isDone && ` · ${t.today.done}`}
                    {isDone && accuracy !== undefined && ` · ${Math.round(accuracy * 100)}%`}
                    {isSkipped && ` · ${t.today.skipped}`}
                  </span>
                </span>
                {active && !isDone && (
                  <span className="flex shrink-0 flex-wrap items-center justify-end gap-1">
                    <Link
                      to={hrefFor(step)}
                      className="inline-flex min-h-11 items-center gap-1 rounded-[var(--radius-md)] bg-accent px-4 font-semibold text-accent-ink no-underline hover:bg-accent-hover"
                    >
                      {t.today.open}
                      <ChevronRightIcon size={16} />
                    </Link>
                    {!isSkipped && (
                      <Button variant="ghost" onClick={() => stored.skipStep(step.id)}>
                        {t.today.skip}
                      </Button>
                    )}
                  </span>
                )}
              </div>
            </li>
          )
        })}
      </ol>

      {!active && (
        <Button size="lg" onClick={start} icon={<PlayIcon />}>
          {t.today.start}
        </Button>
      )}

      {active && !finishing && (
        <div className="flex flex-wrap gap-3">
          <Button variant={allResolved ? 'primary' : 'secondary'} onClick={() => setFinishing(true)}>
            {allResolved ? t.today.finish : t.today.finishEarly}
          </Button>
        </div>
      )}

      {active && finishing && (
        <div className="space-y-4 rounded-[var(--radius-md)] border border-line bg-surface-2 p-4">
          <h3>{t.today.finishTitle}</h3>
          <fieldset>
            <legend className="mb-2 font-medium">{t.today.feelLabel}</legend>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t.today.feelLabel}>
              {([1, 2, 3] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={feel === n}
                  onClick={() => setFeel(n)}
                  className={['min-h-11 min-w-20 rounded-[var(--radius-md)] border-2 px-4 font-semibold', feel === n ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface text-ink hover:border-accent'].join(' ')}
                >
                  {t.today.feel[n]}
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="session-note" className="font-medium">
              {t.today.noteLabel}
            </label>
            <textarea
              id="session-note"
              value={note}
              maxLength={NOTE_MAX}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.today.notePlaceholder}
              rows={3}
              className="mt-1 w-full rounded-[var(--radius-md)] border border-line bg-surface p-3 text-ink"
            />
            <p className="text-sm text-ink-soft">{t.today.noteCount(note.length, NOTE_MAX)}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={save}>{t.today.save}</Button>
            <Button variant="ghost" onClick={() => setFinishing(false)}>
              {t.common.cancel}
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}
