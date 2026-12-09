import { describe, expect, it } from 'vitest'
import { centsBetween, hzToMidi, hzToPitch, midiToHz, midiToNote, parseNote } from './notes'

describe('notes', () => {
  it('A4 = 440 Hz = MIDI 69', () => {
    expect(midiToHz(69)).toBeCloseTo(440, 6)
    expect(hzToMidi(440)).toBeCloseTo(69, 9)
  })
  it('các dây buông violin đúng tần số', () => {
    expect(midiToHz(parseNote('G3'))).toBeCloseTo(196.0, 1)
    expect(midiToHz(parseNote('D4'))).toBeCloseTo(293.66, 1)
    expect(midiToHz(parseNote('E5'))).toBeCloseTo(659.26, 1)
  })
  it('A4 cấu hình được', () => {
    expect(midiToHz(69, 442)).toBeCloseTo(442, 6)
    expect(midiToHz(57, 442)).toBeCloseTo(221, 6)
    expect(hzToPitch(442, 442).cents).toBeCloseTo(0, 6)
  })
  it('tên nốt', () => {
    expect(midiToNote(60).name).toBe('C4')
    expect(midiToNote(61).name).toBe('C♯4')
    expect(midiToNote(55).solfege).toBe('Sol3')
    expect(midiToNote(69).solfege).toBe('La4')
    expect(midiToNote(-1).letter).toBe('B')
  })
  it('cent', () => {
    expect(centsBetween(880, 440)).toBeCloseTo(1200, 6)
    const p = hzToPitch(440 * Math.pow(2, 20 / 1200))
    expect(p.name).toBe('A4')
    expect(p.cents).toBeCloseTo(20, 6)
    const q = hzToPitch(440 * Math.pow(2, -40 / 1200))
    expect(q.name).toBe('A4')
    expect(q.cents).toBeCloseTo(-40, 6)
  })
  it('cent luôn trong [-50, 50]', () => {
    for (let hz = 100; hz < 3000; hz *= 1.013) {
      const { cents } = hzToPitch(hz)
      expect(Math.abs(cents)).toBeLessThanOrEqual(50.0001)
    }
  })
  it('parseNote', () => {
    expect(parseNote('A4')).toBe(69)
    expect(parseNote('C#5')).toBe(73)
    expect(parseNote('Bb3')).toBe(58)
    expect(parseNote('xx')).toBeNaN()
  })
})
