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
type Need = 'mic' | 'camera' | 'audio' | 'tab-links'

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
]

const REASONS: Record<Need, string> = {
  mic: 'cần micro giả phát đúng nốt từ tệp WAV (chỉ Chromium có cờ --use-file-for-fake-audio-capture)',
  camera: 'cần camera giả (WebKit của Playwright không có thiết bị giả)',
  audio: 'Web Audio không chạy được ở môi trường này (không có thiết bị âm thanh hoặc bản trình duyệt không hỗ trợ)',
  'tab-links': 'Safari/WebKit mặc định không đưa liên kết vào thứ tự Tab (cần Option+Tab) — cài đặt của trình duyệt; kiểm ở Chromium và Firefox',
}

export const test = base.extend<{ deviceGuard: void }, { hasWebAudio: boolean }>({
  hasWebAudio: [
    async ({ browser }, use, workerInfo) => {
      // baseURL của project đang chạy (không phải cấu hình chung), SPEC §16.5.
      const page = await browser.newPage({ baseURL: workerInfo.project.use.baseURL })
      await page.goto('/cai-dat')
      // Thử thật như người dùng: bấm chuột rồi resume AudioContext (có thể không có thiết bị âm thanh, vd. CI Linux).
      await page.evaluate(() => {
        const b = document.createElement('button')
        b.id = '__probe'
        b.textContent = 'probe'
        b.style.cssText = 'position:fixed;top:0;left:0;width:80px;height:40px;z-index:99999'
        b.addEventListener('click', () => {
          const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext; __audioOk?: Promise<boolean> }
          const Ctor = w.AudioContext ?? w.webkitAudioContext
          w.__audioOk = !Ctor
            ? Promise.resolve(false)
            : (async () => {
                const ctx = new Ctor()
                await Promise.race([ctx.resume().catch(() => undefined), new Promise((r) => setTimeout(r, 2000))])
                return ctx.state === 'running'
              })()
        })
        document.body.append(b)
      })
      await page.click('#__probe')
      const has = await page.evaluate(() => (window as unknown as { __audioOk: Promise<boolean> }).__audioOk)
      await page.close()
      await use(has)
    },
    { scope: 'worker' },
  ],
  deviceGuard: [
    async ({ browserName, hasWebAudio }, use, testInfo) => {
      const fileIdx = testInfo.titlePath.findIndex((p) => p !== '' && testInfo.file.endsWith(p))
      const name = testInfo.titlePath.slice(fileIdx + 1).join(' › ')
      for (const rule of RULES) {
        if (!rule.file.test(testInfo.file) || !rule.title.test(name)) continue
        const unmet =
          rule.need === 'mic'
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
