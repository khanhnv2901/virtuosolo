import { createContext, type ComponentType } from 'react'
import type { ToolId } from '../content/violin'

export interface ToolEmbedProps {
  preset?: { bpm?: number; feedback?: 'look' | 'listen' | 'self'; note?: string; guide?: 'front' | 'side' | 'bow' | 'free'; position?: 1 | 3 }
  /** Bài học đang chứa công cụ (để gương lấy đúng checklist) */
  lessonId?: string
}

/**
 * Các feature không import lẫn nhau: `app/` cung cấp bản đồ công cụ nhúng cho màn bài học qua context.
 */
export const ToolEmbedContext = createContext<Partial<Record<ToolId, ComponentType<ToolEmbedProps>>>>({})

/** Trình chơi bài tập nhúng trong bài học (block `exercise`). */
export const ExerciseEmbedContext = createContext<{ Player: ComponentType<{ exerciseId: string }> } | null>(null)
