/** Giáo trình tiếng Anh (SPEC §10.3). Chỉ được nạp khi người dùng chọn English (import động). */
import type { Lesson, Stage } from '../types'
import { stage0LessonsEn } from './stage0'
import { stage1LessonsEn } from './stage1'
import { stage2LessonsEn } from './stage2'
import { stage3LessonsEn } from './stage3'
import { stage4LessonsEn } from './stage4'
import { stage5LessonsEn } from './stage5'
import { stage6LessonsEn } from './stage6'
import { stage7LessonsEn } from './stage7'

export { exerciseTextEn } from './exercises'

export const stagesEn: readonly Stage[] = [
  { id: 0, title: 'Getting to know your violin', summary: 'Name the parts, prepare the violin and bow, and tune safely.' },
  { id: 1, title: 'Posture and your first sounds', summary: 'Stand, sit, place the violin on your shoulder and pluck open strings — no bow yet.' },
  { id: 2, title: 'The bow', summary: 'Hold the bow, draw a clean tone on open strings, cross the four strings and learn basic rhythms.' },
  {
    id: 3,
    title: 'The left-hand fingers',
    summary: 'The “high 2” finger pattern, A major and D major in one octave, your first tunes.',
  },
  {
    id: 4,
    title: 'The “low 2” pattern and slurs',
    summary: 'G major in two octaves, slurs and the fourth finger.',
  },
  {
    id: 5,
    title: 'Scales and arpeggios',
    summary: 'Arpeggios in A, D, G and C major, the daily scale routine and a growing tune library.',
  },
  {
    id: 6,
    title: 'Third position and shifting',
    summary: 'The third position on the A and D strings, shifting on one finger, and a scale and a melody in third position.',
  },
  {
    id: 7,
    title: 'Vibrato',
    summary: 'Vibrato from the wrist: the motion without the violin, on the violin in third position, a steady pulse with the metronome, then continuous vibrato and vibrato in a melody. Includes the Vibrato Meter.',
  },
  {
    id: 8,
    title: 'More keys and melodies',
    summary: 'More keys and new melodies are on the way.',
    comingSoon: true,
  },
]

export const lessonsEn: readonly Lesson[] = [
  ...stage0LessonsEn,
  ...stage1LessonsEn,
  ...stage2LessonsEn,
  ...stage3LessonsEn,
  ...stage4LessonsEn,
  ...stage5LessonsEn,
  ...stage6LessonsEn,
  ...stage7LessonsEn,
]
