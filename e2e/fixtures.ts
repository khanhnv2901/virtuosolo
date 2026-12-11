import { test as base } from '@playwright/test'

export * from '@playwright/test'

/**
 * Test cần thiết bị (SPEC §15.1). Ba loại:
 *  - `mic`: cần micro giả phát ĐÚNG nốt từ tệp WAV. Chỉ Chromium có cờ `--use-file-for-fake-audio-capture`;
 *    Firefox chỉ có tiếng bíp giả, WebKit của Playwright không có thiết bị giả.
 *  - `camera`: cần camera giả. Chromium và Firefox có; WebKit của Playwright thì không.
 *  - `audio`: cần Web Audio (metronome, drone, âm mẫu, đếm vào của trình chơi). Chromium và Firefox luôn có;
 *    WebKit tuỳ bản dựng (bản Windows của Playwright không có), nên kiểm lúc chạy.
 * Mỗi test được liệt kê dưới đây bị `test.skip(…, lý do)` ở trình duyệt không đáp ứng — không bỏ im lặng.
 * Mọi test không nằm trong bảng này đều chạy ở cả ba trình duyệt.
 */
type Need = 'mic' | 'camera' | 'audio' | 'chromium-only' | 'tab-links'

interface Rule {
  /** Khớp đường dẫn tệp */
  file: RegExp
  /** Khớp "mô tả › tên test" */
  title: RegExp
  need: Need
}

const ANY = /./

const RULES: readonly Rule[] = [
  // --- cần micro giả phát đúng nốt ---
  { file: /a11y-keyboard/, title: /tuner: vùng aria-live|máy đo rung ngón: vùng aria-live/, need: 'mic' },
  { file: /app\.spec/, title: /tuner với micro giả|tuner "Tự nghe"/, need: 'mic' },
  { file: /audit-tools/, title: /sau khi bật micro/, need: 'mic' },
  { file: /practice\.spec/, title: /micro giả 440 Hz › (?!"Nghe")/, need: 'mic' },
  { file: /review\.spec/, title: /báo cáo sau lượt chơi hiện nốt hay lệch/, need: 'mic' },
  { file: /stand\.spec/, title: /"Luyện ô này" từ báo cáo lặp/, need: 'mic' },
  { file: /tuner-far/, title: ANY, need: 'mic' },
  { file: /vibrato-signal/, title: ANY, need: 'mic' },
  { file: /vibrato\.spec/, title: /nốt đứng yên/, need: 'mic' },
  // --- cần camera giả ---
  { file: /mirror\.spec/, title: ANY, need: 'camera' },
  { file: /review\.spec/, title: /So sánh hai đoạn tự quay/, need: 'camera' },
  { file: /vibrato\.spec/, title: /bài 7\.1: có sơ đồ vibrato-motion/, need: 'camera' },
  // --- cần Web Audio ---
  { file: /a11y-keyboard/, title: /metronome: nút bắt đầu\/dừng/, need: 'audio' },
  { file: /app\.spec/, title: /công cụ âm thanh › (metronome|drone)/, need: 'audio' },
  { file: /audit-tools/, title: /^(drone|metronome|tuner) ›|công cụ nhúng trong bài học|metronome \d+×\d+: nút|tuner \d+×\d+ \((vi|en)\): nút/, need: 'audio' },
  { file: /practice\.spec/, title: /"Nghe": không xin quyền micro/, need: 'audio' },
  { file: /review-fixes/, title: /trình chơi: trợ năng/, need: 'audio' },
  { file: /review\.spec/, title: /Nốt hay lệch .*› (Tiến độ: thường thấp|Âm nền bỏ qua)/, need: 'audio' },
  { file: /stand\.spec/, title: /chờ trước khi bắt đầu|phím tắt|lặp một đoạn/, need: 'audio' },
  { file: /v080\.spec/, title: /"cent" là gì/, need: 'audio' },
  { file: /a11y-keyboard/, title: /liên kết "Bỏ qua" là điểm dừng Tab đầu tiên/, need: 'tab-links' },
  // --- Chromium-only vì lý do kỹ thuật khác ---
  { file: /app\.spec/, title: /PWA › chạy offline/, need: 'chromium-only' },
]

const REASONS: Record<Need, string> = {
  mic: 'cần micro giả phát đúng nốt từ tệp WAV (chỉ Chromium có cờ --use-file-for-fake-audio-capture)',
  camera: 'cần camera giả (WebKit của Playwright không có thiết bị giả)',
  audio: 'trình duyệt này không có Web Audio (bản WebKit của Playwright trên Windows)',
  'tab-links': 'Safari/WebKit mặc định không đưa liên kết vào thứ tự Tab (cần Option+Tab) — cài đặt của trình duyệt; kiểm ở Chromium và Firefox',
  'chromium-only': 'setOffline + service worker chỉ đáng tin cậy ở Chromium trong Playwright (đã có e2e/offline.spec.ts)',
}

export const test = base.extend<{ deviceGuard: void }, { hasWebAudio: boolean }>({
  hasWebAudio: [
    async ({ browser }, use) => {
      const page = await browser.newPage({ baseURL: 'http://localhost:4173' })
      await page.goto('/cai-dat')
      // Giống `isAudioSupported()` của app (src/audio/engine.ts).
      const has = await page.evaluate(() => {
        const w = window as unknown as { AudioContext?: unknown; webkitAudioContext?: unknown }
        return (w.AudioContext ?? w.webkitAudioContext ?? null) !== null
      })
      await page.close()
      await use(has)
    },
    { scope: 'worker' },
  ],
  deviceGuard: [
    async ({ browserName, hasWebAudio }, use, testInfo) => {
      const fileIdx = testInfo.titlePath.findIndex((p) => p !== '' && testInfo.file.endsWith(p))
      const name = testInfo.titlePath.slice(fileIdx + 1).join(' › ')
      if (process.env.DEBUG_GUARD) console.log('GUARD', browserName, hasWebAudio, JSON.stringify(name), testInfo.file)
      for (const rule of RULES) {
        if (!rule.file.test(testInfo.file) || !rule.title.test(name)) continue
        const unmet =
          rule.need === 'mic' || rule.need === 'chromium-only'
            ? browserName !== 'chromium'
            : rule.need === 'tab-links'
              ? browserName === 'webkit'
              : rule.need === 'camera'
              ? browserName === 'webkit'
              : !hasWebAudio
        base.skip(unmet, REASONS[rule.need])
      }
      await use()
    },
    { auto: true },
  ],
})
