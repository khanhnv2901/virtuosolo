import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { lessonIds as allLessonIds } from '../content/violin'
import type { StageId } from '../music/exercise'
import type { Lang } from '../i18n'
import { VIOLIN_MIDI_MAX, VIOLIN_MIDI_MIN } from '../music/violin'
import { addDays, nextReview, REVIEW_MAX_FUTURE_DAYS } from './review'
import { createSafeStorage } from './safeStorage'
import { TENDENCY_MEAN_MAX, TENDENCY_N_MAX, updateTendencyAvg } from './tendency'

export type { Lang }

export type Theme = 'system' | 'light' | 'dark'
/** listen = Nghe, look = Nhìn, self = Tự nghe */
export type ExerciseFeedback = 'listen' | 'look' | 'self'
export type SessionMinutes = 10 | 15 | 20 | 30

export interface SettingsV1 {
  theme: Theme
  a4: number
  tolGood: number
  tolNear: number
  lang: Lang
}

export interface SettingsV2 extends Omit<SettingsV1, 'lang'> {
  lang: 'vi'
  sessionMinutes: SessionMinutes
  exerciseFeedback: ExerciseFeedback
}

export interface Settings extends Omit<SettingsV2, 'lang'> {
  lang: Lang
  /** Bù trễ micro (ms) cộng vào độ trễ khi chấm cao độ, SPEC §10.5 */
  latencyOffsetMs: number
  /** Chặng người dùng tự chọn khi bật `unlockAll` mà chưa hoàn thành bài nào (SPEC §10.7); null = chưa hỏi */
  startStage: StageId | null
  /** Chờ trước khi bắt đầu một lượt bài tập (giây), SPEC §14.1. Trường tuỳ chọn: dữ liệu cũ thiếu thì coi là 0. */
  startDelaySec?: StartDelay
}

export type StartDelay = 0 | 3 | 5 | 10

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
  settings: Omit<SettingsV1, 'lang'> & { lang: 'vi' }
}

export interface ExerciseRunSummary {
  accuracy: number
  bpm: number
  date: string
}

/** Lịch ôn giãn cách (SPEC §13.2): hộp 1–5 và ngày đến hạn YYYY-MM-DD */
export interface ReviewState {
  box: 1 | 2 | 3 | 4 | 5
  due: string
}

/** Độ lệch gộp qua nhiều lượt (SPEC §13.4): trung bình trượt mũ (cent, có dấu) và số lượt góp vào (≤ 99) */
export interface TendencyAvg {
  mean: number
  n: number
}

export interface ExerciseProgress {
  runs: number
  best: ExerciseRunSummary
  last: ExerciseRunSummary
  /** Độ lệch trung bình (cent, có dấu) ở lượt gần nhất, theo khoá "midi:dây:ngón" (vd "76:A:4"); bản cũ chỉ có "midi" */
  tendency: Record<string, number>
  /** Tóm tắt các lượt gần nhất (cũ → mới), tối đa HISTORY_MAX — dùng vẽ đường xu hướng. Không lưu khung cao độ. */
  history: ExerciseRunSummary[]
  /** Tuỳ chọn (dữ liệu cũ không có): lịch ôn giãn cách */
  review?: ReviewState
  /** Tuỳ chọn (dữ liệu cũ không có): độ lệch gộp qua nhiều lượt theo khoá "midi:dây:ngón" */
  tendencyAvg?: Record<string, TendencyAvg>
}

export interface LogItem {
  kind: 'lesson' | 'exercise' | 'tool'
  ref: string
  accuracy?: number
}

export interface LogEntry {
  date: string
  minutes: number
  items: LogItem[]
  /** 1 khó · 2 vừa · 3 dễ */
  feel?: 1 | 2 | 3
  /** ≤ 280 ký tự */
  note?: string
}

export interface ProgressV2 {
  version: 2
  lessons: Record<string, LessonProgress>
  sessions: Session[]
  settings: SettingsV2
  exercises: Record<string, ExerciseProgress>
  /** Mới nhất ở cuối, tối đa LOG_MAX mục */
  log: LogEntry[]
}

export interface ProgressV3 extends Omit<ProgressV2, 'version' | 'settings'> {
  version: 3
  settings: Settings
}

export type Progress = ProgressV3

export const STORAGE_KEY = 'virtuosolo.progress'
export const CURRENT_VERSION = 3
export const LATENCY_MIN = -100
export const LATENCY_MAX = 300
export const STREAK_MIN_MINUTES = 5
export const LOG_MAX = 400
export const HISTORY_MAX = 30
export const NOTE_MAX = 280
export const SESSION_MINUTES_OPTIONS: readonly SessionMinutes[] = [10, 15, 20, 30]

export const START_DELAY_OPTIONS: readonly StartDelay[] = [0, 3, 5, 10]

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  a4: 440,
  tolGood: 10,
  tolNear: 25,
  lang: 'vi',
  sessionMinutes: 15,
  exerciseFeedback: 'self',
  latencyOffsetMs: 0,
  startStage: null,
  startDelaySec: 0,
}

/** Ngôn ngữ mặc định lần đầu mở: `vi` nếu ngôn ngữ trình duyệt bắt đầu bằng `vi`, ngược lại `en` (SPEC §10.3). */
export function detectLang(languages: readonly string[] | undefined = typeof navigator === 'undefined' ? undefined : navigator.languages?.length ? navigator.languages : [navigator.language]): Lang {
  const first = languages?.[0]
  return typeof first === 'string' && first.toLowerCase().startsWith('vi') ? 'vi' : 'en'
}

/** Vùng "gần" luôn rộng hơn vùng "chuẩn" ít nhất chừng này (cent). */
export const TOL_GAP = 5
export const TOL_GOOD_MIN = 3
export const TOL_GOOD_MAX = 30
export const TOL_NEAR_MAX = 60

export const A4_MIN = 438
export const A4_MAX = 445

export function emptyProgress(lang: Lang = 'vi'): ProgressV3 {
  return { version: 3, lessons: {}, sessions: [], settings: { ...DEFAULT_SETTINGS, lang }, exercises: {}, log: [] }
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
  order: readonly string[] = allLessonIds,
): boolean {
  if (unlockAll) return true
  const i = order.indexOf(id)
  if (i <= 0) return i === 0
  return !!progress.lessons[order[i - 1] as string]?.completedAt
}

/**
 * Bài tiếp theo nên học: bài đầu tiên chưa hoàn thành. Với `fromStage` (người dùng mở khoá hết và tự chọn chặng, SPEC §10.7)
 * chỉ xét các bài từ chặng đó trở đi — bài chưa hoàn thành đầu tiên tại hoặc sau chặng đã chọn.
 */
export function currentLessonId(
  progress: Pick<ProgressV1, 'lessons'>,
  order: readonly string[] = allLessonIds,
  fromStage: number | null = null,
): string | null {
  return order.find((id) => (fromStage === null || Number(id.split('.')[0]) >= fromStage) && !progress.lessons[id]?.completedAt) ?? null
}

// ---------- Chuẩn hoá cài đặt ----------

export function normalizeSettings(s: Settings): Settings {
  const a4 = Math.min(A4_MAX, Math.max(A4_MIN, Math.round(s.a4)))
  const tolGood = Math.min(TOL_GOOD_MAX, Math.max(TOL_GOOD_MIN, s.tolGood))
  const tolNear = Math.min(TOL_NEAR_MAX, Math.max(tolGood + TOL_GAP, s.tolNear))
  const sessionMinutes = SESSION_MINUTES_OPTIONS.includes(s.sessionMinutes) ? s.sessionMinutes : DEFAULT_SETTINGS.sessionMinutes
  const exerciseFeedback: ExerciseFeedback = s.exerciseFeedback === 'listen' || s.exerciseFeedback === 'look' || s.exerciseFeedback === 'self' ? s.exerciseFeedback : 'self'
  const lang: Lang = s.lang === 'en' ? 'en' : 'vi'
  const latencyOffsetMs = Number.isFinite(s.latencyOffsetMs) ? Math.min(LATENCY_MAX, Math.max(LATENCY_MIN, Math.round(s.latencyOffsetMs))) : 0
  const startStage = s.startStage === 0 || s.startStage === 1 || s.startStage === 2 || s.startStage === 3 || s.startStage === 4 || s.startStage === 5 || s.startStage === 6 || s.startStage === 7 ? s.startStage : null
  const startDelaySec = START_DELAY_OPTIONS.find((n) => n === s.startDelaySec) ?? 0
  return { ...s, a4, tolGood, tolNear, sessionMinutes, exerciseFeedback, lang, latencyOffsetMs, startStage, startDelaySec }
}

// ---------- Migrate / kiểm tra dữ liệu nhập ----------

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
/** Ngày hợp lệ thật (không nhận 2026-99-99 hay 2026-02-31). */
const isDate = (v: unknown): v is string => {
  if (typeof v !== 'string' || !DATE_RE.test(v)) return false
  const [y, m, d] = v.split('-').map(Number) as [number, number, number]
  const dt = new Date(Date.UTC(y, m - 1, d))
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d
}
const TENDENCY_KEY_RE = /^\d{1,3}(:[GDAE]:[0-4])?$/
/** Khoá độ lệch hợp lệ: đúng dạng và cao độ trong tầm đàn (G3…E7). */
const isTendencyKey = (k: string): boolean => {
  if (!TENDENCY_KEY_RE.test(k)) return false
  const midi = Number(k.split(':')[0])
  return midi >= VIOLIN_MIDI_MIN && midi <= VIOLIN_MIDI_MAX
}
export const LOG_ITEMS_MAX = 40
export const REF_MAX = 80
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

function parseRunSummary(v: unknown): ExerciseRunSummary | null {
  if (!isRecord(v) || !isNum(v.accuracy) || !isNum(v.bpm) || !isDate(v.date)) return null
  return { accuracy: clamp01(v.accuracy), bpm: Math.round(v.bpm), date: v.date }
}

function parseReview(v: unknown): ReviewState | null {
  if (!isRecord(v) || !isDate(v.due)) return null
  const box = v.box
  if (!(box === 1 || box === 2 || box === 3 || box === 4 || box === 5)) return null
  // Ngày đến hạn quá xa trong tương lai (dữ liệu nhập chỉnh tay/đồng hồ sai) bị kéo về tối đa hôm nay + 32 ngày.
  const limit = addDays(localDateKey(new Date()), REVIEW_MAX_FUTURE_DAYS)
  return { box, due: v.due > limit ? limit : v.due }
}

function parseTendencyAvg(v: unknown): Record<string, TendencyAvg> | null {
  if (!isRecord(v)) return null
  const out: Record<string, TendencyAvg> = {}
  for (const [k, e] of Object.entries(v)) {
    if (!isTendencyKey(k) || !isRecord(e) || !isNum(e.mean) || !isNum(e.n)) continue
    out[k] = {
      mean: Math.round(Math.min(TENDENCY_MEAN_MAX, Math.max(-TENDENCY_MEAN_MAX, e.mean)) * 10) / 10,
      n: Math.min(TENDENCY_N_MAX, Math.max(1, Math.round(e.n))),
    }
  }
  return Object.keys(out).length > 0 ? out : null
}

function parseExercises(raw: unknown): Record<string, ExerciseProgress> {
  const out: Record<string, ExerciseProgress> = {}
  if (!isRecord(raw)) return out
  for (const [id, v] of Object.entries(raw)) {
    if (id === '__proto__' || id.length > REF_MAX || !isRecord(v)) continue
    const best = parseRunSummary(v.best)
    const last = parseRunSummary(v.last)
    if (!best || !last || !isNum(v.runs) || v.runs < 1) continue
    const tendency: Record<string, number> = {}
    if (isRecord(v.tendency)) {
      for (const [k, c] of Object.entries(v.tendency)) {
        if (isTendencyKey(k) && isNum(c)) tendency[k] = Math.round(c * 10) / 10
      }
    }
    const history = Array.isArray(v.history) ? v.history.map(parseRunSummary).filter((r): r is ExerciseRunSummary => r !== null).slice(-HISTORY_MAX) : [last]
    const entry: ExerciseProgress = { runs: Math.round(v.runs), best, last, tendency, history: history.length > 0 ? history : [last] }
    const review = parseReview(v.review)
    if (review) entry.review = review
    const avg = parseTendencyAvg(v.tendencyAvg)
    if (avg) entry.tendencyAvg = avg
    out[id] = entry
  }
  return out
}

function parseLog(raw: unknown): LogEntry[] {
  const out: LogEntry[] = []
  if (!Array.isArray(raw)) return out
  for (const e of raw) {
    if (!isRecord(e) || !isDate(e.date) || !isNum(e.minutes) || e.minutes < 0) continue
    const items: LogItem[] = []
    if (Array.isArray(e.items)) {
      for (const it of e.items.slice(0, LOG_ITEMS_MAX)) {
        if (!isRecord(it) || typeof it.ref !== 'string' || it.ref.length > REF_MAX) continue
        if (it.kind !== 'lesson' && it.kind !== 'exercise' && it.kind !== 'tool') continue
        const item: LogItem = { kind: it.kind, ref: it.ref }
        if (isNum(it.accuracy)) item.accuracy = clamp01(it.accuracy)
        items.push(item)
      }
    }
    const entry: LogEntry = { date: e.date, minutes: Math.round(e.minutes), items }
    if (e.feel === 1 || e.feel === 2 || e.feel === 3) entry.feel = e.feel
    if (typeof e.note === 'string' && e.note.trim() !== '') entry.note = e.note.slice(0, NOTE_MAX)
    out.push(entry)
  }
  return out.slice(-LOG_MAX)
}

/** Chuẩn hoá dữ liệu bất kỳ (v0–v3) về ProgressV3, hoặc null nếu không dùng được. Người dùng cũ (V1/V2) giữ `lang: 'vi'`. */
export function migrateProgress(raw: unknown): ProgressV3 | null {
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
      if (isRecord(s) && isDate(s.date) && typeof s.minutes === 'number' && s.minutes > 0) {
        base.sessions.push({ date: s.date, minutes: s.minutes })
      }
    }
  }
  if (isRecord(raw.settings)) {
    const s = raw.settings
    const merged: Settings = { ...base.settings }
    if (s.theme === 'system' || s.theme === 'light' || s.theme === 'dark') merged.theme = s.theme
    if (typeof s.a4 === 'number') merged.a4 = s.a4
    if (typeof s.tolGood === 'number') merged.tolGood = s.tolGood
    if (typeof s.tolNear === 'number') merged.tolNear = s.tolNear
    if (typeof s.sessionMinutes === 'number') merged.sessionMinutes = s.sessionMinutes as SessionMinutes
    if (version >= 3) {
      if (s.lang === 'vi' || s.lang === 'en') merged.lang = s.lang
      if (typeof s.latencyOffsetMs === 'number') merged.latencyOffsetMs = s.latencyOffsetMs
      if (typeof s.startStage === 'number') merged.startStage = s.startStage as StageId
      if (typeof s.startDelaySec === 'number') merged.startDelaySec = s.startDelaySec as StartDelay
    }
    if (s.exerciseFeedback === 'listen' || s.exerciseFeedback === 'look' || s.exerciseFeedback === 'self') merged.exerciseFeedback = s.exerciseFeedback
    base.settings = normalizeSettings(merged)
  }
  // Các trường của v2 (v1 không có thì để rỗng).
  if (version >= 2) {
    base.exercises = parseExercises(raw.exercises)
    base.log = parseLog(raw.log)
  }
  return base
}

/**
 * Kiểm tra NGHIÊM tệp nhập: phải là dữ liệu Virtuosolo v1, v2 hoặc v3 (version đúng và đủ trường bắt buộc đúng kiểu).
 * Tệp JSON không liên quan bị từ chối thay vì âm thầm xoá tiến độ.
 */
export function validateImport(raw: unknown): ProgressV3 | null {
  if (!isRecord(raw) || (raw.version !== 1 && raw.version !== 2 && raw.version !== 3)) return null
  if (!isRecord(raw.lessons) || !Array.isArray(raw.sessions) || !isRecord(raw.settings)) return null
  if (raw.version >= 2 && (!isRecord(raw.exercises) || !Array.isArray(raw.log))) return null
  return migrateProgress(raw)
}

export function hasProgress(p: Pick<ProgressV1, 'lessons' | 'sessions'> & Partial<Pick<ProgressV2, 'exercises' | 'log'>>): boolean {
  return Object.keys(p.lessons).length > 0 || p.sessions.length > 0 || Object.keys(p.exercises ?? {}).length > 0 || (p.log?.length ?? 0) > 0
}

// ---------- Kết quả bài tập ----------

export interface ExerciseRunInput {
  accuracy: number
  bpm: number
  /** Độ lệch trung bình (cent) theo khoá "midi:dây:ngón" ở lượt này */
  tendency: Record<string, number>
}

/** Hàm thuần: cập nhật bản ghi của một bài tập với một lượt vừa chơi. */
export function applyExerciseRun(
  prev: ExerciseProgress | undefined,
  run: ExerciseRunInput,
  date: string,
  /** Độ lệch gộp từ các vòng lặp chơi TRƯỚC lượt đầy đủ đầu tiên (SPEC §15.5) */
  seedAvg?: Record<string, TendencyAvg>,
): ExerciseProgress {
  const summary: ExerciseRunSummary = { accuracy: clamp01(run.accuracy), bpm: Math.round(run.bpm), date }
  const review = nextReview(prev, summary.accuracy, date)
  const tendencyAvg = updateTendencyAvg(prev?.tendencyAvg ?? seedAvg, run.tendency)
  if (!prev) return { runs: 1, best: summary, last: summary, tendency: { ...run.tendency }, history: [summary], review, tendencyAvg }
  const better = summary.accuracy > prev.best.accuracy || (summary.accuracy === prev.best.accuracy && summary.bpm > prev.best.bpm)
  return {
    runs: prev.runs + 1,
    best: better ? summary : prev.best,
    last: summary,
    tendency: { ...run.tendency },
    history: [...prev.history, summary].slice(-HISTORY_MAX),
    review,
    tendencyAvg,
  }
}

/**
 * Hàm thuần: vòng lặp một đoạn (SPEC §14.2) CHỈ góp độ lệch vào `tendencyAvg`; không đổi `runs`, `best`, `last`, `history`,
 * `tendency` hay lịch ôn. Bài chưa từng chơi cả lượt thì không có bản ghi để góp vào → giữ nguyên.
 */
export function applyLoopRun(prev: ExerciseProgress | undefined, tendency: Record<string, number>): ExerciseProgress | undefined {
  if (!prev) return prev
  return { ...prev, tendencyAvg: updateTendencyAvg(prev.tendencyAvg, tendency) }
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
  recordExerciseRun: (exerciseId: string, run: ExerciseRunInput, today?: Date) => void
  /** Vòng lặp một đoạn: chỉ góp `tendencyAvg` (không đổi kỷ lục, lịch sử, lịch ôn) */
  recordLoopRun: (exerciseId: string, tendency: Record<string, number>) => void
  addLogEntry: (entry: LogEntry) => void
  importData: (raw: unknown) => boolean
  resetAll: () => void
  exportData: () => ProgressV3
}

/** Độ lệch gộp từ vòng lặp của bài chưa có lượt đầy đủ nào; nhập vào bản ghi khi có lượt đầu (không nằm trong tệp xuất). */
export type LoopPending = Record<string, Record<string, TendencyAvg>>

export type ProgressStore = ProgressV3 & { unlockAll: boolean; loopPending: LoopPending } & Actions

/** Dữ liệu `loopPending` đọc từ localStorage có thể hỏng/bị sửa tay: chỉ giữ các mục hợp lệ (cùng quy tắc với `tendencyAvg`). */
export function sanitizeLoopPending(raw: unknown): LoopPending {
  const out: LoopPending = {}
  if (!isRecord(raw)) return out
  for (const [id, v] of Object.entries(raw)) {
    if (id === '__proto__' || id.length > REF_MAX) continue
    const avg = parseTendencyAvg(v)
    if (avg) out[id] = avg
  }
  return out
}

function snapshot(s: ProgressV3): ProgressV3 {
  return { version: 3, lessons: s.lessons, sessions: s.sessions, settings: s.settings, exercises: s.exercises, log: s.log }
}

export const useProgress = create<ProgressStore>()(
  persist(
    (set, get) => ({
      ...emptyProgress(detectLang()),
      unlockAll: false,
      loopPending: {},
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
      updateSettings: (patch) => set((s) => ({ settings: normalizeSettings({ ...s.settings, ...patch }) })),
      setUnlockAll: (value) => set({ unlockAll: value }),
      recordExerciseRun: (exerciseId, run, today = new Date()) =>
        set((s) => {
          const { [exerciseId]: seed, ...loopPending } = s.loopPending
          return {
            exercises: { ...s.exercises, [exerciseId]: applyExerciseRun(s.exercises[exerciseId], run, localDateKey(today), seed) },
            loopPending: seed ? loopPending : s.loopPending,
          }
        }),
      recordLoopRun: (exerciseId, tendency) =>
        set((s) => {
          if (!s.exercises[exerciseId]) {
            if (Object.keys(tendency).length === 0) return {}
            return { loopPending: { ...s.loopPending, [exerciseId]: updateTendencyAvg(s.loopPending[exerciseId], tendency) } }
          }
          const next = applyLoopRun(s.exercises[exerciseId], tendency)
          return next && next !== s.exercises[exerciseId] ? { exercises: { ...s.exercises, [exerciseId]: next } } : {}
        }),
      addLogEntry: (entry) =>
        set((s) => {
          const clean: LogEntry = { ...entry, minutes: Math.max(0, Math.round(entry.minutes)) }
          if (clean.note !== undefined) {
            const note = clean.note.trim().slice(0, NOTE_MAX)
            if (note === '') delete clean.note
            else clean.note = note
          }
          return { log: [...s.log, clean].slice(-LOG_MAX) }
        }),
      importData: (raw) => {
        const data = validateImport(raw)
        if (!data) return false
        set({ ...data, loopPending: {} })
        return true
      },
      resetAll: () => set((s) => ({ ...emptyProgress(s.settings.lang), unlockAll: false, loopPending: {} })),
      exportData: () => snapshot(get()),
    }),
    {
      name: STORAGE_KEY,
      version: CURRENT_VERSION,
      storage: createJSONStorage(() => createSafeStorage(() => localStorage)),
      merge: (persisted, current) => ({
        ...current,
        ...(isRecord(persisted) ? (persisted as Partial<ProgressStore>) : {}),
        loopPending: sanitizeLoopPending(isRecord(persisted) ? persisted.loopPending : undefined),
      }),
      partialize: (s) => ({
        version: s.version,
        lessons: s.lessons,
        sessions: s.sessions,
        settings: s.settings,
        exercises: s.exercises,
        log: s.log,
        unlockAll: s.unlockAll,
        loopPending: s.loopPending,
      }),
      // Nâng V1/V2 → V3 (và chuẩn hoá V3) không mất dữ liệu; `unlockAll` nằm ngoài ProgressV1/V2 nên giữ riêng.
      migrate: (persisted) => {
        const data = migrateProgress(persisted)
        const unlockAll = isRecord(persisted) && persisted.unlockAll === true
        return { ...(data ?? emptyProgress(detectLang())), unlockAll, loopPending: {} } as ProgressStore
      },
    },
  ),
)

/** Tệp xuất thật: dữ liệu tiến độ + cờ `unlockAll` ở cấp cao nhất (SettingsPage ghi/đọc đúng dạng này). */
export function buildExportFile(): ProgressV3 & { unlockAll: boolean } {
  const s = useProgress.getState()
  return { ...s.exportData(), unlockAll: s.unlockAll }
}

/** Nhập tệp xuất thật: nhập dữ liệu rồi khôi phục `unlockAll` nếu tệp có. Thuần (không DOM). */
export function importFile(raw: unknown): { ok: boolean; unlockAll: boolean } {
  const s = useProgress.getState()
  const ok = s.importData(raw)
  const flag = typeof raw === 'object' && raw !== null && (raw as { unlockAll?: unknown }).unlockAll
  const unlockAll = ok && flag === true
  if (unlockAll) s.setUnlockAll(true)
  return { ok, unlockAll }
}
