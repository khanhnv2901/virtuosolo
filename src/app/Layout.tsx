import { Suspense, useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { BookIcon, ChartIcon, HomeIcon, Logo, SettingsIcon, ToolsIcon } from '../design'
import { t } from '../i18n'
import { useProgress } from '../store/progress'
import { SessionBar } from './SessionBar'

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
    <NavLink to="/" className="flex items-center gap-3 no-underline" aria-label={`${t.app.name} — ${t.nav.home}`}>
      <Logo />
      <span className="font-display text-2xl font-semibold tracking-tight text-ink" style={{ fontVariationSettings: "'opsz' 72" }}>
        {t.app.name}
      </span>
    </NavLink>
  )
}

export function Layout() {
  useTheme()
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const sideLink = ({ isActive }: { isActive: boolean }) =>
    [
      'flex items-center gap-3 rounded-[var(--radius-md)] px-4 min-h-12 font-semibold no-underline transition-colors',
      isActive ? 'bg-accent text-accent-ink' : 'text-ink-soft hover:bg-surface-2',
    ].join(' ')

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_1fr]">
      <a href="#main" className="sr-only-focusable fixed left-3 top-3 z-50 rounded-md bg-accent px-4 py-2 text-accent-ink">
        {t.app.skipToContent}
      </a>

      {/* Thanh bên (desktop) */}
      <aside className="hidden border-r border-line bg-surface/70 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:px-5 lg:py-7">
        <Brand />
        <p className="mt-2 pl-0.5 text-sm text-ink-soft">{t.app.tagline}</p>
        <nav aria-label={t.app.mainNav} className="mt-8 flex flex-col gap-1.5">
          {navItems().map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={sideLink}>
              <n.icon size={22} />
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto">
          <NavLink to="/cai-dat" className={sideLink}>
            <SettingsIcon size={22} />
            {t.nav.settings}
          </NavLink>
        </div>
      </aside>

      <div className="min-w-0">
        {/* Thanh trên (mobile dọc) — ẩn khi điện thoại nằm ngang */}
        <div
          className="wood-bar sticky top-0 z-30 flex items-center justify-between px-4 py-2.5 lg:hidden short:hidden"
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
          className="mx-auto w-full max-w-4xl px-4 pb-28 pt-6 sm:px-8 sm:pt-10 lg:pb-16 short:max-w-none short:pb-4 short:pl-24 short:pr-4 short:pt-3"
        >
          <SessionBar />
          <Suspense fallback={<p className="py-6 text-ink-soft">{t.app.loading}</p>}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      {/* Thanh dưới (mobile dọc) → thanh dọc mỏng khi điện thoại nằm ngang */}
      <nav
        aria-label={t.app.mainNav}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur lg:hidden short:inset-x-auto short:inset-y-0 short:left-0 short:flex short:w-[4.5rem] short:flex-col short:border-r short:border-t-0"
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
