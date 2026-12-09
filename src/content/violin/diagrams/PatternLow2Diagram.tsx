import { t } from '../../../i18n'
import { PatternStrip } from './PatternStrip'

export function PatternLow2Diagram() {
  const d = t.diagrams.patternLow2
  return (
    <PatternStrip
      title={d.title}
      desc={d.desc}
      heading={d.heading}
      fingers={[
        { finger: 0, semis: 0, letter: 'A' },
        { finger: 1, semis: 2, letter: 'B' },
        { finger: 2, semis: 3, letter: 'C' },
        { finger: 3, semis: 5, letter: 'D' },
      ]}
      gaps={[
        { from: 0, to: 2, half: false },
        { from: 2, to: 3, half: true },
        { from: 3, to: 5, half: false },
      ]}
      ghost={{ semis: 4, letter: 'C♯', caption: d.ghostCaption }}
      footer={d.footer}
    />
  )
}
