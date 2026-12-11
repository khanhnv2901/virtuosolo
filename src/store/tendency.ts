/**
 * Nốt hay lệch qua nhiều lượt (SPEC §13.4). Hàm thuần.
 * `tendencyAvg[key] = { mean, n }` với key "midi:dây:ngón"; cập nhật bằng trung bình trượt mũ.
 */
import { midiToNote } from '../music/notes'
import { VIOLIN_STRINGS } from '../music/violin'
import { noteName, stringName, t } from '../i18n'
import type { TendencyAvg } from './progress'

export const EMA_ALPHA = 0.3
export const TENDENCY_N_MAX = 99
export const TENDENCY_MEAN_MAX = 100
/** Ngưỡng hiển thị: |mean| ≥ 8 cent và n ≥ 3 lượt. */
export const TENDENCY_MIN_CENTS = 8
export const TENDENCY_MIN_N = 3
export const TENDENCY_SHOW_MAX = 3

const round1 = (n: number) => Math.round(n * 10) / 10

/** Gộp độ lệch của một lượt (chỉ các nốt chuẩn/gần/lệch — `run` đã loại "sai nốt" và "bỏ lỡ") vào `prev`. */
export function updateTendencyAvg(prev: Record<string, TendencyAvg> | undefined, run: Record<string, number>): Record<string, TendencyAvg> {
  const out: Record<string, TendencyAvg> = { ...(prev ?? {}) }
  for (const [key, cents] of Object.entries(run)) {
    if (!Number.isFinite(cents)) continue
    const old = out[key]
    if (!old) out[key] = { mean: round1(cents), n: 1 }
    else {
      const mean = EMA_ALPHA * cents + (1 - EMA_ALPHA) * old.mean
      out[key] = { mean: round1(Math.max(-TENDENCY_MEAN_MAX, Math.min(TENDENCY_MEAN_MAX, mean))), n: Math.min(TENDENCY_N_MAX, old.n + 1) }
    }
  }
  return out
}

export interface NoteTendency {
  key: string
  midi: number
  /** Dây và ngón; undefined với khoá cũ chỉ có "midi" */
  string?: 'G' | 'D' | 'A' | 'E'
  finger?: number
  mean: number
  n: number
  high: boolean
}

export function parseTendencyKey(key: string): { midi: number; string?: 'G' | 'D' | 'A' | 'E'; finger?: number } | null {
  const [m, s, f] = key.split(':')
  const midi = Number(m)
  if (!Number.isInteger(midi)) return null
  const str = VIOLIN_STRINGS.find((x) => x.id === s)?.id
  return { midi, ...(str ? { string: str } : {}), ...(f !== undefined && /^[0-4]$/.test(f) ? { finger: Number(f) } : {}) }
}

/** Tối đa 3 nốt đủ dữ liệu (n ≥ 3) và lệch rõ (|mean| ≥ 8 cent), xếp theo |mean| giảm dần. */
export function topTendencies(avg: Record<string, TendencyAvg> | undefined): NoteTendency[] {
  const list: NoteTendency[] = []
  for (const [key, v] of Object.entries(avg ?? {})) {
    if (v.n < TENDENCY_MIN_N || Math.abs(v.mean) < TENDENCY_MIN_CENTS) continue
    const k = parseTendencyKey(key)
    if (!k) continue
    list.push({ key, midi: k.midi, ...(k.string ? { string: k.string } : {}), ...(k.finger !== undefined ? { finger: k.finger } : {}), mean: v.mean, n: v.n, high: v.mean > 0 })
  }
  list.sort((a, b) => Math.abs(b.mean) - Math.abs(a.mean) || a.key.localeCompare(b.key))
  return list.slice(0, TENDENCY_SHOW_MAX)
}

export interface TendencyView {
  key: string
  midi: number
  high: boolean
  /** "Mi5 · dây La · ngón 4" */
  where: string
  /** "↑ thường thấp 12 cent" — mũi tên VÀ chữ */
  verdict: string
  hint: string
}

/** Văn bản hiển thị (theo ngôn ngữ hiện tại; gọi lúc dựng giao diện). */
export function describeTendency(tn: NoteTendency): TendencyView {
  const cents = Math.round(Math.abs(tn.mean))
  const name = noteName(midiToNote(tn.midi))
  const where = t.tendency.where(name, tn.string ? stringName(tn.string) : undefined, tn.finger)
  // Cùng quy ước với tuner: thấp → ↑ (nâng lên), cao → ↓ (hạ xuống).
  const verdict = tn.high ? t.tendency.high(cents) : t.tendency.low(cents)
  // Khoá kiểu cũ (chỉ có cao độ) không cho biết ngón nào: gợi ý trung tính thay vì bảo dời ngón.
  const hint = tn.finger === undefined ? t.tendency.hintUnknown : tn.finger === 0 ? t.tendency.hintOpen : tn.high ? t.tendency.hintHigh : t.tendency.hintLow
  return { key: tn.key, midi: tn.midi, high: tn.high, where, verdict, hint }
}
