import { useLocation } from 'react-router'
import { Button, Notice } from '../design'
import { t } from '../i18n'
import { isBusyPath, useUpdate } from './pwa'

/**
 * Vùng đọc trực tiếp `role="status"` luôn có mặt trong DOM (để trình đọc màn hình đã theo dõi khi nội dung xuất hiện);
 * bên trong là thông báo nhỏ, không chặn: có bản mới. Không tự tải lại; ở màn hình đang tập chỉ thêm lời nhắc.
 * Khi bản mới đã chạy ở tab khác thì hiện lại dù đã đóng, nút chỉ tải lại trang.
 */
export function UpdateNotice() {
  const ready = useUpdate((s) => s.ready)
  const dismissed = useUpdate((s) => s.dismissed)
  const elsewhere = useUpdate((s) => s.elsewhere)
  const apply = useUpdate((s) => s.apply)
  const dismiss = useUpdate((s) => s.dismiss)
  const { pathname } = useLocation()
  const show = ready && (!dismissed || elsewhere)
  const busy = isBusyPath(pathname)
  return (
    <div role="status" data-testid="update-region">
      {show && (
        <div data-testid="update-notice" className="mb-4">
          <Notice
            tone="info"
            action={
              <div className="flex flex-wrap gap-2">
                <Button aria-label={t.app.updateReloadAria} onClick={() => (elsewhere ? location.reload() : apply?.())}>
                  {t.app.updateReload}
                </Button>
                {!elsewhere && (
                  <Button variant="ghost" aria-label={t.app.updateDismissAria} onClick={dismiss}>
                    {t.app.updateDismiss}
                  </Button>
                )}
              </div>
            }
          >
            {elsewhere ? t.app.updateElsewhere : t.app.updateReady}
            {busy && <> {t.app.updateBusyHint}</>}
          </Notice>
        </div>
      )}
    </div>
  )
}
