import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { SessionPlan } from './session'
import { createSafeStorage } from './safeStorage'

/**
 * Trạng thái buổi tập đang chạy hôm nay (tạm thời, lưu sessionStorage). Kết quả cuối cùng được ghi vào
 * `log` của store tiến độ khi người học kết thúc buổi.
 */
export interface TodaySessionState {
  date: string | null
  plan: SessionPlan | null
  /** stepId → độ chính xác (nếu bước là bài tập có chấm) */
  done: Record<string, { accuracy?: number }>
  skipped: string[]
  /** Số phút đã tập trong ngày lúc bắt đầu buổi, để tính số phút của buổi */
  baseMinutes: number
  /** Đã ghi nhật ký */
  finished: boolean
  start: (plan: SessionPlan, baseMinutes: number) => void
  completeStep: (stepId: string, accuracy?: number) => void
  skipStep: (stepId: string) => void
  markFinished: () => void
  reset: () => void
}

export const TODAY_KEY = 'virtuosolo.today'

const empty = () => ({ date: null, plan: null, done: {}, skipped: [] as string[], baseMinutes: 0, finished: false })

export const useTodaySession = create<TodaySessionState>()(
  persist(
    (set) => ({
      ...empty(),
      start: (plan, baseMinutes) => set({ date: plan.date, plan, done: {}, skipped: [], baseMinutes, finished: false }),
      completeStep: (stepId, accuracy) =>
        set((s) => ({
          done: { ...s.done, [stepId]: accuracy === undefined ? {} : { accuracy } },
          skipped: s.skipped.filter((x) => x !== stepId),
        })),
      skipStep: (stepId) => set((s) => (s.skipped.includes(stepId) ? {} : { skipped: [...s.skipped, stepId] })),
      markFinished: () => set({ finished: true }),
      reset: () => set(empty()),
    }),
    {
      name: TODAY_KEY,
      version: 1,
      storage: createJSONStorage(() => createSafeStorage(() => sessionStorage, false)),
      partialize: (s) => ({ date: s.date, plan: s.plan, done: s.done, skipped: s.skipped, baseMinutes: s.baseMinutes, finished: s.finished }),
    },
  ),
)

/** Buổi tập đang chạy của đúng ngày `date`, hoặc null (buổi của ngày cũ bị bỏ qua). */
export function sessionFor(state: Pick<TodaySessionState, 'date' | 'plan'>, date: string): SessionPlan | null {
  return state.date === date ? state.plan : null
}
