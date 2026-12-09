import { useEffect, useRef, useState } from 'react'
import { isAudioSupported, unlockAudio } from '../../audio/engine'
import { Drone as DroneSynth } from '../../audio/synth/synth'
import { Button, Notice, PlayIcon, Segmented, StopIcon, Toggle } from '../../design'
import { t } from '../../i18n'
import { NOTE_LETTERS, midiToHz, midiToNote, parseNote } from '../../music/notes'
import { VIOLIN_STRINGS } from '../../music/violin'
import { useProgress } from '../../store/progress'

const OCTAVES = [2, 3, 4, 5] as const

export interface DroneProps {
  /** Ví dụ 'A4' */
  initialNote?: string
  compact?: boolean
}

export function Drone({ initialNote = 'A4', compact = false }: DroneProps) {
  const a4 = useProgress((s) => s.settings.a4)
  const initialMidi = Number.isNaN(parseNote(initialNote)) ? 69 : parseNote(initialNote)
  const init = midiToNote(initialMidi)
  const [letter, setLetter] = useState<string>(init.letter)
  const [octave, setOctave] = useState<number>(init.octave)
  const [fifth, setFifth] = useState(false)
  const [playing, setPlaying] = useState(false)
  const synth = useRef<DroneSynth | null>(null)

  const midi = parseNote(`${letter.replace('♯', '#')}${octave}`)
  const hz = midiToHz(midi, a4)
  const noteName = midiToNote(midi)

  // Cập nhật nốt đang phát mà không ngắt.
  useEffect(() => {
    synth.current?.update(hz, fifth)
  }, [hz, fifth])

  useEffect(
    () => () => {
      synth.current?.stop()
    },
    [],
  )

  useEffect(() => {
    const onHide = () => {
      if (document.hidden) {
        synth.current?.stop()
        setPlaying(false)
      }
    }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [])

  async function toggle() {
    if (playing) {
      synth.current?.stop()
      setPlaying(false)
      return
    }
    const ctx = await unlockAudio()
    if (!synth.current) synth.current = new DroneSynth(ctx)
    synth.current.start(hz, fifth)
    setPlaying(true)
  }

  if (!isAudioSupported()) {
    return (
      <Notice tone="warn" title={t.drone.title}>
        {t.drone.noAudio}
      </Notice>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="font-num text-[6rem] leading-none sm:text-[8rem]" aria-live="polite">
          {noteName.letter}
          <span className="ml-1 align-top text-3xl text-ink-soft">{noteName.octave}</span>
        </p>
        <p className="font-display text-xl text-ink-soft">
          {noteName.solfege} · {Math.round(hz * 10) / 10} {t.common.hz}
          {fifth && ` + ${midiToNote(midi + 7).letter}${midiToNote(midi + 7).octave}`}
        </p>
      </div>

      <div>
        <p className="mb-2 font-medium" id="drone-note-label">
          {t.drone.noteLabel}
        </p>
        <div role="radiogroup" aria-labelledby="drone-note-label" className="grid grid-cols-6 gap-2 sm:grid-cols-12">
          {NOTE_LETTERS.map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={n === letter}
              onClick={() => setLetter(n)}
              className={[
                'min-h-11 rounded-[var(--radius-sm)] border-2 font-semibold transition-colors',
                n === letter ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface hover:border-accent',
              ].join(' ')}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Segmented label={t.drone.octaveLabel} value={octave} onChange={setOctave} options={OCTAVES.map((o) => ({ value: o, label: String(o) }))} />
        <div className="min-w-0 flex-1 sm:max-w-xs">
          <Toggle checked={fifth} onChange={setFifth} label={t.drone.fifth} hint={compact ? undefined : t.drone.fifthHint} />
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-ink-soft">{t.drone.presets}</p>
        <div className="flex flex-wrap gap-2">
          {VIOLIN_STRINGS.map((s) => {
            const n = midiToNote(s.midi)
            return (
              <Button
                key={s.id}
                variant="secondary"
                onClick={() => {
                  setLetter(n.letter)
                  setOctave(n.octave)
                }}
              >
                {s.id} ({s.solfege})
              </Button>
            )
          })}
        </div>
      </div>

      <Button size="lg" className="w-full" onClick={() => void toggle()} icon={playing ? <StopIcon /> : <PlayIcon />} aria-pressed={playing}>
        {playing ? t.drone.stop : t.drone.start}
      </Button>
      {playing && (
        <p role="status" className="text-center text-ink-soft">
          {t.drone.playing(noteName.name)}
        </p>
      )}
      {!compact && <p className="text-sm text-ink-soft">{t.drone.tip}</p>}
    </div>
  )
}
