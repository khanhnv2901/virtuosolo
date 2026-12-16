/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

import pkg from './package.json' with { type: 'json' }

const base = process.env.VITE_BASE ?? '/'

export default defineConfig({
  base,
  // Ngày build (YYYY-MM-DD, UTC) hiện ở Cài đặt; `VITE_BUILD_ID` chỉ dùng để e2e dựng hai bản khác nhau.
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_DATE__: JSON.stringify(process.env.VITE_BUILD_ID ?? new Date().toISOString().slice(0, 10)),
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // `prompt`: bản mới chờ người học bấm "Tải lại" (SPEC §15.2), không tự tải lại giữa buổi tập.
      registerType: 'prompt',
      // Biểu tượng đã nằm trong `globPatterns` (png); không để plugin thêm lần nữa → precache không có mục trùng (SPEC §16.5).
      includeManifestIcons: false,
      manifest: {
        name: 'Virtuosolo — tự học violin',
        short_name: 'Virtuosolo',
        description: 'Lên dây, giữ nhịp và học violin từ con số không, ngay trong trình duyệt.',
        lang: 'vi',
        start_url: base,
        scope: base,
        display: 'standalone',
        background_color: '#f4ecdd',
        theme_color: '#7a3b1d',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: `${base}index.html`,
        cleanupOutdatedCaches: true,
        // Di trú một lần từ bản tự cập nhật cũ (v0.8-): xem public/sw-migrate.js.
        importScripts: ['sw-migrate.js'],
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./vitest.setup.ts'],
  },
})
