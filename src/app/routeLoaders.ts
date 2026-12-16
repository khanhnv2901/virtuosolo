/**
 * Bộ nạp chunk của các route lười. Dùng chung giữa `App` (React.lazy) và `preloadForPath` (nạp song song với từ điển
 * ngay lúc khởi động, để trang đầu tiên không phải chờ hết chuỗi index → ngôn ngữ → route; SPEC §15.5).
 */
export const loaders = {
  learnMap: () => import('../features/learn/LearnMap'),
  lesson: () => import('../features/learn/LessonPage'),
  tuner: () => import('../features/tuner/TunerPage'),
  metronome: () => import('../features/metronome/MetronomePage'),
  drone: () => import('../features/drone/DronePage'),
  fingerboard: () => import('../features/fingerboard/FingerboardPage'),
  practiceLibrary: () => import('../features/practice/PracticeLibrary'),
  practice: () => import('../features/practice/PracticePage'),
  progress: () => import('../features/progress/ProgressPage'),
  settings: () => import('../features/settings/SettingsPage'),
  vibrato: () => import('../features/vibrato/VibratoPage'),
  mirror: () => import('../features/mirror/MirrorPage'),
  about: () => import('../features/about/AboutPage'),
} as const

export const PATHS: ReadonlyArray<[RegExp, keyof typeof loaders]> = [
  [/^\/hoc\/[^/]+$/, 'lesson'],
  [/^\/hoc\/?$/, 'learnMap'],
  [/^\/cong-cu\/len-day\/?$/, 'tuner'],
  [/^\/cong-cu\/metronome\/?$/, 'metronome'],
  [/^\/cong-cu\/drone\/?$/, 'drone'],
  [/^\/cong-cu\/can-dan\/?$/, 'fingerboard'],
  [/^\/cong-cu\/guong\/?$/, 'mirror'],
  [/^\/cong-cu\/rung-ngon\/?$/, 'vibrato'],
  [/^\/luyen-tap\/?$/, 'practiceLibrary'],
  [/^\/luyen-tap\/[^/]+$/, 'practice'],
  [/^\/tien-do\/?$/, 'progress'],
  [/^\/cai-dat\/?$/, 'settings'],
  [/^\/gioi-thieu\/?$/, 'about'],
]

/** Bắt đầu nạp chunk của route ứng với `pathname` (đã bỏ basename). Lỗi nạp bỏ qua: React.lazy sẽ thử lại và báo lỗi. */
export function preloadForPath(pathname: string): void {
  const hit = PATHS.find(([re]) => re.test(pathname))
  if (hit) void loaders[hit[1]]().catch(() => undefined)
}
