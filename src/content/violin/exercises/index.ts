import type { Exercise } from '../../../music/exercise'
import { stage2Exercises } from './stage2'
import { stage3Exercises } from './stage3'
import { stage4Exercises } from './stage4'
import { stage5Exercises } from './stage5'

/** Bài tập (bản tiếng Việt, nguồn cấu trúc). Nốt nhạc dùng chung mọi ngôn ngữ. */
export const exercises: readonly Exercise[] = [...stage2Exercises, ...stage3Exercises, ...stage4Exercises, ...stage5Exercises]
