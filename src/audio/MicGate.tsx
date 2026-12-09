import type { ReactNode } from 'react'
import { Button, MicIcon, Notice } from '../design'
import { t } from '../i18n'
import type { MicState } from './useMicPitch'

/**
 * Hiển thị đủ các trạng thái micro (chưa xin quyền, đang xin, bị từ chối, không thiết bị,
 * không hỗ trợ, lỗi). Khi đang nghe thì render `children` (giao diện chính của màn).
 */
export function MicGate({
  state,
  onStart,
  children,
}: {
  state: MicState
  onStart: () => void
  children: ReactNode
}) {
  if (state === 'listening') return <>{children}</>

  const m = t.mic
  switch (state) {
    case 'idle':
      return (
        <div className="rounded-[var(--radius-md)] border border-line bg-surface-2 p-3 text-center sm:p-4">
          <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-accent-soft text-accent sm:h-12 sm:w-12">
            <MicIcon size={22} />
          </span>
          <h2 className="mt-2">{m.idleTitle}</h2>
          <p className="mx-auto mt-1 max-w-md text-ink-soft">{m.idleBody}</p>
          <Button size="lg" className="mt-2.5" onClick={onStart} icon={<MicIcon size={22} />}>
            {m.idleButton}
          </Button>
        </div>
      )
    case 'requesting':
      return (
        <Notice tone="info" title={m.requestingTitle} role="status">
          {m.requestingBody}
        </Notice>
      )
    case 'denied':
      return (
        <Notice
          tone="danger"
          role="alert"
          title={m.deniedTitle}
          action={<Button onClick={onStart}>{m.deniedButton}</Button>}
        >
          {m.deniedBody}
        </Notice>
      )
    case 'no-device':
      return (
        <Notice
          tone="warn"
          role="alert"
          title={m.noDeviceTitle}
          action={<Button onClick={onStart}>{m.noDeviceButton}</Button>}
        >
          {m.noDeviceBody}
        </Notice>
      )
    case 'unsupported':
      return (
        <Notice tone="warn" role="alert" title={m.unsupportedTitle}>
          {m.unsupportedBody}
        </Notice>
      )
    default:
      return (
        <Notice tone="danger" role="alert" title={m.errorTitle} action={<Button onClick={onStart}>{m.errorButton}</Button>}>
          {m.errorBody}
        </Notice>
      )
  }
}
