import { useId, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode, type Ref } from 'react'
import { RovingRadioGroup, type RadioOption } from './RovingRadioGroup'
import { AlertIcon, CheckIcon, InfoIcon } from './icons'

function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ')
}

/* ---------- Button ---------- */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: 'md' | 'lg'
  icon?: ReactNode
  ref?: Ref<HTMLButtonElement>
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

/* ---------- Ba tầng bề mặt + Nhãn luthier ---------- */

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cx('card-shadow rounded-[var(--radius-lg)] border border-line bg-surface p-5 sm:p-6', className)}
      {...rest}
    />
  )
}

/** Tầng 1 — giấy nhạc: khu vực đọc/liệt kê nhẹ, không bọc hộp nổi. */
export function PaperSurface({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('paper-surface py-4', className)} {...rest} />
}

const FACEPLATE_PAD = { none: 'p-0', sm: 'p-2.5 sm:p-4', md: 'p-4 sm:p-6' } as const
const TRAY_PAD = { none: 'p-0', sm: 'p-2', md: 'p-3 sm:p-4' } as const
const SURFACE_RADIUS = { md: 'rounded-[var(--radius-md)]', lg: 'rounded-[var(--radius-lg)]' } as const

/** Tầng 2 — mặt thiết bị: viền purfling kép cho đồng hồ, mặt máy gõ nhịp, buồng drone, bản nhạc, gương. */
export function InstrumentFaceplate({
  locked,
  padding = 'md',
  radius = 'lg',
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { locked?: boolean; padding?: keyof typeof FACEPLATE_PAD; radius?: keyof typeof SURFACE_RADIUS }) {
  return (
    <div
      data-locked={locked ? 'true' : undefined}
      className={cx('faceplate', SURFACE_RADIUS[radius], FACEPLATE_PAD[padding], className)}
      {...rest}
    />
  )
}

/** Tầng 3 — khay điều khiển: nền lún nhẹ chứa công tắc, nút chọn chế độ, dây đàn. */
export function ControlTray({
  padding = 'md',
  radius = 'md',
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { padding?: keyof typeof TRAY_PAD; radius?: keyof typeof SURFACE_RADIUS }) {
  return <div className={cx('control-tray', SURFACE_RADIUS[radius], TRAY_PAD[padding], className)} {...rest} />
}

/** Nhãn đóng mộc luthier: viền kép cổ điển cho thẻ bài học hiện tại ở Trang chủ. */
export function LuthierLabel({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('luthier-label rounded-[var(--radius-lg)] p-5 sm:p-6', className)} {...rest} />
}

/* ---------- PageHeader ---------- */

export function PageHeader({
  title,
  eyebrow,
  eyebrowClassName,
  children,
}: {
  title: string
  eyebrow?: string
  eyebrowClassName?: string
  children?: ReactNode
}) {
  return (
    <header className="mb-6 sm:mb-8 short:mb-2">
      {eyebrow && <p className={cx('mb-1 text-sm font-semibold uppercase tracking-[0.14em] text-rosin-ink short:hidden', eyebrowClassName)}>{eyebrow}</p>}
      <h1 className="short:text-2xl">{title}</h1>
      {children && <div className="mt-2 max-w-prose text-ink-soft short:hidden">{children}</div>}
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
      {/* Vùng chạm 44x56; thân công tắc 32x56, núm trượt bằng transform */}
      <button id={id} type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex h-11 w-14 shrink-0 items-center justify-center rounded-full">
        <span className={cx('relative block h-8 w-14 rounded-full border-2 transition-colors', checked ? 'border-accent bg-accent' : 'border-ink-faint bg-surface-2')}>
          <span
            className={cx(
              'absolute left-0.5 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full shadow transition-transform duration-150',
              checked ? 'translate-x-6 bg-accent-ink' : 'translate-x-0 bg-ink-faint',
            )}
          />
        </span>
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
  options: readonly RadioOption<T>[]
  label: string
  className?: string
}) {
  const activeHint = options.find((o) => o.value === value)?.hint
  return (
    <div className={className}>
      <RovingRadioGroup
        value={value}
        onChange={onChange}
        options={options}
        label={label}
        className="inline-flex flex-wrap gap-1 rounded-[var(--radius-md)] border border-line bg-surface-2 p-1"
        itemClassName={(active) =>
          cx(
            'min-h-11 min-w-11 rounded-[calc(var(--radius-md)-4px)] px-3.5 font-semibold transition-colors',
            active ? 'bg-accent text-accent-ink' : 'text-ink-soft hover:bg-surface',
          )
        }
      />
      {activeHint && <p className="mt-1.5 max-w-sm text-sm text-ink-soft">{activeHint}</p>}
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
  hideHeader,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
  format?: (v: number) => string
  /** Ẩn nhãn + số đọc (vẫn đọc được bằng trình đọc màn hình) khi nơi khác đã hiển thị */
  hideHeader?: boolean
}) {
  const id = useId()
  return (
    <div>
      <div className={hideHeader ? 'sr-only' : 'flex items-baseline justify-between'}>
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
      <span className="mt-0.5 shrink-0 text-ink-soft">{tone === 'info' ? <InfoIcon size={22} /> : tone === 'good' ? <CheckIcon size={22} /> : <AlertIcon size={22} />}</span>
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
      {icon && <span className="grid h-11 w-11 place-items-center rounded-full bg-rosin-soft text-rosin-ink">{icon}</span>}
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
