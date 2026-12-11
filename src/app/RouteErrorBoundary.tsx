import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Button, PageHeader } from '../design'
import { t } from '../i18n'
import { retryLazyPages } from './lazyPage'

interface Props {
  children: ReactNode
}

interface State {
  failed: boolean
}

/**
 * Bao quanh các route nạp lười (SPEC §15.5): chunk không nạp được (mất mạng giữa chừng, bản cũ bị xoá) hiện thông báo
 * có nút "Thử lại" thay vì trang trắng. Đặt `key` theo đường dẫn để đổi trang tự xoá lỗi.
 */
export class RouteErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(error, info.componentStack)
  }

  private retry = (): void => {
    retryLazyPages()
    this.setState({ failed: false })
  }

  render(): ReactNode {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" data-testid="route-error">
        <PageHeader title={t.app.errorTitle}>{t.app.errorBody}</PageHeader>
        <div className="flex flex-wrap items-center gap-4">
          <Button onClick={this.retry}>{t.app.errorRetry}</Button>
          <Link to="/" className="font-semibold">
            {t.app.backHome}
          </Link>
        </div>
      </div>
    )
  }
}
