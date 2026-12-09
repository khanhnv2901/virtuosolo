import { CheckIcon } from './icons'

/** Danh sách tick dùng chung (checklist tự kiểm ở bài học và ở màn xem lại tự quay). */
export function ChecklistItems({
  items,
  checked,
  onToggle,
}: {
  items: readonly { id: string; text: string }[]
  checked: readonly string[]
  onToggle: (id: string) => void
}) {
  return (
    <ul className="space-y-1">
      {items.map((c) => {
        const on = checked.includes(c.id)
        return (
          <li key={c.id}>
            <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-[var(--radius-sm)] p-2 hover:bg-surface-2">
              <input type="checkbox" checked={on} onChange={() => onToggle(c.id)} className="peer sr-only" />
              <span
                aria-hidden="true"
                className={[
                  'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-[0.3rem] border-2 transition-colors peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--c-focus)]',
                  on ? 'border-accent bg-accent text-accent-ink' : 'border-ink-faint bg-surface',
                ].join(' ')}
              >
                {on && <CheckIcon size={16} strokeWidth={3.5} />}
              </span>
              <span className="text-ink">{c.text}</span>
            </label>
          </li>
        )
      })}
    </ul>
  )
}
