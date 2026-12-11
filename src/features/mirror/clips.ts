/** Logic thuần của tự quay (SPEC §10.2): chọn mimeType, danh sách đoạn quay tối đa 3, hẹn giờ. */

export const MAX_CLIP_SECONDS = 60
export const MAX_CLIPS = 3
export const TIMER_OPTIONS = [3, 5, 10] as const
export type TimerSeconds = (typeof TIMER_OPTIONS)[number]

/** Thứ tự ưu tiên: webm/vp9, webm/vp8, webm, mp4 (Safari). */
export const MIME_CANDIDATES = [
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm;codecs=vp9',
  'video/webm;codecs=vp8',
  'video/webm',
  'video/mp4',
] as const

/** Chọn mimeType đầu tiên mà trình duyệt hỗ trợ; undefined nếu không có (không quay được). */
export function pickMimeType(isTypeSupported: (type: string) => boolean): string | undefined {
  for (const m of MIME_CANDIDATES) {
    try {
      if (isTypeSupported(m)) return m
    } catch {
      /* trình duyệt cũ ném lỗi với chuỗi lạ → thử ứng viên kế */
    }
  }
  return undefined
}

/** Đuôi tệp theo mimeType. */
export function fileExtension(mime: string): 'webm' | 'mp4' {
  return mime.startsWith('video/mp4') ? 'mp4' : 'webm'
}

export interface Clip {
  id: number
  /** Blob URL — chỉ sống trong bộ nhớ trang, được thu hồi khi xoá/rời trang */
  url: string
  mime: string
  /** Độ dài (giây), tính từ đồng hồ lúc quay */
  seconds: number
  /** Lúc quay hình có được lật gương hay không (phát lại lật y như vậy) */
  mirrored: boolean
  /** Lúc quay xong (ms, đồng hồ máy) — hiện ở khung so sánh */
  recordedAt: number
}

/**
 * Thêm một đoạn mới vào đầu danh sách (mới nhất trước), giữ tối đa `max`. Trả về danh sách mới và các đoạn bị loại
 * (để gọi `URL.revokeObjectURL`).
 */
export function addClip<T extends { id: number }>(list: readonly T[], clip: T, max: number = MAX_CLIPS): { list: T[]; dropped: T[] } {
  const next = [clip, ...list]
  return { list: next.slice(0, max), dropped: next.slice(max) }
}

export function removeClip<T extends { id: number }>(list: readonly T[], id: number): { list: T[]; removed: T | undefined } {
  return { list: list.filter((c) => c.id !== id), removed: list.find((c) => c.id === id) }
}

/** Còn lại bao nhiêu giây trước khi tự dừng. */
export function secondsLeft(elapsedSeconds: number, max: number = MAX_CLIP_SECONDS): number {
  return Math.max(0, Math.ceil(max - elapsedSeconds))
}

/** Tua `delta` giây, giữ trong [0, duration]. */
export function seekTarget(current: number, delta: number, duration: number): number {
  const d = Number.isFinite(duration) && duration > 0 ? duration : Infinity
  return Math.min(d, Math.max(0, current + delta))
}

/** Giờ quay dạng "HH:MM" (giờ máy). */
export function clockTime(ms: number): string {
  const d = new Date(ms)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/**
 * So sánh hai đoạn (SPEC §13.5): thời điểm tua chung `current + delta`, mỗi đoạn kẹp trong độ dài của chính nó
 * (đoạn ngắn hơn dừng ở cuối). Trả về [thời điểm cho đoạn 1, thời điểm cho đoạn 2].
 */
export function compareSeek(current: number, delta: number, durations: readonly [number, number]): [number, number] {
  const t = Math.max(0, current + delta)
  return [seekTarget(t, 0, durations[0]), seekTarget(t, 0, durations[1])]
}

/** Chọn đoạn cho một ô so sánh; nếu trùng ô kia thì hoán đổi (luôn là hai đoạn khác nhau). */
export function pickCompare(pair: readonly [number, number], slot: 0 | 1, id: number): [number, number] {
  const other = slot === 0 ? pair[1] : pair[0]
  const kept = pair[slot]
  const next: [number, number] = [pair[0], pair[1]]
  next[slot] = id
  if (id === other) next[slot === 0 ? 1 : 0] = kept
  return next
}

/** Hai đoạn mặc định để so sánh: hai đoạn mới nhất (danh sách có mới nhất trước), cũ hơn đứng trước. */
export function defaultCompare(ids: readonly number[]): [number, number] | null {
  const [newest, older] = ids
  return newest === undefined || older === undefined ? null : [older, newest]
}

/** Số hiển thị của đoạn: 1…n theo thứ tự quay (cũ nhất = 1), không phải bộ đếm tăng mãi. Danh sách có mới nhất trước. */
export function clipNumber(list: readonly { id: number }[], id: number): number {
  const i = list.findIndex((c) => c.id === id)
  return i === -1 ? 0 : list.length - i
}

/**
 * Phát lại hai đoạn từ thời điểm chung (SPEC §13.5): lấy thời điểm của đoạn đi xa nhất, kẹp theo độ dài từng đoạn; đoạn đã tới
 * cuối thì giữ nguyên ở cuối (không phát — phát đoạn đã hết sẽ quay về đầu). Cả hai đã hết thì phát lại từ đầu.
 */
export function resumePlan(times: readonly [number, number], durations: readonly [number, number]): { start: [number, number]; play: [boolean, boolean] } {
  const shared = Math.max(times[0], times[1])
  if (shared >= durations[0] && shared >= durations[1]) return { start: [0, 0], play: [true, true] }
  return {
    start: [Math.min(shared, durations[0]), Math.min(shared, durations[1])],
    play: [shared < durations[0], shared < durations[1]],
  }
}
