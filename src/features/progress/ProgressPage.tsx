import { lessons, lessonsOfStage, stages } from '../../content/violin'
import { Card, CheckIcon, ClockIcon, FlameIcon, PageHeader, ProgressBar, Stat } from '../../design'
import { t } from '../../i18n'
import { computeStreak, localDateKey, minutesByDate, totalMinutes, useProgress } from '../../store/progress'
import { usePracticeTimer } from '../../store/usePracticeTimer'

function lastDays(n: number): Date[] {
  const out: Date[] = []
  const now = new Date()
  for (let i = n - 1; i >= 0; i--) out.push(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i))
  return out
}

function formatTotal(minutes: number): { value: string; unit: string } {
  if (minutes < 60) return { value: String(minutes), unit: t.common.minutes }
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return { value: `${h}h${String(m).padStart(2, '0')}`, unit: '' }
}

function WeekChart({ sessions }: { sessions: { date: string; minutes: number }[] }) {
  const byDate = minutesByDate(sessions)
  const days = lastDays(14)
  const values = days.map((d) => byDate.get(localDateKey(d)) ?? 0)
  const max = Math.max(30, ...values)
  const W = 336
  const H = 150
  const bw = W / days.length
  return (
    <svg viewBox={`0 0 ${W} ${H + 26}`} role="img" aria-label={t.progress.chartAria} className="mx-auto w-full max-w-xl">
      <title>{t.progress.chartAria}</title>
      <line x1="0" x2={W} y1={H} y2={H} stroke="var(--c-line)" strokeWidth="1.5" />
      {days.map((d, i) => {
        const v = values[i] as number
        const h = (v / max) * (H - 18)
        const isToday = i === days.length - 1
        return (
          <g key={i}>
            <title>{t.progress.dayMinutes(`${d.getDate()}/${d.getMonth() + 1}`, v)}</title>
            <rect x={i * bw + 4} y={H - h} width={bw - 8} height={Math.max(h, v > 0 ? 3 : 0)} rx="4" fill={v >= 5 ? 'var(--c-accent)' : 'var(--c-accent-soft)'} />
            {v > 0 && (
              <text x={i * bw + bw / 2} y={H - h - 4} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--c-ink-soft)">
                {v}
              </text>
            )}
            <text x={i * bw + bw / 2} y={H + 17} textAnchor="middle" fontSize="10" fontWeight={isToday ? 700 : 400} fill={isToday ? 'var(--c-accent)' : 'var(--c-ink-faint)'}>
              {d.getDate()}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export default function ProgressPage() {
  usePracticeTimer()
  const sessions = useProgress((s) => s.sessions)
  const lessonsProgress = useProgress((s) => s.lessons)
  const total = totalMinutes(sessions)
  const streak = computeStreak(sessions)
  const done = lessons.filter((l) => lessonsProgress[l.id]?.completedAt).length
  const tot = formatTotal(total)

  return (
    <div className="space-y-6">
      <PageHeader title={t.progress.title}>{t.progress.intro}</PageHeader>

      <Card className="grid gap-6 sm:grid-cols-3">
        <Stat value={streak} unit={t.common.days} label={t.progress.streak} icon={<FlameIcon />} />
        <Stat value={tot.value} unit={tot.unit} label={t.progress.totalTime} icon={<ClockIcon />} />
        <Stat value={`${done}/${lessons.length}`} label={t.progress.lessonsDone} icon={<CheckIcon />} />
      </Card>
      <p className="-mt-3 text-sm text-ink-soft">
        {t.progress.streakHint}. {t.progress.timeNote}
      </p>

      <Card>
        <h2>{t.progress.last14}</h2>
        <div className="mt-4">
          <WeekChart sessions={sessions} />
        </div>
        {sessions.length === 0 && <p className="mt-2 text-ink-soft">{t.progress.empty}</p>}
      </Card>

      <Card>
        <h2>{t.progress.perStage}</h2>
        <ul className="mt-4 space-y-4">
          {stages
            .filter((s) => !s.comingSoon)
            .map((s) => {
              const items = lessonsOfStage(s.id)
              const d = items.filter((l) => lessonsProgress[l.id]?.completedAt).length
              return (
                <li key={s.id}>
                  <div className="mb-1 flex justify-between gap-3">
                    <span className="font-semibold">
                      {t.learn.stage(s.id)} · {s.title}
                    </span>
                    <span className="text-ink-soft">{t.learn.lessonsDone(d, items.length)}</span>
                  </div>
                  <ProgressBar value={d} max={items.length} label={t.learn.stage(s.id)} />
                </li>
              )
            })}
        </ul>
      </Card>
    </div>
  )
}
