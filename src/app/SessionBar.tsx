import { useNavigate, useSearchParams } from 'react-router'
import { Button, CheckIcon, ClockIcon } from '../design'
import { t } from '../i18n'
import { localDateKey, useProgress } from '../store/progress'
import { sessionFor, useTodaySession } from '../store/todaySession'

/**
 * Thanh nhắc "đang trong buổi tập hôm nay" — hiện khi mở một bước của buổi tập (`?buoi=<id bước>`).
 * "Xong bước này" đánh dấu bước (kèm độ chính xác nếu là bài tập vừa chơi hôm nay) rồi quay về màn Hôm nay.
 */
export function SessionBar() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const stepId = params.get('buoi')
  const stored = useTodaySession()
  const today = localDateKey(new Date())
  const plan = sessionFor(stored, today)
  const step = stepId && plan ? plan.steps.find((s) => s.id === stepId) : undefined
  if (!step || stored.finished) return null

  function done() {
    if (!step) return
    let accuracy: number | undefined
    if (step.kind === 'exercise') {
      const last = useProgress.getState().exercises[step.ref]?.last
      if (last && last.date === today) accuracy = last.accuracy
    }
    stored.completeStep(step.id, accuracy)
    void navigate('/')
  }

  return (
    <div role="region" aria-label={t.today.inSession} className="mb-4 flex flex-wrap items-center gap-3 rounded-[var(--radius-md)] border border-rosin bg-rosin-soft p-3">
      <ClockIcon size={22} className="shrink-0 text-rosin-ink" />
      <p className="min-w-0 flex-1 font-semibold">
        {t.today.inSession}: <span className="font-normal">{step.title}</span>
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={done} icon={<CheckIcon size={18} />}>
          {t.today.stepDone}
        </Button>
        <Button variant="ghost" onClick={() => void navigate('/')}>
          {t.today.backToSession}
        </Button>
      </div>
    </div>
  )
}
