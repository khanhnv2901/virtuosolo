import { createContext, type ComponentType } from 'react'
import type { ToolId, ToolPreset } from '../content/violin'

export interface ToolEmbedProps {
  preset?: ToolPreset
  /** Bài học đang chứa công cụ (để gương lấy đúng checklist) */
  lessonId?: string
}

/**
 * Các feature không import lẫn nhau: `app/` cung cấp bản đồ công cụ nhúng cho màn bài học qua context.
 */
export const ToolEmbedContext = createContext<Partial<Record<ToolId, ComponentType<ToolEmbedProps>>>>({})

/** Trình chơi bài tập nhúng trong bài học (block `exercise`). */
export const ExerciseEmbedContext = createContext<{ Player: ComponentType<{ exerciseId: string }> } | null>(null)
