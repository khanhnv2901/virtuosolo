import { useAudioStatus } from '../audio/engine'
import { Notice } from '../design'
import { t } from '../i18n'

/** Vùng `role="status"` luôn có mặt; thông báo hiện bên trong khi âm thanh không khởi động được, tự tắt khi chạy được. */
export function AudioNotice() {
  const stuck = useAudioStatus((s) => s.stuck)
  return (
    <div role="status" data-testid="audio-region">
      {stuck && (
        <div data-testid="audio-notice" className="mb-4">
          <Notice tone="warn">{t.app.audioStuck}</Notice>
        </div>
      )}
    </div>
  )
}
