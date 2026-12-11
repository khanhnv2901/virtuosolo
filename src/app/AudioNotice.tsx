import { useAudioStatus } from '../audio/engine'
import { Notice } from '../design'
import { t } from '../i18n'

/** Thông báo không chặn khi âm thanh không khởi động được sau khi bấm (không có thiết bị, bị chặn). Tự tắt khi chạy được. */
export function AudioNotice() {
  const stuck = useAudioStatus((s) => s.stuck)
  if (!stuck) return null
  return (
    <div role="status" data-testid="audio-notice" className="mb-4">
      <Notice tone="warn">{t.app.audioStuck}</Notice>
    </div>
  )
}
