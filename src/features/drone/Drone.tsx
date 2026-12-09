import { useCallback, useEffect, useRef, useState } from 'react'
import { isAudioSupported, unlockAudio } from '../../audio/engine'
import { useWakeLock } from '../../audio/useWakeLock'
import { useReportSounding, type SoundingProps } from '../../audio/useReportSounding'
import { Drone as DroneSynth } from '../../audio/synth/synth'
import { Button, NoteLabel, Notice, PlayIcon, QUERY_SHORT, RovingRadioGroup, Segmented, StopIcon, Toggle, useMedia } from '../../design'
import { t, noteName as fmtNote, stringName as fmtString } from '../../i18n'
import { NOTE_LETTERS, midiToHz, midiToNote, parseNote } from '../../music/notes'
import { VIOLIN_STRINGS } from '../../music/violin'
import { useProgress } from '../../store/progress'

const OCTAVES = [2, 3, 4, 5] as const

export interface DroneProps extends SoundingProps {
  /** Ví dụ 'A4' */
  initialNote?: string
  compact?: boolean
}

export function Drone({ initialNote = 'A4', compact = false, onSounding }: DroneProps) {
  const a4 = useProgress((s) => s.settings.a4)
  const initialMidi = Number.isNaN(parseNote(initialNote)) ? 69 : parseNote(initialNote)
  const init = midiToNote(initialMidi)
  const [letter, setLetter] = useState<string>(init.letter)
  const [octave, setOctave] = useState<number>(init.octave)
  const [fifth, setFifth] = useState(false)
  const [playing, setPlaying] = useState(false)
  const synth = useRef<DroneSynth | null>(null)
  const short = useMedia(QUERY_SHORT)
  useWakeLock(playing)
  const stopNow = useCallback(() => {
    synth.current?.stop()
    setPlaying(false)
  }, [])
  useReportSounding(onSounding, playing, stopNow)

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
    <div className="grid gap-5 short:grid-cols-2 short:items-start short:gap-x-6 short:gap-y-3">
      {/* Nốt + nút bật đặt trên cùng để nút chính luôn nhìn thấy mà không cần cuộn */}
      <div className="space-y-4 short:space-y-3">
        <div className="text-center">
          <div
            className={[
              'mx-auto inline-grid min-w-[9.5rem] place-items-center rounded-[var(--radius-lg)] border-4 px-6 py-2 transition-colors',
              playing ? 'border-accent bg-accent-soft/50 motion-safe:animate-pulse' : 'border-transparent',
            ].join(' ')}
            data-playing={playing}
          >
            <p className="font-num text-[5rem] leading-none sm:text-[7rem] short:text-[4rem]" aria-live="polite">
              <NoteLabel letter={noteName.letter} octave={noteName.octave} />
            </p>
          </div>
          <p className="mt-1 font-display text-xl text-ink-soft">
            {fmtNote(noteName)} · {Math.round(hz * 10) / 10} {t.common.hz}
            {fifth && ` + ${midiToNote(midi + 7).letter}${midiToNote(midi + 7).octave}`}
          </p>
          <p role="status" className="min-h-7 font-semibold text-accent">
            {playing ? t.drone.playing(noteName.name) : ' '}
          </p>
        </div>
        <Button size="lg" className="w-full" onClick={() => void toggle()} icon={playing ? <StopIcon /> : <PlayIcon />} aria-pressed={playing}>
          {playing ? t.drone.stop : t.drone.start}
        </Button>
        {!compact && <p className="text-sm text-ink-soft short:hidden">{t.drone.tip}</p>}
      </div>

      <div className="space-y-4 short:space-y-3">
        <div>
          <p className="mb-2 font-medium" id="drone-note-label">
            {t.drone.noteLabel}
          </p>
          <RovingRadioGroup
            value={letter}
            onChange={setLetter}
            labelledBy="drone-note-label"
            options={NOTE_LETTERS.map((n) => ({ value: n as string, label: n }))}
            className="grid grid-cols-6 gap-2 sm:grid-cols-12 short:grid-cols-6"
            itemClassName={(active, o) =>
              [
                'min-h-11 rounded-[var(--radius-sm)] border-2 font-semibold transition-colors',
                active ? 'border-accent bg-accent text-accent-ink' : o.label.length > 1 ? 'border-dashed border-line bg-surface-2 text-ink-soft hover:border-accent' : 'border-line bg-surface hover:border-accent',
              ].join(' ')
            }
          />
          <p className="mt-1 text-xs text-ink-soft">
            {t.drone.noteLegend}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between short:flex-wrap">
          <Segmented label={t.drone.octaveLabel} value={octave} onChange={setOctave} options={OCTAVES.map((o) => ({ value: o, label: String(o) }))} />
          <div className="min-w-0 sm:max-w-xs sm:flex-1 short:flex-none">
            <Toggle checked={fifth} onChange={setFifth} label={t.drone.fifth} hint={compact || short ? undefined : t.drone.fifthHint} />
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-ink-soft short:sr-only">{t.drone.presets}</p>
          <div className="flex flex-wrap gap-2 short:gap-1.5">
            {VIOLIN_STRINGS.map((s) => {
              const n = midiToNote(s.midi)
              const selected = s.midi === midi
              return (
                <Button
                  key={s.id}
                  variant={selected ? 'primary' : 'secondary'}
                  aria-pressed={selected}
                  className="short:!min-h-11 short:!px-2.5 short:text-sm"
                  onClick={() => {
                    setLetter(n.letter)
                    setOctave(n.octave)
                  }}
                >
                  {s.id} ({fmtString(s.id)})
                </Button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
