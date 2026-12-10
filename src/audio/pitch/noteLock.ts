/**
 * Khoá nốt tham chiếu cho máy đo rung ngón: trong một đoạn có tiếng, cent luôn tính so với CÙNG một nốt, để nốt thấp
 * rung rộng đi qua ngưỡng chuyển nốt của bộ theo dõi không làm đường cao độ nhảy sang nốt bên cạnh (±100 cent).
 * Chỉ chọn lại nốt sau một quãng im lặng, hoặc khi cao độ lệch > SWITCH_CENTS so với nốt khoá liên tục ≥ SWITCH_SEC.
 * Module thuần.
 */
import { hzToMidi, midiToHz } from '../../music/notes'

function median(values: readonly number[]): number {
  const s = [...values].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? (s[m] as number) : ((s[m - 1] as number) + (s[m] as number)) / 2
}

export const SWITCH_CENTS = 80
export const SWITCH_SEC = 0.15
/** Cửa sổ (giây) tính trung vị cent để chọn lại nốt khi nốt được chơi lệch 50–80 cent so với nốt khoá */
export const MEDIAN_SEC = 0.35
/** Trung vị cent vượt mức này (so với nốt khoá) thì chọn lại nốt gần trung vị nhất */
export const MEDIAN_SWITCH_CENTS = 50
/** Im lặng quá ngần này giây thì bỏ khoá */
export const RELEASE_SEC = 0.3

export class NoteLock {
  private lockedMidi: number | null = null
  private farSince: number | null = null
  private lastVoiced: number | null = null
  private recent: { t: number; c: number }[] = []

  /** Nốt (MIDI) đang khoá, null nếu chưa có */
  get midi(): number | null {
    return this.lockedMidi
  }

  reset(): void {
    this.lockedMidi = null
    this.farSince = null
    this.lastVoiced = null
    this.recent = []
  }

  /** Cập nhật với một khung (hz = null khi im lặng); trả cent so với nốt khoá, hoặc null khi im lặng. */
  update(t: number, hz: number | null, a4: number): number | null {
    if (hz === null) {
      if (this.lastVoiced !== null && t - this.lastVoiced > RELEASE_SEC) this.reset()
      return null
    }
    this.lastVoiced = t
    const centsOf = (m: number) => 1200 * Math.log2(hz / midiToHz(m, a4))
    if (this.lockedMidi === null) this.lockedMidi = Math.round(hzToMidi(hz, a4))
    let cents = centsOf(this.lockedMidi)
    if (Math.abs(cents) > SWITCH_CENTS) {
      if (this.farSince === null) this.farSince = t
      if (t - this.farSince >= SWITCH_SEC) {
        this.lockedMidi = Math.round(hzToMidi(hz, a4))
        this.farSince = null
        this.recent = []
        cents = centsOf(this.lockedMidi)
      }
    } else {
      this.farSince = null
    }
    // Đường chậm: nốt được chơi lệch 50–80 cent (vd legato, hoặc bắt đầu thấp rồi chỉnh) không bao giờ vượt SWITCH_CENTS,
    // nên dùng trung vị cent trong MEDIAN_SEC gần nhất; rung rộng quanh một nốt thấp (trung vị ≈ −45) không làm đổi nốt.
    this.recent.push({ t, c: cents })
    while (this.recent.length > 1 && t - (this.recent[0] as { t: number }).t > MEDIAN_SEC) this.recent.shift()
    const oldest = (this.recent[0] as { t: number }).t
    if (t - oldest >= MEDIAN_SEC * 0.85) {
      const med = median(this.recent.map((r) => r.c))
      if (Math.abs(med) > MEDIAN_SWITCH_CENTS) {
        this.lockedMidi += Math.round(med / 100)
        this.farSince = null
        this.recent = []
        cents = centsOf(this.lockedMidi)
      }
    }
    return cents
  }
}
