import { Link } from 'react-router'
import { BookIcon, ChevronRightIcon, FingerboardIcon, MirrorIcon, MetronomeIcon, DroneIcon, PageHeader, TunerIcon, VibratoIcon } from '../design'
import { t } from '../i18n'

const tools = () => [
  { to: '/cong-cu/len-day', label: t.tools.tuner, desc: t.tools.tunerDesc, icon: TunerIcon, mic: true },
  { to: '/cong-cu/metronome', label: t.tools.metronome, desc: t.tools.metronomeDesc, icon: MetronomeIcon, mic: false },
  { to: '/cong-cu/drone', label: t.tools.drone, desc: t.tools.droneDesc, icon: DroneIcon, mic: false },
  { to: '/cong-cu/can-dan', label: t.tools.fingerboard, desc: t.tools.fingerboardDesc, icon: FingerboardIcon, mic: false },
  { to: '/cong-cu/guong', label: t.tools.mirror, desc: t.tools.mirrorDesc, icon: MirrorIcon, mic: false, camera: true },
  { to: '/cong-cu/rung-ngon', label: t.tools.vibrato, desc: t.tools.vibratoDesc, icon: VibratoIcon, mic: true },
  { to: '/luyen-tap', label: t.tools.practice, desc: t.tools.practiceDesc, icon: BookIcon, mic: true },
] as const

export default function ToolsHub() {
  return (
    <div>
      <PageHeader title={t.tools.title}>{t.tools.intro}</PageHeader>
      <ul className="grid gap-3 sm:grid-cols-2">
        {tools().map((tool) => (
          <li key={tool.to}>
            <Link
              to={tool.to}
              className="flex min-h-28 items-center gap-4 rounded-[var(--radius-lg)] border border-line bg-surface p-4 text-ink no-underline transition-colors hover:border-accent card-shadow"
            >
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
                <tool.icon size={28} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl font-semibold">{tool.label}</span>
                <span className="block text-sm text-ink-soft">{tool.desc}</span>
                {'camera' in tool && tool.camera && <span className="mt-1 inline-block rounded-full bg-rosin-soft px-2 py-0.5 text-xs font-semibold text-rosin-ink">{t.tools.needsCamera}</span>}
                {tool.mic && <span className="mt-1 inline-block rounded-full bg-rosin-soft px-2 py-0.5 text-xs font-semibold text-rosin-ink">{t.tools.needsMic}</span>}
              </span>
              <ChevronRightIcon className="shrink-0 text-ink-faint" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
