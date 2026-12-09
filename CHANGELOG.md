# Changelog

Định dạng theo [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/), phiên bản theo [SemVer](https://semver.org/lang/vi/).

## [0.1.0] - 2026-12-09

"Nền tảng" — phiên bản đầu tiên.

### Thêm mới
- Khung ứng dụng Vite + React + TypeScript (strict), React Router với `basename` theo `VITE_BASE`, `404.html` cho deep link trên máy chủ tĩnh không có rewrite.
- Hệ thiết kế "phòng tập bằng gỗ": token màu sáng/tối, font Fraunces + Be Vietnam Pro tự host, thanh điều hướng dưới (mobile) / thanh bên (desktop).
- Lên dây violin: nhận diện cao độ bằng micro (pitchy/MPM), tự nhận dây G/D/A/E hoặc chọn tay, âm mẫu từng dây, chế độ phản hồi Nhìn / Tự nghe, đủ trạng thái micro.
- Metronome 30–240 BPM, nhịp 2/4 3/4 4/4 6/8, nhấn phách mạnh, tap tempo, bộ lập lịch lookahead theo đồng hồ audio.
- Drone: chọn nốt + quãng tám, tuỳ chọn quãng 5.
- Bản đồ cần đàn thế tay 1: mẫu "2 cao" / "2 thấp", nghe nốt, khuông nhạc.
- Giáo trình Chặng 0–2 (12 bài, tiếng Việt) với sơ đồ SVG tự vẽ, checklist tự kiểm, điều kiện đạt, công cụ nhúng; Chặng 3–4 "sắp ra mắt".
- Tiến độ: checklist, hoàn thành & mở khoá bài, chuỗi ngày tập, tổng phút, lưu localStorage; xuất/nhập/xoá dữ liệu.
- Cài đặt: giao diện sáng/tối/hệ thống, A4 (438–445 Hz), ngưỡng cent, mở khoá tất cả bài.
- Tuner có ba kiểu phản hồi: Nhìn, Tự nghe (không lộ đáp án khi đang chơi) và Nghe (âm nền của dây đã chọn).
- Giữ màn hình sáng (Screen Wake Lock) khi nghe micro, phát metronome/drone hoặc mở bài học.
- Bố cục điện thoại nằm ngang cho giá nhạc: thanh dọc mỏng, tuner và metronome hai cột.
- PWA cài được, chạy offline sau lần tải đầu.
- CI (lint, typecheck, test, build, e2e) và workflow release theo tag `v*`; `dist/` phục vụ được bằng bất kỳ máy chủ tĩnh nào.
