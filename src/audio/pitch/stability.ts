/** Thời gian nằm liên tục trong ±tolGood để xác nhận "đã chuẩn ổn định" (ms). */
export const LOCK_DURATION_MS = 700

/** Cửa sổ lịch sử cho dải ổn định cao độ (ms). */
export const STABILITY_WINDOW_MS = 3000

const MAX_SAMPLES = 150

export interface StabilitySample {
  t: number
  cents: number
}

export interface StabilityState {
  samples: readonly StabilitySample[]
  inTuneSince: number | null
  locked: boolean
}

export function createStabilityState(): StabilityState {
  return { samples: [], inTuneSince: null, locked: false }
}

/**
 * Cập nhật bộ đệm 3 giây và trạng thái khoá "đã chuẩn" khi cao độ giữ trong ±tolGood liên tục ≥ 700 ms.
 * Truyền `cents = null` khi im lặng hoặc nốt ở xa dây mục tiêu để đặt lại trạng thái khoá.
 */
export function pushStability(state: StabilityState, nowMs: number, cents: number | null, tolGood: number): StabilityState {
  const cutoff = nowMs - STABILITY_WINDOW_MS
  const pruned = state.samples.filter((s) => s.t >= cutoff)
  if (cents === null) {
    return { samples: pruned, inTuneSince: null, locked: false }
  }
  const next = pruned.length >= MAX_SAMPLES ? [...pruned.slice(pruned.length - MAX_SAMPLES + 1), { t: nowMs, cents }] : [...pruned, { t: nowMs, cents }]
  if (Math.abs(cents) <= tolGood) {
    const since = state.inTuneSince ?? nowMs
    return { samples: next, inTuneSince: since, locked: nowMs - since >= LOCK_DURATION_MS }
  }
  return { samples: next, inTuneSince: null, locked: false }
}
