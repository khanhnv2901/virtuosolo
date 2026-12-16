import { Link } from 'react-router'
import { Card, PageHeader } from '../../design'
import { t } from '../../i18n'
import { CC_BY_SA_LEGAL_URL, ISSUES_URL, LIBRARIES, THIRD_PARTY_PATH, LICENSE_CONTENT_URL, LICENSE_URL, SECTION_IDS, STORAGE_KEYS, type SectionId } from './data'

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

function SectionExtras({ id }: { id: SectionId }) {
  const s = t.about.sections
  switch (id) {
    case 'safety':
      return (
        <ul className="list-disc space-y-1.5 pl-6">
          {s.safety.items.map((it) => (
            <li key={it}>{it}</li>
          ))}
        </ul>
      )
    case 'privacy':
      return (
        <>
          <p>{s.privacy.keysLabel}</p>
          <ul className="flex flex-wrap gap-2" data-testid="about-keys">
            {STORAGE_KEYS.map((k) => (
              <li key={k}>
                <code className="rounded-[var(--radius-md)] bg-surface-2 px-2 py-1 text-sm">{k}</code>
              </li>
            ))}
          </ul>
          <p>
            <Link to="/cai-dat" className="font-semibold">
              {s.privacy.dataLink}
            </Link>
          </p>
        </>
      )
    case 'sources':
      return (
        <>
          <p>{s.sources.librariesLabel}</p>
          <ul className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2" data-testid="about-libraries">
            {LIBRARIES.map((l) => (
              <li key={l.pkg}>
                {l.name} <span className="text-ink-soft">· {l.license}</span>
              </li>
            ))}
          </ul>
          <ul className="space-y-1.5">
            <li>
              <a href={LICENSE_URL} {...ext}>
                {s.sources.licenseCode}
              </a>
            </li>
            <li>
              <a href={LICENSE_CONTENT_URL} {...ext}>
                {s.sources.licenseContent}
              </a>
            </li>
            <li>
              <a href={`${import.meta.env.BASE_URL}${THIRD_PARTY_PATH}`} data-testid="about-third-party" {...ext}>
                {s.sources.thirdParty}
              </a>
            </li>
            <li>
              <a href={CC_BY_SA_LEGAL_URL} {...ext}>
                {s.sources.legalCode}
              </a>
            </li>
          </ul>
        </>
      )
    case 'feedback':
      return (
        <p>
          <a href={ISSUES_URL} className="font-semibold" {...ext}>
            {s.feedback.link}
          </a>
        </p>
      )
    case 'version':
      return (
        <p data-testid="about-version">
          {s.version.version} {__APP_VERSION__} · {s.version.buildDate} {__BUILD_DATE__}
        </p>
      )
    default:
      return null
  }
}

export default function AboutPage() {
  const sections = t.about.sections
  return (
    <div className="max-w-prose space-y-6">
      <PageHeader title={t.about.title}>{t.about.lead}</PageHeader>

      <nav aria-label={t.about.toc}>
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-rosin-ink">{t.about.toc}</p>
        <ol className="mt-2 list-decimal space-y-1 pl-6">
          {SECTION_IDS.map((id) => (
            <li key={id}>
              <a href={`#${id}`}>{sections[id].title}</a>
            </li>
          ))}
        </ol>
      </nav>

      {SECTION_IDS.map((id) => {
        const sec = sections[id]
        const paragraphs = 'paragraphs' in sec ? sec.paragraphs : []
        return (
          <Card key={id} className="scroll-mt-4 space-y-3 leading-relaxed" id={id} aria-labelledby={`${id}-h`} role="region">
            <h2 id={`${id}-h`}>{sec.title}</h2>
            {paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <SectionExtras id={id} />
          </Card>
        )
      })}
    </div>
  )
}
