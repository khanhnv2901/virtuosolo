import { useRef, type KeyboardEvent } from 'react'

export interface RadioOption<T> {
  value: T
  label: string
  hint?: string
}

/** radiogroup có roving tabindex + phím mũi tên / Home / End (theo mẫu WAI-ARIA). */
export function RovingRadioGroup<T extends string | number>({
  value,
  onChange,
  options,
  label,
  labelledBy,
  className,
  itemClassName,
}: {
  value: T
  onChange: (v: T) => void
  options: readonly RadioOption<T>[]
  label?: string
  labelledBy?: string
  className?: string
  itemClassName: (active: boolean, option: RadioOption<T>) => string
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  /** −1 khi giá trị chưa khớp lựa chọn nào (không có mục nào được chọn). */
  const matched = options.findIndex((o) => o.value === value)
  const activeIndex = Math.max(0, matched)

  function onKeyDown(e: KeyboardEvent) {
    const n = options.length
    let next = -1
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (activeIndex + 1) % n
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (activeIndex - 1 + n) % n
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = n - 1
    if (next < 0) return
    e.preventDefault()
    onChange((options[next] as RadioOption<T>).value)
    refs.current[next]?.focus()
  }

  return (
    <div role="radiogroup" aria-label={label} aria-labelledby={labelledBy} className={className} onKeyDown={onKeyDown}>
      {options.map((o, i) => {
        const active = i === matched
        return (
          <button
            key={String(o.value)}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={i === activeIndex ? 0 : -1}
            onClick={() => onChange(o.value)}
            className={itemClassName(active, o)}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
