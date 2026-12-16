import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Button, PageHeader } from '../design'
import { t } from '../i18n'
import { retryLazyPages } from './lazyPage'

interface Props {
  children: ReactNode
  /** Vùng ngoài trang (thanh thông báo, thanh buổi tập): lỗi ở đây không do chunk, chỉ có "Tải lại trang". */
  chrome?: boolean
}

interface State {
  failed: boolean
  /** Đã bấm "Thử lại" mà vẫn lỗi: chunk cũ đã bị xoá sau khi cập nhật, chỉ tải lại cả trang mới hết. */
  retried: boolean
}

/**
 * Bao quanh các route nạp lười (SPEC §15.5): chunk không nạp được (mất mạng giữa chừng, bản cũ bị xoá) hiện thông báo
 * có nút "Thử lại" thay vì trang trắng. Đặt `key` theo đường dẫn để đổi trang tự xoá lỗi.
 */
export class RouteErrorBoundary extends Component<Props, State> {
  state: State = { failed: false, retried: false }

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(error, info.componentStack)
  }

  private retry = (): void => {
    retryLazyPages()
    this.setState({ failed: false, retried: true })
  }

  private reload = (): void => {
    location.reload()
  }

  render(): ReactNode {
    if (!this.state.failed) return this.props.children
    const reloadOnly = this.state.retried || this.props.chrome === true
    if (this.props.chrome) {
      return (
        <div role="alert" data-testid="chrome-error" className="mb-4 flex flex-wrap items-center gap-3">
          <span>{t.app.chromeErrorTitle}.</span>
          <Button onClick={this.reload}>{t.app.errorReload}</Button>
        </div>
      )
    }
    return (
      <div role="alert" data-testid="route-error">
        <PageHeader title={t.app.errorTitle}>{t.app.errorBody}</PageHeader>
        <div className="flex flex-wrap items-center gap-4">
          <Button onClick={reloadOnly ? this.reload : this.retry}>{reloadOnly ? t.app.errorReload : t.app.errorRetry}</Button>
          <Link to="/" className="font-semibold">
            {t.app.backHome}
          </Link>
        </div>
      </div>
    )
  }
}
