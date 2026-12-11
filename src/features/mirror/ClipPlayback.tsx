import { useEffect, useRef, useState } from 'react'
import { Button, ChecklistItems, Card, DownloadIcon, PauseIcon, PlayIcon, Segmented, TrashIcon } from '../../design'
import { getLesson, getLessons } from '../../content/violin'
import { t } from '../../i18n'
import { useProgress } from '../../store/progress'
import { CompareView } from './Compare'
import { clipNumber, fileExtension, seekTarget, type Clip } from './clips'

const NO_CHECKS: readonly string[] = []

/** Phát lại một đoạn quay: lật gương như lúc quay, tốc độ 0,5×/1×, lặp, tua từng 5 giây. */
function Player({ clip }: { clip: Clip }) {
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<'0.5' | '1'>('1')
  const [loop, setLoop] = useState(false)

  useEffect(() => {
    if (video.current) video.current.playbackRate = Number(speed)
  }, [speed, clip.id])

  const toggle = () => {
    const v = video.current
    if (!v) return
    if (v.paused) void v.play().catch(() => setPlaying(false))
    else v.pause()
  }
  const seek = (delta: number) => {
    const v = video.current
    if (!v) return
    const dur = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : clip.seconds
    v.currentTime = seekTarget(v.currentTime, delta, dur)
  }

  return (
    <div>
      <div className="overflow-hidden rounded-[var(--radius-md)] border border-line bg-[var(--c-mat-ebony)]">
        <video
          ref={video}
          key={clip.id}
          src={clip.url}
          playsInline
          preload="metadata"
          loop={loop}
          onLoadedMetadata={(e) => {
            // Clip webm không có độ dài: nhích tới 0,01 s để hiện khung hình đầu thay vì ô đen.
            const v = e.currentTarget
            if (v.currentTime === 0) v.currentTime = 0.01
          }}
          aria-label={t.mirror.playbackLabel}
          data-testid="clip-video"
          data-mirrored={clip.mirrored ? 'true' : 'false'}
          className="mx-auto max-h-[50dvh] w-full"
          style={clip.mirrored ? { transform: 'scaleX(-1)' } : undefined}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button onClick={toggle} icon={playing ? <PauseIcon size={20} /> : <PlayIcon size={20} />} data-testid="clip-play">
          {playing ? t.mirror.pause : t.mirror.play}
        </Button>
        <Button variant="secondary" onClick={() => seek(-5)}>
          {t.mirror.back5}
        </Button>
        <Button variant="secondary" onClick={() => seek(5)}>
          {t.mirror.forward5}
        </Button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
        <Segmented
          label={t.mirror.speed}
          value={speed}
          onChange={setSpeed}
          options={[
            { value: '0.5', label: t.mirror.speedOption(t.mirror.speedHalf) },
            { value: '1', label: t.mirror.speedOption(t.mirror.speedOne) },
          ]}
        />
        <label className="flex min-h-11 cursor-pointer items-center gap-2 font-medium">
          <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} className="h-5 w-5 accent-[var(--c-accent)]" />
          {t.mirror.loop}
        </label>
      </div>
    </div>
  )
}

/** Checklist `selfCheck` của một bài; đánh dấu ở đây ghi thẳng vào tiến độ như trong bài. */
function LessonChecklist({ lessonId }: { lessonId: string }) {
  const lesson = getLesson(lessonId)
  const checks = useProgress((s) => s.lessons[lessonId]?.checks ?? NO_CHECKS)
  const toggle = useProgress((s) => s.toggleCheck)
  if (!lesson) return null
  return (
    <div data-testid="mirror-checklist">
      <h3 className="mb-2">{t.mirror.checklistFor(`${lesson.id} · ${lesson.title}`)}</h3>
      <ChecklistItems items={lesson.selfCheck} checked={checks} onToggle={(id) => toggle(lesson.id, id)} />
    </div>
  )
}

/**
 * Xem lại đoạn quay NGAY BÊN CẠNH checklist của bài (điện thoại: video trên, checklist dưới).
 * Từ công cụ độc lập (`lessonId` không có) thì chọn bài để lấy checklist.
 */
export function ClipReview({
  clips,
  lessonId,
  onDelete,
}: {
  clips: readonly Clip[]
  lessonId?: string
  onDelete: (id: number) => void
}) {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [picked, setPicked] = useState<string>('')
  const [comparing, setComparing] = useState(false)
  // Còn < 2 đoạn thì tắt chế độ so sánh hẳn (không tự mở lại khi quay thêm đoạn).
  if (comparing && clips.length < 2) setComparing(false)
  const compare = comparing && clips.length >= 2
  const clip = clips.find((c) => c.id === selectedId) ?? clips[0]
  const activeLesson = lessonId ?? picked

  return (
    <Card data-testid="clip-review">
      <h2>{t.mirror.clipsTitle}</h2>
      <p className="mt-1 text-sm text-ink-soft">{t.mirror.clipsNote}</p>
      {clips.length === 0 ? (
        <p className="mt-3 text-ink-soft">{t.mirror.clipsEmpty}</p>
      ) : (
        <>
          <ul className="mt-3 flex flex-wrap gap-2">
            {clips.map((c) => {
              const n = clipNumber(clips, c.id)
              const active = c.id === clip?.id
              return (
                <li key={c.id} className="flex items-center gap-1 rounded-[var(--radius-md)] border border-line bg-surface-2 p-1">
                  <button
                    type="button"
                    onClick={() => setSelectedId(c.id)}
                    aria-pressed={active}
                    aria-label={`${t.mirror.watchClip}: ${t.mirror.clipLabel(n, Math.round(c.seconds))}`}
                    className={['min-h-11 rounded-[var(--radius-sm)] px-3 font-semibold', active ? 'bg-accent text-accent-ink' : 'text-ink'].join(' ')}
                  >
                    {t.mirror.clipLabel(n, Math.round(c.seconds))}
                  </button>
                  <a
                    href={c.url}
                    download={`virtuosolo-${n}.${fileExtension(c.mime)}`}
                    aria-label={`${t.mirror.download}: ${t.mirror.clipLabel(n, Math.round(c.seconds))}`}
                    className="grid h-11 w-11 place-items-center rounded-[var(--radius-sm)] text-accent hover:bg-accent-soft"
                    data-testid="clip-download"
                  >
                    <DownloadIcon size={20} />
                  </a>
                  <button
                    type="button"
                    onClick={() => onDelete(c.id)}
                    aria-label={`${t.mirror.deleteClip}: ${t.mirror.clipLabel(n, Math.round(c.seconds))}`}
                    className="grid h-11 w-11 place-items-center rounded-[var(--radius-sm)] text-bad hover:bg-bad-soft"
                    data-testid="clip-delete"
                  >
                    <TrashIcon size={20} />
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="mt-3">
            {clips.length >= 2 ? (
              <>
                {!compare && (
                  <Button variant="secondary" onClick={() => setComparing(true)} data-testid="compare-open">
                    {t.mirror.compareOpen}
                  </Button>
                )}
                <p className="mt-2 text-sm text-ink-soft" data-testid="compare-memory-note">
                  {t.mirror.compareMemory}
                </p>
              </>
            ) : (
              <p className="text-sm text-ink-soft">{t.mirror.compareNeed}</p>
            )}
          </div>
          {compare && <CompareView clips={clips} onClose={() => setComparing(false)} />}
          {!compare && (
          <div className="mt-4 grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="mb-2">{t.mirror.playbackTitle}</h3>
              {clip && <Player clip={clip} />}
            </div>
            <div>
              <h2 className="sr-only">{t.mirror.checklistTitle}</h2>
              {!lessonId && (
                <div className="mb-3">
                  <label htmlFor="mirror-lesson" className="mb-1 block font-semibold">
                    {t.mirror.pickLesson}
                  </label>
                  <select
                    id="mirror-lesson"
                    value={picked}
                    onChange={(e) => setPicked(e.target.value)}
                    className="min-h-11 w-full rounded-[var(--radius-sm)] border border-line bg-surface px-3 text-ink"
                  >
                    <option value="">{t.mirror.noLesson}</option>
                    {getLessons().map((l) => (
                      <option key={l.id} value={l.id}>
                        {t.mirror.lessonOption(l.id, l.title)}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {activeLesson ? <LessonChecklist lessonId={activeLesson} /> : <p className="text-ink-soft">{t.mirror.noLesson}</p>}
            </div>
          </div>
          )}
        </>
      )}
    </Card>
  )
}
