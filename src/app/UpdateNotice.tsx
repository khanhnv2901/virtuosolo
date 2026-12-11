import { useLocation } from 'react-router'
import { Button, Notice } from '../design'
import { t } from '../i18n'
import { isBusyPath, useUpdate } from './pwa'

/**
 * Thông báo nhỏ, không chặn: có bản mới. `role="status"` (đọc nhẹ, không cướp tiêu điểm). Không tự tải lại;
 * ở màn hình đang tập chỉ thêm lời nhắc, nút vẫn do người học bấm.
 */
export function UpdateNotice() {
  const ready = useUpdate((s) => s.ready)
  const dismissed = useUpdate((s) => s.dismissed)
  const apply = useUpdate((s) => s.apply)
  const dismiss = useUpdate((s) => s.dismiss)
  const { pathname } = useLocation()
  if (!ready || dismissed) return null
  const busy = isBusyPath(pathname)
  return (
    <div role="status" data-testid="update-notice" className="mb-4">
      <Notice
        tone="info"
        action={
          <div className="flex flex-wrap gap-2">
            <Button aria-label={t.app.updateReloadAria} onClick={() => apply?.()}>
              {t.app.updateReload}
            </Button>
            <Button variant="ghost" aria-label={t.app.updateDismissAria} onClick={dismiss}>
              {t.app.updateDismiss}
            </Button>
          </div>
        }
      >
        {t.app.updateReady}
        {busy && <> {t.app.updateBusyHint}</>}
      </Notice>
    </div>
  )
}
