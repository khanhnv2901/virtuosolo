import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { lessons as allLessons } from '../content/violin'

export type Theme = 'system' | 'light' | 'dark'

export interface Settings {
  theme: Theme
  a4: number
  tolGood: number
  tolNear: number
  lang: 'vi'
}

export interface LessonProgress {
  checks: string[]
  completedAt?: string
}

export interface Session {
  /** YYYY-MM-DD theo giờ máy */
  date: string
  minutes: number
}

export interface ProgressV1 {
  version: 1
  lessons: Record<string, LessonProgress>
  sessions: Session[]
  settings: Settings
}

export const STORAGE_KEY = 'virtuosolo.progress'
export const CURRENT_VERSION = 1
export const STREAK_MIN_MINUTES = 5

export const DEFAULT_SETTINGS: Settings = { theme: 'system', a4: 440, tolGood: 10, tolNear: 25, lang: 'vi' }

/** Vùng "gần" luôn rộng hơn vùng "chuẩn" ít nhất chừng này (cent). */
export const TOL_GAP = 5
export const TOL_GOOD_MIN = 3
export const TOL_GOOD_MAX = 30
export const TOL_NEAR_MAX = 60

export const A4_MIN = 438
export const A4_MAX = 445

export function emptyProgress(): ProgressV1 {
  return { version: 1, lessons: {}, sessions: [], settings: { ...DEFAULT_SETTINGS } }
}

// ---------- Hàm thuần ----------

export function localDateKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function shiftDay(key: string, delta: number): string {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number]
  return localDateKey(new Date(y, m - 1, d + delta))
}

export function minutesByDate(sessions: readonly Session[]): Map<string, number> {
  const map = new Map<string, number>()
  for (const s of sessions) map.set(s.date, (map.get(s.date) ?? 0) + s.minutes)
  return map
}

/**
 * Chuỗi ngày = số ngày liên tiếp có ≥ 5 phút, tính lùi từ hôm nay.
 * Nếu hôm nay chưa đủ 5 phút thì chuỗi vẫn giữ nếu hôm qua đủ (hôm nay còn kịp tập).
 */
export function computeStreak(sessions: readonly Session[], today: Date = new Date()): number {
  const byDate = minutesByDate(sessions)
  const ok = (k: string) => (byDate.get(k) ?? 0) >= STREAK_MIN_MINUTES
  let cursor = localDateKey(today)
  if (!ok(cursor)) cursor = shiftDay(cursor, -1)
  let streak = 0
  while (ok(cursor)) {
    streak++
    cursor = shiftDay(cursor, -1)
  }
  return streak
}

export function totalMinutes(sessions: readonly Session[]): number {
  return sessions.reduce((a, s) => a + s.minutes, 0)
}

/** Bài đầu mở sẵn; bài sau mở khi bài trước có completedAt (hoặc mở khoá hết). */
export function isLessonUnlocked(
  id: string,
  progress: Pick<ProgressV1, 'lessons'>,
  unlockAll: boolean,
  order: readonly string[] = allLessons.map((l) => l.id),
): boolean {
  if (unlockAll) return true
  const i = order.indexOf(id)
  if (i <= 0) return i === 0
  return !!progress.lessons[order[i - 1] as string]?.completedAt
}

/** Bài tiếp theo nên học: bài mở đầu tiên chưa hoàn thành. */
export function currentLessonId(
  progress: Pick<ProgressV1, 'lessons'>,
  order: readonly string[] = allLessons.map((l) => l.id),
): string | null {
  return order.find((id) => !progress.lessons[id]?.completedAt) ?? null
}

// ---------- Migrate / kiểm tra dữ liệu nhập ----------

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

/** Chuẩn hoá dữ liệu bất kỳ về ProgressV1, hoặc null nếu không dùng được. */
export function migrateProgress(raw: unknown): ProgressV1 | null {
  if (!isRecord(raw)) return null
  const version = typeof raw.version === 'number' ? raw.version : 0
  if (version > CURRENT_VERSION) return null
  const base = emptyProgress()

  if (isRecord(raw.lessons)) {
    for (const [id, v] of Object.entries(raw.lessons)) {
      if (!isRecord(v)) continue
      const checks = Array.isArray(v.checks) ? v.checks.filter((c): c is string => typeof c === 'string') : []
      const entry: LessonProgress = { checks }
      if (typeof v.completedAt === 'string') entry.completedAt = v.completedAt
      base.lessons[id] = entry
    }
  }
  if (Array.isArray(raw.sessions)) {
    for (const s of raw.sessions) {
      if (isRecord(s) && typeof s.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.date) && typeof s.minutes === 'number' && s.minutes > 0) {
        base.sessions.push({ date: s.date, minutes: s.minutes })
      }
    }
  }
  if (isRecord(raw.settings)) {
    const s = raw.settings
    const settings = base.settings
    if (s.theme === 'system' || s.theme === 'light' || s.theme === 'dark') settings.theme = s.theme
    if (typeof s.a4 === 'number') settings.a4 = Math.min(A4_MAX, Math.max(A4_MIN, Math.round(s.a4)))
    if (typeof s.tolGood === 'number') settings.tolGood = Math.min(TOL_GOOD_MAX, Math.max(TOL_GOOD_MIN, s.tolGood))
    if (typeof s.tolNear === 'number') settings.tolNear = Math.min(TOL_NEAR_MAX, Math.max(settings.tolGood + TOL_GAP, s.tolNear))
  }
  return base
}

/**
 * Kiểm tra NGHIÊM tệp nhập: phải là dữ liệu Virtuosolo v1 (version === 1 và đủ lessons/sessions/settings
 * đúng kiểu). Tệp JSON không liên quan bị từ chối thay vì âm thầm xoá tiến độ.
 */
export function validateImport(raw: unknown): ProgressV1 | null {
  if (!isRecord(raw) || raw.version !== CURRENT_VERSION) return null
  if (!isRecord(raw.lessons) || !Array.isArray(raw.sessions) || !isRecord(raw.settings)) return null
  return migrateProgress(raw)
}

export function hasProgress(p: Pick<ProgressV1, 'lessons' | 'sessions'>): boolean {
  return Object.keys(p.lessons).length > 0 || p.sessions.length > 0
}

// ---------- Store ----------

interface Actions {
  toggleCheck: (lessonId: string, checkId: string) => void
  completeLesson: (lessonId: string) => void
  uncompleteLesson: (lessonId: string) => void
  /** Cộng thời gian tập (phút, có thể lẻ → làm tròn khi ghi) vào hôm nay */
  addPractice: (minutes: number, today?: Date) => void
  updateSettings: (patch: Partial<Settings>) => void
  setUnlockAll: (value: boolean) => void
  importData: (raw: unknown) => boolean
  resetAll: () => void
  exportData: () => ProgressV1
}

export type ProgressStore = ProgressV1 & { unlockAll: boolean } & Actions

function snapshot(s: ProgressV1): ProgressV1 {
  return { version: 1, lessons: s.lessons, sessions: s.sessions, settings: s.settings }
}

export const useProgress = create<ProgressStore>()(
  persist(
    (set, get) => ({
      ...emptyProgress(),
      unlockAll: false,
      toggleCheck: (lessonId, checkId) =>
        set((s) => {
          const cur = s.lessons[lessonId] ?? { checks: [] }
          const checks = cur.checks.includes(checkId) ? cur.checks.filter((c) => c !== checkId) : [...cur.checks, checkId]
          return { lessons: { ...s.lessons, [lessonId]: { ...cur, checks } } }
        }),
      completeLesson: (lessonId) =>
        set((s) => {
          const cur = s.lessons[lessonId] ?? { checks: [] }
          return { lessons: { ...s.lessons, [lessonId]: { ...cur, completedAt: new Date().toISOString() } } }
        }),
      uncompleteLesson: (lessonId) =>
        set((s) => {
          const cur = s.lessons[lessonId]
          if (!cur) return {}
          const rest: LessonProgress = { checks: cur.checks }
          return { lessons: { ...s.lessons, [lessonId]: rest } }
        }),
      addPractice: (minutes, today = new Date()) => {
        const m = Math.round(minutes)
        if (m <= 0) return
        const date = localDateKey(today)
        set((s) => {
          const idx = s.sessions.findIndex((x) => x.date === date)
          if (idx === -1) return { sessions: [...s.sessions, { date, minutes: m }] }
          const sessions = s.sessions.slice()
          sessions[idx] = { date, minutes: (sessions[idx] as Session).minutes + m }
          return { sessions }
        })
      },
      updateSettings: (patch) =>
        set((s) => {
          const merged = { ...s.settings, ...patch }
          merged.a4 = Math.min(A4_MAX, Math.max(A4_MIN, Math.round(merged.a4)))
          merged.tolGood = Math.min(TOL_GOOD_MAX, Math.max(TOL_GOOD_MIN, merged.tolGood))
          merged.tolNear = Math.min(TOL_NEAR_MAX, Math.max(merged.tolGood + TOL_GAP, merged.tolNear))
          return { settings: merged }
        }),
      setUnlockAll: (value) => set({ unlockAll: value }),
      importData: (raw) => {
        const data = validateImport(raw)
        if (!data) return false
        set({ ...data })
        return true
      },
      resetAll: () => set({ ...emptyProgress(), unlockAll: false }),
      exportData: () => snapshot(get()),
    }),
    {
      name: STORAGE_KEY,
      version: CURRENT_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        version: s.version,
        lessons: s.lessons,
        sessions: s.sessions,
        settings: s.settings,
        unlockAll: s.unlockAll,
      }),
      migrate: (persisted) => {
        const data = migrateProgress(persisted)
        const unlockAll = isRecord(persisted) && persisted.unlockAll === true
        return { ...(data ?? emptyProgress()), unlockAll } as ProgressStore
      },
    },
  ),
)
