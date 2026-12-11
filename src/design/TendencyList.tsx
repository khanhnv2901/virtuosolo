import { Link } from 'react-router'
import { t } from '../i18n'

export interface TendencyItem {
  key: string
  midi: number
  /** "Mi5 · dây La · ngón 4" */
  where: string
  /** "↑ thường thấp 12 cent" (mũi tên VÀ chữ) */
  verdict: string
  hint: string
}

/** Nốt hay lệch qua nhiều lượt (SPEC §13.4): danh sách nốt kèm gợi ý cố định và nút "Luyện nốt này" (mở Âm nền đúng nốt). */
export function TendencyList({ items, className = '' }: { items: readonly TendencyItem[]; className?: string }) {
  if (items.length === 0) return <p className={['text-ink-soft', className].join(' ')}>{t.tendency.notEnough}</p>
  return (
    <ul className={['space-y-3', className].join(' ')}>
      {items.map((it) => (
        <li key={it.key} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[var(--radius-md)] border border-line bg-surface p-3">
          <span className="min-w-0 flex-1 basis-56">
            <span className="block font-semibold leading-snug">{it.where}</span>
            <span className="block">{it.verdict}</span>
            <span className="block text-sm text-ink-soft">{it.hint}</span>
          </span>
          <Link
            to={`/cong-cu/drone?not=${it.midi}`}
            aria-label={t.tendency.practiceNoteAria(it.where)}
            className="inline-flex min-h-11 items-center rounded-[var(--radius-md)] border-2 border-accent px-4 font-semibold text-accent no-underline hover:bg-accent-soft"
          >
            {t.tendency.practiceNote}
          </Link>
        </li>
      ))}
    </ul>
  )
}
