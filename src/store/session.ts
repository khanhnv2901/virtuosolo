/**
 * Buổi tập hằng ngày dựng sẵn (SPEC §9.4). Hàm thuần, TẤT ĐỊNH theo ngày: cùng tiến độ + cùng ngày + cùng thời lượng
 * luôn cho cùng một buổi tập.
 */
import type { Exercise } from '../music/exercise'
import { getExercises, getLesson, getLessons, lessonIds, lessonIndex, previousLesson, type StageId } from '../content/violin'
import { t } from '../i18n'
import { currentLessonId, localDateKey, type ExerciseProgress, type LessonProgress } from './progress'
import { daysBetween, effectiveReview } from './review'

export type SessionBlock = 'warmup' | 'technique' | 'piece' | 'review'
export type SessionStepKind = 'tool' | 'lesson' | 'exercise' | 'review'

export interface SessionStep {
  /** Ổn định trong ngày, dùng làm khoá và để đánh dấu đã xong */
  id: string
  block: SessionBlock
  kind: SessionStepKind
  /** Mã bài học / bài tập / công cụ */
  ref: string
  title: string
  minutes: number
  /** Đường dẫn trong app */
  href: string
  /** Chỉ với bước ôn bài tập (SPEC §13.3): hộp ôn hiện tại 1–5, hiện thành chữ "Ôn · lần N" */
  reviewBox?: number
}

export interface SessionPlan {
  date: string
  minutes: number
  /** 'foundation' = trước khi xong Chặng 2; 'practice' = từ Chặng 3 */
  phase: 'foundation' | 'practice'
  steps: SessionStep[]
}

export interface SessionInput {
  lessons: Record<string, LessonProgress>
  exercises: Record<string, ExerciseProgress>
  /**
   * Chặng người học tự chọn (SPEC §10.7; người gọi chỉ truyền khi đã mở khoá hết). Bài đang dở là bài chưa hoàn thành đầu
   * tiên tại hoặc sau chặng này, kể cả sau khi đã hoàn thành vài bài.
   */
  startStage?: StageId | null
}

/** Khối rung ngón (SPEC §12.7) không quá ngần này phút, kể cả khi buổi tập dài. */
export const VIBRATO_BLOCK_MAX_MINUTES = 5

/** Bài tập rung ngón của khối Kỹ thuật từ Chặng 7. */
const VIBRATO_PULSE = 'vib-pulse-e5'
const VIBRATO_LONG = ['vib-long-a-pos3', 'vib-long-a-pos1'] as const

/** Các bài cùng một giai điệu (chung nốt): không ôn bài này rồi chơi bài kia ở khối Bài cùng ngày. */
const MELODY_FAMILIES: readonly (readonly string[])[] = [['song-ode-g', 'song-ode-g-pos3', 'song-ode-g-pos3-vib']]
export const melodyFamily = (id: string): readonly string[] => MELODY_FAMILIES.find((f) => f.includes(id)) ?? [id]

/** Bước ôn (SPEC §13.3) chiếm ~15 % buổi, tối thiểu ngần này phút, lấy bớt từ khối Bài. */
export const REVIEW_STEP_SHARE = 0.15
export const REVIEW_STEP_MIN_MINUTES = 2
/** Bước ôn chỉ có từ khi đang học chặng này trở đi. */
export const REVIEW_FROM_STAGE = 4

/** Giọng xoay vòng của khối Kỹ thuật từ Chặng 5 (mỗi ngày một giọng). */
export const STAGE5_KEYS = ['A', 'D', 'G', 'C'] as const

/** Số thứ tự ngày (đủ để xoay vòng tất định). */
export function dayOrdinal(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number) as [number, number, number]
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000)
}

/** Bài học đầu tiên nhắc tới một bài tập (để biết bài tập "mở" từ lúc nào). */
function introducingLessonIndex(exerciseId: string): number {
  for (const l of getLessons()) {
    if (l.blocks.some((b) => b.type === 'exercise' && b.exerciseId === exerciseId)) return lessonIndex(l.id)
  }
  return -1
}

/** Bài tập này có thể được ôn lúc này: đã đến hạn theo lịch (đã chơi, kể cả suy từ dữ liệu cũ), không phải bài rung ngón. */
export interface ReviewCandidate {
  exercise: Exercise
  box: number
  due: string
}

/**
 * Bộ lọc DÙNG CHUNG của `pickReview` và nhãn "Đến hạn ôn" ở thư viện bài tập (SPEC §13.2, §14.5.6): bài tập đã chơi ≥ 1 lần,
 * thuộc bài học TRƯỚC bài đang học (bài của bài đang dở không được ôn), `due` ≤ ngày, và không phải bài rung ngón.
 * Cũng null khi đang học dưới Chặng 4 (`REVIEW_FROM_STAGE`). Trả về null nếu bài này không thể được ôn hôm nay.
 */
export function reviewCandidate(progress: SessionInput, exercise: Exercise, dateKey: string): ReviewCandidate | null {
  const p = progress.exercises[exercise.id]
  const review = effectiveReview(p)
  if (!p || !review || review.due > dateKey || exercise.vibrato) return null
  const currentId = currentLessonId(progress, undefined, progress.startStage ?? null)
  // Buổi tập chỉ có bước ôn từ khi đang học Chặng 4 (§13.3): dưới đó không có bài nào "có thể được ôn", nhãn cũng không hiện.
  const currentStage = currentId ? (getLesson(currentId)?.stage ?? 7) : 7
  if (currentStage < REVIEW_FROM_STAGE) return null
  const currentIdx = currentId ? lessonIndex(currentId) : lessonIds.length
  const idx = introducingLessonIndex(exercise.id)
  if (idx === -1 || idx >= currentIdx) return null
  return { exercise, box: review.box, due: review.due }
}

/**
 * Bài tập nên ôn hôm nay (SPEC §13.2): các bài qua `reviewCandidate`. Ưu tiên quá hạn lâu nhất → hộp thấp → xoay tất định
 * theo ngày. `exclude`: bài đã có trong buổi tập.
 */
export function pickReview(progress: SessionInput, date: Date | string, exclude: ReadonlySet<string> = new Set()): { exercise: Exercise; box: number } | null {
  const dateKey = typeof date === 'string' ? date : localDateKey(date)
  const due: ReviewCandidate[] = []
  for (const e of getExercises()) {
    if (exclude.has(e.id)) continue
    const c = reviewCandidate(progress, e, dateKey)
    if (c) due.push(c)
  }
  if (due.length === 0) return null
  const ordinal = dayOrdinal(dateKey)
  const n = due.length
  const ranked = due
    .map((d, i) => ({ d, i }))
    .sort((a, b) => daysBetween(b.d.due, dateKey) - daysBetween(a.d.due, dateKey) || a.d.box - b.d.box || ((a.i + ordinal) % n) - ((b.i + ordinal) % n))
  const top = ranked[0]?.d
  return top ? { exercise: top.exercise, box: top.box } : null
}

const tunerStep = (block: SessionBlock, minutes: number): SessionStep => ({
  id: `${block}-tool-tuner`,
  block,
  kind: 'tool',
  ref: 'tuner',
  title: t.tools.tuner,
  minutes,
  href: '/cong-cu/len-day',
})

const exerciseStep = (block: SessionBlock, ex: { id: string; title: string }, minutes: number): SessionStep => ({
  id: `${block}-exercise-${ex.id}`,
  block,
  kind: 'exercise',
  ref: ex.id,
  title: ex.title,
  minutes,
  href: `/luyen-tap/${ex.id}`,
})

const lessonStep = (block: SessionBlock, id: string, title: string, minutes: number, kind: 'lesson' | 'review' = 'lesson'): SessionStep => ({
  id: `${block}-${kind}-${id}`,
  block,
  kind,
  ref: id,
  title: kind === 'review' ? t.today.reviewTitle(`${id} · ${title}`) : `${id} · ${title}`,
  minutes,
  href: `/hoc/${id}`,
})

/** Xếp hạng bài tập ưu tiên: chưa tập → độ chính xác thấp nhất → lâu chưa tập; hoà thì xoay theo ngày. */
function rank<T extends { id: string }>(items: readonly T[], progress: SessionInput, ordinal: number): T[] {
  const n = items.length
  return items
    .map((item, i) => ({ item, i, p: progress.exercises[item.id] }))
    .sort((a, b) => {
      const accA = a.p?.last.accuracy ?? -1
      const accB = b.p?.last.accuracy ?? -1
      if (accA !== accB) return accA - accB
      const dateA = a.p?.last.date ?? ''
      const dateB = b.p?.last.date ?? ''
      if (dateA !== dateB) return dateA < dateB ? -1 : 1
      return ((a.i + ordinal) % n) - ((b.i + ordinal) % n)
    })
    .map((x) => x.item)
}

export function buildSession(progress: SessionInput, date: Date | string, minutes: number): SessionPlan {
  const dateKey = typeof date === 'string' ? date : localDateKey(date)
  const ordinal = dayOrdinal(dateKey)
  const currentId = currentLessonId(progress, undefined, progress.startStage ?? null)
  const current = currentId ? getLesson(currentId) : undefined

  // ----- Trước Chặng 3: lên dây → bài đang dở → ôn checklist bài trước -----
  if (current && current.stage <= 2) {
    const prev = previousLesson(current.id)
    // Chưa học xong bài 0.3 (lên dây an toàn) thì chưa có bước lên dây: buổi tập chỉ gồm bài đang học (+ ôn bài trước).
    const tuningTaught = !!progress.lessons['0.3']?.completedAt
    const tune = tuningTaught ? Math.max(1, Math.round(minutes * 0.15)) : 0
    const review = prev ? Math.max(2, Math.round(minutes * 0.2)) : 0
    const main = Math.max(1, minutes - tune - review)
    const steps: SessionStep[] = []
    if (tune > 0) steps.push(tunerStep('warmup', tune))
    steps.push(lessonStep('piece', current.id, current.title, main))
    if (prev) steps.push(lessonStep('review', prev.id, prev.title, review, 'review'))
    return { date: dateKey, minutes, phase: 'foundation', steps }
  }

  // ----- Từ Chặng 3: Khởi động (20 %) → Kỹ thuật (35 %) → Bài (45 %) -----
  const stage: StageId = current ? current.stage : 7
  const currentIdx = current ? lessonIndex(current.id) : lessonIds.length
  const allExercises = getExercises()
  const warm = Math.round(minutes * 0.2)
  const tech = Math.round(minutes * 0.35)
  const piece = minutes - warm - tech

  const steps: SessionStep[] = []
  const tune = Math.max(1, Math.floor(warm / 2))
  steps.push(tunerStep('warmup', tune))
  const open = allExercises.filter((e) => e.kind === 'open')
  const openPick = open[ordinal % Math.max(1, open.length)]
  if (openPick) steps.push(exerciseStep('warmup', openPick, Math.max(1, warm - tune)))

  const reached = (e: { id: string; stage: StageId }) => {
    const idx = introducingLessonIndex(e.id)
    return idx === -1 ? e.stage <= stage : idx <= currentIdx
  }
  const technical = allExercises.filter((e) => (e.kind === 'pattern' || e.kind === 'scale' || e.kind === 'arpeggio') && reached(e))
  const techPicks: typeof technical = []
  // Từ Chặng 7 (SPEC §12.7): khối rung ngón ≤ 5 phút; thời gian Kỹ thuật còn lại dành cho âm giai thế 3 của Chặng 6.
  const vibratoSteps: SessionStep[] = []
  if (stage >= 7) {
    const pulse = technical.find((e) => e.id === VIBRATO_PULSE)
    const longs = VIBRATO_LONG.flatMap((id) => technical.filter((e) => e.id === id))
    const passed73 = !!progress.lessons['7.3']?.completedAt
    const vib = !passed73 || longs.length === 0 ? pulse : longs[ordinal % longs.length]
    const scale = technical.find((e) => e.id === 'scale-g-major-pos3')
    const vibMinutes = vib ? Math.max(1, Math.min(VIBRATO_BLOCK_MAX_MINUTES, tech)) : 0
    if (vib) vibratoSteps.push(exerciseStep('technique', vib, vibMinutes))
    const rest = tech - vibMinutes
    if (scale && (rest >= 2 || !vib)) vibratoSteps.push(exerciseStep('technique', scale, Math.max(1, rest)))
  } else if (stage >= 6) {
    // Từ Chặng 6 (SPEC §11.4): một bài đổi thế (shift-1-a / shift-2-a luân phiên theo ngày) + âm giai Sol trưởng ở thế 3.
    // Chỉ dùng bài đã được giới thiệu; chưa có bài nào thì rơi xuống nhóm chung bên dưới (bài thế 3 của bài 6.1).
    const shifts = technical.filter((e) => e.id === 'shift-1-a' || e.id === 'shift-2-a')
    const shift = shifts.length > 0 ? shifts[ordinal % shifts.length] : undefined
    const scale = technical.find((e) => e.id === 'scale-g-major-pos3')
    if (shift) techPicks.push(shift)
    if (scale) techPicks.push(scale)
  } else if (stage >= 5) {
    // Từ Chặng 5: mỗi ngày một giọng (La → Rê → Sol → Đô…), mỗi giọng một hợp âm rải + một âm giai (luân phiên gốc / luyến 2 / luyến 4).
    const withKey = STAGE5_KEYS.filter((k) => technical.some((e) => e.key === k && (e.kind === 'scale' || e.kind === 'arpeggio')))
    const key = withKey.length > 0 ? withKey[ordinal % withKey.length] : undefined
    const ofKey = technical.filter((e) => e.key === key && (e.kind === 'scale' || e.kind === 'arpeggio'))
    const arpeggio = ofKey.find((e) => e.kind === 'arpeggio')
    const scales = ofKey.filter((e) => e.kind === 'scale')
    const scale = scales.length > 0 ? scales[Math.floor(ordinal / Math.max(1, withKey.length)) % scales.length] : undefined
    if (arpeggio) techPicks.push(arpeggio)
    if (scale) techPicks.push(scale)
  }
  if (vibratoSteps.length > 0) {
    steps.push(...vibratoSteps)
  } else if (techPicks.length === 0) {
    let pool = technical.filter((e) => e.stage === stage)
    if (pool.length === 0) pool = technical.filter((e) => e.stage >= 3)
    techPicks.push(...rank(pool, progress, ordinal))
  }
  const techCount = vibratoSteps.length > 0 ? 0 : Math.min(techPicks.length, tech >= 8 ? 2 : 1)
  for (let i = 0; i < techCount; i++) {
    const ex = techPicks[i]
    if (ex) steps.push(exerciseStep('technique', ex, Math.max(1, Math.floor(tech / techCount))))
  }

  // Từ Chặng 6 khối Bài là «Ode an die Freude» ở thế 3 khi đã mở bài 6.4; từ khi mở bài 7.5 là bản có rung ngón.
  const vibSong = stage >= 7 ? allExercises.filter((e) => e.id === 'song-ode-g-pos3-vib' && reached(e)) : []
  const pos3Song = vibSong.length === 0 && stage >= 6 ? allExercises.filter((e) => e.id === 'song-ode-g-pos3' && reached(e)) : []
  const songs = vibSong.length > 0 ? vibSong : pos3Song.length > 0 ? pos3Song : allExercises.filter((e) => e.kind === 'song' && reached(e))
  // Bài 7.1, 7.2 là bài động tác chưa có bài tập chấm: khối Bài là chính bài học (≤ 5 phút, vì là phần rung ngón).
  const motionLesson = current !== undefined && (current.id === '7.1' || current.id === '7.2')
  const useSong = !motionLesson && (!current || vibSong.length > 0 || pos3Song.length > 0 || (ordinal % 3 === 0 && songs.length > 0))
  const pieceSong = useSong && songs.length > 0 ? rank(songs, progress, ordinal)[0] : undefined
  const pieceBase = motionLesson ? Math.min(piece, VIBRATO_BLOCK_MAX_MINUTES) : piece

  // Bước ôn (SPEC §13.3): từ Chặng 4, một bài đến hạn của các bài học trước, đặt sau Kỹ thuật, trước Bài. Chọn SAU khi đã chọn
  // bài của khối Bài: không ôn đúng bài (hay giai điệu cùng họ) sẽ chơi ở khối Bài hôm nay. Phút lấy từ khối Bài; không đủ thì bỏ bước ôn.
  const taken = new Set<string>()
  for (const ref of [...steps.filter((x) => x.kind === 'exercise').map((x) => x.ref), ...(pieceSong ? [pieceSong.id] : [])]) for (const id of melodyFamily(ref)) taken.add(id)
  const picked = stage >= REVIEW_FROM_STAGE ? pickReview(progress, dateKey, taken) : null
  const reviewMinutes = picked ? Math.min(Math.max(REVIEW_STEP_MIN_MINUTES, Math.round(minutes * REVIEW_STEP_SHARE)), pieceBase - 1) : 0
  const reviewed = picked && reviewMinutes >= REVIEW_STEP_MIN_MINUTES ? picked : null
  const pieceMinutes = reviewed ? pieceBase - reviewMinutes : pieceBase
  if (reviewed) steps.push({ ...exerciseStep('review', reviewed.exercise, reviewMinutes), reviewBox: reviewed.box })

  if (motionLesson && current) {
    steps.push(lessonStep('piece', current.id, current.title, pieceMinutes))
  } else if (pieceSong) {
    steps.push(exerciseStep('piece', pieceSong, pieceMinutes))
  } else if (current) {
    steps.push(lessonStep('piece', current.id, current.title, pieceMinutes))
  }
  return { date: dateKey, minutes, phase: 'practice', steps }
}
