import { Link } from 'react-router'
import { getLesson } from '../../content/violin'
import { BookIcon, Card, ChevronRightIcon, ClockIcon, FingerboardIcon, FlameIcon, LuthierLabel, MetronomeIcon, DroneIcon, PageHeader, Stat, TunerIcon } from '../../design'
import { TodaySession } from './TodaySession'
import { t } from '../../i18n'
import { STREAK_MIN_MINUTES, computeStreak, currentLessonId, localDateKey, minutesByDate, useProgress } from '../../store/progress'

const quickLinks = () => [
  { to: '/cong-cu/len-day', label: t.tools.tuner, icon: TunerIcon },
  { to: '/cong-cu/metronome', label: t.tools.metronome, icon: MetronomeIcon },
  { to: '/cong-cu/drone', label: t.tools.drone, icon: DroneIcon },
  { to: '/cong-cu/can-dan', label: t.tools.fingerboard, icon: FingerboardIcon },
  { to: '/luyen-tap', label: t.tools.practice, icon: BookIcon },
] as const

export default function HomePage() {
  const lessonsProgress = useProgress((s) => s.lessons)
  const sessions = useProgress((s) => s.sessions)
  const unlockAll = useProgress((s) => s.unlockAll)
  const startStage = useProgress((s) => s.settings.startStage)
  const currentId = currentLessonId({ lessons: lessonsProgress }, undefined, unlockAll ? startStage : null)
  const current = currentId ? getLesson(currentId) : undefined
  const started = Object.keys(lessonsProgress).length > 0
  const streak = computeStreak(sessions)
  const today = minutesByDate(sessions).get(localDateKey(new Date())) ?? 0
  const reminder = t.home.reminders[new Date().getDate() % t.home.reminders.length]

  return (
    <div className="space-y-6">
      <PageHeader title={t.home.title} eyebrow={t.app.tagline} eyebrowClassName="lg:hidden">
        {started ? t.home.greeting : t.home.firstTime}
      </PageHeader>

      <TodaySession />

      <LuthierLabel>
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-rosin-ink">{t.home.continueTitle}</p>
        {current ? (
          <>
            <h2 className="mt-1 max-w-[18ch] sm:max-w-none">
              {current.id} · {current.title}
            </h2>
            <p className="mt-1 text-ink-soft">
              {t.learn.stage(current.stage)} · {t.learn.minutesLong(current.minutes)}
            </p>
            <Link
              to={`/hoc/${current.id}`}
              className="mt-4 inline-flex min-h-14 items-center gap-2 rounded-[var(--radius-md)] bg-accent px-7 text-lg font-semibold text-accent-ink no-underline shadow-[0_2px_0_color-mix(in_srgb,var(--c-accent)_60%,black)] hover:bg-accent-hover"
            >
              <BookIcon size={22} />
              {started ? t.home.resume : t.home.start}
              <ChevronRightIcon size={20} />
            </Link>
          </>
        ) : (
          <p className="mt-2">{t.home.allDone}</p>
        )}
      </LuthierLabel>

      <Card className="grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 min-[420px]:gap-6">
        <Stat value={streak} unit={t.common.days} label={t.home.streak} icon={<FlameIcon />} />
        <Stat value={today} unit={t.common.minutesShort} label={t.home.todayMinutes} icon={<ClockIcon />} />
      </Card>
      {today < STREAK_MIN_MINUTES && (
        <p className="-mt-3 text-sm text-ink-soft" data-testid="streak-rule">
          {t.home.streakRule(today, STREAK_MIN_MINUTES)}
        </p>
      )}

      <section aria-labelledby="quick-tools">
        <h2 id="quick-tools" className="mb-3">
          {t.home.quickTools}
        </h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {quickLinks().map((q) => (
            <li key={q.to}>
              <Link
                to={q.to}
                className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-[var(--radius-lg)] border border-line bg-surface p-3 text-center font-semibold text-ink no-underline transition-colors hover:border-accent hover:bg-accent-soft/40"
              >
                <span className="grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent">
                  <q.icon size={26} />
                </span>
                {q.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Card className="bg-rosin-soft/50">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-rosin-ink">{t.home.reminderTitle}</p>
        <p className="mt-1 font-display text-xl leading-snug">{reminder}</p>
      </Card>
    </div>
  )
}
