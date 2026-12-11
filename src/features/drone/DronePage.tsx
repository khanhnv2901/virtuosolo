import { useSearchParams } from 'react-router'
import { ToolPageHeader } from '../../design'
import { t } from '../../i18n'
import { midiToNote } from '../../music/notes'
import { parseNoteParam } from '../../music/violin'
import { usePracticeTimer } from '../../store/usePracticeTimer'
import { Drone } from './Drone'

export default function DronePage() {
  usePracticeTimer()
  // `?not=<midi>` (SPEC §13.4, nút "Luyện nốt này"): mở sẵn đúng nốt; giá trị sai thì bỏ qua.
  const [params] = useSearchParams()
  const midi = parseNoteParam(params.get('not'))
  const note = midi === null ? null : midiToNote(midi)
  return (
    <div>
      <ToolPageHeader title={t.drone.title}>{t.drone.intro}</ToolPageHeader>
      {note && (
        <p className="mb-4 rounded-[var(--radius-md)] bg-surface-2 p-3" data-testid="drone-practice-tip">
          {t.drone.practiceTip}
        </p>
      )}
      <Drone key={note?.name ?? 'default'} initialNote={note?.name} />
    </div>
  )
}
