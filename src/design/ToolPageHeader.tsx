import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { t } from '../i18n'
import { ArrowLeftIcon } from './icons'

/** "← Công cụ" — ẩn khi điện thoại nằm ngang (đã có thanh điều hướng bên). */
export function ToolBackLink() {
  return (
    <Link to="/cong-cu" className="mb-1 inline-flex min-h-11 items-center gap-1.5 font-semibold no-underline short:hidden">
      <ArrowLeftIcon size={18} /> {t.tools.backToTools}
    </Link>
  )
}

/** Đầu trang công cụ: nút quay lại + tiêu đề + giới thiệu; khi nằm ngang chỉ còn h1 cho trình đọc màn hình. */
export function ToolPageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-4 sm:mb-8 short:mb-0">
      <ToolBackLink />
      <h1 className="short:sr-only">{title}</h1>
      {children && <p className="mt-2 max-w-prose text-ink-soft short:hidden">{children}</p>}
    </header>
  )
}
