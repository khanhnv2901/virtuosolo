import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Button, PauseIcon, PlayIcon, Segmented } from '../../design'
import { t } from '../../i18n'
import { clipNumber, clockTime, compareSeek, defaultCompare, pickCompare, resumePlan, type Clip } from './clips'

const durationOf = (v: HTMLVideoElement | null, clip: Clip) => (v && Number.isFinite(v.duration) && v.duration > 0 ? v.duration : clip.seconds)
const FALLBACK: Clip = { id: -1, url: '', mime: '', seconds: 0, mirrored: false, recordedAt: 0 }
/** Sai lệch cho phép giữa hai đoạn trước khi kéo về cùng thời điểm (giây). */
const DRIFT_SECONDS = 0.25

/**
 * So sánh hai đoạn tự quay (SPEC §13.5): phát song song, một nút phát/dừng chung, cùng tốc độ, cùng tua 5 giây;
 * chỉ một đoạn có tiếng. Chỉ dùng Blob URL đã có trong bộ nhớ — không tạo hay lưu thêm gì.
 * ≥ 1024 px: cạnh nhau; nhỏ hơn: trên/dưới.
 */
export function CompareView({ clips, onClose }: { clips: readonly Clip[]; onClose: () => void }) {
  const [picked, setPicked] = useState<[number, number] | null>(null)
  // Đoạn đã chọn bị xoá → rơi về hai đoạn mới nhất (cha đóng chế độ so sánh khi còn < 2 đoạn).
  const pair = useMemo<[number, number]>(() => {
    const chosen = picked && picked.every((id) => clips.some((c) => c.id === id)) ? picked : null
    return chosen ?? defaultCompare(clips.map((c) => c.id)) ?? [-1, -1]
  }, [picked, clips])
  const [audible, setAudible] = useState<0 | 1>(0)
  const [speed, setSpeed] = useState<'0.5' | '1'>('1')
  const [playing, setPlaying] = useState(false)
  const vids = useRef<(HTMLVideoElement | null)[]>([null, null])
  const stampOf = (c: Clip) => t.mirror.compareStamp(clipNumber(clips, c.id), clockTime(c.recordedAt))
  const shown = pair.map((id) => clips.find((c) => c.id === id)) as [Clip | undefined, Clip | undefined]

  // Video đã gỡ khỏi trang vẫn có thể tiếp tục phát tiếng: dừng cả hai khi đổi đoạn hoặc rời màn hình.
  const [idA, idB] = pair
  useEffect(() => {
    const els = [...vids.current]
    return () => els.forEach((v) => v?.pause())
  }, [idA, idB])

  useEffect(() => {
    vids.current.forEach((v, i) => {
      if (v) {
        v.playbackRate = Number(speed)
        v.muted = audible !== i
      }
    })
  }, [speed, audible, pair])

  const syncPlaying = useCallback(() => {
    setPlaying(vids.current.some((v) => !!v && !v.paused && !v.ended))
  }, [])

  // Giữ hai đoạn cùng thời điểm khi đang phát (trừ đoạn đã dừng ở cuối).
  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      const [a, b] = [vids.current[0], vids.current[1]]
      if (!a || !b || a.paused || b.paused || a.ended || b.ended) return
      if (Math.abs(a.currentTime - b.currentTime) > DRIFT_SECONDS) b.currentTime = a.currentTime
    }, 400)
    return () => window.clearInterval(id)
  }, [playing])

  const durations = (): [number, number] => [durationOf(vids.current[0] ?? null, shown[0] ?? FALLBACK), durationOf(vids.current[1] ?? null, shown[1] ?? FALLBACK)]
  const currentTime = () => Math.max(vids.current[0]?.currentTime ?? 0, vids.current[1]?.currentTime ?? 0)

  const toggle = () => {
    const [a, b] = [vids.current[0], vids.current[1]]
    if (!a || !b) return
    if (playing) {
      a.pause()
      b.pause()
      return
    }
    // Phát tiếp từ thời điểm chung (đoạn đi xa nhất), kẹp theo từng đoạn; đoạn đã hết giữ ở cuối, không phát.
    const ended = a.ended && b.ended
    const plan = resumePlan(ended ? [Infinity, Infinity] : [a.currentTime, b.currentTime], durations())
    a.currentTime = plan.start[0]
    b.currentTime = plan.start[1]
    ;([a, b] as const).forEach((v, i) => {
      if (plan.play[i]) void v.play().catch(() => setPlaying(false))
    })
  }
  const seek = (delta: number) => {
    const [ta, tb] = compareSeek(currentTime(), delta, durations())
    if (vids.current[0]) vids.current[0].currentTime = ta
    if (vids.current[1]) vids.current[1].currentTime = tb
  }

  if (!shown[0] || !shown[1]) return null
  const frames = [shown[0], shown[1]] as const
  const stamps = frames.map(stampOf)

  return (
    <div className="mt-4 space-y-4 rounded-[var(--radius-md)] border border-line bg-surface-2 p-4" data-testid="compare">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3>{t.mirror.compareTitle}</h3>
        <Button variant="secondary" onClick={onClose} data-testid="compare-close">
          {t.mirror.compareClose}
        </Button>
      </div>
      <p className="text-sm text-ink-soft">{t.mirror.compareNote}</p>

      {clips.length > 2 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {([0, 1] as const).map((slot) => (
            <label key={slot} className="block">
              <span className="font-medium">{slot === 0 ? t.mirror.compareFirst : t.mirror.compareSecond}</span>
              <select
                value={pair[slot]}
                onChange={(e) => setPicked(pickCompare(pair, slot, Number(e.target.value)))}
                className="mt-1 block min-h-11 w-full rounded-[var(--radius-sm)] border border-line bg-surface px-3 text-ink"
                data-testid={`compare-pick-${slot}`}
              >
                {clips.map((c) => (
                  <option key={c.id} value={c.id}>
                    {stampOf(c)}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      )}

      <div className="grid gap-4 min-[1024px]:grid-cols-2" data-testid="compare-frames">
        {frames.map((clip, i) => (
          <figure key={clip.id} className="min-w-0" aria-label={t.mirror.compareFrameAria(stamps[i] as string)}>
            <div className="overflow-hidden rounded-[var(--radius-md)] border border-line bg-[var(--c-mat-ebony)]">
              <video
                ref={(el) => {
                  vids.current[i] = el
                }}
                src={clip.url}
                playsInline
                preload="metadata"
                muted={audible !== i}
                onLoadedMetadata={(e) => {
                  // Clip webm không có độ dài: nhích tới 0,01 s để hiện khung hình đầu thay vì ô đen.
                  const v = e.currentTarget
                  v.playbackRate = Number(speed)
                  if (v.currentTime === 0) v.currentTime = 0.01
                }}
                onPlay={syncPlaying}
                onPause={syncPlaying}
                onEnded={syncPlaying}
                aria-label={t.mirror.compareFrameAria(stamps[i] as string)}
                data-testid={`compare-video-${i}`}
                data-mirrored={clip.mirrored ? 'true' : 'false'}
                className="mx-auto max-h-[40dvh] w-full"
                style={clip.mirrored ? { transform: 'scaleX(-1)' } : undefined}
              />
            </div>
            <figcaption className="mt-1 font-semibold" data-testid={`compare-caption-${i}`}>
              {stamps[i]}
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={toggle} icon={playing ? <PauseIcon size={20} /> : <PlayIcon size={20} />} data-testid="compare-play">
          {playing ? t.mirror.comparePauseBoth : t.mirror.comparePlayBoth}
        </Button>
        <Button variant="secondary" onClick={() => seek(-5)}>
          {t.mirror.back5}
        </Button>
        <Button variant="secondary" onClick={() => seek(5)}>
          {t.mirror.forward5}
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Segmented
          label={t.mirror.speed}
          value={speed}
          onChange={setSpeed}
          options={[
            { value: '0.5', label: t.mirror.speedOption(t.mirror.speedHalf) },
            { value: '1', label: t.mirror.speedOption(t.mirror.speedOne) },
          ]}
        />
        <Segmented<'0' | '1'>
          label={t.mirror.compareSound}
          value={audible === 0 ? '0' : '1'}
          onChange={(v) => setAudible(v === '0' ? 0 : 1)}
          options={[
            { value: '0', label: stamps[0] as string },
            { value: '1', label: stamps[1] as string },
          ]}
        />
      </div>
    </div>
  )
}
