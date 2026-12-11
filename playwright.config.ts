import { defineConfig, devices } from '@playwright/test'
import { resolve } from 'node:path'

// WAV 440 Hz sinh bởi e2e/global-setup.ts, dùng làm "micro giả".
const FAKE_AUDIO = resolve('e2e/.generated/a4-440hz.wav')

// Các spec này tự đặt cờ khởi chạy riêng của Chromium (tệp WAV làm micro giả) trong test.use → chỉ chạy ở project chromium.
const NEEDS_CHROMIUM_LAUNCH_FLAGS = [/tuner-far-.*.spec.ts/, /vibrato-signal.spec.ts/]

export default defineConfig({
  testDir: 'e2e',
  globalSetup: './e2e/global-setup.ts',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
    locale: 'vi-VN',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        permissions: ['microphone', 'camera'],
        launchOptions: {
          args: [
            '--use-fake-ui-for-media-stream',
            '--use-fake-device-for-media-stream',
            `--use-file-for-fake-audio-capture=${FAKE_AUDIO}`,
            '--autoplay-policy=no-user-gesture-required',
          ],
        },
      },
    },
    {
      // Micro/camera giả của Firefox chỉ phát một tiếng bíp cố định, không đọc được tệp WAV → test cần nốt 440 Hz bị bỏ qua.
      name: 'firefox',
      testIgnore: NEEDS_CHROMIUM_LAUNCH_FLAGS,
      use: {
        ...devices['Desktop Firefox'],
        launchOptions: {
          firefoxUserPrefs: {
            'media.navigator.streams.fake': true,
            'media.navigator.permission.disabled': true,
            'media.autoplay.default': 0,
            'media.autoplay.blocking_policy': 0,
            'media.autoplay.block-webaudio': false,
          },
        },
      },
    },
    {
      // WebKit của Playwright không có thiết bị giả → test cần micro/camera bị bỏ qua (xem e2e/support.ts).
      name: 'webkit',
      use: { ...devices['Desktop Safari'], permissions: ['microphone', 'camera'] },
      testIgnore: NEEDS_CHROMIUM_LAUNCH_FLAGS,
    },
  ],
  webServer: {
    command: 'pnpm build && pnpm preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
})
