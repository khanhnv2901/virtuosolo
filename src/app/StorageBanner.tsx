import { Link } from 'react-router'
import { Notice } from '../design'
import { t } from '../i18n'
import { useStorageStatus } from '../store/safeStorage'

/** Dải thông báo bền khi không ghi được tiến độ (SPEC §15.3). Không đóng được: đến khi lưu lại được. */
export function StorageBanner() {
  const blocked = useStorageStatus((s) => s.blocked)
  if (!blocked) return null
  return (
    <div role="alert" data-testid="storage-banner" className="mb-4">
      <Notice
        tone="warn"
        title={t.app.storageBlockedTitle}
        action={
          <Link to="/cai-dat" className="font-semibold">
            {t.app.storageBlockedAction}
          </Link>
        }
      >
        {t.app.storageBlockedBody}
      </Notice>
    </div>
  )
}
