// Chạy bên trong service worker (nạp qua workbox importScripts). Di trú một lần từ v0.8 trở xuống.
// Các bản đó tự cập nhật (skipWaiting) còn từ v0.9 bản mới chờ người học bấm "Tải lại"; nếu không có đoạn này,
// người đang mở tab cũ sẽ không nhận được v0.9 (kể cả thông báo) cho tới khi đóng hết các tab.
// Cờ `vs-prompt-v1` (một cache rỗng) đánh dấu "đã ở chế độ nhắc": thiếu cờ + đã có SW đang chạy => nâng cấp từ bản cũ
// => bỏ qua hàng đợi đúng một lần. Từ đó trở đi chỉ cập nhật khi người học bấm Tải lại.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .has('vs-prompt-v1')
      .then((has) => (!has && self.registration.active ? self.skipWaiting() : undefined))
      .catch(() => undefined),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.open('vs-prompt-v1').catch(() => undefined))
})
