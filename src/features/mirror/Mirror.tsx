import { useCallback, useEffect, useRef, useState } from 'react'
import { Button, ControlTray, InstrumentFaceplate, MirrorIcon, Notice, RecordIcon, Segmented, StopIcon, SwitchCameraIcon, Toggle } from '../../design'
import { GUIDE_PRESET_IDS, mirrorGuide, presetGuides, type GuidePresetId } from '../../geometry/guides'
import { t } from '../../i18n'
import { ClipReview } from './ClipPlayback'
import { GuideOverlay, type GuideItem } from './GuideOverlay'
import { MAX_CLIP_SECONDS, TIMER_OPTIONS, type TimerSeconds } from './clips'
import { useCamera, type CameraState } from './useCamera'
import { useRecorder } from './useRecorder'

export interface MirrorProps {
  /** Bộ đường gióng ban đầu (từ `preset.guide` của bài học) */
  initialGuide?: GuidePresetId
  /** Bài học đang chứa gương: checklist của bài này hiện cạnh đoạn quay */
  lessonId?: string
  /** Bản gọn khi nhúng trong bài học */
  compact?: boolean
}

function CameraGate({ state, onStart }: { state: CameraState; onStart: () => void }) {
  const m = t.mirror
  switch (state) {
    case 'idle':
      return (
        <div className="rounded-[var(--radius-lg)] border border-line bg-surface-2 p-6 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent-soft text-accent">
            <MirrorIcon size={32} />
          </span>
          <h2 className="mt-4">{m.idleTitle}</h2>
          <p className="mx-auto mt-2 max-w-md text-ink-soft">{m.idleBody}</p>
          <Button size="lg" className="mt-5" onClick={onStart} icon={<MirrorIcon size={22} />} data-testid="camera-start">
            {m.idleButton}
          </Button>
        </div>
      )
    case 'requesting':
      return (
        <Notice tone="info" title={m.requestingTitle} role="status">
          {m.requestingBody}
        </Notice>
      )
    case 'denied':
      return (
        <Notice tone="danger" role="alert" title={m.deniedTitle} action={<Button onClick={onStart}>{m.deniedButton}</Button>}>
          {m.deniedBody}
        </Notice>
      )
    case 'no-device':
      return (
        <Notice tone="warn" role="alert" title={m.noDeviceTitle} action={<Button onClick={onStart}>{m.noDeviceButton}</Button>}>
          {m.noDeviceBody}
        </Notice>
      )
    case 'unsupported':
      return (
        <Notice tone="warn" role="alert" title={m.unsupportedTitle}>
          {m.unsupportedBody}
        </Notice>
      )
    default:
      return (
        <Notice tone="danger" role="alert" title={m.errorTitle} action={<Button onClick={onStart}>{m.errorButton}</Button>}>
          {m.errorBody}
        </Notice>
      )
  }
}

const toItems = (preset: GuidePresetId): GuideItem[] => presetGuides(preset)

/** Gương camera: hình lật gương + đường gióng kéo/xoay được + tự quay và xem lại (SPEC §10.1–10.2). */
export function Mirror({ initialGuide = 'front', lessonId, compact = false }: MirrorProps) {
  const abortRef = useRef<() => void>(() => undefined)
  const camera = useCamera(() => abortRef.current())
  const [flipped, setFlipped] = useState(true)
  const [preset, setPreset] = useState<GuidePresetId>(initialGuide)
  const [guides, setGuides] = useState<GuideItem[]>(() => toItems(initialGuide))
  // Bài 2.1 (bộ "tự do" trên cận cảnh bàn tay): mặc định ẩn đường gióng để đỡ rối; bật lại bằng công tắc.
  const [showGuides, setShowGuides] = useState(!(lessonId && initialGuide === 'free'))
  const [timer, setTimer] = useState<TimerSeconds>(3)
  const recorder = useRecorder(camera.stream, flipped)
  useEffect(() => {
    abortRef.current = recorder.abort
  })

  // Khung hình: tỉ lệ thật của video + kích thước hiển thị (cho lớp đường gióng).
  const video = useRef<HTMLVideoElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const [ratio, setRatio] = useState(16 / 9)
  const [size, setSize] = useState({ w: 640, h: 360 })

  useEffect(() => {
    const v = video.current
    if (v) v.srcObject = camera.stream
  }, [camera.stream])

  useEffect(() => {
    const el = frame.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && r.height > 0) setSize({ w: Math.round(r.width), h: Math.round(r.height) })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [camera.state])

  const onMeta = useCallback(() => {
    const v = video.current
    if (v && v.videoWidth > 0 && v.videoHeight > 0) setRatio(v.videoWidth / v.videoHeight)
  }, [])

  const choosePreset = (p: GuidePresetId) => {
    setPreset(p)
    setGuides(toItems(p))
  }
  const toggleFlip = (value: boolean) => {
    if (value === flipped) return
    // Lật hình thì đường gióng cũng lật toạ độ để vẫn bám đúng chỗ trên người.
    setGuides((list) => list.map((g) => ({ ...g, ...mirrorGuide(g) })))
    setFlipped(value)
  }
  const change = (next: GuideItem) => setGuides((list) => list.map((g) => (g.id === next.id ? next : g)))

  const live = camera.state === 'live'
  const rec = recorder.phase

  return (
    <div className="space-y-6">
      <p className="text-sm text-ink-soft">{t.mirror.privacy}</p>

      {!live && <CameraGate state={camera.state} onStart={() => void camera.start()} />}

      {live && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <InstrumentFaceplate padding="sm">
            <div
              ref={frame}
              className="relative mx-auto overflow-hidden rounded-[var(--radius-md)] border border-line bg-[var(--c-mat-ebony)]"
              style={{ aspectRatio: String(ratio), width: `min(100%, calc(${compact ? 60 : 72}dvh * ${ratio}))` }}
            >
              <video
                ref={video}
                autoPlay
                muted
                playsInline
                onLoadedMetadata={onMeta}
                aria-label={flipped ? t.mirror.videoLabelFlipped : t.mirror.videoLabel}
                data-testid="mirror-video"
                data-flipped={flipped ? 'true' : 'false'}
                className="absolute inset-0 h-full w-full object-contain"
                style={flipped ? { transform: 'scaleX(-1)' } : undefined}
              />
              {showGuides && <GuideOverlay guides={guides} size={size} onChange={change} />}

              {rec === 'starting' && (
                <div className="absolute inset-0 grid place-items-center bg-black/45 text-center text-white" role="status" data-testid="recording-starting">
                  <span className="px-6 text-xl font-semibold">{t.mirror.startingMic}</span>
                </div>
              )}
              {rec === 'countdown' && (
                <div className="absolute inset-0 grid place-items-center bg-black/45" role="status" aria-live="polite">
                  <span className="sr-only">{t.mirror.countdownAria(recorder.countdown)}</span>
                  <span aria-hidden="true" className="font-num text-[10rem] font-bold leading-none text-white [text-shadow:0_4px_24px_rgba(0,0,0,0.8)]" data-testid="countdown">
                    {recorder.countdown}
                  </span>
                </div>
              )}
              {(rec === 'starting' || rec === 'countdown') && (
                <button
                  type="button"
                  onClick={recorder.cancel}
                  data-testid="overlay-cancel"
                  className="absolute bottom-3 left-1/2 min-h-14 -translate-x-1/2 rounded-[var(--radius-md)] bg-surface px-8 text-lg font-semibold text-ink shadow-lg"
                >
                  {t.mirror.cancelCountdown}
                </button>
              )}
              {rec === 'recording' && (
                <button
                  type="button"
                  onClick={recorder.stop}
                  data-testid="overlay-stop"
                  className="absolute bottom-3 left-1/2 flex min-h-14 -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-[var(--radius-md)] bg-bad px-6 text-lg font-semibold text-accent-ink shadow-lg"
                >
                  <StopIcon size={24} />
                  {t.mirror.recordStop}
                </button>
              )}
              {rec === 'recording' && (
                <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/70 px-3 py-1.5 text-white" data-testid="recording-badge">
                  <span className="motion-safe:animate-pulse h-3 w-3 rounded-full bg-[var(--c-bad)]" aria-hidden="true" />
                  <span className="font-semibold">{t.mirror.recordingNow}</span>
                  <span className="font-num" aria-hidden="true">
                    {t.mirror.elapsed(Math.floor(recorder.elapsed), MAX_CLIP_SECONDS)}
                  </span>
                </div>
              )}
            </div>
          </InstrumentFaceplate>

          <ControlTray className="space-y-5">
            <section aria-label={t.mirror.recordTitle}>
              <h2 className="text-lg">{t.mirror.recordTitle}</h2>
              <p className="mt-1 text-sm text-ink-soft">{t.mirror.recordHint}</p>
              {!recorder.supported ? (
                <div className="mt-2">
                  <Notice tone="info" title={t.mirror.recorderUnsupportedTitle}>
                    {t.mirror.recorderUnsupportedBody}
                  </Notice>
                </div>
              ) : (
                <>
                  {rec === 'idle' && (
                    <>
                      <Segmented
                        className="mt-2"
                        label={t.mirror.timerLabel}
                        value={timer}
                        onChange={setTimer}
                        options={TIMER_OPTIONS.map((s) => ({ value: s, label: t.mirror.timerOption(s) }))}
                      />
                      <Button size="lg" className="mt-3 w-full" onClick={() => recorder.start(timer)} icon={<RecordIcon size={22} />} data-testid="record-start">
                        {t.mirror.recordStart}
                      </Button>
                    </>
                  )}
                  {(rec === 'countdown' || rec === 'starting') && (
                    <Button size="lg" variant="secondary" className="mt-3 w-full" onClick={recorder.cancel} data-testid="record-cancel">
                      {t.mirror.cancelCountdown}
                    </Button>
                  )}
                  {rec === 'recording' && (
                    <Button size="lg" variant="danger" className="mt-3 w-full min-h-16 text-xl" onClick={recorder.stop} icon={<StopIcon size={26} />} data-testid="record-stop">
                      {t.mirror.recordStop}
                    </Button>
                  )}
                  <p className="mt-2 text-sm text-ink-soft" aria-live="polite">
                    {recorder.limitHit ? t.mirror.limitReached : recorder.withSound === true ? t.mirror.soundNote : recorder.withSound === false ? t.mirror.noSoundNote : ''}
                  </p>
                  {recorder.error && (
                    <div className="mt-2">
                      <Notice tone="warn" role="alert">
                        {t.mirror.recordError}
                      </Notice>
                    </div>
                  )}
                </>
              )}
            </section>

            <section aria-label={t.mirror.guidesTitle}>
              <h2 className="text-lg">{t.mirror.guidesTitle}</h2>
              <Segmented
                className="mt-2"
                label={t.mirror.presetLabel}
                value={preset}
                onChange={choosePreset}
                options={GUIDE_PRESET_IDS.map((id) => ({ value: id, label: t.mirror.presets[id] }))}
              />
              <p className="mt-2 text-sm text-ink-soft">{t.mirror.presetHints[preset]}</p>
              <p className="mt-2 text-sm text-ink-soft">{t.mirror.guideHelp}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => setGuides(toItems(preset).map((g) => (flipped ? { ...g, ...mirrorGuide(g) } : g)))} data-testid="guides-reset">
                  {t.mirror.resetGuides}
                </Button>
              </div>
              <Toggle checked={showGuides} onChange={setShowGuides} label={t.mirror.showGuides} />
              <Toggle checked={flipped} onChange={toggleFlip} label={t.mirror.flip} hint={t.mirror.flipHint} />
            </section>

            <div className="flex flex-wrap gap-2">
              {camera.canSwitch && (
                <Button variant="secondary" onClick={camera.switchCamera} icon={<SwitchCameraIcon size={20} />} disabled={rec !== 'idle'}>
                  {t.mirror.switchCamera}
                </Button>
              )}
              <Button variant="secondary" onClick={camera.stop} disabled={rec === 'recording'} data-testid="camera-stop">
                {t.mirror.stopCamera}
              </Button>
            </div>
          </ControlTray>
        </div>
      )}

      {(recorder.clips.length > 0 || (live && recorder.supported)) && <ClipReview clips={recorder.clips} lessonId={lessonId} onDelete={recorder.deleteClip} />}
    </div>
  )
}
