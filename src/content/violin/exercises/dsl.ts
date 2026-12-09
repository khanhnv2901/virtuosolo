/**
 * Trợ giúp soạn bài tập: viết nốt bằng chuỗi ngắn gọn rồi dịch sang `ExerciseNote[]` có kiểu (có kiểm tra).
 *
 *   "A4 B4:2 (C#5:.5 D5:.5) R:1 E5:3@A4"
 *
 * - `Tên[#|b]Quãng:phách` — phách mặc định 1; `R` là dấu lặng.
 * - `( … )` bao các nốt trong một dấu luyến (nốt đầu mang ký hiệu vĩ, các nốt còn lại thì không).
 * - `@Dây Ngón` ép dây và ngón (vd `E5:3@A4` = Mi5 bằng ngón 4 trên dây La). Không ghi thì tự chọn
 *   dây cao nhất mà nốt đạt được bằng ngón 0–3 theo mẫu "2 sát 3" hoặc "2 thấp".
 * - Dấu `|` chỉ để dễ đọc, bị bỏ qua (tổng phách được kiểm tra trong test nội dung).
 */
import type { ExerciseNote, FingerNumber, StringId } from '../../../music/exercise'
import { parseNote } from '../../../music/notes'
import { VIOLIN_STRINGS } from '../../../music/violin'

/** offset nửa cung so với dây buông → ngón (ngón 4 không tự chọn) */
const AUTO_FINGER: Record<number, FingerNumber> = { 0: 0, 2: 1, 3: 2, 4: 2, 5: 3 }

export function autoFingering(midi: number): { string: StringId; finger: FingerNumber } | null {
  for (const s of [...VIOLIN_STRINGS].reverse()) {
    const finger = AUTO_FINGER[midi - s.midi]
    if (finger !== undefined) return { string: s.id, finger }
  }
  return null
}

export interface ParseOptions {
  /** Đánh dấu vĩ xuống/lên luân phiên (bắt đầu bằng xuống; dấu lặng đặt lại về xuống). Mặc định false. */
  bows?: boolean
}

export function notes(spec: string, options: ParseOptions = {}): ExerciseNote[] {
  const out: ExerciseNote[] = []
  let inSlur = false
  let nextBow: 'down' | 'up' = 'down'
  for (const raw of spec.split(/\s+/).filter((t) => t !== '' && t !== '|')) {
    let tok = raw
    let slurStart = false
    let slurEnd = false
    if (tok.startsWith('(')) {
      slurStart = true
      tok = tok.slice(1)
    }
    if (tok.endsWith(')')) {
      slurEnd = true
      tok = tok.slice(0, -1)
    }
    const m = /^(R|[A-G][#b]?-?\d)(?::(\d*\.?\d+))?(?:@([GDAE])([0-4]))?$/.exec(tok)
    if (!m) throw new Error(`Nốt không hợp lệ: "${raw}"`)
    const beats = m[2] !== undefined ? Number(m[2]) : 1
    const note: ExerciseNote = { midi: m[1] === 'R' ? null : parseNote(m[1] as string), beats }
    if (note.midi !== null) {
      if (m[3] !== undefined) {
        note.string = m[3] as StringId
        note.finger = Number(m[4]) as FingerNumber
      } else {
        const f = autoFingering(note.midi)
        if (!f) throw new Error(`Không tìm được ngón cho nốt "${raw}" (dùng @DâyNgón)`)
        note.string = f.string
        note.finger = f.finger
      }
      if (options.bows && (!inSlur || slurStart)) {
        note.bow = nextBow
        nextBow = nextBow === 'down' ? 'up' : 'down'
      }
    } else if (options.bows) {
      nextBow = 'down'
    }
    if (slurStart && slurEnd) throw new Error(`Dấu luyến một nốt: "${raw}"`)
    if (slurStart) {
      note.slur = 'start'
      inSlur = true
    } else if (slurEnd) {
      if (!inSlur) throw new Error(`Đóng luyến khi chưa mở: "${raw}"`)
      note.slur = 'end'
      inSlur = false
    }
    out.push(note)
  }
  if (inSlur) throw new Error('Dấu luyến chưa đóng')
  return out
}
