import { describe, expect, it } from 'vitest'
import { summarize, type NoteGrade, type NoteResult } from '../../audio/pitch/scoring'
import { getExercise } from '../../content/violin'
import { parseNote } from '../../music/notes'
import { ARROW_GLYPH, correctionArrow } from '../../audio/pitch/direction'
import { buildReport, markFor } from './report'

const A4 = parseNote('A4')
const B4 = parseNote('B4')
const ex = getExercise('a-string-0123')!
const opts = { tolGood: 10 }

function res(index: number, midi: number, grade: NoteGrade, cents?: number, heardMidi?: number, key = String(midi)): NoteResult {
  return { index, midi, key, grade, cents, heardMidi, voiced: 30 }
}

describe('markFor — ký hiệu bằng hình dạng và chữ, không chỉ màu', () => {
  it('chuẩn', () => expect(markFor(res(0, A4, 'good', 2))).toMatchObject({ symbol: '✓', tone: 'good' }))
  it('CAO → ↓ (hạ xuống) kèm cent, cùng quy ước với tuner', () => {
    expect(markFor(res(0, A4, 'near', 18))).toMatchObject({ symbol: '↓', cents: '+18', tone: 'near' })
    expect(markFor(res(0, A4, 'off', 31))).toMatchObject({ symbol: '↓', tone: 'bad' })
  })
  it('THẤP → ↑ (nâng lên)', () => {
    const m = markFor(res(0, B4, 'near', -22))
    expect(m.symbol).toBe('↑')
    expect(m.cents).toBe('−22')
    expect(m.label).toContain('thấp 22 cent')
  })
  it('sai nốt → ✕ kèm tên nốt nghe được', () => {
    const m = markFor(res(0, A4, 'wrong', 200, B4))
    expect(m.symbol).toBe('✕')
    expect(m.label).toContain('sai nốt')
    expect(m.label).toContain('Si4')
  })
  it('chưa nghe thấy → –', () => {
    const m = markFor(res(0, A4, 'missed'))
    expect(m.symbol).toBe('–')
    expect(m.label).toContain('chưa nghe thấy')
  })
})

describe('một quy ước mũi tên cho tuner, "Nhìn" và báo cáo', () => {
  it('thấp → lên, cao → xuống (đi kèm chữ thấp/cao)', () => {
    expect(correctionArrow(-18)).toBe('up')
    expect(correctionArrow(18)).toBe('down')
    // báo cáo và ô lệch dùng đúng hàm đó
    for (const c of [-40, -18, -11, 11, 18, 40]) {
      const m = markFor(res(0, A4, Math.abs(c) <= 25 ? 'near' : 'off', c))
      expect(m.symbol).toBe(ARROW_GLYPH[correctionArrow(c)])
      expect(m.label).toContain(c < 0 ? 'thấp' : 'cao')
    }
  })
  it('trình chơi "Nhìn" và tuner dùng cùng hàm (kiểm bằng mã nguồn)', async () => {
    const { readFileSync } = await import('node:fs')
    for (const file of ['src/features/practice/ExercisePlayer.tsx', 'src/features/tuner/Tuner.tsx']) {
      expect(readFileSync(file, 'utf8'), file).toContain('correctionArrow')
    }
  })
})

describe('buildReport', () => {
  it('lượt hoàn hảo: 100 %, không khuynh hướng, khuyên tăng tốc', () => {
    const results = ex.notes.filter((n) => n.midi !== null).map((n, i) => res(i, n.midi as number, 'good', 1))
    const report = buildReport(ex, 60, results, summarize(results, opts))
    expect(report.accuracyPct).toBe(100)
    expect(report.trends).toEqual([])
    expect(report.advice).toContain('65 BPM')
    expect(Object.keys(report.marks)).toHaveLength(results.length)
  })
  it('tốc độ tối đa → không khuyên tăng tốc thêm', () => {
    const results = [res(0, A4, 'good', 0), res(1, B4, 'good', 0)]
    const report = buildReport(ex, ex.bpmMax, results, summarize(results, opts))
    expect(report.advice).toContain('tốc độ tối đa')
  })
  it('nốt sai → khuyên tập lại đúng ô nhịp với drone chủ âm ở tempo chậm hơn', () => {
    // a-string-0123: ô 1 = nốt 0–3, ô 2 = nốt 4–6 (+ lặng). Nốt chỉ số 5 (non-rest index 5) thuộc ô 2.
    const results = [res(0, A4, 'good', 0), res(1, B4, 'good', 0), res(2, A4, 'good', 0), res(3, A4, 'good', 0), res(4, A4, 'good', 0), res(5, A4, 'wrong', 200, B4)]
    const report = buildReport(ex, 60, results, summarize(results, opts))
    expect(report.advice).toBe('Tập riêng ô 2 với drone La ở 50 BPM, rồi mới ghép lại cả bài.')
  })
  it('lời khuyên nhắc ô nhịp → báo cáo có practice (ô, tempo chậm hơn); không nhắc ô thì không có', () => {
    const wrong = [res(0, A4, 'good', 0), res(1, B4, 'good', 0), res(2, A4, 'good', 0), res(3, A4, 'good', 0), res(4, A4, 'good', 0), res(5, A4, 'wrong', 200, B4)]
    expect(buildReport(ex, 60, wrong, summarize(wrong, opts)).practice).toEqual({ bar: 2, bpm: 50 })
    const weak = [res(0, A4, 'good', 0), res(1, B4, 'off', 31), res(2, A4, 'good', 0), res(3, A4, 'good', 0), res(4, A4, 'off', -33), res(5, A4, 'off', 36)]
    expect(buildReport(ex, 60, weak, summarize(weak, opts)).practice).toEqual({ bar: 2, bpm: 50 })
    const perfect = ex.notes.filter((x) => x.midi !== null).map((x, i) => res(i, x.midi as number, 'good', 1))
    expect(buildReport(ex, 60, perfect, summarize(perfect, opts)).practice).toBeUndefined()
  })
  it('tempo chậm hơn không thấp hơn bpmMin', () => {
    const results = [res(0, A4, 'wrong', 200, B4)]
    const report = buildReport(ex, 45, results, summarize(results, opts))
    expect(report.advice).toContain('40 BPM')
  })
  it('im lặng gần hết → lời khuyên về micro, không đổ lỗi', () => {
    const results = [res(0, A4, 'missed'), res(1, B4, 'missed'), res(2, A4, 'good', 0)]
    const report = buildReport(ex, 60, results, summarize(results, opts))
    expect(report.advice).toContain('micro')
  })
  it('khuynh hướng: tối đa ba dòng, có ngón và dây', () => {
    const cs = ex.notes.find((n) => n.midi === B4)!
    expect(cs.finger).toBe(1)
    const results = [res(0, A4, 'good', 0), res(1, B4, 'off', -20), res(2, B4, 'off', -22)]
    const s = summarize(results, opts)
    const report = buildReport(ex, 60, results, s)
    expect(report.trends).toHaveLength(1)
    expect(report.trends[0]).toContain('Si4')
    expect(report.trends[0]).toContain('ngón 1 dây La')
    expect(report.trends[0]).toContain('thấp')
    expect(report.advice).toContain('drone La')
  })
  it('độ chính xác thấp không khuynh hướng/sai nốt → chỉ ra ô yếu nhất', () => {
    const results = [res(0, A4, 'good', 0), res(1, B4, 'off', 31), res(2, A4, 'good', 0), res(3, A4, 'good', 0), res(4, A4, 'off', -33), res(5, A4, 'off', 36)]
    const report = buildReport(ex, 60, results, summarize(results, opts))
    expect(report.advice).toContain('ô 2')
  })
  it('câu tóm tắt động viên, không dùng sao/huy hiệu', () => {
    const low = [res(0, A4, 'off', -30), res(1, B4, 'missed')]
    const report = buildReport(ex, 60, low, summarize(low, opts))
    expect(report.sentence).not.toMatch(/(^|\s)sao(\s|$)|huy hiệu|điểm/i)
    expect(report.sentence.length).toBeGreaterThan(10)
  })
  it('khuynh hướng theo khoá có dây/ngón: ghi đúng ngón 4, không gộp với dây buông', () => {
    const E5 = parseNote('E5')
    const results = [res(0, E5, 'off', -20, undefined, `${E5}:A:4`), res(1, E5, 'off', -24, undefined, `${E5}:A:4`), res(2, E5, 'good', 0, undefined, `${E5}:E:0`)]
    const report = buildReport(getExercise('finger4-vs-open')!, 60, results, summarize(results, opts))
    expect(report.trends).toHaveLength(1)
    expect(report.trends[0]).toContain('ngón 4 dây La')
  })
})
