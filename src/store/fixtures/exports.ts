/**
 * Tệp xuất mẫu của từng thế hệ dữ liệu (SPEC §15.3), viết tay đúng hình dạng mà bản phát hành tương ứng đã xuất.
 * Dùng để chắc chắn rằng người dùng cũ nhập lại không mất gì. Ngày cố ý nằm trong quá khứ.
 */

const lessons1 = {
  '0.1': { checks: ['a', 'b'], completedAt: '2026-01-02T08:00:00.000Z' },
  '0.2': { checks: ['a'], completedAt: '2026-01-03T08:00:00.000Z' },
  '0.3': { checks: ['a'] },
}
const sessions1 = [
  { date: '2026-01-02', minutes: 12 },
  { date: '2026-01-03', minutes: 20 },
  { date: '2026-01-04', minutes: 7 },
]

/** v0.1 — ProgressV1: chỉ bài học, buổi tập và bốn cài đặt (+ ngôn ngữ vi). */
export const exportV01 = {
  version: 1,
  lessons: lessons1,
  sessions: sessions1,
  settings: { theme: 'dark', a4: 442, tolGood: 8, tolNear: 20, lang: 'vi' },
}

const run = (accuracy: number, bpm: number, date: string) => ({ accuracy, bpm, date })

const exercises2 = {
  'a-string-a-b': {
    runs: 3,
    best: run(0.92, 72, '2026-02-03'),
    last: run(0.81, 66, '2026-02-04'),
    tendency: { '71:A:1': -12, '69:A:0': 3 },
    history: [run(0.7, 60, '2026-02-01'), run(0.92, 72, '2026-02-03'), run(0.81, 66, '2026-02-04')],
  },
}
const log2 = [
  { date: '2026-02-03', minutes: 15, items: [{ kind: 'lesson', ref: '1.2' }, { kind: 'exercise', ref: 'a-string-a-b', accuracy: 0.92 }], feel: 2, note: 'left hand tired' },
  { date: '2026-02-04', minutes: 10, items: [{ kind: 'tool', ref: 'tuner' }] },
]

/** v0.2 — ProgressV2: thêm bài tập, nhật ký, thời lượng buổi và cách tự đánh giá. */
export const exportV02 = {
  version: 2,
  lessons: { ...lessons1, '1.1': { checks: ['a', 'b'], completedAt: '2026-02-01T09:00:00.000Z' } },
  sessions: [...sessions1, { date: '2026-02-03', minutes: 15 }, { date: '2026-02-04', minutes: 10 }],
  settings: { theme: 'light', a4: 440, tolGood: 10, tolNear: 25, lang: 'vi', sessionMinutes: 20, exerciseFeedback: 'look' },
  exercises: exercises2,
  log: log2,
}

/** v0.3–v0.5 — ProgressV3: thêm ngôn ngữ, bù trễ micro, chặng bắt đầu. */
export const exportV03 = {
  version: 3,
  lessons: { ...exportV02.lessons, '2.1': { checks: ['a'], completedAt: '2026-03-01T09:00:00.000Z' } },
  sessions: [...exportV02.sessions, { date: '2026-03-01', minutes: 25 }],
  settings: { theme: 'system', a4: 441, tolGood: 12, tolNear: 30, lang: 'en', sessionMinutes: 15, exerciseFeedback: 'listen', latencyOffsetMs: 80, startStage: 2 },
  exercises: {
    ...exercises2,
    'open-strings-up-down': {
      runs: 1,
      best: run(0.88, 60, '2026-03-01'),
      last: run(0.88, 60, '2026-03-01'),
      tendency: {},
      history: [run(0.88, 60, '2026-03-01')],
    },
  },
  log: [...log2, { date: '2026-03-01', minutes: 25, items: [{ kind: 'lesson', ref: '2.1' }], feel: 3 }],
}

/** v0.6 — như v0.3 nhưng có bài thuộc Chặng 6–7 (vibrato, Gương) đã hoàn thành. */
export const exportV06 = {
  ...exportV03,
  lessons: {
    ...exportV03.lessons,
    '6.1': { checks: ['a'], completedAt: '2026-04-01T09:00:00.000Z' },
    '7.1': { checks: ['a', 'b'], completedAt: '2026-04-05T09:00:00.000Z' },
  },
  sessions: [...exportV03.sessions, { date: '2026-04-01', minutes: 18 }, { date: '2026-04-05', minutes: 22 }],
  settings: { ...exportV03.settings, startStage: null },
}

/** v0.7 — thêm lịch ôn giãn cách (`review`) và độ lệch gộp (`tendencyAvg`). */
export const exportV07 = {
  ...exportV06,
  exercises: {
    'a-string-a-b': {
      ...exportV06.exercises['a-string-a-b'],
      review: { box: 2, due: '2026-02-06' },
      tendencyAvg: { '71:A:1': { mean: -11.4, n: 4 }, '69:A:0': { mean: 2.5, n: 3 } },
    },
    'open-strings-up-down': { ...exportV06.exercises['open-strings-up-down'], review: { box: 1, due: '2026-03-02' } },
  },
}

/** v0.8 — thêm `startDelaySec` (chờ trước lượt bài tập). */
export const exportV08 = {
  ...exportV07,
  settings: { ...exportV07.settings, startDelaySec: 5 },
}

/**
 * v0.9 — tệp xuất của bản cuối trước 1.0 (SPEC §16.1.1): cùng hình dạng ProgressV3 như v0.8, dữ liệu mới hơn
 * (thêm bài 7.2 đã xong, một buổi tập, thời gian chờ khác). Từ 1.0, mọi tệp xuất cũ phải nhập được: fixture này là chốt chặn.
 */
export const exportV09 = {
  ...exportV08,
  lessons: { ...exportV08.lessons, '7.2': { checks: ['a'], completedAt: '2026-12-10T09:00:00.000Z' } },
  sessions: [...exportV08.sessions, { date: '2026-12-10', minutes: 30 }],
  settings: { ...exportV08.settings, startDelaySec: 3, theme: 'light' },
}

/** Tệp xuất thật của v0.8: dữ liệu + cờ `unlockAll` ở cấp cao nhất (đúng dạng SettingsPage ghi ra). */
export const exportFileUnlocked = { ...exportV08, unlockAll: true }
export const exportFileLocked = { ...exportV08, unlockAll: false }
/** Tệp xuất thật của v0.9 (unlockAll ở cấp cao nhất). */
export const exportFileV09 = { ...exportV09, unlockAll: true }

export const ALL_EXPORTS = [
  ['v0.1', exportV01],
  ['v0.2', exportV02],
  ['v0.3–v0.5', exportV03],
  ['v0.6', exportV06],
  ['v0.7', exportV07],
  ['v0.8', exportV08],
  ['v0.9', exportV09],
] as const
