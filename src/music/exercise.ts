/**
 * Mô hình bài tập: danh sách nốt có kiểu là nguồn sự thật. Chuỗi ABC được SINH RA từ đó (`toAbc`),
 * không viết tay và không phân tích ngược. Module thuần — không React, không DOM.
 */
import { parseNote } from './notes'

export type StageId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7

export type StringId = 'G' | 'D' | 'A' | 'E'
export type FingerNumber = 0 | 1 | 2 | 3 | 4
/** Thế tay: 1 (mặc định) hoặc 3 (từ Chặng 6). */
export type Position = 1 | 3

export interface ExerciseNote {
  /** null = dấu lặng */
  midi: number | null
  /** Theo phách của nhịp (nốt đen = 1 ở x/4; nốt móc đơn = 1 ở x/8) */
  beats: number
  string?: StringId
  finger?: FingerNumber
  /** Thế tay của nốt (mặc định 1). Dây buông không đổi thế nhưng bài ở thế 3 vẫn ghi 3 để giữ nhãn "III" liền mạch. */
  position?: Position
  /** true = nốt ĐẾN của một lần đổi thế (bản nhạc vẽ đường trượt từ nốt trước). */
  shift?: true
  bow?: 'down' | 'up'
  slur?: 'start' | 'end'
}

export type ExerciseKind = 'open' | 'pattern' | 'scale' | 'arpeggio' | 'song'

/** Dữ liệu bài tập không kèm chữ (tên, nguồn gốc nằm ở gói ngôn ngữ). */
export type ExerciseData = Omit<Exercise, 'title' | 'origin'>

export interface Exercise {
  /** Ổn định, lưu trong tiến độ */
  id: string
  title: string
  /** Nguồn gốc giai điệu (chỉ với bài hát) */
  origin?: string
  kind: ExerciseKind
  stage: StageId
  /** Giọng trưởng: 'C' | 'G' | 'D' | 'A' | 'E' | 'F' | 'Bb' */
  key: string
  meter: [number, number]
  bpm: number
  bpmMin: number
  bpmMax: number
  notes: ExerciseNote[]
  /** Bài có rung ngón (Chặng 7): chấm cao độ theo đỉnh rung (SPEC §12.4), hiện "vib." trên nốt dài. */
  vibrato?: true
}

/** Số phách mỗi ô nhịp. */
export function beatsPerBar(exercise: Pick<Exercise, 'meter'>): number {
  return exercise.meter[0]
}

export function totalBeats(exercise: Pick<Exercise, 'notes'>): number {
  return exercise.notes.reduce((sum, n) => sum + n.beats, 0)
}

export function barCount(exercise: Pick<Exercise, 'notes' | 'meter'>): number {
  return Math.ceil(totalBeats(exercise) / beatsPerBar(exercise) - 1e-9)
}

/** Chỉ số ô nhịp (từ 0) chứa từng nốt, theo thời điểm bắt đầu của nốt. */
export function barIndexOfNotes(exercise: Pick<Exercise, 'notes' | 'meter'>): number[] {
  const per = beatsPerBar(exercise)
  const out: number[] = []
  let pos = 0
  for (const n of exercise.notes) {
    out.push(Math.floor(pos / per + 1e-9))
    pos += n.beats
  }
  return out
}

export interface BarSlice {
  /** Bài tập con chỉ gồm các nốt của khoảng ô đã chọn (cùng nhịp, giọng, tempo) */
  exercise: Exercise
  /** Chỉ số, trong bài gốc, của nốt đầu tiên của đoạn */
  offset: number
}

/**
 * Cắt bài tập theo khoảng ô nhịp (đánh số từ 1, gồm cả hai đầu). Nốt thuộc ô nơi nó BẮT ĐẦU, nên nốt nối qua vạch nhịp
 * nằm trọn trong ô bắt đầu; dấu lặng được giữ. Dấu luyến bị cắt đứt ở biên đoạn thì bỏ. Hàm thuần.
 * Khoảng không hợp lệ (ngoài bài, đảo ngược, không nguyên) hoặc không có nốt nào bắt đầu trong khoảng → `RangeError`.
 */
export function sliceBars(exercise: Exercise, fromBar: number, toBar: number): BarSlice {
  const total = barCount(exercise)
  if (!Number.isInteger(fromBar) || !Number.isInteger(toBar) || fromBar < 1 || toBar < fromBar || toBar > total) {
    throw new RangeError(`Invalid bar range ${fromBar}-${toBar}: the exercise has ${total} bars`)
  }
  const bars = barIndexOfNotes(exercise)
  const picked: ExerciseNote[] = []
  let offset = -1
  exercise.notes.forEach((note, i) => {
    const bar = bars[i] ?? 0
    if (bar >= fromBar - 1 && bar <= toBar - 1) {
      if (offset < 0) offset = i
      picked.push({ ...note })
    }
  })
  if (picked.length === 0) throw new RangeError(`No note starts in bars ${fromBar}-${toBar}`)
  // Luyến: giữ cặp start…end trọn vẹn trong đoạn, bỏ đầu/cuối mồ côi.
  let open: ExerciseNote | null = null
  for (const note of picked) {
    if (note.slur === 'start') open = note
    else if (note.slur === 'end') {
      if (open) open = null
      else delete note.slur
    }
  }
  if (open) delete (open as ExerciseNote).slur
  return { exercise: { ...exercise, notes: picked }, offset }
}

// ---------- Biến thể luyến ----------

/**
 * Sinh biến thể luyến từ một bài tập gốc (âm giai): gom `size` nốt liên tiếp (không có dấu lặng ở giữa) vào một dấu luyến,
 * nốt lẻ còn lại ở cuối mỗi đoạn không luyến. Mỗi nhóm luyến hoặc nốt lẻ là MỘT đường vĩ; vĩ xuống/lên luân phiên,
 * bắt đầu bằng xuống và đặt lại sau dấu lặng. Hàm thuần, không đổi bài gốc; nốt, dây, ngón giữ nguyên.
 */
export function slurVariant<T extends { id: string; notes: ExerciseNote[] }>(base: T, size: 2 | 4, meta: { id: string; title?: string }): T {
  const out: ExerciseNote[] = []
  let bow: 'down' | 'up' = 'down'
  let i = 0
  while (i < base.notes.length) {
    const first = base.notes[i] as ExerciseNote
    if (first.midi === null) {
      out.push({ ...first })
      bow = 'down'
      i++
      continue
    }
    let end = i
    while (end < base.notes.length && end - i < size && (base.notes[end] as ExerciseNote).midi !== null) end++
    const count = end - i
    for (let k = 0; k < count; k++) {
      const note: ExerciseNote = { ...(base.notes[i + k] as ExerciseNote) }
      delete note.slur
      delete note.bow
      if (k === 0) note.bow = bow
      if (count > 1 && k === 0) note.slur = 'start'
      if (count > 1 && k === count - 1) note.slur = 'end'
      out.push(note)
    }
    bow = bow === 'down' ? 'up' : 'down'
    i = end
  }
  const result: T = { ...base, id: meta.id, notes: out }
  if (meta.title !== undefined) Object.assign(result, { title: meta.title })
  return result
}

// ---------- Giọng ----------

interface KeyInfo {
  /** Chữ cái chủ âm */
  tonic: string
  /** Số dấu hoá: dương = thăng, âm = giáng */
  accidentals: number
}

const KEYS: Record<string, KeyInfo> = {
  C: { tonic: 'C', accidentals: 0 },
  G: { tonic: 'G', accidentals: 1 },
  D: { tonic: 'D', accidentals: 2 },
  A: { tonic: 'A', accidentals: 3 },
  E: { tonic: 'E', accidentals: 4 },
  F: { tonic: 'F', accidentals: -1 },
  Bb: { tonic: 'B', accidentals: -2 },
}

const SHARP_ORDER = ['F', 'C', 'G', 'D', 'A', 'E', 'B'] as const
const FLAT_ORDER = ['B', 'E', 'A', 'D', 'G', 'C', 'F'] as const
const LETTER_PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const

export function isKnownKey(key: string): boolean {
  return key in KEYS
}

/** Dấu hoá của khoá nhạc: chữ cái → -1 | 0 | +1. */
function keySignature(key: string): Record<string, number> {
  const info = KEYS[key]
  if (!info) throw new Error(`Unsupported key: ${key}`)
  const sig: Record<string, number> = { C: 0, D: 0, E: 0, F: 0, G: 0, A: 0, B: 0 }
  if (info.accidentals > 0) for (const l of SHARP_ORDER.slice(0, info.accidentals)) sig[l] = 1
  if (info.accidentals < 0) for (const l of FLAT_ORDER.slice(0, -info.accidentals)) sig[l] = -1
  return sig
}

/** Cao độ MIDI của chủ âm trong tầm violin, thế tay 1: A→A4, D→D4, G→G3, E→E4, C→C4, F→F4, Bb→B♭3. */
export function tonicMidi(key: string): number {
  const info = KEYS[key]
  if (!info) throw new Error(`Unsupported key: ${key}`)
  const sig = keySignature(key)
  const pc = (LETTER_PC[info.tonic] as number) + (sig[info.tonic] as number)
  const table: Record<string, number> = { A: parseNote('A4'), D: parseNote('D4'), G: parseNote('G3'), E: parseNote('E4'), C: parseNote('C4'), F: parseNote('F4'), Bb: parseNote('Bb3') }
  const m = table[key] as number
  if (((m % 12) + 12) % 12 !== ((pc % 12) + 12) % 12) throw new Error(`Wrong tonic table for key ${key}`)
  return m
}

// ---------- ABC ----------

export interface AbcOptions {
  /** In số ngón (0–4) trên nốt. Mặc định true. */
  fingers?: boolean
  /** In ký hiệu vĩ ⊓ / V. Mặc định true. */
  bows?: boolean
  /** In nhãn thế tay ("III" / "I") và đường đổi thế. Mặc định true. */
  positions?: boolean
  /** In "vib." phía trên các nốt dài (≥ 2 phách) của bài có cờ `vibrato`. Mặc định true. */
  vibrato?: boolean
  /** Dòng tiêu đề T: (mặc định không in — tiêu đề nằm ngoài bản nhạc). */
  title?: boolean
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}

/** Độ dài ABC (đơn vị L:1/x) từ số phách; hỗ trợ bội của 1/8 phách. */
export function abcLength(beats: number): string {
  const eighths = Math.round(beats * 8)
  if (eighths <= 0 || Math.abs(eighths - beats * 8) > 1e-6) throw new Error(`Invalid note length: ${beats}`)
  const g = gcd(eighths, 8)
  const num = eighths / g
  const den = 8 / g
  return `${num === 1 ? '' : num}${den === 1 ? '' : `/${den}`}`
}

interface Spelled {
  letter: string
  /** -1 giáng, 0 tự nhiên, +1 thăng */
  acc: number
  octave: number
}

/** Chọn cách viết (chữ cái + dấu) của một cao độ MIDI trong một giọng. */
function spell(midi: number, key: string, sig: Record<string, number>): Spelled {
  const pc = ((midi % 12) + 12) % 12
  const base = Math.floor(midi / 12) - 1 // quãng tám khoa học (C4 = 60)
  // 1) trùng một bậc của giọng → viết theo khoá nhạc
  for (const l of LETTERS) {
    const lp = (LETTER_PC[l] as number) + (sig[l] as number)
    if (((lp % 12) + 12) % 12 === pc) {
      // quãng tám theo chữ cái: B♯/C♭ không có trong các giọng hỗ trợ nên không cần chỉnh biên
      const octave = Math.floor((midi - (sig[l] as number)) / 12) - 1
      return { letter: l, acc: sig[l] as number, octave }
    }
  }
  // 2) ngoài giọng: nốt tự nhiên (ký hiệu bình =) hoặc thăng/giáng
  const natural = LETTERS.find((l) => LETTER_PC[l] === pc)
  if (natural) return { letter: natural, acc: 0, octave: base }
  const flatKey = (KEYS[key] as KeyInfo).accidentals < 0
  if (flatKey) {
    const up = LETTERS.find((l) => LETTER_PC[l] === (pc + 1) % 12) as string
    return { letter: up, acc: -1, octave: Math.floor((midi + 1) / 12) - 1 }
  }
  const down = LETTERS.find((l) => LETTER_PC[l] === (pc + 11) % 12) as string
  return { letter: down, acc: 1, octave: Math.floor((midi - 1) / 12) - 1 }
}

function abcLetter(letter: string, octave: number): string {
  // C4 = "C", C5 = "c", C6 = "c'", C3 = "C,"
  if (octave >= 5) return letter.toLowerCase() + "'".repeat(octave - 5)
  return letter + ','.repeat(4 - octave)
}

/** Nốt từ ngần này phách trở lên của bài có rung ngón được ghi "vib." */
export const VIBRATO_MARK_MIN_BEATS = 2
const VIBRATO_MARK = 'vib.'

const ACC_SYMBOL: Record<number, string> = { [-1]: '_', 0: '=', 1: '^' }
const NL = String.fromCharCode(10)

/**
 * Chuỗi ABC (một giọng, khoá Sol) sinh từ danh sách nốt. Có số ngón `!n!`, ký hiệu vĩ `!downbow!`/`!upbow!`,
 * dấu luyến `( )`, dấu hoá theo khoá nhạc và theo từng ô nhịp, nhóm móc theo phách.
 */
export function toAbc(exercise: Exercise, options: AbcOptions = {}): string {
  const { fingers = true, bows = true, positions = true, vibrato = true, title = false } = options
  const labels = positions ? positionLabels(exercise) : []
  const sig = keySignature(exercise.key)
  const per = beatsPerBar(exercise)
  const head = ['X:1']
  if (title) head.push(`T:${exercise.title}`)
  head.push(`M:${exercise.meter[0]}/${exercise.meter[1]}`, `L:1/${exercise.meter[1]}`, `K:${exercise.key}`)

  const total = totalBeats(exercise)
  let out = ''
  let pos = 0
  let barState = new Map<string, number>()
  let prevShort = false
  let prevBeat = -1
  let atBarStart = true

  for (const [index, note] of exercise.notes.entries()) {
    const beat = Math.floor(pos + 1e-9)
    let token = ''
    if (note.slur === 'start') token += '('
    if (note.midi === null) {
      token += `z${abcLength(note.beats)}`
    } else {
      // Nhãn thế tay phía trên nốt; đường nối đổi thế do ScoreView vẽ (không dùng `!slide!`: abcjs luôn vẽ nó hướng lên).
      const label = labels[index]
      const vib = vibrato && exercise.vibrato && note.beats >= VIBRATO_MARK_MIN_BEATS ? VIBRATO_MARK : null
      const above = [label, vib].filter(Boolean).join(' ')
      if (above) token += `"^${above}"`
      if (fingers && note.finger !== undefined) token += `!${note.finger}!`
      if (bows && note.bow) token += note.bow === 'down' ? '!downbow!' : '!upbow!'
      const sp = spell(note.midi, exercise.key, sig)
      const stateKey = `${sp.letter}${sp.octave}`
      const current = barState.has(stateKey) ? (barState.get(stateKey) as number) : (sig[sp.letter] as number)
      if (current !== sp.acc) token += ACC_SYMBOL[sp.acc]
      barState.set(stateKey, sp.acc)
      token += abcLetter(sp.letter, sp.octave) + abcLength(note.beats)
    }
    if (note.slur === 'end') token += ')'

    const short = note.beats < 1
    const joined = short && prevShort && beat === prevBeat
    out += (atBarStart || joined ? '' : ' ') + token
    atBarStart = false
    prevShort = short
    prevBeat = beat

    pos += note.beats
    const bars = pos / per
    if (Math.abs(bars - Math.round(bars)) < 1e-9) {
      out += pos >= total - 1e-9 ? ' |]' : ' | '
      barState = new Map()
      prevShort = false
      prevBeat = -1
      atBarStart = true
    }
  }
  return [...head, out.trim(), ''].join(NL)
}

/**
 * Nhãn thế tay trên từng nốt: "III" ở nốt đầu tiên của đoạn ở thế 3 và "I" khi trở về thế 1; không nhãn ở nốt giữ nguyên thế.
 * Bài không ghi thế nào (mọi bài trước Chặng 6) không có nhãn. Dây buông và dấu lặng không đổi thế hiện hành.
 */
export function positionLabels(exercise: Pick<Exercise, 'notes'>): (string | null)[] {
  let current: Position = 1
  return exercise.notes.map((n) => {
    if (n.midi === null || n.position === undefined || n.position === current) return null
    current = n.position
    return n.position === 3 ? 'III' : 'I'
  })
}

// ---------- Dòng thời gian ----------

export interface TimelineNote {
  index: number
  midi: number | null
  /** Giây, tính từ phách đầu tiên sau đếm vào */
  start: number
  end: number
  startBeat: number
  beats: number
}

export interface Timeline {
  notes: TimelineNote[]
  /** Tổng thời lượng (giây) */
  total: number
  /** Độ dài một phách (giây) */
  secondsPerBeat: number
}

export function timeline(exercise: Pick<Exercise, 'notes'>, bpm: number): Timeline {
  const spb = 60 / bpm
  let beat = 0
  const notes = exercise.notes.map((n, index) => {
    const t: TimelineNote = { index, midi: n.midi, start: beat * spb, end: (beat + n.beats) * spb, startBeat: beat, beats: n.beats }
    beat += n.beats
    return t
  })
  return { notes, total: beat * spb, secondsPerBeat: spb }
}

