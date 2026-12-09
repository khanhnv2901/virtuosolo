# Changelog

Định dạng theo [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/), phiên bản theo [SemVer](https://semver.org/lang/vi/).

## [0.2.0] - 2026-12-09

"Luyện tập có phản hồi" — chơi cùng bản nhạc, máy nghe cao độ từng nốt, buổi tập hằng ngày và nhật ký.

### Thêm mới
- **Trình chơi bài tập** (`/luyen-tap`, `/luyen-tap/:exerciseId`): bản nhạc vẽ bằng abcjs (chunk tải lười), số ngón và ký hiệu vĩ ⊓/V có thể ẩn/hiện, con trỏ chạy theo nhịp, đếm vào một ô nhịp, tempo `bpmMin`–`bpmMax`, metronome và drone chủ âm bật/tắt, giữ màn hình sáng.
- **Chấm cao độ từng nốt** (`src/audio/pitch/scoring.ts`, thuần): bỏ 25 % đầu (tối đa 150 ms) và 10 % cuối của nốt, trung vị độ lệch cent, xếp chuẩn / gần / lệch / sai nốt / chưa nghe thấy; con trỏ, metronome và chấm điểm dùng chung đồng hồ `AudioContext.currentTime`, có bù độ trễ.
- **Ba chế độ phản hồi** cho bài tập: Nghe (máy đàn mẫu, không dùng micro), Nhìn (kim lệch cent trực tiếp, tô kết quả từng nốt ngay khi xong), Tự nghe (mặc định; không có dấu hiệu đúng/sai lúc chơi, hỏi người học đoán nốt chưa chuẩn rồi mới cho xem báo cáo).
- **Báo cáo sau mỗi lượt**: ký hiệu bằng hình dạng + chữ (✓ ↑ ↓ ✕ –, không chỉ màu), tối đa ba khuynh hướng theo cao độ, một lời khuyên hành động.
- **Giáo trình Chặng 3 (3.1–3.6) và Chặng 4 (4.1–4.5)**: ngón tay trái, mẫu "2 sát 3" và "2 thấp", âm giai La/Rê trưởng một quãng tám và Sol trưởng hai quãng tám, luyến, ngón 4, giai điệu phạm vi công cộng (Hot Cross Buns, Au clair de la lune — đoạn đầu, Ah! vous dirai-je maman, Mary Had a Little Lamb, Frère Jacques, Ode an die Freude); block bài học mới `exercise` nhúng trình chơi; ba sơ đồ SVG mới.
- **Buổi tập hằng ngày** dựng sẵn (`buildSession`, tất định theo ngày): trước khi xong Chặng 2 là lên dây → bài đang dở → ôn bài trước; từ Chặng 3 là khởi động → kỹ thuật → bài. Màn "Hôm nay" chạy từng bước, nhắc thả lỏng giữa các khối, hỏi cảm nhận và ghi chú rồi ghi một mục nhật ký.
- **Tiến độ V2**: kết quả theo bài tập (tốt nhất, gần nhất, khuynh hướng, tóm tắt các lượt gần đây), nhật ký tối đa 400 mục; trang Tiến độ có nhật ký buổi tập và đường xu hướng độ chính xác theo bài tập (SVG tự vẽ).
- Cài đặt mới: độ dài buổi tập (10/15/20/30 phút) và kiểu phản hồi mặc định của bài tập.
- Thư viện bài tập theo chặng, kèm kết quả tốt nhất.

### Thay đổi
- Dữ liệu tiến độ nâng từ V1 lên V2 khi mở app, không mất gì; nhập dữ liệu chấp nhận cả V1 và V2; xuất ra V2.
- `useMicPitch` nhận `onFrame` và `publish` (để chấm điểm mà không render lại mỗi khung); `start()` trả về `true` khi đã nghe được.
- Chặng 3 và 4 hết nhãn "sắp ra mắt"; thêm đề mục Chặng 5 "sắp ra mắt".

### Sửa lỗi
- Bản đồ cần đàn ở màn 390 px: vùng chạm ngón 2 và ngón 3 không còn chồng nhau (cần đàn vẽ dài hơn, mỗi vùng chạm ≥ 44 px).

## [0.1.0] - 2026-12-09

"Nền tảng" — phiên bản đầu tiên.

### Thêm mới
- Khung ứng dụng Vite + React + TypeScript (strict), React Router với `basename` theo `VITE_BASE`, `404.html` cho deep link trên máy chủ tĩnh không có rewrite.
- Hệ thiết kế "phòng tập bằng gỗ": token màu sáng/tối, font Fraunces + Be Vietnam Pro tự host, thanh điều hướng dưới (mobile) / thanh bên (desktop).
- Lên dây violin: nhận diện cao độ bằng micro (pitchy/MPM), tự nhận dây G/D/A/E hoặc chọn tay, âm mẫu từng dây, đủ trạng thái micro.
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
