# Virtuosolo

**Tiếng Việt** · [English](#english)

## Tiếng Việt

Trang web cho người lớn **tự học violin**: lên dây, giữ nhịp, luyện cao độ bằng micro và một giáo trình đi từ con số không — tất cả chạy ngay trong trình duyệt, không cần tài khoản.

> Virtuosolo không thay thế giáo viên. Giáo trình **chưa được giáo viên violin duyệt**; hãy nhờ một giáo viên xem tư thế của bạn ít nhất vài buổi.

### Tính năng chính

- **Giáo trình 8 chặng** (Chặng 0–7), từ làm quen cây đàn, tư thế, cây vĩ, ngón tay trái, âm giai, thế 3 đến rung ngón; tiếng Việt và English.
- **Công cụ**: lên dây (tuner), metronome, nốt nền (drone), cần đàn, Gương (xem tư thế qua camera, tự quay xem lại), máy đo rung ngón.
- **Luyện tập có phản hồi**: bài tập có chấm cao độ bằng micro, buổi tập hằng ngày, ôn giãn cách, nhật ký và tiến độ.
- **Dùng offline** (PWA, cài được lên màn hình), thông báo khi có phiên bản mới.

### Quyền riêng tư

Âm thanh micro và hình camera chỉ xử lý trong máy bạn. Tiến độ nằm trong bộ nhớ trình duyệt (xuất/nhập được ở Cài đặt). Không tài khoản, không cookie, không phân tích, không gọi dịch vụ bên ngoài lúc chạy.

### Giấy phép

- Mã nguồn (mọi thứ trừ phần nội dung bên dưới): [MIT](LICENSE).
- Giáo trình, bài tập và hình minh hoạ của dự án: [CC BY-SA 4.0](LICENSE-CONTENT.md). Giai điệu và bản khắc thuộc phạm vi công cộng, phông chữ (OFL) và thư viện giữ giấy phép riêng — xem tệp đó.

### Phát triển

Cần Node.js 24 và [pnpm](https://pnpm.io).

```
pnpm install
pnpm dev          # máy chủ phát triển
pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm check:size && pnpm e2e
```

- Đặc tả sản phẩm và kiến trúc: [docs/SPEC.md](docs/SPEC.md) · Quy ước: [CLAUDE.md](CLAUDE.md) · Thay đổi: [CHANGELOG.md](CHANGELOG.md)
- Kiểm tra trên thiết bị thật: [docs/DEVICE-TEST.md](docs/DEVICE-TEST.md)
- Hợp đồng ổn định (SemVer): tệp xuất, đường dẫn, id bài học/bài tập và khoá lưu trữ chỉ được thêm, không đổi trước 2.0 — xem SPEC §6 và §16.1.

### Tự host

`pnpm build` tạo `dist/` — một site tĩnh thuần, phục vụ được bằng bất kỳ máy chủ tĩnh nào (cần HTTPS để dùng micro, camera và service worker; `localhost` cũng được). Nếu đặt dưới đường dẫn con, build với `VITE_BASE=/duong-dan/ pnpm build`. Biểu tượng PWA sinh bằng `node scripts/gen-icons.mjs`.

Lưu ý: tệp zip `dist` đính kèm trên trang GitHub Release được dựng sẵn cho đường dẫn con `/virtuosolo/` (`VITE_BASE=/virtuosolo/`). Để đặt ở gốc tên miền, hãy tự dựng lại: `VITE_BASE=/ pnpm build` (hoặc không đặt biến) rồi dùng `dist/`.

---

## English

A website for adults **teaching themselves the violin**: a tuner, a metronome, pitch practice with your microphone and a course that starts from zero — all running in your browser, no account needed.

> Virtuosolo does not replace a teacher. The course has **not yet been reviewed by a violin teacher**; please have a teacher look at your posture for at least a few lessons.

### Main features

- **An 8-stage course** (Stages 0–7): getting to know the instrument, posture, the bow, left-hand fingers, scales, third position and vibrato; in Vietnamese and English.
- **Tools**: tuner, metronome, drone, fingerboard, Mirror (check your posture with the camera, record yourself and watch back), vibrato meter.
- **Practice with feedback**: exercises scored on pitch with your microphone, a daily session, spaced review, a log and progress.
- **Works offline** (installable PWA) and tells you when a new version is available.

### Privacy

Microphone sound and camera video are processed on your device only. Your progress lives in the browser’s storage (export and import it in Settings). No accounts, no cookies, no analytics, no outside services at runtime.

### Licences

- Source code (everything except the content below): [MIT](LICENSE).
- The project’s course, exercises and illustrations: [CC BY-SA 4.0](LICENSE-CONTENT.md). Public-domain melodies and engravings, OFL fonts and libraries keep their own terms — see that file.

### Development

Requires Node.js 24 and [pnpm](https://pnpm.io).

```
pnpm install
pnpm dev          # development server
pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm check:size && pnpm e2e
```

- Product spec and architecture: [docs/SPEC.md](docs/SPEC.md) (Vietnamese) · Conventions: [CLAUDE.md](CLAUDE.md) · Changes: [CHANGELOG.md](CHANGELOG.md)
- Real-device checklist: [docs/DEVICE-TEST.md](docs/DEVICE-TEST.md)
- Stability contract (SemVer): the export file, routes, lesson/exercise ids and storage keys are add-only until 2.0 — see SPEC §6 and §16.1.

### Self-hosting

`pnpm build` produces `dist/`, a plain static site that any static file server can serve (HTTPS is needed for the microphone, camera and service worker; `localhost` also works). To serve it from a sub-path, build with `VITE_BASE=/path/ pnpm build`. PWA icons are generated with `node scripts/gen-icons.mjs`.

Note: the `dist` zip attached to each GitHub Release is built for the `/virtuosolo/` sub-path (`VITE_BASE=/virtuosolo/`). To serve from a domain root, rebuild it yourself: `VITE_BASE=/ pnpm build` (or leave the variable unset) and use `dist/`.
