import type { ExerciseData } from '../../../music/exercise'
import { stage2Exercises } from './stage2'
import { stage3Exercises } from './stage3'
import { stage4Exercises } from './stage4'
import { stage5Exercises } from './stage5'
import { stage6Exercises } from './stage6'
import { stage7Exercises } from './stage7'

/** Dữ liệu bài tập (nốt, dây, ngón, tempo) — dùng chung mọi ngôn ngữ; tên và nguồn gốc nằm ở gói ngôn ngữ. */
export const exerciseData: readonly ExerciseData[] = [...stage2Exercises, ...stage3Exercises, ...stage4Exercises, ...stage5Exercises, ...stage6Exercises, ...stage7Exercises]
