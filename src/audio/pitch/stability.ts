/** Thời gian nằm liên tục trong ±tolGood để xác nhận "đã chuẩn ổn định" (ms). */
export const LOCK_DURATION_MS = 700

/** Cửa sổ lịch sử cho dải ổn định cao độ (ms). */
export const STABILITY_WINDOW_MS = 3000

/** Khoảng lấy mẫu tối thiểu (ms) để giữ đủ cửa sổ 3 giây trên cả màn 60 Hz lẫn 120 Hz+. */
export const MIN_SAMPLE_INTERVAL_MS = 25

export interface StabilitySample {
  t: number
  cents: number
}

export interface StabilityState {
  samples: readonly StabilitySample[]
  inTuneSince: number | null
  locked: boolean
  /** Định danh dây/nốt đích hiện tại; đổi dây thì đặt lại dải ổn định và trạng thái khoá. */
  targetKey: string | null
}

export function createStabilityState(): StabilityState {
  return { samples: [], inTuneSince: null, locked: false, targetKey: null }
}

/**
 * Cập nhật bộ đệm 3 giây (lấy mẫu theo thời gian) và trạng thái khoá "đã chuẩn" khi cao độ giữ trong ±tolGood liên tục ≥ 700 ms.
 * Truyền `cents = null` khi im lặng hoặc nốt ở xa dây mục tiêu để đặt lại trạng thái khoá.
 * Khi `targetKey` đổi sang dây khác, đặt lại toàn bộ dải ổn định và trạng thái khoá.
 */
export function pushStability(
  state: StabilityState,
  nowMs: number,
  cents: number | null,
  tolGood: number,
  targetKey: string | null = state.targetKey,
): StabilityState {
  const switched = targetKey !== null && state.targetKey !== null && targetKey !== state.targetKey
  const baseSamples = switched ? [] : state.samples
  const baseSince = switched ? null : state.inTuneSince

  const cutoff = nowMs - STABILITY_WINDOW_MS
  const pruned = baseSamples.filter((s) => s.t >= cutoff)

  if (cents === null) {
    return { samples: pruned, inTuneSince: null, locked: false, targetKey: switched ? targetKey : state.targetKey }
  }

  const last = pruned[pruned.length - 1]
  const next = !last || nowMs - last.t >= MIN_SAMPLE_INTERVAL_MS ? [...pruned, { t: nowMs, cents }] : pruned

  if (Math.abs(cents) <= tolGood) {
    const since = baseSince ?? nowMs
    return { samples: next, inTuneSince: since, locked: nowMs - since >= LOCK_DURATION_MS, targetKey }
  }
  return { samples: next, inTuneSince: null, locked: false, targetKey }
}
