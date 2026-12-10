/**
 * Khoá nốt tham chiếu cho máy đo rung ngón: trong một đoạn có tiếng, cent luôn tính so với CÙNG một nốt, để nốt thấp
 * rung rộng đi qua ngưỡng chuyển nốt của bộ theo dõi không làm đường cao độ nhảy sang nốt bên cạnh (±100 cent).
 * Chỉ chọn lại nốt sau một quãng im lặng, hoặc khi cao độ lệch > SWITCH_CENTS so với nốt khoá liên tục ≥ SWITCH_SEC.
 * Module thuần.
 */
import { hzToMidi, midiToHz } from '../../music/notes'

export const SWITCH_CENTS = 80
export const SWITCH_SEC = 0.15
/** Im lặng quá ngần này giây thì bỏ khoá */
export const RELEASE_SEC = 0.3

export class NoteLock {
  private lockedMidi: number | null = null
  private farSince: number | null = null
  private lastVoiced: number | null = null

  /** Nốt (MIDI) đang khoá, null nếu chưa có */
  get midi(): number | null {
    return this.lockedMidi
  }

  reset(): void {
    this.lockedMidi = null
    this.farSince = null
    this.lastVoiced = null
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
        cents = centsOf(this.lockedMidi)
      }
    } else {
      this.farSince = null
    }
    return cents
  }
}
