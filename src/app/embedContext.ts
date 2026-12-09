import { createContext, type ComponentType } from 'react'
import type { ToolId } from '../content/violin'

export interface ToolEmbedProps {
  preset?: { bpm?: number; feedback?: 'look' | 'listen' | 'self'; note?: string }
}

/**
 * Các feature không import lẫn nhau: `app/` cung cấp bản đồ công cụ nhúng cho màn bài học qua context.
 */
export const ToolEmbedContext = createContext<Partial<Record<ToolId, ComponentType<ToolEmbedProps>>>>({})
