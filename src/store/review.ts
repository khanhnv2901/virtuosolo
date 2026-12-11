/**
 * Lịch ôn giãn cách (SPEC §13.2). Hàm thuần: không React, không DOM, không đọc đồng hồ.
 * Chỉ import kiểu từ `progress.ts` (progress.ts import giá trị từ đây).
 */
import type { ExerciseProgress, ReviewState } from './progress'

export type ReviewBox = ReviewState['box']

/** Khoảng cách (ngày) tới lần ôn kế tiếp theo hộp 1…5. */
export const REVIEW_INTERVAL_DAYS: Record<ReviewBox, number> = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 }
/** Từ ngưỡng này trở lên thì lên hộp; dưới ngưỡng thấp thì về hộp 1. */
/** Nhập dữ liệu: `due` không quá hôm nay + chừng này ngày (2 × khoảng cách lớn nhất). */
export const REVIEW_MAX_FUTURE_DAYS = 32
export const REVIEW_UP_ACCURACY = 0.85
export const REVIEW_DOWN_ACCURACY = 0.6

/** Cộng `days` ngày vào khoá ngày YYYY-MM-DD (tính theo lịch, không phụ thuộc múi giờ). */
export function addDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number) as [number, number, number]
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

/** Số ngày từ `from` tới `to` (dương nếu `to` muộn hơn). */
export function daysBetween(from: string, to: string): number {
  const f = from.split('-').map(Number) as [number, number, number]
  const t = to.split('-').map(Number) as [number, number, number]
  return Math.round((Date.UTC(t[0], t[1] - 1, t[2]) - Date.UTC(f[0], f[1] - 1, f[2])) / 86_400_000)
}

/** Hộp xếp cho bài chưa có lịch (dữ liệu cũ), suy từ lượt chơi gần nhất: ≥ 0,85 → hộp 2, ngược lại hộp 1. */
export function derivedReview(p: ExerciseProgress): ReviewState {
  const box: ReviewBox = p.last.accuracy >= REVIEW_UP_ACCURACY ? 2 : 1
  return { box, due: addDays(p.last.date, REVIEW_INTERVAL_DAYS[box]) }
}

/** Lịch ôn hiệu lực: `review` đã lưu, hoặc suy từ lượt gần nhất khi thiếu (không ghi vào dữ liệu — chỉ ghi ở lượt chơi kế tiếp). */
export function effectiveReview(p: ExerciseProgress | undefined): ReviewState | undefined {
  return p ? (p.review ?? derivedReview(p)) : undefined
}

/**
 * Trạng thái ôn sau một lượt chơi ngày `date` với độ chính xác `accuracy`.
 * Chỉ lượt ĐẦU TIÊN trong ngày làm đổi hộp (tránh "cày" lên hộp 5 trong một buổi); các lượt sau giữ nguyên lịch.
 */
export function nextReview(prev: ExerciseProgress | undefined, accuracy: number, date: string): ReviewState {
  const prevReview = effectiveReview(prev)
  const firstToday = !prev || prev.last.date !== date
  if (prevReview && !firstToday) return prevReview
  let box: ReviewBox
  if (!prevReview) box = accuracy >= REVIEW_UP_ACCURACY ? 2 : 1
  else if (accuracy >= REVIEW_UP_ACCURACY) box = Math.min(5, prevReview.box + 1) as ReviewBox
  else if (accuracy < REVIEW_DOWN_ACCURACY) box = 1
  else box = prevReview.box
  return { box, due: addDays(date, REVIEW_INTERVAL_DAYS[box]) }
}

/** Bài đã đến hạn ôn vào ngày `date`. */
export const isReviewDue = (p: ExerciseProgress | undefined, date: string): boolean => {
  const review = effectiveReview(p)
  return !!review && review.due <= date
}
