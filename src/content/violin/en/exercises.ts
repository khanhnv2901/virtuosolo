/** Tên và nguồn gốc bài tập bằng tiếng Anh. Nốt nhạc dùng chung với bản tiếng Việt (SPEC §10.3). */
export interface ExerciseText {
  title: string
  origin?: string
}

export const exerciseTextEn: Record<string, ExerciseText> = {
  'open-a-quarters': { title: 'Open A string, quarter notes' },
  'open-strings-up-down': { title: 'Four open strings, up and back down' },
  'a-string-a-b': { title: 'A string: A – B back and forth' },
  'a-string-0123': { title: 'A string: 0 – 1 – 2 – 3 – 2 – 1 – 0' },
  'e-string-0123': { title: 'E string: 0 – 1 – 2 – 3 – 2 – 1 – 0' },
  'g-string-0123': { title: 'G string: 0 – 1 – 2 – 3 – 2 – 1 – 0' },
  'd-string-0123': { title: 'D string: 0 – 1 – 2 – 3 – 2 – 1 – 0' },
  'scale-a-major-1oct': { title: 'A major scale, one octave' },
  'scale-d-major-1oct': { title: 'D major scale, one octave' },
  'song-twinkle-a': {
    title: 'Ah! vous dirai-je, maman (A major)',
    origin: 'French folk tune, 18th century — known in English as “Twinkle, Twinkle, Little Star”',
  },
  'song-hot-cross-buns-a': { title: 'Hot Cross Buns (A major)', origin: 'English street cry, 18th century' },
  'song-au-clair-a': { title: 'Au clair de la lune — first phrase (A major)', origin: 'French folk tune, 18th century' },
  'song-frere-jacques-d': { title: 'Frère Jacques (D major)', origin: 'French folk tune, 18th century' },
  'song-mary-d': { title: 'Mary Had a Little Lamb (D major)', origin: '1830s (words by Sarah Josepha Hale, USA)' },
  'a-low2-contrast': { title: 'B – C♯ – B – C (comparing high 2 and low 2)' },
  'scale-g-major-2oct': { title: 'G major scale, two octaves' },
  'slur-a-major': { title: 'Slurs in twos, then fours (A major)' },
  'finger4-vs-open': { title: 'Fourth finger against the neighboring open string (D major)' },
  'song-ode-g': { title: 'Ode to Joy (Ode an die Freude) — main theme (G major)', origin: 'Beethoven, Symphony No. 9, 1824' },
  'arp-a-major': { title: 'A major arpeggio (one octave)' },
  'arp-d-major': { title: 'D major arpeggio (one octave)' },
  'arp-g-major-2oct': { title: 'G major arpeggio (two octaves)' },
  'arp-c-major': { title: 'C major arpeggio (one octave)' },
  'pos3-a-string': { title: 'A string in third position: D – E – F♯ – G' },
  'pos3-d-string': { title: 'D string in third position: G – A – B – C' },
  'shift-1-a': { title: 'Shifting on finger 1 (A string): B ↔ D' },
  'shift-2-a': { title: 'Shifting on finger 2 (A string): C♯ ↔ E' },
  'scale-g-major-pos3': { title: 'G major scale in third position, one octave' },
  'song-ode-g-pos3': { title: 'Ode to Joy (Ode an die Freude) — main theme (G major, third position)', origin: 'Beethoven, Symphony No. 9, 1824' },
  'vib-pulse-e5': { title: 'Vibrato pulses on E5 (whole notes, third position)' },
  'vib-long-a-pos3': { title: 'Vibrato on the A string in third position: D – E – F♯ – G' },
  'vib-long-d-pos3': { title: 'Vibrato on the D string in third position: G – A – B' },
  'vib-long-a-pos1': { title: 'Vibrato on the A string in first position: B – C♯ – D' },
  'song-ode-g-pos3-vib': { title: 'Ode to Joy (Ode an die Freude) — main theme (G major, third position, with vibrato)', origin: 'Beethoven, Symphony No. 9, 1824' },
  'scale-c-major-1oct': { title: 'C major scale, one octave' },
  'scale-a-major-1oct-quarters': { title: 'A major scale, one octave — quarter notes' },
  'scale-d-major-1oct-quarters': { title: 'D major scale, one octave — quarter notes' },
}
