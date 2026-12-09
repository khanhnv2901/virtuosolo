import { useId, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react'
import { AlertIcon, InfoIcon } from './icons'

function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ')
}

/* ---------- Button ---------- */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: 'md' | 'lg'
  icon?: ReactNode
}

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-accent-ink hover:bg-accent-hover shadow-[0_2px_0_color-mix(in_srgb,var(--c-accent)_60%,black)] active:translate-y-px active:shadow-none',
  secondary: 'bg-surface-2 text-ink border border-line hover:border-accent',
  ghost: 'bg-transparent text-accent hover:bg-accent-soft',
  danger: 'bg-bad text-accent-ink hover:opacity-90',
}

export function Button({ variant = 'primary', size = 'md', icon, className, children, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] font-semibold transition-[background,transform,box-shadow] duration-150 disabled:cursor-not-allowed disabled:opacity-50',
        size === 'lg' ? 'min-h-14 px-7 text-lg' : 'min-h-11 px-5',
        BUTTON_VARIANTS[variant],
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}

/* ---------- Card ---------- */

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cx('card-shadow rounded-[var(--radius-lg)] border border-line bg-surface p-5 sm:p-6', className)}
      {...rest}
    />
  )
}

/* ---------- PageHeader ---------- */

export function PageHeader({
  title,
  eyebrow,
  children,
}: {
  title: string
  eyebrow?: string
  children?: ReactNode
}) {
  return (
    <header className="mb-6 sm:mb-8">
      {eyebrow && <p className="mb-1 text-sm font-semibold uppercase tracking-[0.14em] text-rosin">{eyebrow}</p>}
      <h1>{title}</h1>
      {children && <div className="mt-2 max-w-prose text-ink-soft">{children}</div>}
    </header>
  )
}

/* ---------- Toggle (công tắc) ---------- */

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
  hint?: string
}) {
  const id = useId()
  return (
    <div className="flex min-h-11 items-center justify-between gap-4">
      <div>
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        {hint && <p className="text-sm text-ink-soft">{hint}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cx(
          'relative h-8 w-14 shrink-0 rounded-full border transition-colors',
          checked ? 'border-accent bg-accent' : 'border-line bg-surface-2',
        )}
      >
        <span
          className={cx(
            'absolute top-0.5 h-6 w-6 rounded-full bg-accent-ink shadow transition-[left]',
            checked ? 'left-[calc(100%-1.625rem)]' : 'left-0.5 !bg-ink-faint',
          )}
        />
      </button>
    </div>
  )
}

/* ---------- Segmented (chọn một trong nhiều) ---------- */

export function Segmented<T extends string | number>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T
  onChange: (v: T) => void
  options: readonly { value: T; label: string; hint?: string }[]
  label: string
  className?: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cx('inline-flex flex-wrap gap-1 rounded-[var(--radius-md)] border border-line bg-surface-2 p-1', className)}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            title={o.hint}
            onClick={() => onChange(o.value)}
            className={cx(
              'min-h-11 min-w-11 rounded-[calc(var(--radius-md)-4px)] px-3.5 font-semibold transition-colors',
              active ? 'bg-accent text-accent-ink' : 'text-ink-soft hover:bg-surface',
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/* ---------- Slider ---------- */

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
  format?: (v: number) => string
}) {
  const id = useId()
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <output htmlFor={id} className="font-num text-lg text-accent">
          {format ? format(value) : value}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 h-11 w-full cursor-pointer accent-[var(--c-accent)]"
      />
    </div>
  )
}

/* ---------- Notice ---------- */

export function Notice({
  tone = 'info',
  title,
  children,
  action,
  role,
}: {
  tone?: 'info' | 'warn' | 'danger' | 'good'
  title?: string
  children?: ReactNode
  action?: ReactNode
  role?: 'status' | 'alert'
}) {
  const toneClass = {
    info: 'border-line bg-surface-2',
    warn: 'border-rosin bg-rosin-soft',
    danger: 'border-bad bg-bad-soft',
    good: 'border-good bg-good-soft',
  }[tone]
  return (
    <div role={role} className={cx('flex gap-3 rounded-[var(--radius-md)] border p-4', toneClass)}>
      <span className="mt-0.5 shrink-0 text-ink-soft">{tone === 'info' ? <InfoIcon size={22} /> : <AlertIcon size={22} />}</span>
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cx('text-[0.97rem]', title && 'mt-0.5')}>{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  )
}

/* ---------- ProgressBar ---------- */

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max === 0 ? 0 : Math.round((value / max) * 100)
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className="h-2.5 w-full overflow-hidden rounded-full bg-surface-2"
    >
      <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${pct}%` }} />
    </div>
  )
}

/* ---------- Stat ---------- */

export function Stat({ value, unit, label, icon }: { value: string | number; unit?: string; label: string; icon?: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      {icon && <span className="grid h-11 w-11 place-items-center rounded-full bg-rosin-soft text-rosin">{icon}</span>}
      <div>
        <p className="font-num text-3xl leading-none">
          {value}
          {unit && <span className="ml-1 text-base text-ink-soft">{unit}</span>}
        </p>
        <p className="text-sm text-ink-soft">{label}</p>
      </div>
    </div>
  )
}
