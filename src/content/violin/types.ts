/** Kiểu dữ liệu giáo trình. Mọi chuỗi hiển thị là tiếng Việt. */

import type { StageId } from '../../music/exercise'

export type { StageId }

export interface Stage {
  id: StageId | 8
  title: string
  summary: string
  /** true → chưa có bài, hiện "sắp ra mắt" */
  comingSoon?: boolean
}

/** Công cụ nhúng được trong bài. */
export type ToolId = 'tuner' | 'metronome' | 'drone' | 'fingerboard' | 'mirror' | 'vibrato'

/** Gợi ý cấu hình ban đầu của công cụ nhúng */
export interface ToolPreset {
  bpm?: number
  feedback?: 'look' | 'listen' | 'self'
  note?: string
  guide?: 'front' | 'side' | 'bow' | 'free'
  position?: 1 | 3
  /** Máy đo rung ngón: số nhịp rung mỗi phách (chế độ theo nhịp, cùng `bpm`) */
  pulses?: 2 | 3 | 4
}

/** Sơ đồ SVG tự vẽ (src/content/violin/diagrams). */
export type DiagramId =
  | 'violin-parts'
  | 'bow-parts'
  | 'bow-hold'
  | 'bow-contact-point'
  | 'elbow-levels'
  | 'posture-angle'
  | 'left-wrist'
  | 'pattern-high2'
  | 'pattern-low2'
  | 'left-hand-frame'
  | 'vibrato-motion'

export type Block =
  | { type: 'heading'; text: string }
  | { type: 'p'; text: string }
  | { type: 'steps'; title?: string; items: string[] }
  | { type: 'list'; title?: string; items: string[] }
  /** Cảnh báo an toàn / lỗi thường gặp */
  | { type: 'warning'; title: string; text: string }
  | { type: 'tip'; title?: string; text: string }
  | { type: 'diagram'; id: DiagramId; caption: string }
  | {
      type: 'tool'
      tool: ToolId
      caption: string
      preset?: ToolPreset
    }
  /** Bài tập có bản nhạc + chấm cao độ (trình chơi `/luyen-tap`), nhúng trong bài học */
  | { type: 'exercise'; exerciseId: string; caption: string }

export interface SelfCheckItem {
  /** Duy nhất trong bài, ổn định (lưu trong tiến độ) */
  id: string
  text: string
}

export interface Lesson {
  /** "0.1", "2.5"… duy nhất toàn giáo trình */
  id: string
  stage: StageId
  title: string
  minutes: number
  goals: string[]
  /**
   * Các bước nhanh khi đang cầm đàn/vĩ (Chặng 0–2, SPEC §14.4): 3–5 bước, mỗi bước ≤ `QUICK_STEP_MAX` ký tự,
   * CHỈ tóm tắt một bước đã có trong bài, không thêm kỹ thuật mới. Cùng số bước ở vi và en.
   */
  quickSteps?: string[]
  blocks: Block[]
  /** Checklist tự kiểm (khoảng trống #2) — không rỗng */
  selfCheck: SelfCheckItem[]
  practice: { text: string; minutes: number }
  /** Điều kiện tự xác nhận để mở bài sau — không rỗng */
  passCriteria: string[]
}

/** Độ dài tối đa (ký tự) của một "bước nhanh". */
export const QUICK_STEP_MAX = 90
