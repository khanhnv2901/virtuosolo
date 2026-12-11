import { useState } from 'react'
import { Link } from 'react-router'
import { getExercise, getLesson, getLessons, getStages, lessonsOfStage } from '../../content/violin'
import { Card, CheckIcon, ClockIcon, FlameIcon, PageHeader, ProgressBar, Stat, TendencyList, useMedia } from '../../design'
import { monthLabelIndexes } from './chart'
import { t } from '../../i18n'
import { describeTendency, topTendencies } from '../../store/tendency'
import { STREAK_MIN_MINUTES, computeStreak, localDateKey, minutesByDate, totalMinutes, useProgress, type ExerciseProgress, type LogEntry } from '../../store/progress'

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
  const max = Math.max(10, ...values)
  // Trên màn rộng biểu đồ dùng hết bề rộng thẻ: vẽ rộng hơn thay vì phóng to chữ.
  const wide = useMedia('(min-width: 768px)')
  const W = wide ? 640 : 336
  const monthLabels = new Set(monthLabelIndexes(days))
  const H = 104
  const bw = W / days.length
  const yOf = (v: number) => H - (v / max) * (H - 16)
  return (
    <svg viewBox={`0 0 ${W} ${H + 34}`} role="img" aria-label={t.progress.chartAria} className={wide ? 'w-full' : 'mx-auto w-full max-w-xl'}>
      <title>{t.progress.chartAria}</title>
      <line x1="0" x2={W} y1={H} y2={H} stroke="var(--c-line)" strokeWidth="1.5" />
      <line x1="0" x2={W} y1={yOf(STREAK_MIN_MINUTES)} y2={yOf(STREAK_MIN_MINUTES)} stroke="var(--c-ink-faint)" strokeWidth="1" strokeDasharray="5 4" />
      {days.map((d, i) => {
        const v = values[i] as number
        const h = H - yOf(v)
        const isToday = i === days.length - 1
        const monthStart = monthLabels.has(i)
        return (
          <g key={i}>
            <title>{t.progress.dayMinutes(`${d.getDate()}/${d.getMonth() + 1}`, v)}</title>
            <rect x={i * bw + 4} y={H - h} width={bw - 8} height={Math.max(h, v > 0 ? 3 : 0)} rx="4" fill={v >= STREAK_MIN_MINUTES ? 'var(--c-accent)' : 'var(--c-accent-soft)'} />
            {v > 0 && (
              <text x={i * bw + bw / 2} y={H - h - 4} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--c-ink-soft)">
                {v}
              </text>
            )}
            <text x={i * bw + bw / 2} y={H + 16} textAnchor="middle" fontSize="11" fontWeight={isToday ? 700 : 400} fill={isToday ? 'var(--c-accent)' : 'var(--c-ink-soft)'}>
              {d.getDate()}
            </text>
            {monthStart && (
              <text x={i === 0 ? i * bw + 4 : i * bw + bw / 2} y={H + 30} textAnchor={i === 0 ? 'start' : 'middle'} fontSize="11" fontWeight="600" fill="var(--c-ink-soft)">
                {t.progress.monthMark(d.getMonth() + 1)}
              </text>
            )}
          </g>
        )
      })}
      {/* Vẽ SAU các cột, kèm viền nền thẻ, để cột "hôm nay" không che nhãn */}
      <text x={W} y={yOf(STREAK_MIN_MINUTES) - 3} textAnchor="end" fontSize="11" fill="var(--c-ink-soft)" stroke="var(--c-surface)" strokeWidth="3" paintOrder="stroke">
        {t.progress.refLine(STREAK_MIN_MINUTES)}
      </text>
    </svg>
  )
}

const LOG_PAGE = 10

function refTitle(item: LogEntry['items'][number]): string {
  if (item.kind === 'exercise') return getExercise(item.ref)?.title ?? item.ref
  if (item.kind === 'lesson') {
    const l = getLesson(item.ref)
    return l ? `${l.id} · ${l.title}` : item.ref
  }
  return item.ref === 'tuner' ? t.tools.tuner : item.ref
}

function formatDate(key: string): string {
  const [y, m, d] = key.split('-')
  return `${d}/${m}/${y}`
}

/** Nhật ký buổi tập: mới nhất ở trên. */
function PracticeLog({ log }: { log: readonly LogEntry[] }) {
  const [shown, setShown] = useState(LOG_PAGE)
  const entries = [...log].reverse()
  return (
    <Card>
      <h2>{t.progress.logTitle}</h2>
      {entries.length === 0 ? (
        <p className="mt-2 text-ink-soft">{t.progress.logEmpty}</p>
      ) : (
        <>
          <ul className="mt-4 space-y-4">
            {entries.slice(0, shown).map((e, i) => (
              <li key={`${e.date}-${i}`} className="border-l-4 border-accent-soft pl-4">
                <p className="font-semibold">
                  {t.progress.logEntry(formatDate(e.date), e.minutes)}
                  {e.feel && <span className="ml-2 font-normal text-ink-soft">· {t.progress.logFeel(t.today.feel[e.feel])}</span>}
                </p>
                {e.items.length > 0 && (
                  <ul className="mt-1 space-y-0.5 text-sm text-ink-soft">
                    {e.items.map((it, j) => (
                      <li key={j}>
                        {t.progress.kinds[it.kind]}: {refTitle(it)}
                        {it.accuracy !== undefined && <strong className="ml-1 text-ink">{Math.round(it.accuracy * 100)}%</strong>}
                      </li>
                    ))}
                  </ul>
                )}
                {e.note && <p className="mt-1 italic [overflow-wrap:anywhere]">{e.note}</p>}
              </li>
            ))}
          </ul>
          {entries.length > shown && (
            <button type="button" onClick={() => setShown((n) => n + LOG_PAGE)} className="mt-3 min-h-11 font-semibold text-accent">
              {t.progress.logMore}
            </button>
          )}
        </>
      )}
    </Card>
  )
}

/** Đường xu hướng độ chính xác của một bài tập (SVG tự vẽ, token màu). */
function TrendChart({ title, runs }: { title: string; runs: ExerciseProgress['history'] }) {
  const W = 336
  const H = 140
  const pad = 42
  const n = runs.length
  const x = (i: number) => (n === 1 ? W / 2 : pad + (i / (n - 1)) * (W - pad * 1.5))
  const y = (acc: number) => 12 + (1 - acc) * (H - 24)
  const points = runs.map((r, i) => `${x(i)},${y(r.accuracy)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H + 18}`} role="img" aria-label={t.progress.trendAria(title)} className="mx-auto w-full max-w-xl">
      <title>{t.progress.trendAria(title)}</title>
      {[0, 0.5, 1].map((g) => (
        <g key={g}>
          <line x1={pad - 6} x2={W} y1={y(g)} y2={y(g)} stroke="var(--c-line)" strokeWidth="1" strokeDasharray={g === 0.5 ? '4 4' : undefined} />
          <text x={pad - 10} y={y(g) + 4} textAnchor="end" fontSize="10.5" fill="var(--c-ink-faint)">
            {Math.round(g * 100)}%
          </text>
        </g>
      ))}
      {n > 1 && <polyline points={points} fill="none" stroke="var(--c-accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />}
      {runs.map((r, i) => (
        <g key={i}>
          <title>{t.progress.trendPoint(formatDate(r.date), Math.round(r.accuracy * 100), r.bpm)}</title>
          <circle cx={x(i)} cy={y(r.accuracy)} r="4.5" fill="var(--c-surface)" stroke="var(--c-accent)" strokeWidth="2.5" />
        </g>
      ))}
      <text x={pad - 6} y={H + 14} fontSize="10.5" fill="var(--c-ink-faint)">
        {formatDate(runs[0]?.date ?? '')}
      </text>
      {n > 1 && (
        <text x={W} y={H + 14} textAnchor="end" fontSize="10.5" fill="var(--c-ink-faint)">
          {formatDate(runs[n - 1]?.date ?? '')}
        </text>
      )}
    </svg>
  )
}

function AccuracyTrends({ results }: { results: Record<string, ExerciseProgress> }) {
  const ids = Object.keys(results).filter((id) => getExercise(id))
  const [picked, setPicked] = useState<string | null>(null)
  const id = picked && ids.includes(picked) ? picked : ids[0]
  const r = id ? results[id] : undefined
  const ex = id ? getExercise(id) : undefined
  return (
    <Card>
      <h2>{t.progress.trendTitle}</h2>
      {!r || !ex ? (
        <p className="mt-2 text-ink-soft">
          {t.progress.trendEmpty}{' '}
          <Link to="/luyen-tap" className="font-semibold">
            {t.learn.practiceLibrary}
          </Link>
        </p>
      ) : (
        <div className="mt-3 space-y-3">
          <label className="block">
            <span className="font-medium">{t.progress.trendPick}</span>
            <select value={id} onChange={(e) => setPicked(e.target.value)} className="mt-1 block min-h-11 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-ink">
              {ids.map((i) => (
                <option key={i} value={i}>
                  {getExercise(i)?.title}
                </option>
              ))}
            </select>
          </label>
          <TrendChart title={ex.title} runs={r.history} />
          <p className="text-sm text-ink-soft">{t.progress.trendSummary(r.runs, Math.round(r.best.accuracy * 100), Math.round(r.last.accuracy * 100))}</p>
          {r.history.length < 2 && <p className="text-sm text-ink-soft">{t.progress.trendOne}</p>}
          <div data-testid="tendency-section">
            <h3>{t.tendency.title}</h3>
            <TendencyList className="mt-2" items={topTendencies(r.tendencyAvg).map(describeTendency)} />
          </div>
        </div>
      )}
    </Card>
  )
}

export default function ProgressPage() {
  const sessions = useProgress((s) => s.sessions)
  const lessonsProgress = useProgress((s) => s.lessons)
  const exerciseResults = useProgress((s) => s.exercises)
  const log = useProgress((s) => s.log)
  const total = totalMinutes(sessions)
  const streak = computeStreak(sessions)
  const lessons = getLessons()
  const done = lessons.filter((l) => lessonsProgress[l.id]?.completedAt).length
  const tot = formatTotal(total)

  return (
    <div className="space-y-6">
      <PageHeader title={t.progress.title}>{t.progress.intro}</PageHeader>

      <Card className="grid gap-6 sm:grid-cols-3">
        <Stat value={streak} unit={t.common.daysUnit(streak)} label={t.progress.streak} icon={<FlameIcon />} />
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
        {sessions.length === 0 && log.length === 0 && <p className="mt-2 text-ink-soft">{t.progress.empty}</p>}
      </Card>

      <PracticeLog log={log} />

      <AccuracyTrends results={exerciseResults} />

      <Card>
        <h2>{t.progress.perStage}</h2>
        <ul className="mt-4 space-y-4">
          {getStages()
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
