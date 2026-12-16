import { useEffect, useId, useRef, useState } from 'react'
import { BookIcon, Button, Card } from '../../design'
import { t } from '../../i18n'

export const QUICKSTEPS_KEY = 'virtuosolo.quicksteps.collapsed'
const KEY = QUICKSTEPS_KEY

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

function writeCollapsed(value: boolean): void {
  try {
    localStorage.setItem(KEY, value ? '1' : '0')
  } catch {
    /* không lưu được (chế độ riêng tư…): vẫn dùng bình thường */
  }
}

function StepList({ steps, large }: { steps: readonly string[]; large?: boolean }) {
  return (
    <ol className={['list-decimal space-y-2 pl-7 marker:font-bold marker:text-rosin-ink', large ? 'text-xl leading-snug' : 'text-lg leading-snug'].join(' ')}>
      {steps.map((s, i) => (
        <li key={i}>{s}</li>
      ))}
    </ol>
  )
}

/**
 * "Các bước nhanh" (SPEC §14.4): hộp chữ lớn có thể thu gọn ở đầu bài; trên điện thoại có nút nổi mở cùng nội dung
 * dạng tờ dưới, để xem khi đàn đã trên vai mà không phải cuộn.
 */
export function QuickSteps({ steps }: { steps: readonly string[] }) {
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const [sheet, setSheet] = useState(false)
  const titleId = useId()
  const sheetTitleId = useId()
  const bodyId = useId()
  const fabRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  function toggle() {
    setCollapsed((c) => {
      writeCollapsed(!c)
      return !c
    })
  }

  function closeSheet() {
    setSheet(false)
    fabRef.current?.focus()
  }

  useEffect(() => {
    if (!sheet) return
    closeRef.current?.focus()
    // Khoá cuộn trang phía sau tờ dưới, trả lại như cũ khi đóng/gỡ.
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setSheet(false)
        fabRef.current?.focus()
      } else if (e.key === 'Tab') {
        // Trong tờ dưới chỉ có nút Đóng: giữ tiêu điểm ở đó.
        e.preventDefault()
        closeRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [sheet])

  return (
    <>
      <Card className="bg-rosin-soft/40" data-testid="quick-steps" role="region" aria-labelledby={titleId}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id={titleId}>{t.learn.quickSteps}</h2>
          <Button variant="ghost" size="md" aria-expanded={!collapsed} aria-controls={bodyId} onClick={toggle} data-testid="quick-steps-toggle">
            {collapsed ? t.learn.quickStepsExpand : t.learn.quickStepsCollapse}
          </Button>
        </div>
        <div id={bodyId} hidden={collapsed} className="mt-2">
          <StepList steps={steps} />
        </div>
      </Card>

      <button
        ref={fabRef}
        type="button"
        data-testid="quick-steps-fab"
        onClick={() => setSheet(true)}
        className="fixed bottom-[calc(env(safe-area-inset-bottom)+5rem)] left-4 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-5 font-semibold text-accent-ink shadow-lg hover:bg-accent-hover md:hidden short:bottom-4 short:left-[5.5rem]"
      >
        <BookIcon size={20} />
        {t.learn.quickSteps}
      </button>

      {sheet && (
        <div className="fixed left-0 top-0 z-50 h-dvh w-full md:hidden" data-testid="quick-steps-sheet-root">
          <div className="absolute inset-0 bg-ink/50" aria-hidden="true" onClick={closeSheet} />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={sheetTitleId}
            data-testid="quick-steps-sheet"
            className="card-shadow absolute inset-x-0 bottom-0 max-h-[80dvh] overflow-y-auto rounded-t-[var(--radius-lg)] border border-line bg-surface p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 id={sheetTitleId}>{t.learn.quickSteps}</h2>
              <Button ref={closeRef} variant="secondary" onClick={closeSheet}>
                {t.learn.quickStepsClose}
              </Button>
            </div>
            <StepList steps={steps} large />
          </div>
        </div>
      )}
    </>
  )
}
