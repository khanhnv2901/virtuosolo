import { Suspense, useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { BookIcon, ChartIcon, HomeIcon, Logo, SettingsIcon, ToolsIcon } from '../design'
import { getLanguage, t } from '../i18n'
import { useProgress } from '../store/progress'
import { AudioNotice } from './AudioNotice'
import { RouteErrorBoundary } from './RouteErrorBoundary'
import { SessionBar } from './SessionBar'
import { StorageBanner } from './StorageBanner'
import { UpdateNotice } from './UpdateNotice'

const navItems = () => [
  { to: '/', label: t.nav.home, icon: HomeIcon, end: true },
  { to: '/hoc', label: t.nav.learn, icon: BookIcon, end: false },
  { to: '/cong-cu', label: t.nav.tools, icon: ToolsIcon, end: false },
  { to: '/tien-do', label: t.nav.progress, icon: ChartIcon, end: false },
] as const

/** Áp dụng giao diện và đồng bộ <meta name="theme-color"> với màu thanh gỗ. */
function useTheme() {
  const theme = useProgress((s) => s.settings.theme)
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'system') delete root.dataset.theme
    else root.dataset.theme = theme

    const sync = () => {
      const wood = getComputedStyle(root).getPropertyValue('--c-wood').trim()
      const meta = document.querySelector('meta[name="theme-color"]')
      if (meta && wood) meta.setAttribute('content', wood)
    }
    sync()
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [theme])
}

function Brand() {
  return (
    <NavLink
      to="/"
      className="flex min-h-11 min-w-11 items-center justify-center gap-3 rounded-[var(--radius-md)] no-underline lg:justify-start"
      aria-label={`${t.app.name} — ${t.nav.home}`}
    >
      <Logo />
      <span className="hidden font-display text-2xl font-semibold tracking-tight text-ink lg:inline" style={{ fontVariationSettings: "'opsz' 72" }}>
        {t.app.name}
      </span>
    </NavLink>
  )
}

/**
 * Mỗi trang có tiêu đề riêng (`<title>` = h1 — tên app); khi đổi trang bằng điều hướng trong app thì đưa tiêu điểm
 * về h1 để trình đọc màn hình đọc trang mới (WCAG 2.4.2, 2.4.3). Trang lazy có thể chưa dựng xong nên chờ h1 xuất hiện.
 */
function useRouteAnnounce(pathname: string) {
  // Đổi ngôn ngữ cũng dựng lại tiêu đề tab ngay (SPEC §13.6), không đợi lần chuyển trang sau.
  const lang = getLanguage()
  const lastPath = useRef<string | null>(null)
  useEffect(() => {
    // Chỉ chuyển tiêu điểm khi đổi trang; đổi ngôn ngữ thì chỉ cập nhật tiêu đề tab.
    const isFirst = lastPath.current === null || lastPath.current === pathname
    lastPath.current = pathname
    let frame = 0
    let tries = 0
    const attempt = () => {
      const h1 = document.querySelector<HTMLElement>('main h1')
      if (!h1) {
        if (tries++ < 120) frame = requestAnimationFrame(attempt)
        return
      }
      document.title = `${h1.textContent ?? ''} — ${t.app.name}`
      if (!isFirst) {
        h1.tabIndex = -1
        h1.focus({ preventScroll: true })
      }
    }
    attempt()
    return () => cancelAnimationFrame(frame)
  }, [pathname, lang])
}

export function Layout() {
  useTheme()
  const { pathname } = useLocation()
  useRouteAnnounce(pathname)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const sideLink = ({ isActive }: { isActive: boolean }) =>
    [
      'flex min-h-14 flex-col items-center justify-center gap-1 rounded-[var(--radius-md)] px-1 py-1.5 text-center text-xs font-semibold leading-tight no-underline transition-colors lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:py-0 lg:text-left lg:text-base',
      isActive ? 'bg-accent text-accent-ink' : 'text-ink-soft hover:bg-surface-2',
    ].join(' ')

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[5rem_1fr] lg:grid-cols-[17rem_1fr] short:block">
      <a href="#main" className="sr-only-focusable fixed left-3 top-3 z-50 rounded-md bg-accent px-4 py-2 text-accent-ink">
        {t.app.skipToContent}
      </a>

      {/* Thanh rail (tablet 768–1023 px) → thanh bên đầy đủ (desktop ≥ 1024 px) */}
      <aside
        data-testid="side-nav"
        className="hidden border-r border-line bg-surface/70 md:sticky md:top-0 md:flex md:h-dvh md:flex-col md:items-center md:px-1.5 md:py-5 lg:items-stretch lg:px-5 lg:py-7 short:hidden"
      >
        <Brand />
        <p className="mt-2 hidden pl-0.5 text-sm text-ink-soft lg:block">{t.app.tagline}</p>
        <nav aria-label={t.app.mainNav} className="mt-6 flex w-full flex-col gap-1.5 lg:mt-8">
          {navItems().map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={sideLink}>
              <n.icon size={22} />
              <span>{n.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto w-full">
          <NavLink to="/cai-dat" className={sideLink}>
            <SettingsIcon size={22} />
            <span>{t.nav.settings}</span>
          </NavLink>
        </div>
      </aside>

      <div className="min-w-0">
        {/* Thanh trên (mobile dọc < 768 px) — ẩn ở tablet/desktop và khi điện thoại nằm ngang */}
        <div
          data-testid="mobile-topbar"
          className="wood-bar sticky top-0 z-30 flex items-center justify-between px-4 py-2.5 md:hidden short:hidden"
          style={{ paddingTop: 'max(0.625rem, env(safe-area-inset-top))' }}
        >
          <NavLink to="/" className="flex items-center gap-2.5 no-underline" aria-label={`${t.app.name} — ${t.nav.home}`}>
            <Logo size={30} />
            <span className="font-display text-xl font-semibold text-wood-ink">{t.app.name}</span>
          </NavLink>
          <NavLink
            to="/cai-dat"
            aria-label={t.nav.settings}
            className={({ isActive }) =>
              [
                'grid h-11 w-11 place-items-center rounded-full text-wood-ink no-underline transition-colors hover:bg-[color-mix(in_srgb,var(--c-wood-ink)_16%,transparent)]',
                isActive ? 'bg-[color-mix(in_srgb,var(--c-wood-ink)_24%,transparent)] ring-2 ring-wood-ink/70' : '',
              ].join(' ')
            }
          >
            <SettingsIcon size={24} />
          </NavLink>
        </div>

        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-4xl px-4 pb-28 pt-6 sm:px-8 sm:pt-10 md:pb-12 lg:pb-16 short:max-w-none short:pb-4 short:pl-24 short:pr-4 short:pt-3"
        >
          <RouteErrorBoundary chrome>
            <StorageBanner />
            <UpdateNotice />
            <AudioNotice />
            <SessionBar />
          </RouteErrorBoundary>
          <RouteErrorBoundary key={pathname}>
            <Suspense fallback={<p className="py-6 text-ink-soft">{t.app.loading}</p>}>
              <Outlet />
            </Suspense>
          </RouteErrorBoundary>
        </main>
      </div>

      {/* Thanh dưới (mobile dọc < 768 px) → thanh dọc mỏng khi điện thoại nằm ngang */}
      <nav
        aria-label={t.app.mainNav}
        data-testid="bottom-nav"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur md:hidden short:inset-x-auto short:inset-y-0 short:left-0 short:flex short:w-[4.5rem] short:flex-col short:border-r short:border-t-0"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <ul className="mx-auto grid max-w-xl grid-cols-4 short:flex short:flex-1 short:flex-col short:justify-around short:py-1">
          {navItems().map((n) => (
            <li key={n.to}>
              <NavLink
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  [
                    'flex min-h-16 flex-col items-center justify-center gap-0.5 px-1 text-xs font-semibold no-underline short:min-h-12',
                    isActive ? 'text-accent' : 'text-ink-soft',
                  ].join(' ')
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={['grid h-8 w-14 place-items-center rounded-full transition-colors short:h-7 short:w-12', isActive ? 'bg-accent-soft' : ''].join(' ')}>
                      <n.icon size={22} />
                    </span>
                    {n.label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
          <li className="hidden short:block">
            <NavLink
              to="/cai-dat"
              aria-label={t.nav.settings}
              className={({ isActive }) =>
                ['flex min-h-12 flex-col items-center justify-center gap-0.5 px-1 text-xs font-semibold no-underline', isActive ? 'text-accent' : 'text-ink-soft'].join(' ')
              }
            >
              {({ isActive }) => (
                <>
                  <span className={['grid h-7 w-12 place-items-center rounded-full', isActive ? 'bg-accent-soft' : ''].join(' ')}>
                    <SettingsIcon size={22} />
                  </span>
                  {t.nav.settings}
                </>
              )}
            </NavLink>
          </li>
        </ul>
      </nav>
    </div>
  )
}
