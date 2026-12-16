# Virtuosolo — Đặc tả sản phẩm & kiến trúc

> Trang web cho người **tự học nhạc cụ**. Nhạc cụ đầu tiên: **violin**.
> Tài liệu này là nguồn sự thật duy nhất cho thiết kế. Khi code và tài liệu lệch nhau, sửa một trong hai trong cùng PR.

## 1. Vấn đề & người dùng

Người dùng mục tiêu: **người lớn mới bắt đầu, không có giáo viên**, tập 15–30 phút/ngày, thường đặt điện thoại hoặc laptop trên giá nhạc.

Người tự học violin thất bại vì năm khoảng trống mà giáo viên vốn lấp đầy. Mỗi tính năng của Virtuosolo phải lấp đúng một khoảng trống:

| # | Khoảng trống | Cách Virtuosolo lấp |
|---|---|---|
| 1 | Không ai **nghe** hộ: violin không có phím, sai cao độ mà không biết | Micro + nhận diện cao độ thời gian thực (tuner, chấm cao độ từng nốt) |
| 2 | Không ai **nhìn** hộ: tư thế, cách cầm vĩ sai thành tật | Checklist tự kiểm ở mỗi bài, sơ đồ SVG, (v0.3) gương camera + tự quay để so sánh |
| 3 | Không có **lộ trình**: nhảy sang bài hát trước khi vững nền | Giáo trình theo chặng, mỗi bài có điều kiện "đạt" rõ ràng trước khi mở bài sau |
| 4 | Không có **kỷ luật tập**: tập lung tung, không đo được tiến bộ | Buổi tập hằng ngày được dựng sẵn, nhật ký, chuỗi ngày tập |
| 5 | **Căng cứng / chấn thương** không ai nhắc | Nhắc thả lỏng trong bài, buổi tập ngắn, cảnh báo an toàn (dây E, căng vĩ) |

### Nguyên tắc sư phạm (rút từ nghiên cứu)

- **Thứ tự nền tảng**: tư thế & giữ đàn → gảy dây buông → cầm vĩ → kéo dây buông → ngón tay trái. Không cho bài hát trước khi kéo dây buông ra tiếng sạch.
- **Phản hồi thời gian thực có hai mặt** (Pardue & McPherson 2019, Frontiers in Psychology): giúp một số người, làm số khác phân tâm và tệ hơn ngay lúc nhìn. Vì vậy mọi công cụ phản hồi phải có ba chế độ: **Nghe** (âm mẫu/drone), **Nhìn** (kim trực tiếp), **Tự nghe** (ẩn kim khi chơi, chỉ hiện kết quả sau câu nhạc). Mặc định cho bài tập là "Tự nghe"; tuner thì "Nhìn".
- **Mục tiêu là luyện tai, không lệ thuộc màn hình**: giảm dần phản hồi khi người học tiến bộ.
- **Ngưỡng cao độ cho người mới**: ±10 cent = "chuẩn", ±25 cent = "gần", ngoài đó = "lệch". Cho phép chỉnh trong cài đặt.
- **Chậm trước, đúng trước**: mọi bài tập có tempo mặc định chậm và có metronome.
- Không bao giờ chỉ dùng màu để báo đúng/sai (kèm chữ, hình dạng, hướng mũi tên "cao quá / thấp quá").

## 2. Phạm vi theo phiên bản

### v0.1.0 — "Nền tảng" (phiên bản đầu, phải phát hành được)
1. Khung ứng dụng, hệ thiết kế, điều hướng, PWA cài được, chạy offline sau lần tải đầu.
2. **Tuner violin**: nhận diện nốt + cent lệch, tự nhận dây G3/D4/A4/E5, chế độ chọn tay một dây, phát âm mẫu từng dây, chỉnh A4 (438–445 Hz).
3. **Metronome**: 30–240 BPM, nhịp 2/4 3/4 4/4 6/8 và "Không nhấn" (bốn tiếng đều nhau), nhấn phách mạnh, tap tempo, chỉ báo hình ảnh.
4. **Drone**: giữ một nốt nền (chọn nốt + quãng tám, tuỳ chọn thêm quãng 5) để tập cao độ bằng tai.
5. **Bản đồ cần đàn**: thế tay 1, bốn dây, chọn mẫu ngón (2 cao / 2 thấp), bấm vào vị trí để nghe nốt và xem tên nốt + khuông nhạc đơn giản.
6. **Giáo trình**: Chặng 0, 1, 2 đầy đủ nội dung tiếng Việt (xem §5); Chặng 3+ hiện dưới dạng "sắp ra mắt".
7. **Tiến độ**: đánh dấu checklist, hoàn thành bài, mở khoá bài sau, chuỗi ngày tập, tổng phút tập; lưu localStorage; xuất/nhập/xoá dữ liệu.
8. Cài đặt: giao diện sáng/tối/theo hệ thống, A4, ngưỡng cent.
9. CI, quy trình release (`dist/` tĩnh phục vụ được bằng bất kỳ máy chủ tĩnh nào).

### v0.2.0 — "Luyện tập có phản hồi"
- Trình chơi bài tập: bản nhạc (abcjs), con trỏ chạy theo nhịp, đếm vào, chấm cao độ từng nốt qua micro, ba chế độ phản hồi, báo cáo sau mỗi lượt (nốt nào hay cao/thấp).
- Giáo trình Chặng 3–4 (ngón tay trái, âm giai La trưởng/Rê trưởng/Sol trưởng, giai điệu dân gian thuộc phạm vi công cộng).
- Buổi tập hằng ngày dựng sẵn (khởi động → kỹ thuật → bài) + nhật ký.
- Thiết kế chi tiết: §9.

### v0.3.0 — "Tự nhìn mình"
- Gương camera với đường gióng tư thế, tự quay & phát lại bên cạnh checklist của bài.
- Tiếng Anh (giao diện và toàn bộ giáo trình).
- Chặng 5: âm giai & hợp âm rải. Kho giai điệu mở rộng.
- Bù trễ micro chỉnh tay cho phần chấm cao độ.
- Thiết kế chi tiết: §10.

### v0.4.0 — "Chỉn chu"
- Hệ bề mặt ba tầng (giấy, mặt đàn có viền purfling, khay điều khiển) cho các công cụ; tuner có xác nhận "đã chuẩn ổn định", Hz và dải ổn định (ẩn ở Tự nghe); metronome có con lắc, hình dạng phách, mức chọn nhanh, nhấn giữ và phím tắt.
- Trang bài học có mục lục dính (desktop), thanh tiến độ đọc (mobile/tablet) và thẻ hoàn thành; Trang chủ gọn trong màn hình đầu, buổi tập hằng ngày vẫn ở đầu trang; bản đồ giáo trình phân biệt trạng thái bằng hình dạng; thanh rail cho tablet 768–1023 px (§4).
- Minh hoạ tay và tư thế vẽ lại thành một khối liền, đối chiếu với giáo trình thuộc phạm vi công cộng; chưa được giáo viên violin duyệt.
- Không đổi logic tiến độ, buổi tập, chấm điểm, âm thanh, micro hay camera.
- v0.4.1: hình bàn tay và tư thế dùng bản khắc thuộc phạm vi công cộng (§4).

### v0.5.0 — "Thế 3"
- Chặng 6: thế tay thứ ba và đổi thế trên dây A và dây Rê (âm giai Sol trưởng ở thế 3, «Ode an die Freude» ở thế 3).
- Bài tập có thông tin thế tay và dấu đổi thế; bản đồ cần đàn chọn thế 1/thế 3; buổi tập hằng ngày từ Chặng 6.
- Chưa dạy rung ngón (vibrato). Thiết kế chi tiết: §11. Phát hành 2026-12-10; nội dung Chặng 6 chưa được người dạy violin đọc lại.

### v0.6.0 — "Rung ngón"
- Chặng 7: rung ngón (vibrato) theo từng bước — động tác không đàn, động tác trên đàn ở thế 3 chưa kéo vĩ, nhịp rung đều theo metronome, rung liên tục ở các ngón và ở thế 1, rung ngón trong giai điệu.
- Công cụ mới **Máy đo rung ngón** (`/cong-cu/rung-ngon`): vẽ đường cao độ vài giây gần nhất, đo tần số rung (Hz), độ rộng (cent) và độ đều; chế độ "theo nhịp" so với số nhịp rung mong muốn.
- Chấm cao độ hiểu rung ngón ở các bài tập Chặng 7 (không phạt nốt có rung đúng).
- Thêm giọng và giai điệu mới để sang bản sau (Chặng 8 "sắp ra mắt"). Thiết kế chi tiết: §12. Phát hành 2026-12-10; nội dung Chặng 7 và cách chấm theo đỉnh rung chưa được người dạy violin đọc lại; ngưỡng phân tích rung ngón chỉ được kiểm bằng tín hiệu tổng hợp.

### v0.7.0 — "Ôn tập"
- Ôn bài cũ theo lịch giãn cách: buổi tập hằng ngày có thêm một bước ôn một bài tập của các chặng trước, chọn theo lịch (hộp 1–5, đến hạn mới ôn).
- Nốt hay lệch: gộp độ lệch cao độ qua nhiều lượt cho từng nốt (theo dây và ngón), hiện các nốt thường cao/thấp kèm gợi ý dời ngón, và nút luyện riêng nốt đó với âm nền.
- So sánh hai đoạn tự quay trong cùng lần mở Gương (phát song song, đồng bộ), vẫn chỉ trong bộ nhớ.
- Không thêm nội dung dạy mới. Thiết kế chi tiết: §13. Phát hành 2026-12-11.

### v0.8.0 — "Tập ở giá nhạc"
- Trình chơi bài tập: chờ 3/5/10 giây trước khi bắt đầu, phím tắt (Space, Enter, PageDown/PageUp và mũi tên — dùng được với bàn đạp lật trang), lặp một đoạn ô nhịp ở tempo chậm hơn, nút "Luyện ô này" từ báo cáo.
- Giải thích "cent" ở bài 0.3, Tuner, Cài đặt; "Các bước nhanh" khi đang cầm đàn cho các bài Chặng 0–2 (chỉ tóm tắt nội dung đã có).
- Sửa giao diện nhỏ: bản đồ cần đàn (điện thoại và desktop), phụ đề buổi tập giai đoạn nền tảng, bản nhạc ngắn, biểu đồ 14 ngày, nhãn "Đến hạn ôn".
- Không thêm kỹ thuật dạy mới. Thiết kế chi tiết: §14. Phát hành 2026-12-11.

### v0.9.0 — "Sẵn sàng 1.0"
- Chạy và được kiểm thử trên WebKit và Firefox ngoài Chromium; dùng offline đầy đủ; thông báo khi có phiên bản mới thay vì cập nhật im lặng; nhập được dữ liệu của mọi phiên bản cũ; báo rõ khi không lưu được; xong phần trợ năng còn lại (phóng to, khoảng cách chữ); trang lỗi và lỗi nạp chunk.
- Không thêm tính năng hay nội dung dạy mới. Thiết kế chi tiết: §15. Phát hành 2026-12-12.

### v1.0.0 — "Bản 1.0"
- Cam kết ổn định theo SemVer: tệp xuất, đường dẫn (bài học, bài tập, công cụ) và khoá lưu trữ là "hợp đồng công khai", chỉ được thêm, không được đổi hay bỏ trước 2.0; có test khoá lại.
- Trang **Giới thiệu** (`/gioi-thieu`): app là gì và không là gì, an toàn khi tập, quyền riêng tư, nguồn và giấy phép, góp ý.
- Giấy phép: mã nguồn MIT; giáo trình, bài tập và hình minh hoạ của dự án CC BY-SA 4.0; giai điệu và bản khắc thuộc phạm vi công cộng giữ nguyên.
- README hai ngôn ngữ; danh sách kiểm tra trên thiết bị thật; sửa các điểm nhỏ còn lại từ đánh giá v0.9.
- Không thêm tính năng tập hay nội dung dạy mới. Thiết kế chi tiết: §16. Phát hành 2026-12-16.

Ngoài phạm vi (chưa làm): tài khoản/đồng bộ đám mây, backend, thanh toán, nhạc cụ khác, AI chấm tư thế.

## 3. Kiến trúc

**Ứng dụng tĩnh, không backend.** Mọi xử lý âm thanh chạy trong trình duyệt; âm thanh micro không bao giờ rời máy người dùng (nói rõ điều này ở màn xin quyền micro).

| Lớp | Lựa chọn | Lý do |
|---|---|---|
| Build | Vite + React + TypeScript (strict), pnpm | Tĩnh, nhanh, phục vụ bằng bất kỳ máy chủ tĩnh nào |
| Router | React Router, `BrowserRouter` với `basename` = base của Vite; build copy `index.html` → `404.html` | Deep link hoạt động trên máy chủ tĩnh không có rewrite (cấu hình fallback về `index.html` thì không cần `404.html`) |
| Style | Tailwind CSS v4 + token CSS variables | Hệ thiết kế nhất quán, sáng/tối |
| State | Zustand + `persist` (localStorage), schema có `version` + `migrate` | Không backend; nâng cấp dữ liệu an toàn |
| Nhận diện cao độ | `pitchy` (McLeod Pitch Method) | MPM ổn định với nhạc cụ dây, ít lỗi quãng tám hơn FFT/YIN thô |
| Bản nhạc (v0.2) | `abcjs` | Nhập ABC dạng text, có sẵn callback thời gian cho con trỏ |
| PWA | `vite-plugin-pwa` | Offline, cài lên màn hình chính |
| Font | `@fontsource` tự host: **Fraunces** (tiêu đề), **Be Vietnam Pro** (nội dung) | Be Vietnam Pro hiển thị dấu tiếng Việt chuẩn; không gọi CDN ngoài |
| Test | Vitest + Testing Library; Playwright (Chromium) cho e2e | xem §7 |

Base path: đọc từ biến môi trường `VITE_BASE` (mặc định `/`); khi phục vụ dưới một đường dẫn con (vd. `/virtuosolo/`) thì build với `VITE_BASE=/virtuosolo/`.

### Cấu trúc thư mục

```
src/
  app/            # router, layout, providers
  design/         # tokens.css, component UI cơ sở (Button, Card, Dial, Toggle…)
  audio/
    engine.ts     # một AudioContext dùng chung, mở sau cử chỉ người dùng
    mic.ts        # getUserMedia + vòng đời stream + trạng thái quyền
    pitch/        # THUẦN, không DOM: detector, làm mượt, hz↔nốt↔cent
    metronome/    # bộ lập lịch lookahead
    synth/        # âm mẫu, drone, tiếng tick
  music/          # THUẦN: nốt, dây violin, mẫu ngón thế tay 1
  features/
    tuner/  metronome/  drone/  fingerboard/  learn/  progress/  settings/  home/
  content/
    violin/       # giáo trình: dữ liệu có kiểu + sơ đồ SVG dạng component
  i18n/           # từ điển vi (mặc định), cấu trúc sẵn cho en
  store/          # zustand stores + migrate
e2e/
```

Quy tắc phụ thuộc: `music/` và `audio/pitch/` là code thuần, không import React/DOM, phải test được bằng Vitest môi trường node. `features/*` không import lẫn nhau (dùng chung qua `design/`, `audio/`, `music/`, `store/`).

### Âm thanh — yêu cầu bắt buộc

- **Micro**: `getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })`. Ba bộ lọc này làm hỏng tín hiệu nhạc cụ — bắt buộc tắt.
- **Một** `AudioContext` cho toàn app, tạo/`resume()` trong handler của cử chỉ người dùng (chính sách autoplay, nhất là iOS Safari). Dừng stream micro khi rời màn hình hoặc tab ẩn.
- **Detector**: lấy mẫu miền thời gian qua `AnalyserNode` (`fftSize` 2048 ở 44.1/48 kHz ≈ 43–46 ms, chứa ≥8 chu kỳ của G3 196 Hz), chạy theo `requestAnimationFrame`. Chỉ nhận kết quả khi: RMS vượt cổng nhiễu, `clarity ≥ 0.9`, tần số trong 140–3600 Hz (sàn 140 Hz để dây Sol chùng tới khoảng −300 cent vẫn đọc được; khi đó cửa sổ chứa ≥6 chu kỳ). Làm mượt bằng trung vị 5 khung; nốt hiển thị có trễ (hysteresis) để không nhấp nháy giữa hai nốt.
- **Chống lỗi quãng tám**: nếu khung mới lệch đúng ~1 quãng tám so với trung vị đang ổn định thì cần ≥3 khung liên tiếp mới chấp nhận.
- **Metronome**: lập lịch bằng `AudioContext.currentTime` với lookahead (timer ~25 ms, lịch trước ~100 ms). Không dùng `setInterval` để định thời điểm phát tiếng. Hình ảnh đồng bộ theo thời gian audio.
- **Âm mẫu/drone**: oscillator + lowpass + envelope mềm (không click khi bật/tắt). Không dùng file mẫu âm thanh có bản quyền.
- Tần số: 12-TET, `A4` cấu hình được. Dây buông: G3, D4, A4, E5.

### Xử lý lỗi & trạng thái

Mọi màn dùng micro phải có đủ trạng thái: chưa xin quyền (giải thích + nút), đang xin, bị từ chối (hướng dẫn bật lại), không có thiết bị, trình duyệt không hỗ trợ, đang nghe nhưng chưa có tín hiệu ("hãy kéo một nốt dài").

## 4. Thiết kế giao diện

**Cảm giác**: một phòng tập bằng gỗ, ấm, yên tĩnh, thủ công — không phải dashboard công nghệ, không game hoá ồn ào.

- **Màu & bề mặt** (token, có bản sáng & tối): nền *spruce* kem ấm; chữ *ebony* nâu đen; nhấn chính *varnish* hổ phách/nâu đỏ của vecni đàn; nhấn phụ *rosin* vàng mật; trạng thái: chuẩn = xanh rêu, gần = hổ phách, lệch = đỏ gạch. Tương phản đạt WCAG AA. Hệ bề mặt gồm ba tầng rõ vai trò: **giấy nhạc** (lớp `.paper-surface`) cho nội dung đọc, **mặt thiết bị** (`InstrumentFaceplate` với viền *purfling* kép) cho đồng hồ/máy gõ/buồng drone/bản nhạc/gương, và **khay điều khiển** (`ControlTray`, nền lún nhẹ) cho nút chọn và cài đặt nhanh; thẻ bài học hiện tại dùng khung nhãn *luthier* (`LuthierLabel`).
- **Chữ**: Fraunces cho tiêu đề (có cá tính, hơi cổ điển), Be Vietnam Pro cho nội dung. Cỡ chữ nội dung ≥ 17px; số trên tuner/metronome phải đọc được từ cách 1 m.
- **Bố cục**: mobile-first (điện thoại dựng trên giá nhạc, cả dọc lẫn ngang). Điều hướng chính thích ứng theo màn hình: thanh dưới trên mobile dọc (`< 768 px`, Hôm nay · Học · Công cụ · Tiến độ), thanh dọc hẹp bên trái khi điện thoại nằm ngang (`short:`, chiều cao ≤ 500 px), thanh rail dọc ~80 px bên trái trên tablet (`768–1023 px`), và sidebar đầy đủ trên desktop (`≥ 1024 px`). Trang bài học có mục lục dính bên phải trên desktop, thanh tiến độ đọc mảnh ở đầu trang trên mobile/tablet, và thẻ hoàn thành nhận tiêu điểm bàn phím. Trang chủ giữ buổi tập hằng ngày (`TodaySession`) ở vị trí đầu trang, đặt dải chuỗi ngày (có thanh tiến độ tới mốc 5 phút và giải thích quy tắc giữ chuỗi) cùng thẻ bài học hiện tại gọn ngay bên dưới để nằm trong màn hình đầu `1280×800`. Bản đồ giáo trình nối các bài trong chặng bằng đường dọc mảnh và phân biệt trạng thái bằng hình dạng (chấm đặc có ✓ / vòng đôi / vòng rỗng có ổ khoá). Vùng chạm ≥ 44px.
- **Tuner**: mặt đồng hồ hình cung lấy cảm hứng từ lỗ chữ f / đường cong thân đàn; kim chuyển động mượt; tên nốt rất lớn kèm tần số Hz và dải ổn định cao độ 3 giây (chỉ ở chế độ "Nhìn", ẩn hoàn toàn ở "Tự nghe"); xác nhận "đã chuẩn ổn định" (chữ + biểu tượng + viền xanh) khi giữ trong `±tolGood` liên tục ≥ 0,7 giây; mũi tên + chữ "thấp quá — vặn lên" / "cao quá — vặn xuống"; bốn dây hiển thị như bốn chốt (ẩn nút âm mẫu 3 giây khi đang ở chế độ "Nghe").
- **Sơ đồ**: SVG tự vẽ bằng code (vị trí ngón, mẫu ngón, nhãn và đường dẫn), dùng chung token màu. Không dùng ảnh/video có bản quyền của bên thứ ba. Hình bàn tay và tư thế (cầm vĩ, tay trái trên cần, giữ đàn nhìn nghiêng) dùng bản khắc thuộc phạm vi công cộng — Honeyman (1883), Spohr (1832), Schroeder (1920) — đồ lại thành đường vector, tô bằng màu mực của giao diện, có nhãn và vòng đánh dấu vẽ đè lên, ghi nguồn ngay dưới hình. Các sơ đồ còn lại (bộ phận đàn và vĩ, điểm tiếp xúc, độ cao khuỷu tay, cổ tay trái, góc đặt đàn nhìn từ trên) dùng hình minh hoạ nét mực do dự án tự vẽ, đồ lại thành vector theo cùng cách (không cần ghi nguồn vì là hình của dự án); nhãn, đường dẫn, vòng, mũi tên và đường tham chiếu vẫn vẽ bằng code đè lên hình. Dữ liệu đường nạp riêng khi sơ đồ hiện ra, không nằm trong chunk trang bài học.
- **Chuyển động**: tiết chế; tôn trọng `prefers-reduced-motion`.
- **Trợ năng**: điều hướng bàn phím đầy đủ, focus rõ, `aria-live` (lịch sự, có tiết lưu) cho kết quả tuner, nhãn đầy đủ.
- **Ngôn ngữ**: tiếng Việt, xưng "bạn", giọng một người thầy kiên nhẫn; thuật ngữ quốc tế giữ kèm trong ngoặc lần đầu (vd. "vĩ (bow)", "nhựa thông (rosin)").

## 5. Giáo trình violin

Mỗi bài (`Lesson`) là dữ liệu có kiểu: `id`, `stage`, `title`, `minutes`, `goals[]`, `blocks[]` (đoạn văn, các bước, cảnh báo, sơ đồ, nhúng công cụ như tuner/metronome/bản đồ cần đàn), `selfCheck[]` (checklist tự kiểm — khoảng trống #2), `practice` (bài tập về nhà + số phút), `passCriteria` (điều kiện tự xác nhận để mở bài sau). Có test kiểm tra tính hợp lệ của toàn bộ nội dung (id duy nhất, tham chiếu sơ đồ/công cụ tồn tại, bài nào cũng có `selfCheck` và `passCriteria`).

### Chặng 0 — Làm quen với cây đàn
- **0.1 Các bộ phận của đàn và vĩ** — sơ đồ: cuộn xoắn, trục lên dây, cần đàn, mặt phím, ngựa đàn, lỗ f, chốt chỉnh tinh (fine tuner), đệm cằm; vĩ: gốc vĩ (frog), ốc vĩ, lông vĩ, đầu vĩ. Bốn dây từ trầm đến cao: G–D–A–E (Sol–Rê–La–Mi).
- **0.2 Chuẩn bị trước khi tập** — lắp đệm vai; căng vĩ (khe hở giữa lông và thân vĩ khoảng bằng một cây bút chì ở giữa vĩ; thân vĩ vẫn cong vào trong); xát nhựa thông (vĩ mới cần nhiều, sau đó vài lượt mỗi buổi); **nới vĩ sau khi tập**; không chạm tay vào lông vĩ; lau bụi nhựa sau buổi tập.
- **0.3 Lên dây an toàn** — nhúng tuner. Ưu tiên chốt chỉnh tinh; chỉ dùng trục khi lệch nhiều, vặn từng chút và vừa vặn vừa ấn trục vào; **luôn lên dây từ dưới lên**; cảnh báo dây E mảnh dễ đứt — để đàn xa mặt; kiểm tra ngựa đàn đứng thẳng. Thứ tự A → D → G → E.

### Chặng 1 — Tư thế và tiếng đàn đầu tiên (chưa dùng vĩ)
- **1.1 Tư thế đứng và ngồi** — chân rộng bằng vai, trọng tâm đều, vai thả; ngồi mép ghế, lưng thẳng.
- **1.2 Đặt đàn lên vai** — đàn trên xương đòn trái, hàm (không phải cằm ép xuống) tựa đệm cằm; đàn hướng chếch trái ~45°, cuộn xoắn ngang tầm mũi/ cằm, mặt đàn hơi nghiêng; giữ được đàn vài giây không cần tay trái mà **không nhún vai, không kẹp cổ**.
- **1.3 Gảy dây buông (pizzicato)** — ngón cái phải tì cạnh mặt phím, ngón trỏ gảy; gọi tên từng dây; nhúng tuner ở chế độ "Tự nghe" để đoán dây rồi kiểm tra; tập gảy theo metronome 60 BPM.
- **1.4 Tay trái thả lỏng** — cổ tay thẳng (không gập đỡ cần đàn), ngón cái đối diện khoảng ngón trỏ, không bóp cần; khuỷu tay ở dưới thân đàn.

### Chặng 2 — Cây vĩ
- **2.1 Cầm vĩ** — tập trước với bút chì: ngón cái **cong**, đầu ngón tì vào chỗ tiếp giáp gốc vĩ và thân vĩ; ngón giữa và áp út ôm qua thân vĩ đối diện ngón cái; ngón trỏ tựa ở đốt giữa, hơi nghiêng; ngón út **cong, đứng trên đỉnh** thân vĩ. Lỗi thường gặp: ngón cái duỗi thẳng/khoá cứng, ngón út duỗi thẳng, nắm chặt như nắm búa.
- **2.2 Tiếng kéo đầu tiên** — đặt vĩ ở nửa giữa trên dây A hoặc D, điểm tiếp xúc giữa ngựa đàn và cuối mặt phím; kéo xuống (down-bow ⊓) / đẩy lên (up-bow V); ba biến số của âm thanh: tốc độ vĩ, sức nặng tay, điểm tiếp xúc. Tiếng rít/ken két = ép quá hoặc quá chậm; tiếng thều thào = quá nhẹ/quá nhanh hoặc thiếu nhựa.
- **2.3 Kéo vĩ thẳng** — vĩ song song ngựa đàn; ở nửa trên mở khuỷu tay, ở gốc vĩ dùng cổ tay và vai; tự kiểm bằng gương đứng nghiêng.
- **2.4 Bốn dây, bốn mức khuỷu tay** — mỗi dây một độ cao khuỷu tay phải; chuyển dây êm; bài tập dây buông với metronome (nốt tròn → trắng → đen ở 60 BPM).
- **2.5 Nhịp và trường độ trên dây buông** — chia vĩ: cả vĩ cho nốt dài, nửa vĩ cho nốt ngắn; các mẫu tiết tấu cơ bản; nhúng metronome.

### Chặng 3 — Ngón tay trái (v0.2)

Mẫu ngón **"2 sát 3"** (2 cao): dây buông → ngón 1 một cung, ngón 1 → 2 một cung, ngón 2 → 3 **nửa cung** (hai ngón chạm nhau). Trên dây A: A4–B4–C♯5–D5; dây E: E5–F♯5–G♯5–A5; dây D: D4–E4–F♯4–G4; dây G: G3–A3–B3–C4.

- **3.1 Đặt ngón tay đầu tiên** — móng tay cắt ngắn; ngón cong, bấm bằng đầu ngón, vừa đủ lực để dây chạm mặt phím (không bóp); ngón cái vẫn lỏng như bài 1.4. Ngón 1 trên dây A = B4 (Si), cách dây buông một cung. Tìm vị trí bằng tai trước (drone La), kiểm tra bằng tuner sau. Băng dán đánh dấu vị trí ngón là trợ giúp tạm thời, tuỳ chọn — mục tiêu là bỏ đi. Bài tập: La–Si luân phiên.
- **3.2 Ngón 2 và ngón 3 trên dây A** — C♯5 và D5; ngón 2 và 3 sát nhau. **Giữ ngón dưới khi đặt ngón trên** (đặt ngón 3 thì ngón 1, 2 vẫn nằm trên dây). Kiểm tra ngón 3 bằng cộng hưởng: D5 đúng thì dây Rê buông rung theo, tiếng đàn vang hẳn lên. Bài tập: 0-1-2-3-2-1-0.
- **3.3 Cùng mẫu trên dây E** — F♯5, G♯5, A5; ngón 3 (A5) đúng thì dây La buông rung theo. Khuỷu tay trái đưa nhẹ sang phải khi xuống dây trầm, sang trái khi lên dây cao.
- **3.4 Âm giai La trưởng một quãng tám** — A4→A5 (dây A: 0 1 2 3, dây E: 0 1 2 3) lên và xuống, nốt trắng ở 60 BPM, tập với drone La.
- **3.5 Dây Rê và dây Sol; âm giai Rê trưởng** — cùng mẫu ngón; có bài tập riêng cho dây Sol (G A B C) và dây Rê; ngón 3 trên dây Rê (G4) cộng hưởng với dây Sol buông. Rê trưởng một quãng tám D4→D5 (dây D: 0 1 2 3, dây A: 0 1 2 3).
- **3.6 Những giai điệu đầu tiên** — giai điệu chỉ dùng ngón 0–3, mẫu "2 sát 3", giọng La trưởng hoặc Rê trưởng.

### Chặng 4 — Mở rộng bàn tay trái (v0.2)

Mẫu ngón **"2 thấp"**: ngón 1 → 2 **nửa cung** (ngón 2 sát ngón 1), ngón 2 → 3 một cung. Trên dây A: C5 (Đô tự nhiên); dây E: G5 (Sol tự nhiên).

- **4.1 Ngón 2 thấp** — phân biệt bằng tai C♯5 và C5 trên dây A; ngón 1 và 3 không đổi chỗ, chỉ ngón 2 dịch. Bài tập đối chiếu: Si–Đô♯–Si–Đô.
- **4.2 Âm giai Sol trưởng hai quãng tám** — G3→G5: dây G và D dùng "2 sát 3" (0 1 2 3), dây A và E dùng "2 thấp" (dây A: 0 1 2 3 = A B C D; dây E: 0 1 2 = E F♯ G).
- **4.3 Luyến (slur)** — hai nốt trong một đường vĩ, rồi bốn nốt; chia đều chiều dài vĩ cho các nốt; ngón tay đổi nốt đúng lúc, vĩ không dừng.
- **4.4 Ngón 4** — ngón út trên dây A = E5, **cùng cao độ với dây Mi buông** (dây D → A4, dây G → D4): so trực tiếp với dây buông bên cạnh. Ngón út cong, không duỗi khoá; nếu bàn tay nhỏ, cho phép cả bàn tay xoay nhẹ về phía ngón út thay vì căng duỗi. Nhắc nghỉ khi mỏi — đây là bài dễ gây căng nhất.
- **4.5 Giai điệu tổng hợp** — giai điệu giọng Sol trưởng đi qua hai dây (dây Rê và dây La với "2 thấp", chuyển dây Rê ↔ La đúng nhịp), có luyến. (Chủ đề «Ode an die Freude» ở Sol trưởng không có nốt ngón 2 trên dây Sol/Rê nên không dùng "2 sát 3"; mẫu đó đã luyện ở 4.2.)

### Chặng 5 — Âm giai và hợp âm rải (v0.3)

- **5.1 Hợp âm rải là gì; La trưởng** — hợp âm rải (arpeggio) = bậc 1–3–5–8 của âm giai. La trưởng: A4–C♯5–E5–A5 (dây A: 0, 2; dây E: 0, 3). Nhảy quãng 3 và đổi dây: chuẩn bị ngón và mức khuỷu tay **trước** khi vĩ tới.
- **5.2 Rê trưởng** — âm giai ôn lại + hợp âm rải D4–F♯4–A4–D5.
- **5.3 Sol trưởng hai quãng tám** — hợp âm rải G3–B3–D4–G4–B4–D5–G5 (dây G: 0, 2; dây D: 0, 3; dây A: 1, 3; dây E: 2 thấp).
- **5.4 Đô trưởng một quãng tám** — C4→C5: dây G ngón 3; dây D: 0, 1, 2 **thấp** (Fa tự nhiên), 3; dây A: 0, 1, 2 thấp. Lần đầu dùng "2 thấp" trên dây Rê. Hợp âm rải C4–E4–G4–C5.
- **5.5 Vòng âm giai hằng ngày** — cách tập một âm giai: nốt dài với drone → nốt đen → luyến 2 → luyến 4; mỗi ngày một giọng; nghe cộng hưởng dây buông ở các nốt Sol, Rê, La, Mi.

Bài tập Chặng 5 và id: `arp-a-major`, `arp-d-major`, `arp-g-major-2oct`, `arp-c-major`, `scale-c-major-1oct`, cùng biến thể luyến `<id>-slur2` / `<id>-slur4` của các âm giai La, Rê, Sol, Đô trưởng (sinh bằng `slurVariant`).

### Chặng 6 — Thế 3 và đổi thế (v0.5)

Khung tay ở thế 3: ngón 1 đặt vào chỗ ngón 3 ở thế 1; mẫu ngón "3 sát 4" (1–2 một cung, 2–3 một cung, 3–4 nửa cung). Dây A: D5–E5–F♯5–G5; dây D: G4–A4–B4–C5. Chi tiết bài học, bài tập và bảng cao độ: §11.

- **6.1 Thế tay là gì; tìm thế 3** — cả bàn tay, ngón cái và cổ tay di chuyển cùng nhau; kiểm tra E5 (ngón 2) với dây Mi buông.
- **6.2 Đổi thế trên một ngón** — nhả lực, cánh tay đưa bàn tay đi, ngón trượt, bấm lại; chậm và nghe được tiếng trượt trước, nhanh sau.
- **6.3 Âm giai Sol trưởng ở thế 3** — một khung tay trên hai dây.
- **6.4 Giai điệu ở thế 3** — «Ode an die Freude».

### Chặng 7 — Rung ngón (v0.6)

Học rung ngón từ cổ tay và bàn tay, bắt đầu ở thế 3 (gốc bàn tay chạm nhẹ vai đàn làm mốc), sau đó chuyển về thế 1. Rung đi từ cao độ đúng lùi xuống thấp một chút rồi trở về, không vượt lên trên. Chi tiết bài học, bài tập, công cụ và cách chấm: §12.

- **7.1 Rung ngón là gì; động tác không có đàn**
- **7.2 Động tác trên đàn, chưa kéo vĩ**
- **7.3 Nhịp rung đều theo metronome**
- **7.4 Rung liên tục; các ngón khác và thế 1**
- **7.5 Rung ngón trong giai điệu**

Chặng 8 (thêm giọng và giai điệu) hiện "sắp ra mắt".

### Kho giai điệu (v0.2)

Chỉ dùng giai điệu **chắc chắn thuộc phạm vi công cộng** và **chép đúng nốt**: «Ah! vous dirai-je, maman» (dân gian Pháp, thế kỷ 18), «Frère Jacques», «Au clair de la lune», «Hot Cross Buns», chủ đề «Ode an die Freude» (Beethoven, 1824), «Mary Had a Little Lamb» (thập niên 1830). Tự chọn giọng và soạn ngón cho hợp mẫu ngón của chặng. Tên bài hiển thị kèm nguồn gốc. Trong v0.2: «Au clair de la lune» chỉ có **đoạn đầu** (4 ô nhịp, tên bài ghi rõ "đoạn đầu") vì phần giữa chưa được đối chiếu chắc chắn; mỗi bài hát có test đối chiếu độc lập với bản gốc viết ở Đô trưởng (khoảng cách giữa các nốt + độ dài). Dự kiến cho v0.3 (cùng điều kiện — không chắc từng nốt thì bỏ): «Hänschen klein» (Lightly Row), «Go Tell Aunt Rhody», «Long, Long Ago» (Bayly, 1833), «Oh! Susanna» (Foster, 1848), «Amazing Grace» (New Britain, 1829), điệp khúc «Jingle Bells» (Pierpont, 1857), «Auld Lang Syne»; «Au clair de la lune» trọn bài ở giọng Sol trưởng. **Trong bản phát hành v0.3.0 chưa bài nào trong danh sách này được thêm**: người soạn không đối chiếu được từng nốt và độ dài với một bản gốc đáng tin, nên theo quy tắc "không chắc thì bỏ" tất cả đều để lại cho bản sau, khi có người biết nhạc đối chiếu. **Dân ca Việt Nam vẫn chưa đưa vào**: chỉ thêm khi có bản ký âm đã được người biết nhạc đối chiếu — không ký âm theo trí nhớ.

**Nội dung phải chính xác về sư phạm và an toàn.** Bài hát chỉ dùng giai điệu thuộc phạm vi công cộng (dân ca, giai điệu cổ điển), tự soạn lại; không chép từ giáo trình có bản quyền.

## 6. Dữ liệu tiến độ

```ts
type ProgressV1 = {
  version: 1;
  lessons: Record<string, { checks: string[]; completedAt?: string }>;
  sessions: { date: string /* YYYY-MM-DD theo giờ máy */; minutes: number }[];
  settings: { theme: 'system'|'light'|'dark'; a4: number; tolGood: number; tolNear: number; lang: 'vi' };
};
```
Thời gian tập = thời gian có mặt trên màn bài học/công cụ khi tab đang hiển thị (làm tròn phút). Chuỗi ngày = số ngày liên tiếp có ≥ 5 phút, đếm lùi từ hôm nay; nếu hôm nay chưa đủ 5 phút nhưng hôm qua đủ thì chuỗi vẫn được giữ (hôm nay còn kịp tập). Thời gian chỉ tính trên màn bài học và các màn công cụ (không tính màn Tiến độ, Cài đặt…). Bài sau mở khi bài trước `completedAt` có giá trị; người dùng có thể "mở khoá hết" trong cài đặt (tôn trọng người đã biết chơi).

**`unlockAll`**: cờ này nằm cùng store (`persist`, khóa `virtuosolo.progress`) ở mức ngoài `ProgressV1`, được xuất/nhập cùng dữ liệu và bị xoá khi "Xoá toàn bộ dữ liệu".

**Ràng buộc cài đặt**: `a4` ∈ [438, 445]; `tolGood` ∈ [3, 30]; `tolNear` ∈ [`tolGood` + 5, 60] — vùng "gần" luôn rộng hơn vùng "chuẩn" ít nhất 5 cent. Store và dữ liệu nhập đều được chuẩn hoá theo các giới hạn này.

### ProgressV2 (v0.2)

```ts
type ProgressV2 = Omit<ProgressV1, 'version' | 'settings'> & {
  version: 2;
  settings: ProgressV1['settings'] & {
    sessionMinutes: 10 | 15 | 20 | 30;          // mặc định 15
    exerciseFeedback: 'listen' | 'look' | 'self'; // mặc định 'self'
  };
  /** Kết quả theo bài tập; chỉ lưu tóm tắt, không lưu từng khung cao độ */
  exercises: Record<string, {
    runs: number;
    best: { accuracy: number; bpm: number; date: string };
    last: { accuracy: number; bpm: number; date: string };
    /** độ lệch trung bình (cent, có dấu) ở lượt gần nhất theo khoá `"midi:dây:ngón"` (vd `"76:A:4"` — Mi5 bằng ngón 4 dây La, tách khỏi Mi5 dây buông); bản cũ chỉ có `"midi"` vẫn nhập được */
    tendency: Record<string, number>;
    /** Tóm tắt các lượt gần nhất (cũ → mới), tối đa 30 — để vẽ đường xu hướng; không lưu khung cao độ */
    history: { accuracy: number; bpm: number; date: string }[];
  }>;
  /** Nhật ký buổi tập, mới nhất ở cuối, giữ tối đa 400 mục */
  log: {
    date: string; minutes: number;
    items: { kind: 'lesson' | 'exercise' | 'tool'; ref: string; accuracy?: number }[];
    feel?: 1 | 2 | 3;        // khó · vừa · dễ
    note?: string;           // ≤ 280 ký tự
  }[];
};
```
`migrate` nâng V1 → V2 không mất dữ liệu; nhập dữ liệu chấp nhận cả V1 và V2, chuẩn hoá và cắt bỏ trường lạ như ở v0.1. Trường `history` được thêm vào (so với bản nháp đầu) vì `best`/`last` không đủ để vẽ xu hướng theo bài tập. `accuracy` ∈ [0, 1] = (số nốt "chuẩn" + "gần") / số nốt được chấm.

### Hợp đồng dữ liệu (từ v1.0, SemVer)

Ba thứ là **hợp đồng công khai** (chi tiết §16.1); bản 1.x chỉ được **thêm**, phá vỡ = 2.0:

1. **Tệp xuất** (`buildExportFile`): mọi tệp xuất từ v0.1 trở đi luôn nhập được; có fixture cho từng thế hệ (`src/store/fixtures/exports.ts`, gồm v0.9). Bản mới chỉ thêm trường tuỳ chọn.
2. **Đường dẫn**: các route trong `src/app/publicRoutes.ts` (đóng băng, có test) và mọi id bài học, id bài tập trong `src/content/violin/stable-ids.json` (chỉ thêm dòng, có test).
3. **Khoá lưu trữ**: `virtuosolo.progress`, `virtuosolo.today`, `virtuosolo.persistAsked` (và khoá thu gọn "Các bước nhanh"). Định dạng `virtuosolo.progress` chỉ được nâng qua `migrate`.

## 7. Chất lượng

- `pnpm lint` (ESLint + typescript-eslint), `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm e2e` đều phải xanh trước khi merge.
- **Unit**: `music/` (hz↔nốt↔cent, mẫu ngón), `audio/pitch/` với **tín hiệu tổng hợp** (sóng có hoạ âm kiểu violin tại G3/D4/A4/E5 và lệch ±5/±20/±50 cent → sai số < 3 cent; im lặng và nhiễu trắng → không ra nốt; tín hiệu hoạ âm bậc 2 mạnh → không nhảy quãng tám), bộ lập lịch metronome (đồng hồ giả), store migrate, tính chuỗi ngày, hợp lệ nội dung giáo trình.
- **E2E (Playwright, Chromium)**: chạy với `--use-fake-ui-for-media-stream --use-fake-device-for-media-stream --use-file-for-fake-audio-capture=<wav A4 440Hz sinh bằng script>`; kiểm tra tuner hiện "A4" và ~0 cent; điều hướng; hoàn thành một bài rồi tải lại trang vẫn giữ tiến độ; deep link hoạt động.
- Hiệu năng: JS ban đầu ≤ 200 kB gzip; tách chunk theo route cho công cụ.
- Trình duyệt: Chrome/Edge/Firefox/Safari hai bản mới nhất, iOS Safari 16+.

## 8. Quy trình phát hành

- Nhánh `main` luôn phát hành được. Việc làm trên nhánh `feat/*` / `fix/*` → PR → CI xanh → review → merge (squash).
- **Ổn định từ 1.0**: tệp xuất, route, id bài học/bài tập và khoá lưu trữ là hợp đồng công khai (§6 "Hợp đồng dữ liệu", §16.1); chỉ được thêm trong 1.x, đổi hay bỏ = 2.0 và phải có test khoá.
- Commit theo Conventional Commits. Phiên bản theo SemVer; `CHANGELOG.md` cập nhật trong PR.
- CI (`.github/workflows/ci.yml`): lint, typecheck, test, build, e2e trên mọi PR và push `main`.
- Triển khai: chưa gắn với một nhà cung cấp cụ thể; `dist/` là site tĩnh thuần, đặt lên máy chủ tĩnh bất kỳ (nhớ đặt `VITE_BASE` nếu không ở gốc tên miền).
- Release (`release.yml`): tag `v*` → build → GitHub Release kèm `dist` nén và ghi chú từ CHANGELOG.

## 9. v0.2.0 — thiết kế chi tiết

### 9.1 Mô hình bài tập (`src/music/exercise.ts`, thuần)

```ts
type ExerciseNote = {
  midi: number | null;                 // null = dấu lặng
  beats: number;                       // theo phách của nhịp (nốt đen = 1 ở x/4)
  string?: 'G' | 'D' | 'A' | 'E';
  finger?: 0 | 1 | 2 | 3 | 4;
  bow?: 'down' | 'up';
  slur?: 'start' | 'end';
};
type Exercise = {
  id: string;                          // ổn định, lưu trong tiến độ
  title: string; origin?: string;      // nguồn gốc giai điệu
  kind: 'open' | 'pattern' | 'scale' | 'song';
  stage: StageId;
  key: string;                         // vd 'A', 'D', 'G' (giọng trưởng)
  meter: [number, number];
  bpm: number; bpmMin: number; bpmMax: number;
  notes: ExerciseNote[];
};
```

- **Danh sách nốt có kiểu là nguồn sự thật**; chuỗi ABC được **sinh ra** từ đó bằng hàm thuần `toAbc(exercise)` (có test) rồi đưa cho abcjs vẽ. Không viết ABC tay, không phân tích ABC ngược lại — tránh hai nguồn lệch nhau.
- Hàm thuần `timeline(exercise, bpm)` trả về cửa sổ thời gian từng nốt (giây, tính từ phách đầu sau đếm vào). Con trỏ, metronome và chấm điểm **cùng dùng một đồng hồ** `AudioContext.currentTime` qua bộ lập lịch lookahead sẵn có — không dùng timing callback của abcjs.
- Dữ liệu bài tập nằm ở `src/content/violin/exercises/`; test nội dung kiểm tra: id duy nhất, tổng phách khớp số ô nhịp, mọi nốt nằm trong tầm thế tay 1 (G3–B5), `string`/`finger` khớp với `midi` theo `src/music/violin.ts`, bài nào được bài học tham chiếu cũng tồn tại.
- Số ngón in trên nốt (0–4) và ký hiệu vĩ ⊓/V hiển thị trên bản nhạc; có nút ẩn/hiện số ngón.
- abcjs nằm trong chunk tải lười của trình chơi; JS ban đầu vẫn ≤ 200 kB gzip.

### 9.2 Chấm cao độ (`src/audio/pitch/scoring.ts`, thuần)

Đầu vào: các khung `{ t, hz | null }` từ detector (t theo đồng hồ audio, đã trừ độ trễ) và cửa sổ nốt từ `timeline`. Với mỗi nốt không phải dấu lặng:

1. Bỏ **25 % đầu** cửa sổ (tối đa 150 ms — lúc đổi vĩ/đặt ngón) và **10 % cuối**.
2. Nếu số khung có cao độ < 30 % phần còn lại → `missed` ("chưa nghe thấy").
3. Lấy **trung vị** độ lệch cent so với nốt đích. |lệch| > 50 → `wrong` ("sai nốt", kèm tên nốt nghe được); ngược lại xếp `good` / `near` / `off` theo `tolGood` / `tolNear`, kèm hướng cao/thấp.
4. Nốt ngắn hơn 250 ms sau khi cắt không đủ khung thì `missed`, không đoán.

Độ trễ: trừ `baseLatency + outputLatency` của AudioContext (nếu trình duyệt cung cấp) cộng một hằng số phân tích (nửa cửa sổ + trễ bộ lọc trung vị); phần cắt 25 % đầu hấp thụ sai số còn lại. Không làm màn hiệu chỉnh độ trễ ở v0.2.

Tổng kết lượt: `accuracy`, số nốt từng loại, và **khuynh hướng theo cao độ + dây + ngón** (Mi5 bằng ngón 4 không gộp với Mi5 dây buông; dây buông là chuyện lên dây nên không nêu thành khuynh hướng) — vd "Đô♯ (ngón 2 dây La) thường thấp 18 cent" — chỉ nêu khi cao độ đó xuất hiện ≥ 2 lần và trung bình vượt `tolGood`. Unit test bằng chuỗi khung tổng hợp: đúng, lệch ±15/±30, sai nốt, im lặng, vào trễ 100 ms, rung nhẹ, lẫn khung nhiễu.

### 9.3 Trình chơi bài tập (`src/features/practice/`)

Đường dẫn: `/luyen-tap` (thư viện bài tập theo chặng, kèm kết quả tốt nhất) và `/luyen-tap/:exerciseId`. Bài học nhúng bài tập qua block mới `{ type: 'exercise'; exerciseId; caption }`.

Trạng thái: sẵn sàng → đếm vào (1 ô nhịp, đọc số trên màn hình) → đang chơi → báo cáo. Nút chạy/dừng đặt ngay dưới bản nhạc (không phải cuộn trên điện thoại). Dừng được bất cứ lúc nào (lượt bị dừng giữa chừng không được lưu); tab ẩn thì dừng và tắt micro; giữ màn hình sáng khi đang chơi. Điều khiển: tempo (`bpmMin`–`bpmMax`, mặc định chậm), tiếng metronome bật/tắt, drone chủ âm bật/tắt, chế độ phản hồi.

| Chế độ | Khi đang chơi | Micro |
|---|---|---|
| **Nghe** | Máy đàn mẫu bằng synth, con trỏ chạy; người học nghe (và có thể đàn theo) | tắt, không chấm |
| **Nhìn** | Con trỏ + chỉ báo lệch cent trực tiếp; mỗi nốt được tô kết quả ngay khi vừa xong | bật |
| **Tự nghe** (mặc định) | Chỉ con trỏ và metronome, **không** có bất kỳ dấu hiệu đúng/sai nào | bật, chấm ngầm |

Báo cáo sau lượt (cả "Nhìn" và "Tự nghe"): bản nhạc với từng nốt mang ký hiệu kết quả (✓ chuẩn, ↑/↓ gần và lệch kèm số cent, ✕ sai nốt, – chưa nghe thấy — hình dạng + chữ, không chỉ màu), một câu tóm tắt, tối đa ba khuynh hướng, và **một** lời khuyên hành động (vd "tập lại ô 2 với drone La ở 50 BPM"). Giọng động viên, không chấm điểm kiểu trò chơi, không sao/huy hiệu. Trước khi xem báo cáo ở chế độ "Tự nghe", hỏi người học một câu tự đánh giá ("Bạn nghe thấy nốt nào chưa chuẩn?") — có nút bỏ qua.

Drone khi đang chấm: tiếng loa lọt vào micro làm sai kết quả → bật drone thì hiện lời nhắc dùng tai nghe; không tự động chặn.

Lượt mà micro không nghe thấy nốt nào (toàn "chưa nghe thấy") vẫn hiện báo cáo nhưng **không** được lưu vào tiến độ — đó là lỗi thiết bị/vị trí micro, không phải kết quả tập. Các trạng thái micro (từ chối, không thiết bị…) dùng lại như tuner; không có micro vẫn dùng được chế độ "Nghe".

### 9.4 Buổi tập hằng ngày & nhật ký

Hàm thuần `buildSession(progress, date, minutes)` (đặt trong `src/store/` hoặc `src/music/`, có test, **tất định theo ngày**):

- Trước khi xong Chặng 2: buổi tập = bài học đang dở → ôn checklist bài trước. Bước **lên dây** chỉ thêm vào (đứng đầu) khi bài 0.3 (lên dây an toàn) đã hoàn thành — người mới chưa được dặn về dây Mi dễ đứt thì chưa bị đẩy tới tuner.
- Từ Chặng 3: **Khởi động** (~20 %: lên dây, dây buông kéo dài) → **Kỹ thuật** (~35 %: bài tập `pattern`/`scale` của chặng hiện tại, ưu tiên bài có `last.accuracy` thấp nhất hoặc lâu chưa tập) → **Bài** (~45 %: bài học đang dở hoặc một giai điệu).
- Thời lượng theo `settings.sessionMinutes`.

Trạng thái buổi tập đang chạy lưu trong `sessionStorage` (khoá `virtuosolo.today`, chỉ của ngày hôm nay); mỗi bước mở trang tương ứng kèm `?buoi=<id bước>`, khi đó thanh "Đang trong buổi tập hôm nay" có nút "Xong bước này, về buổi tập" (ghi độ chính xác nếu bước là bài tập vừa chơi hôm nay). Số phút của buổi = số phút tập thêm trong ngày kể từ lúc bắt đầu. Màn "Hôm nay" (`/`) hiển thị buổi tập của ngày thành các bước; mỗi bước mở bài tập/bài học tương ứng rồi quay lại; giữa các khối có lời nhắc thả lỏng (vai, cổ, ngón cái hai tay). Kết thúc buổi: hỏi cảm nhận (khó · vừa · dễ) và ghi chú tuỳ chọn → ghi một mục `log`. Người học bỏ bước hay kết thúc sớm đều được, không trách.

Nhật ký hiển thị ở `/tien-do`: danh sách theo ngày (phút, các mục đã tập, độ chính xác, ghi chú) và đường xu hướng độ chính xác theo từng bài tập (SVG tự vẽ, token màu).

### 9.5 Việc tồn từ v0.1 làm kèm

- Bản đồ cần đàn ở màn 390 px: vùng chạm ngón 2 và 3 không còn chồng nhau (mỗi vùng ≥ 44 px theo chiều chạm, hoặc tách theo chiều còn lại).
- Chặng 3, 4 bỏ nhãn "sắp ra mắt"; thêm đề mục Chặng 5 ("Mở rộng": âm giai và hợp âm rải, kho bài mở rộng) "sắp ra mắt".

### 9.6 Kiểm thử v0.2

- Unit: `toAbc`, `timeline`, `scoring`, `buildSession`, migrate V1→V2, nhập V1/V2, hợp lệ nội dung bài tập và bài học Chặng 3–4.
- E2E (micro giả 440 Hz): chạy bài dây La buông ở "Tự nghe" → trong lúc chơi không có chỉ báo đúng/sai → báo cáo mọi nốt "chuẩn"; một bài có nốt khác La → báo "sai nốt" cho các nốt đó; chế độ "Nghe" không xin quyền micro; kết quả còn sau khi tải lại; buổi tập hôm nay chạy hết một lượt và sinh một mục nhật ký; dữ liệu V1 trong localStorage được nâng cấp không mất.

## 10. v0.3.0 — thiết kế chi tiết

### 10.1 Gương camera (`src/features/mirror/`, `/cong-cu/guong`)

Lấp khoảng trống #2 (không ai nhìn hộ). **Không có AI chấm tư thế** — công cụ chỉ giúp người học tự nhìn.

- `getUserMedia({ video: { facingMode: 'user' } })`; hình hiển thị **lật gương** (như soi gương thật); nút đổi camera nếu có nhiều hơn một. Hình ảnh không bao giờ rời máy — nói rõ ở màn xin quyền. Dừng mọi track khi rời màn hình hoặc tab ẩn. Đủ các trạng thái quyền như micro (§3).
- **Đường gióng** (lớp SVG phủ trên video, token màu, nét đủ tương phản trên mọi nền): mỗi đường kéo được và xoay được bằng chạm/chuột **và** bàn phím (mũi tên dịch, Shift+mũi tên xoay), có nút đặt lại. Các bộ có sẵn:
  - *Chính diện*: trục dọc giữa người + đường ngang vai (hai vai ngang nhau, không nhún).
  - *Nhìn nghiêng*: đường ngang để so độ ngang của đàn + trục dọc lưng–cổ.
  - *Vĩ thẳng*: một đường người học tự đặt trùng với ngựa đàn; khi kéo, vĩ phải luôn song song đường này.
  - *Tự do*: hai đường tuỳ ý.
- Mã thuần cho hình học đường gióng (dịch, xoay, giới hạn trong khung, lật gương toạ độ) đặt ở `src/music/` hoặc một thư mục thuần mới `src/geometry/`, có unit test.
- Bài học nhúng gương qua `ToolId` mới `'mirror'` với `preset.guide`; thêm vào bài 1.2, 1.4, 2.1, 2.3 (thay lời khuyên "gương đứng nghiêng"), 3.1.

### 10.2 Tự quay và xem lại

- `MediaRecorder` trên stream camera + micro (micro vẫn tắt ba bộ lọc như §3). Micro được mở **trước** khi đếm ngược (pha `starting`, để hộp xin quyền hiện khi người học còn ở máy) và đóng ngay khi quay xong, huỷ, rời tab hay rời trang — mọi `await` có thẻ thế hệ nên micro xin trễ cũng bị trả ngay. Chọn `mimeType` theo `isTypeSupported` (webm/vp9, webm/vp8, mp4); không hỗ trợ → trạng thái giải thích, gương vẫn dùng được.
- Hẹn giờ trước khi quay 3/5/10 giây (để kịp cầm đàn), đếm ngược lớn đọc được từ 2 m; đoạn quay tối đa 60 giây, tự dừng; nút dừng lớn.
- **Đoạn quay chỉ nằm trong bộ nhớ** (Blob URL), mất khi rời trang; không lưu localStorage/IndexedDB, không tải lên đâu. Có nút "Tải về máy" và "Xoá". Giữ tối đa 3 đoạn gần nhất, thu hồi URL khi xoá/rời trang.
- **Xem lại bên cạnh checklist**: phát lại (lật gương giống lúc quay, tốc độ 0.5×/1×, lặp, tua từng 5 giây) đặt cạnh `selfCheck` của bài đang học (trên điện thoại: video trên, checklist dưới). Khi mở từ công cụ độc lập thì chọn bài để lấy checklist. Đánh dấu checklist ở đây ghi vào tiến độ như trong bài.
- Thời gian ở màn gương được tính vào thời gian tập như các công cụ khác.

### 10.3 Tiếng Anh

- `src/i18n/en.ts` cùng kiểu với `vi.ts` (thiếu khoá = lỗi biên dịch). Giáo trình và bài tập có bản tiếng Anh song song (`src/content/violin/en/`); test bắt buộc **khớp cấu trúc**: cùng id bài, cùng số và loại block, cùng id `selfCheck`, cùng tham chiếu sơ đồ/công cụ/bài tập. Dữ liệu nốt nhạc dùng chung, chỉ dịch chữ.
- Sơ đồ SVG lấy nhãn từ từ điển (không còn chữ Việt cứng trong component).
- Tên nốt: tiếng Việt giữ "La (A)", tiếng Anh dùng chữ cái. Thuật ngữ tiếng Anh theo cách gọi chuẩn của giới violin (down-bow, frog, first position, low 2…).
- `settings.lang: 'vi' | 'en'`; lần đầu mở: `vi` nếu ngôn ngữ trình duyệt bắt đầu bằng `vi`, ngược lại `en`. Đổi trong Cài đặt, áp dụng ngay, cập nhật `<html lang>` và `<title>`. Đường dẫn giữ nguyên (không dịch URL).
- Bản tiếng Anh là bản dịch đầy đủ, giọng người thầy kiên nhẫn, không dịch máy từng chữ.
- Triển khai: `t` (`src/i18n/index.ts`) là proxy tới từ điển của ngôn ngữ hiện tại; tiếng Anh (từ điển + giáo trình + tên bài tập) là các chunk riêng nạp bằng `import()` (và lúc khởi động theo ngôn ngữ đã chọn); tiếng Việt cũng là chunk riêng, nên không bản nào kéo theo bản kia và `pnpm check:size` (CI) kiểm tra ngân sách 200 kB gzip cho từng ngôn ngữ. Nạp lỗi thì quay về tiếng Việt. Đổi ngôn ngữ nạp gói mới rồi dựng lại cả cây React. Tên nốt dùng `pitchClassName` / `noteName` / `stringName` (Do-Re-Mi ở `vi`, chữ cái ở `en`). Mã thuần (`music/`, `audio/`) không còn chuỗi hiển thị (`NoteInfo.solfege`, mô tả mẫu ngón và ghi chú nhịp metronome chuyển vào từ điển).

### 10.4 Chặng 5 và kho giai điệu

- `Exercise.kind` thêm `'arpeggio'`. Bài tập mới: hợp âm rải La/Rê/Đô trưởng một quãng tám, Sol trưởng hai quãng tám; âm giai Đô trưởng; các biến thể luyến 2/luyến 4 cho âm giai (sinh bằng hàm thuần từ âm giai gốc, có test).
- `buildSession`: từ Chặng 5, khối Kỹ thuật xoay vòng âm giai/hợp âm rải theo ngày (mỗi ngày một giọng).
- Âm giai La và Rê trưởng có thêm bản nốt đen (`scale-a-major-1oct-quarters`, `scale-d-major-1oct-quarters`); biến thể luyến của chúng sinh từ bản nốt đen để luyến 4 không dài quá 4 phách một đường vĩ.
- Biến thể luyến: hàm thuần `slurVariant(exercise, 2 | 4, meta)` (`src/music/exercise.ts`) gom nốt liền nhau thành dấu luyến, mỗi nhóm một đường vĩ, dấu lặng cắt nhóm. `buildSession` từ Chặng 5: giọng của ngày = `[A, D, G, C][ngày mod 4]` (chỉ tính các giọng đã có bài tập được giới thiệu), khối Kỹ thuật = hợp âm rải + một âm giai của giọng đó (luân phiên bản gốc / luyến 2 / luyến 4).
- Thư viện `/luyen-tap` lọc được theo loại (dây buông, mẫu ngón, âm giai, hợp âm rải, giai điệu).
- Giai điệu mới theo "Kho giai điệu" §5, gắn vào chặng phù hợp với mẫu ngón mà bài dùng.

### 10.5 Bù trễ micro

`settings.latencyOffsetMs` ∈ [−100, 300], mặc định 0, cộng vào độ trễ ở §9.2. Trong Cài đặt → Âm thanh và cao độ: thanh trượt kèm giải thích khi nào cần chỉnh ("đàn đúng mà máy báo chưa nghe thấy/sai nốt ở đầu mỗi nốt → tăng dần"). Chưa làm hiệu chỉnh tự động.

### 10.6 ProgressV3

`version: 3`; `settings.lang: 'vi' | 'en'`; thêm `settings.latencyOffsetMs` và `settings.startStage` (§10.7). `migrate` V1/V2 → V3 không mất dữ liệu (lang giữ `vi` cho người dùng cũ); nhập chấp nhận V1–V3.

### 10.7 Việc tồn làm kèm

- Người dùng bật `unlockAll` mà chưa hoàn thành bài nào: màn "Hôm nay" hỏi một lần "Bạn đang ở chặng nào?" và dựng buổi tập theo chặng đã chọn. Lưu trong `settings.startStage` (`0`–`5`, `null` = chưa hỏi), đổi lại được ở Cài đặt hoặc nút "Đổi chặng" trên màn Hôm nay; bài đang dở = bài chưa hoàn thành đầu tiên **tại hoặc sau** chặng đó (cho cả `buildSession` và thẻ "Tiếp tục học"), kể cả khi đã hoàn thành vài bài.

### 10.8 Kiểm thử v0.3

- Unit: hình học đường gióng, sinh biến thể luyến, khớp cấu trúc vi/en, migrate → V3, `buildSession` từ Chặng 5, chọn `mimeType`.
- E2E (camera + micro giả của Chromium): gương hiện video đã lật; kéo đường gióng bằng bàn phím; quay 2 giây → phát lại được → đánh dấu checklist còn sau khi tải lại; rời trang thì track camera dừng; từ chối quyền camera hiện hướng dẫn; đổi sang tiếng Anh → điều hướng, một bài học và trình chơi hiển thị tiếng Anh, tải lại vẫn giữ; không có yêu cầu mạng ra ngoài.
- Không còn chuỗi tiếng Việt cứng ngoài `src/i18n/` và `src/content/` (test quét mã nguồn theo dấu tiếng Việt).

## 11. v0.5.0 — thiết kế chi tiết

"Thế 3" — thế tay thứ ba và đổi thế. Lấp khoảng trống #3 (lộ trình): sau Chặng 5 người học có đủ âm giai ở thế 1, bước tự nhiên tiếp theo là ra khỏi thế 1. **Chưa dạy rung ngón (vibrato)**: dễ gây căng cứng nếu tự học không có người xem, để cho bản sau.

### 11.1 Mô hình dữ liệu

- `ExerciseNote.position?: 1 | 3` (mặc định 1). `StageId` thêm `6`.
- `ExerciseNote.shift?: true` trên nốt **đến** của một lần đổi thế: bản nhạc vẽ một đường gạch nối từ nốt trước (ABC: chú thích ngón kèm dấu `-` nối, hoặc decoration tương đương abcjs hỗ trợ), và chữ "III" phía trên nốt đầu tiên ở thế 3, "I" khi trở về thế 1.
- Hàm thuần `fingerFor(midi, string, position)` (`src/music/`) trả về ngón (0–4) hoặc `null` nếu nốt không nằm trong tầm tay ở thế đó, theo mẫu khung tay "1-2 một cung, 2-3 một cung, 3-4 nửa cung" ở thế 3 (và các mẫu hiện có ở thế 1). Test: mọi nốt của mọi bài tập Chặng 6 có `finger`/`position` khớp `fingerFor` (bắt lỗi soạn ngón sai).
- Bảng cao độ thế 3 (khung "3 sát 4"), đối chiếu trong test:
  - dây G: 1 = C4, 2 = D4, 3 = E4, 4 = F4
  - dây D: 1 = G4, 2 = A4, 3 = B4, 4 = C5
  - dây A: 1 = D5, 2 = E5, 3 = F♯5, 4 = G5
  - dây E: 1 = A5, 2 = B5, 3 = C♯6, 4 = D6 (chỉ hiện trên bản đồ cần đàn, chưa dùng trong bài tập)
- ProgressV3 giữ nguyên `version`; `settings.startStage` chấp nhận `0`–`6`. Không cần migrate (giá trị cũ vẫn hợp lệ). Test: nhập dữ liệu có `startStage: 6` giữ nguyên; giá trị ngoài dải → `null`.

### 11.2 Bài tập Chặng 6 (id cố định)

| id | Nội dung | Kiểm tra bằng tai |
|---|---|---|
| `pos3-a-string` | Dây A thế 3: D5 E5 F♯5 G5 lên xuống, nốt trắng | E5 (ngón 2) = dây Mi buông; D5 (ngón 1) vang cùng dây Rê buông |
| `pos3-d-string` | Dây D thế 3: G4 A4 B4 C5 lên xuống, nốt trắng | A4 (ngón 2) = dây La buông; G4 vang cùng dây Sol buông |
| `shift-1-a` | Đổi thế trên ngón 1, dây A: B4 (thế 1) ↔ D5 (thế 3), nốt tròn rồi nốt trắng | D5 vang cùng dây Rê buông |
| `shift-2-a` | Đổi thế trên ngón 2, dây A: C♯5 (thế 1) ↔ E5 (thế 3) | E5 phải trùng dây Mi buông — chơi Mi bằng ngón 2 rồi dây Mi buông, lần lượt, để so hai âm |
| `scale-g-major-pos3` | Âm giai Sol trưởng một quãng tám **hoàn toàn ở thế 3**: G4–C5 trên dây D (ngón 1–4), D5–G5 trên dây A (ngón 1–4), lên và xuống | cùng mẫu ngón trên hai dây |
| `song-ode-g-pos3` | «Ode an die Freude» (dữ liệu nốt **dùng chung** với `song-ode-g`, đã có test đối chiếu) soạn ngón ở thế 3; D4 là dây Rê buông | — |

Tempo mặc định 50–60 BPM, `bpmMin` 40. Không thêm giai điệu mới nào (quy tắc "không chắc thì bỏ" ở §5 vẫn áp dụng).

### 11.3 Giáo trình Chặng 6 (vi + en, cùng cấu trúc)

- **6.1 Thế tay là gì; tìm thế 3** — thế tay = chỗ đặt cả khung bàn tay trên cần đàn; thế 3: ngón 1 đặt vào chỗ ngón 3 ở thế 1 (dây A: Rê). Cả bàn tay, ngón cái và cổ tay **cùng di chuyển** như một khối; ngón cái đi theo, không ở lại; ở thế 3 lòng bàn tay có thể chạm nhẹ vai đàn — đó là mốc, không phải chỗ tựa. Bài tập `pos3-a-string`, `pos3-d-string`. Sơ đồ: bản đồ cần đàn ở thế 3.
- **6.2 Đổi thế trên một ngón** — nhả lực bấm (ngón vẫn chạm dây), cánh tay đưa bàn tay đi, ngón trượt, đến nơi mới bấm lại; lúc đầu để nghe rõ tiếng trượt, sau đó trượt nhanh dần. Không nhún vai, không bóp cần khi trượt. Bài tập `shift-1-a`, `shift-2-a`. Cảnh báo: đổi thế chậm mà đúng trước, nhanh sau.
- **6.3 Âm giai Sol trưởng ở thế 3** — cùng một khung tay "3 sát 4" trên hai dây; đổi dây mà không đổi thế. Bài tập `scale-g-major-pos3`.
- **6.4 Giai điệu ở thế 3** — «Ode an die Freude» ở thế 3; so sánh cảm giác với bản thế 1 đã học ở 4.5. Bài tập `song-ode-g-pos3`.

Mỗi bài có `selfCheck`, `passCriteria` như các chặng trước (tiêu chí đạt dựa trên độ chính xác chấm cao độ ở chế độ "Tự nghe", như 3.1). Bỏ dòng "Chặng 6 sắp ra mắt"; chặng "sắp ra mắt" mới là Chặng 7 (rung ngón, thêm giọng).

### 11.4 Công cụ và buổi tập

- **Bản đồ cần đàn**: thêm chọn thế `1 | 3` (nút chọn, có nhãn chữ, không chỉ màu); ở thế 3 hiện bốn dây với các nốt trong bảng §11.1, vùng chạm ≥ 44 px như hiện có. Nhúng trong bài 6.1 với `preset.position = 3`.
- **`buildSession`** từ Chặng 6: khối Kỹ thuật = một bài đổi thế (`shift-1-a` / `shift-2-a` luân phiên theo ngày) + `scale-g-major-pos3`; khối Bài = `song-ode-g-pos3` khi đã mở 6.4. Các chặng trước không đổi. Test như `session.stage5.test.ts`.
- Câu hỏi "Bạn đang ở chặng nào?" và chọn chặng ở Cài đặt có thêm Chặng 6.
- Trình chơi bài tập: hiện "III"/"I" và gạch nối đổi thế trên bản nhạc (theo §11.1); chấm cao độ không đổi (tiếng trượt giữa hai nốt nằm ngoài cửa sổ chấm của nốt).

### 11.5 Kiểm thử v0.5

- Unit: `fingerFor` (bảng §11.1, nốt ngoài tầm → `null`); mọi bài tập Chặng 6 khớp `fingerFor`; `song-ode-g-pos3` có cùng cao độ/trường độ với `song-ode-g`; khớp cấu trúc vi/en của Chặng 6; `startStage: 6`; `buildSession` từ Chặng 6; ABC sinh ra có "III" và dấu đổi thế.
- E2E: mở bài 6.1 → bản đồ cần đàn ở thế 3 hiện đúng nốt dây A (Re/D, Mi/E, Fa♯/F♯, Sol/G); trình chơi `shift-2-a` hiện bản nhạc có "III"; chọn Chặng 6 ở câu hỏi chặng → buổi tập hôm nay có bài đổi thế; tiếng Anh hiển thị đủ.
- Nội dung sư phạm của Chặng 6 cần một người dạy violin đọc lại trước khi phát hành nếu có thể; nếu không, ghi rõ trong ghi chú phát hành.

## 12. v0.6.0 — thiết kế chi tiết

"Rung ngón" — Chặng 7. Rung ngón là kỹ thuật dễ gây căng cứng nhất khi tự học, nên chặng này đi rất chậm: mỗi bài một động tác, giới hạn thời gian tập, nhắc nghỉ, và có công cụ đo để người học tự thấy mình rung đều hay chưa thay vì đoán. Điều kiện trước: đã qua Chặng 6 (thế 3), vì ở thế 3 gốc bàn tay chạm nhẹ vai đàn, cho một điểm tựa dễ cảm nhận.

Lựa chọn sư phạm (ghi rõ để người dạy violin duyệt): dạy **rung từ cổ tay/bàn tay**; nhắc rằng có kiểu rung từ cánh tay, nhưng không dạy song song. Rung đi **từ cao độ đúng lùi về phía cuộn xoắn (thấp hơn) rồi trở về**, không vượt lên trên cao độ. Đầu ngón không trượt trên dây: chỉ bụng ngón lăn, khớp đầu ngón phải mềm. Ngón cái thả lỏng, không bóp cần.

### 12.1 Mô hình dữ liệu

- `StageId` thêm `7`; `settings.startStage` chấp nhận `0`–`7` (giá trị ngoài dải → `null`, không cần migrate).
- `Exercise.vibrato?: true` — bài tập có rung ngón: trình chơi chấm cao độ theo §12.4 và hiện ký hiệu "vib." phía trên các nốt dài (≥ 2 phách).
- Chặng "sắp ra mắt" chuyển thành Chặng 8 ("Thêm giọng và giai điệu").
- `ToolId` thêm `'vibrato'`; block `tool` có `preset.pulses?: 2 | 3 | 4` (số nhịp rung mỗi phách) cùng `preset.bpm`.
- Sơ đồ mới `vibrato-motion` (§12.6).

### 12.2 Phân tích rung ngón (`src/audio/pitch/vibrato.ts`, thuần, có unit test)

Đầu vào: dãy khung `{ t (giây), cents }` — cent lệch so với nốt gần nhất (hoặc nốt mục tiêu nếu có), **không làm trơn** (tracker riêng với `medianSize: 1`, vì bộ lọc trung vị 5 khung làm dẹt dao động 5–7 Hz). Cửa sổ trượt 3 giây; bỏ khung không có tiếng; cần ≥ 1,5 giây có tiếng mới trả kết quả.

Đầu ra `VibratoStats`:
- `rateHz`: tần số rung — đếm số lần dãy cent đã trừ xu hướng (trung bình trượt ~0,4 s) cắt qua 0, chia đôi theo thời gian; chỉ nhận dao động 1,5–9 Hz.
- `widthCents`: độ rộng đỉnh-đến-đáy, trung vị qua các chu kỳ.
- `topCents`: mức đỉnh (phân vị 85) và `centerCents`: trung vị — so với nốt.
- `regularity`: hệ số biến thiên của độ dài các nửa chu kỳ; "đều" khi ≤ 0,25.
- `null` khi không phát hiện dao động (độ rộng < 8 cent hoặc không đủ chu kỳ) — nghĩa là "chưa thấy rung", không phải lỗi.

Mốc tham khảo hiển thị cho người học: người mới 4–6 Hz, thành thạo 5–7 Hz; độ rộng 15–40 cent (hẹp hơn 10: gần như chưa rung; rộng hơn 50: quá rộng, nghe như lạc giọng). Test bằng tín hiệu tổng hợp: sin 5 Hz ±15 cent → rate ≈ 5 ± 0,3, width ≈ 30 ± 4; nốt đứng yên ±2 cent nhiễu → `null`; rung không đều → `regularity` > 0,25; dao động 2 Hz (chế độ theo nhịp) vẫn đo được trong cửa sổ 3 giây.

### 12.3 Máy đo rung ngón (`src/features/vibrato/`, `/cong-cu/rung-ngon`)

- Một mặt đàn (InstrumentFaceplate) với đồ thị cao độ 4 giây gần nhất: trục ngang thời gian, trục dọc cent (−60…+30), đường ngang đậm ở cao độ đúng của nốt đang chơi, dải nhạt cho vùng rung "tốt" (từ 0 xuống −40). Tên nốt hiện ở góc. Vẽ bằng canvas hoặc SVG, 60 khung/giây, không giật layout.
- Ba số đọc to, dễ nhìn: **Tần số** (Hz), **Độ rộng** (cent), **Độ đều** (chữ: "đều" / "chưa đều"); mỗi số có một câu gợi ý ngắn theo ngưỡng §12.2 (ví dụ "Hơi nhanh, thả lỏng cổ tay"). Không dùng màu làm tín hiệu duy nhất.
- **Chế độ theo nhịp**: chọn BPM (40–100) và số nhịp rung mỗi phách (2/3/4); máy đếm nhịp tích hợp phát tiếng (dùng lại engine metronome); hiện tần số mong muốn = BPM × số nhịp / 60 và "khớp" khi |đo − mong muốn| ≤ 0,4 Hz.
- Nhắc nghỉ: sau 5 phút micro mở liên tục, hiện lời nhắc nhẹ "Nghỉ tay một phút" (không chặn).
- Micro theo quy ước chung (tắt xử lý echo/noise/AGC; dừng mọi track khi rời trang hoặc tab ẩn). Nhúng được trong bài với `preset.bpm`, `preset.pulses`. Thêm vào trang Công cụ và thanh điều hướng công cụ như các công cụ khác, có biểu tượng riêng.

### 12.4 Chấm cao độ khi có rung ngón

`scoreNote` nhận thêm `opts.vibrato?: boolean` (bật cho bài có `Exercise.vibrato`). Khi bật và dao động của các khung trong cửa sổ nốt có phân vị 90 − phân vị 10 ≥ 12 cent, cao độ của nốt = **phân vị 85** của cent (đỉnh rung, vì rung đi xuống từ cao độ đúng); nếu không thấy dao động thì dùng trung vị như cũ. Không đổi gì với các bài không có cờ `vibrato`. Test: nốt rung đúng (đỉnh 0, đáy −30) → "đúng"; cùng nốt nhưng đỉnh +20 → "lệch cao"; nốt không rung trong bài có cờ → chấm như cũ. Đây là lựa chọn cần người dạy violin xác nhận (có trường phái rung quanh tâm cao độ); ghi trong ghi chú phát hành.

### 12.5 Bài tập Chặng 7 (id cố định, `vibrato: true`)

| id | Nội dung | Ghi chú |
|---|---|---|
| `vib-pulse-e5` | Mi5 (dây A, ngón 2, thế 3), nốt tròn lặp 8 ô nhịp, 4/4, 60 BPM (40–80) | Dùng với chế độ theo nhịp; Mi5 trùng dây Mi buông để kiểm tra đỉnh rung |
| `vib-long-a-pos3` | Dây A thế 3: Rê5 Mi5 Fa♯5 Sol5 rồi xuống, nốt tròn, ngón 1–4 | Ngón 4 rung hẹp hơn là bình thường |
| `vib-long-d-pos3` | Dây D thế 3: Sol4 La4 Si4 rồi xuống, nốt tròn, ngón 1–3 | |
| `vib-long-a-pos1` | Dây A thế 1: Si4 Đô♯5 Rê5 rồi xuống, nốt tròn, ngón 1–3 | Thế 1 khó hơn vì bàn tay không tựa vai đàn |
| `song-ode-g-pos3-vib` | «Ode an die Freude», dữ liệu nốt và ngón **dùng chung** với `song-ode-g-pos3`; chỉ thêm cờ `vibrato` | Rung trên các nốt dài cuối câu |

Mọi nốt khớp `fingerFor` (test như Chặng 6). Không thêm giai điệu mới.

### 12.6 Giáo trình Chặng 7 (vi + en, cùng cấu trúc)

Mỗi bài có cảnh báo chung: tập rung ngón **tối đa 5 phút mỗi lượt** trong tuần đầu; dừng ngay nếu đau hoặc mỏi ở cổ tay, ngón cái, cẳng tay; nếu vai hoặc hàm căng lên thì dừng, thả lỏng, rồi làm chậm lại.

- **7.1 Rung ngón là gì; động tác không có đàn** — rung ngón là cao độ dao động nhẹ và đều (lùi xuống thấp một chút rồi về), làm tiếng đàn ấm và sống; người mới thường 4–6 lần mỗi giây. Động tác không đàn: tay trái giơ như cầm cần đàn, cổ tay thả lỏng, bàn tay đưa tới đưa lui từ cổ tay như vẫy nhẹ "tạm biệt" theo hướng dọc cần đàn; đặt đầu ngón 2 lên cẳng tay phải (thay cho dây) và để bụng ngón lăn tới lui, khớp đầu ngón mềm. Sơ đồ `vibrato-motion`. Gương camera (`guide: 'side'`) để xem cổ tay không gập cứng.
- **7.2 Động tác trên đàn, chưa kéo vĩ** — thế 3 trên dây A, gốc bàn tay chạm nhẹ vai đàn. (1) "Lau dây": ngón 2 chạm nhẹ, không bấm, cả bàn tay trượt tới lui vài cm như lau dây; (2) bấm ngón 2 (Mi5), bụng ngón lăn về phía cuộn xoắn rồi về, đầu ngón không trượt; (3) đếm chậm: mỗi tiếng đếm một lần lăn. Ngón cái không bóp. Gương camera.
- **7.3 Nhịp rung đều theo metronome** — kéo vĩ nốt tròn trên Mi5 (`vib-pulse-e5`): 60 BPM với 2, rồi 3, rồi 4 nhịp rung mỗi phách; khi 4 nhịp ở 60 đã đều, tăng lên 72 rồi 80. Nhúng Máy đo rung ngón ở chế độ theo nhịp (`preset.bpm: 60, pulses: 2`). Kiểm tra đỉnh rung bằng dây Mi buông. Tiêu chí đạt: 4 nhịp mỗi phách ở 60 BPM "khớp" và "đều" trong 4 phách liền, độ rộng 15–40 cent.
- **7.4 Rung liên tục; các ngón khác và thế 1** — bỏ đếm, để rung liên tục 4,5–6 Hz; lần lượt ngón 1, 2, 3 (rồi 4, hẹp hơn) ở thế 3 trên dây A và dây D (`vib-long-a-pos3`, `vib-long-d-pos3`); rồi thế 1 (`vib-long-a-pos1`), nơi bàn tay không có vai đàn làm mốc. Nhúng Máy đo rung ngón (chế độ tự do). Nốt bắt đầu không rung rồi mới rung là bình thường lúc đầu.
- **7.5 Rung ngón trong giai điệu** — «Ode an die Freude» ở thế 3 (`song-ode-g-pos3-vib`): rung trên nốt dài cuối câu, nốt ngắn để thẳng; nghe lại bản tự quay. Tiêu chí: chấm cao độ ở chế độ "Tự nghe" như các chặng trước (với cách chấm §12.4) và tự đánh giá rung đều trên các nốt dài.

Sơ đồ `vibrato-motion` (SVG tự vẽ, dạng giản đồ): trên là đầu ngón nhìn nghiêng trên dây ở hai vị trí (đứng thẳng / bụng ngón lăn về phía cuộn xoắn) với mũi tên hai chiều; dưới là đồ thị cao độ theo thời gian: đường ngang "cao độ đúng", đường rung đi xuống dưới rồi trở về, ghi chú "một chu kỳ" và "độ rộng". Không vẽ bàn tay chi tiết.

### 12.7 Buổi tập và các chỗ khác

- `buildSession` từ Chặng 7: khối Kỹ thuật = `vib-pulse-e5` (khi chưa qua 7.3) hoặc luân phiên `vib-long-a-pos3` / `vib-long-a-pos1` theo ngày, **thời lượng khối rung ngón ≤ 5 phút**; khối Bài = `song-ode-g-pos3-vib` khi đã mở 7.5. Chặng trước không đổi.
- Câu hỏi chặng và Cài đặt có Chặng 7. Bản đồ giáo trình và trang Tiến độ hiện Chặng 7 và Chặng 8 "sắp ra mắt".

### 12.8 Kiểm thử v0.6

- Unit: `vibrato.ts` (tín hiệu tổng hợp §12.2); `scoreNote` với `opts.vibrato` (§12.4); mọi bài Chặng 7 khớp `fingerFor`; `song-ode-g-pos3-vib` cùng nốt với `song-ode-g-pos3`; cấu trúc vi/en Chặng 7; `startStage: 7`; `buildSession` từ Chặng 7 (khối rung ngón ≤ 5 phút); nội dung hợp lệ (công cụ `vibrato`, sơ đồ `vibrato-motion` tồn tại).
- E2E (micro giả): mở `/cong-cu/rung-ngon` với tín hiệu giả là sin có dao động tần số ~5 Hz ±15 cent quanh A4 → hiện tần số trong 4–6 Hz và độ rộng 20–40 cent; tín hiệu đứng yên → "chưa thấy rung"; chế độ theo nhịp hiện tần số mong muốn đúng; rời trang → track micro dừng. Bài 7.3 nhúng máy đo; tiếng Anh đủ; `diagram-text-fit` có bài 7.1.
- Nội dung sư phạm Chặng 7 chưa được người dạy violin đọc; ghi rõ trong ghi chú phát hành.

## 13. v0.7.0 — thiết kế chi tiết

"Ôn tập" — làm buổi tập hằng ngày tốt hơn cho bảy chặng đã có, **không thêm nội dung dạy mới** (nội dung hiện có còn chờ người dạy violin đọc). Ba phần: ôn theo lịch giãn cách, nốt hay lệch qua nhiều lượt, so sánh hai đoạn tự quay.

### 13.1 Dữ liệu (ProgressV3, thêm trường tuỳ chọn, không đổi `version`)

Mỗi mục `exercises[id]` có thêm (đều tuỳ chọn; dữ liệu cũ thiếu thì coi như chưa có):

```ts
review?: { box: 1 | 2 | 3 | 4 | 5; due: string /* YYYY-MM-DD */ };
/** Độ lệch cao độ gộp qua nhiều lượt, theo khoá "midi:dây:ngón" như `tendency` */
tendencyAvg?: Record<string, { mean: number /* cent, có dấu */; n: number /* số lượt góp vào, tối đa 99 */ }>;
```

- Nhập dữ liệu: chuẩn hoá như các trường khác (box ngoài 1–5 → bỏ `review`; `due` sai định dạng → bỏ; `mean` kẹp ±100, `n` kẹp 1–99; khoá lạ bỏ, cao độ trong khoá chỉ nhận 55–100 (G3…E7) — áp dụng cho cả `tendency`; `review.due` quá hôm nay + 32 ngày thì kéo về hôm nay + 32 ngày). Xuất/nhập/xoá như cũ. Test cho dữ liệu cũ (không có hai trường) và dữ liệu hỏng.
- `recordRun` cập nhật cả hai trường (hàm thuần trong `src/store/`, có test).

### 13.2 Lịch ôn giãn cách (hàm thuần, có test)

- Sau mỗi lượt chơi một bài tập (`recordRun`), với `accuracy` của lượt đó: ≥ 0,85 → `box` + 1 (tối đa 5); < 0,6 → `box` = 1; còn lại giữ nguyên. Lượt đầu tiên: `box` = 1 nếu < 0,85, ngược lại 2. `due` = ngày chơi + khoảng cách theo hộp: 1, 2, 4, 8, 16 ngày (hộp 1…5).
- Chơi lại nhiều lần trong cùng một ngày: chỉ lượt **đầu tiên trong ngày** làm đổi hộp (tránh "cày" lên hộp 5 trong một buổi); các lượt sau vẫn ghi lịch sử như cũ.
- `pickReview(progress, date)`: trong các bài tập **đã chơi ít nhất một lần** và thuộc bài học **trước bài đang học** (không lấy bài của bài đang học), chọn bài có `due` ≤ hôm nay, không phải bài rung ngón, ưu tiên quá hạn lâu nhất, rồi `box` thấp, rồi tất định theo ngày. Không có bài đến hạn → không có bước ôn.
- **Dữ liệu cũ chưa có `review`**: suy ra lúc đọc (không phải di trú phá dữ liệu) từ lượt gần nhất — `last.accuracy` ≥ 0,85 → hộp 2, ngược lại hộp 1; `due` = `last.date` + khoảng cách của hộp đó. Thư viện ("Đến hạn ôn") và `pickReview` đều dùng lịch suy ra này; lượt chơi kế tiếp tính hộp mới từ nó và ghi `review` vào dữ liệu.

### 13.3 Bước ôn trong buổi tập hằng ngày

- Chỉ từ khi đang học Chặng 4 trở đi (có bài tập cũ để ôn). `buildSession` thêm **một** bước `review` (kiểu bài tập) do `pickReview` chọn, thời lượng ~15 % buổi (tối thiểu 2 phút), lấy bớt từ khối Bài; đặt **sau Kỹ thuật, trước Bài**. Bài ôn được chọn **sau** khi đã chọn bài của khối Bài và không trùng bài đó hay giai điệu cùng họ (`song-ode-g`, `song-ode-g-pos3`, `song-ode-g-pos3-vib`), cũng không trùng bài Khởi động/Kỹ thuật. Tổng số phút của buổi không đổi so với buổi không có ôn (kể cả bài 7.1/7.2, khối Bài ≤ 5 phút); không lấy đủ ≥ 2 phút từ khối Bài thì hôm đó bỏ bước ôn. Không có bài đến hạn → buổi tập như cũ.
- Từ Chặng 7: bước ôn **không bao giờ là bài rung ngón** (khối rung ngón vẫn ≤ 5 phút như §12.7).
- Thẻ bước ghi "Ôn" và hộp hiện tại dưới dạng chữ (vd "Ôn · lần 3"), không chỉ bằng màu. Test: chặng 3 không có bước ôn; chặng 5 có bài đến hạn → có đúng một bước ôn; không bài nào đến hạn → không có; tổng phút không đổi; tất định theo ngày.
- Thư viện bài tập hiện nhãn "Đến hạn ôn" cho bài có `due` ≤ hôm nay.

### 13.4 Nốt hay lệch

- `tendencyAvg` cập nhật sau mỗi lượt bằng trung bình trượt mũ (α = 0,3; lượt đầu = giá trị lượt đó), chỉ với các nốt được chấm "chuẩn/gần/lệch" (bỏ "sai nốt" và "bỏ lỡ" như `tendency` hiện có).
- Hiển thị (thẻ bài tập trong thư viện / trang Tiến độ, và cuối báo cáo sau lượt chơi): tối đa 3 nốt có |mean| ≥ 8 cent và n ≥ 3, xếp theo |mean| giảm dần: tên nốt, dây, ngón, "thường cao x cent" / "thường thấp x cent" (mũi tên **và** chữ), kèm gợi ý cố định: cao → "dời ngón một chút về phía cuộn xoắn"; thấp → "dời ngón một chút về phía ngựa đàn". Nốt dây buông (ngón 0) không gợi ý dời ngón mà gợi ý "kiểm tra lên dây". Chưa đủ dữ liệu → câu "Chơi thêm vài lượt để thấy nốt nào hay lệch".
- Nút "Luyện nốt này" mở Âm nền (`/cong-cu/drone?not=<midi>`) đã chọn đúng nốt; Drone đọc tham số `not` (midi hợp lệ trong tầm đàn, sai thì bỏ qua). Gợi ý chơi nốt đó dài cùng âm nền cho đến khi hết "đập" (tiếng rung phách).

### 13.5 So sánh hai đoạn tự quay (Gương)

- Khi có ≥ 2 đoạn quay trong bộ nhớ, nút "So sánh" cho chọn hai đoạn; phát **song song** (≥ 1024 px: cạnh nhau; nhỏ hơn: trên/dưới), một nút phát/dừng chung, cùng tốc độ (0.5×/1×), cùng tua 5 giây, đồng bộ thời điểm (đoạn ngắn hơn dừng ở cuối). Mỗi khung ghi giờ quay ("Đoạn 1 · 14:32"); số đoạn đánh 1…n theo thứ tự quay. Mở so sánh thì trình phát đơn được gỡ (không có hai nguồn tiếng); còn < 2 đoạn thì tắt chế độ so sánh; Phát sau khi dừng giữa chừng tiếp tục từ thời điểm chung (đoạn đã hết giữ ở cuối).
- Âm thanh: chỉ phát tiếng của một đoạn tại một lúc (chọn đoạn nghe), đoạn kia tắt tiếng.
- Vẫn tuân thủ quy ước: chỉ trong bộ nhớ (Blob URL), mất khi rời trang, thu hồi URL khi xoá/rời trang, tối đa 3 đoạn. Ghi rõ dưới nút: "Đoạn quay chỉ nằm trên máy, mất khi rời trang."

### 13.6 Việc nhỏ làm kèm

- Tiêu đề tab đổi theo ngôn ngữ ngay khi đổi ngôn ngữ (hiện chỉ đổi ở lần chuyển trang sau).

### 13.7 Kiểm thử v0.7

- Unit: lịch hộp (§13.2, cả quy tắc "lượt đầu trong ngày"), `pickReview`, `buildSession` có/không bước ôn (§13.3), `tendencyAvg` (EMA, lọc loại chấm, ngưỡng hiển thị), chuẩn hoá nhập cho hai trường mới, tham số `not` của Drone.
- E2E: dữ liệu giả có một bài Chặng 3 đến hạn khi đang học Chặng 5 → buổi tập hôm nay có bước "Ôn"; báo cáo/thư viện hiện "thường thấp … về phía ngựa đàn" với dữ liệu giả; "Luyện nốt này" mở Âm nền đúng nốt; Gương với hai đoạn quay giả (camera giả) → chế độ so sánh phát cả hai; đổi ngôn ngữ → tiêu đề tab đổi ngay. axe không báo lỗi mới trên các màn đã đổi (vi và en).

## 14. v0.8.0 — thiết kế chi tiết

"Tập ở giá nhạc" — khi đàn đã đặt trên vai và tay phải đang cầm vĩ, mỗi lần chạm màn hình là một lần phá tư thế. Bản này làm cho việc tập với trình chơi bài tập ít phải chạm tay hơn, cho tập riêng đoạn khó, và gỡ vài rào cản cho người mới. **Không thêm kỹ thuật dạy mới**; phần "Các bước nhanh" chỉ tóm tắt đúng những gì bài đã viết.

### 14.1 Chờ trước khi bắt đầu và phím tắt (trình chơi bài tập)

- Cài đặt `settings.startDelaySec: 0 | 3 | 5 | 10` (mặc định 0, ProgressV3 thêm trường tuỳ chọn, chuẩn hoá khi nhập). Khi > 0: bấm Bắt đầu → đếm ngược lớn (đọc được từ 2 m, như Gương) → rồi mới đếm vào và chơi. Có thể đổi nhanh ngay trên trình chơi (Segmented 0/3/5/10 s), lưu vào cài đặt.
- Phím tắt khi trình chơi đang trên màn hình và tiêu điểm không nằm trong ô nhập chữ: **Space** = bắt đầu/dừng; **Enter** = chơi lại lượt vừa rồi; **PageDown / ArrowRight** = bắt đầu (đa số bàn đạp lật trang gửi các phím này); **PageUp / ArrowLeft** = dừng. Mỗi phím có ghi chú trong một dòng "Phím tắt" gọn dưới nút; không chặn phím khi người dùng đang ở ô nhập hay hộp thoại. Không thêm phím tắt mới cho các công cụ khác ngoài những gì đã có (metronome đã có Space).
- Trạng thái đếm ngược đọc qua vùng `polite` (như v0.6.1), không ngắt lời.

### 14.2 Lặp một đoạn (trình chơi bài tập)

- Chọn đoạn: dưới bản nhạc có thanh chọn "Từ ô … đến ô …" (hai bộ chọn số, mặc định cả bài) và nút "Lặp đoạn này". Khi lặp: chỉ chơi các nốt trong các ô đã chọn, đếm vào một ô trước mỗi vòng, lặp đến khi bấm dừng (hoặc Space). Con trỏ bản nhạc chỉ chạy trong đoạn; phần ngoài đoạn mờ đi.
- Tempo riêng cho chế độ lặp (mặc định 80 % tempo hiện tại, làm tròn, không dưới `bpmMin`).
- Chấm điểm vẫn chạy cho từng vòng; báo cáo sau mỗi vòng ngắn gọn (độ chính xác của đoạn, nốt hay lệch trong đoạn). **Vòng lặp không ghi vào `exercises[id]` như một lượt đầy đủ** (không đổi `best`, `history`, lịch ôn §13.2), nhưng vẫn góp vào `tendencyAvg` của các nốt trong đoạn và vào thời gian tập.
- Báo cáo sau lượt đầy đủ: câu gợi ý ô nhịp yếu nhất (đã có, `report.ts`) thêm nút **"Luyện ô này"**: đặt đoạn = ô đó (± không thêm), tempo chậm hơn như gợi ý, bật âm nền ở nốt chủ âm của bài (dùng `tonicMidi`) nếu người dùng chọn, và bắt đầu lặp (theo `startDelaySec`).
- Hàm thuần: cắt `ExerciseNote[]` theo khoảng ô nhịp (dựa trên `barIndexOfNotes`), có test (nốt nối qua vạch nhịp thuộc ô bắt đầu; dấu lặng; ô ngoài khoảng → lỗi rõ ràng).

### 14.3 "Cent" là gì

- Một câu giải thích ngắn, cùng nội dung ở ba chỗ: bài 0.3 (khối `tip`), Tuner (dòng phụ cạnh số cent, chỉ hiện khi chưa tắt) và Cài đặt (cạnh ngưỡng "chuẩn/gần"): "Cent là đơn vị đo độ lệch cao độ: 100 cent = nửa cung (khoảng cách giữa hai phím đàn piano liền nhau). Lệch dưới 10 cent khó nghe ra." (vi + en).

### 14.4 Các bước nhanh khi đang cầm đàn (Chặng 0–2)

- `Lesson.quickSteps?: string[]` (3–5 bước, mỗi bước ≤ 90 ký tự). Thêm cho các bài có thao tác cầm đàn/vĩ ở Chặng 0–2 (0.2, 0.3, 1.2, 1.3, 1.4, 2.1–2.x). Mỗi bước **chỉ tóm tắt một bước đã có trong bài**, không thêm kỹ thuật mới; vi và en cùng số bước.
- Hiển thị: một hộp "Các bước nhanh" chữ lớn ở đầu bài (sau mục tiêu), có thể thu gọn; trên điện thoại có nút nổi "Các bước nhanh" mở hộp ở dạng tờ dưới (bottom sheet) để xem khi đã đặt đàn lên vai mà không cần cuộn. Thu gọn/mở được nhớ theo người dùng (localStorage).
- Test nội dung: bài có `quickSteps` thì 3–5 bước, độ dài ≤ 90, vi/en cùng số bước.

### 14.5 Sửa giao diện nhỏ (từ một lượt duyệt trang đang chạy)

1. **Bản đồ cần đàn trên điện thoại (390 px)**: khi chưa chọn vị trí, thẻ tóm tắt xếp khuông nhạc, câu "Chọn một vị trí trên cần đàn." và nút "Nghe lại" trên một hàng, câu chữ bị ép thành ~5 dòng. Ẩn nút "Nghe lại" (và khuông trống) khi chưa chọn nốt; khi đã chọn thì cho thẻ xuống hàng gọn ở bề rộng hẹp.
2. **Trang chủ, giai đoạn nền tảng (Chặng 0–2)**: phụ đề buổi tập luôn nói "lên dây, bài đang học và ôn lại bài trước" kể cả khi chỉ có một bước; bài học trong khối chính bị gắn nhãn "Bài"/"PIECE" (vốn dành cho giai điệu). Phụ đề phải khớp các bước thật có trong buổi (theo `steps`); nhãn khối của bước bài học ở giai đoạn nền tảng là "Bài học"/"LESSON". Số phút của bước (theo buổi tập) và số phút ước tính của bài (thẻ "Tiếp tục học") ghi rõ khác nhau: "15 phút trong buổi hôm nay" và "bài dài khoảng 10 phút".
3. **Bản đồ cần đàn trên desktop 1280×800**: sau khi chọn nốt, khuông nhạc và nút "Nghe lại" nằm dưới mép màn hình. Thu gọn khoảng cách dọc của thẻ tóm tắt để tên nốt + khuông + nút cùng hiện trong 800 px; nhãn "½ cung" cách viền phải của mặt đàn thêm vài px.
4. **Bản nhạc bài ngắn trên desktop**: bài 2 ô nhịp chỉ chiếm ~55 % bên trái thẻ bản nhạc; căn giữa SVG bản nhạc khi nó hẹp hơn thẻ (không kéo giãn nốt).
5. **Biểu đồ 14 ngày ở Tiến độ**: khi cửa sổ vắt qua hai tháng, hai nhãn tháng sát nhau; bỏ nhãn tháng đầu khi tháng đó chỉ có ít hơn 3 ngày trong cửa sổ, và cho biểu đồ dùng hết bề rộng thẻ trên desktop.

6. **Nhãn "Đến hạn ôn" ở thư viện bài tập** (từ đánh giá v0.7.0): từ khi suy lịch ôn cho dữ liệu cũ, nhãn hiện cho mọi bài đã chơi lâu ngày, kể cả bài của bài học đang dở và bài rung ngón, những bài buổi tập không bao giờ xếp vào bước ôn. Dùng chung đúng bộ lọc với `pickReview` (§13.2–13.3) để nhãn chỉ hiện ở bài có thể được ôn. Unit test.

E2E cho các mục 1–3 (bề rộng 390 và 1280×800, vi/en); ảnh chụp trước/sau trong PR.

### 14.6 Kiểm thử v0.8

- Unit: cắt nốt theo ô nhịp; chuẩn hoá `startDelaySec`; vòng lặp không đổi `best/history/review` nhưng đổi `tendencyAvg`; kiểm tra `quickSteps`.
- E2E (micro giả): đặt chờ 3 s → đếm ngược hiện rồi mới đếm vào; Space bắt đầu và dừng; PageDown bắt đầu; Space không kích hoạt khi tiêu điểm ở ô nhập; "Luyện ô này" từ báo cáo → chế độ lặp đúng ô và tempo; lặp hai vòng rồi dừng → `history` không tăng; câu "cent" hiện ở 0.3/Tuner/Cài đặt; bài 1.2 có "Các bước nhanh" và tờ dưới mở được trên 375 px; axe không báo lỗi mới (vi/en).
- Âm thanh mẫu tiếng vĩ tốt/xấu (đề xuất từ một bản đánh giá) **không làm** trong bản này: cần bản ghi violin thật do dự án tự ghi; tổng hợp âm thanh không mô phỏng được.

## 15. v0.9.0 — thiết kế chi tiết

"Sẵn sàng 1.0" — không thêm tính năng hay nội dung dạy mới. Mục tiêu: chạy được ngoài Chromium, dùng offline và cập nhật an toàn, không mất dữ liệu, xong phần trợ năng còn lại. Sau bản này, v1.0 chỉ còn chờ kiểm tra bằng đàn thật trên điện thoại (và nếu được, một giáo viên đọc giáo trình).

### 15.1 Nhiều trình duyệt

- Playwright thêm project `webkit` (gần Safari/iOS nhất có thể chạy tự động) và `firefox`. CI chạy cả ba; các test cần micro/camera giả chỉ chạy ở trình duyệt hỗ trợ cờ giả (đánh dấu rõ `test.skip` kèm lý do, không bỏ im lặng). Mọi test không cần thiết bị phải xanh ở cả ba.
- Sửa các khác biệt tìm được. Chỗ dễ lỗi: `MediaRecorder` (WebKit chỉ có `video/mp4`), `AudioContext` phải được mở bằng thao tác người dùng (resume trong handler), `getUserMedia` khi tab ẩn, `ResizeObserver`/container queries, phông chữ biến thiên, `structuredClone`, cú pháp CSS mới.
- Thời gian CI không quá ~15 phút: có thể chia shard hoặc chạy WebKit/Firefox trên bộ test đại diện nếu cả bộ quá chậm — ghi rõ bộ nào chạy ở đâu.

### 15.2 Offline và cập nhật

- **Offline**: sau lần mở đầu, toàn bộ bài học (cả hai ngôn ngữ đã từng mở), công cụ, hình minh hoạ (chunk lazy), phông chữ và trang tiến độ chạy khi không có mạng. E2E: mở app, chờ service worker sẵn sàng, chuyển `context.setOffline(true)`, đi qua trang chủ → bài 2.2 (có hình) → tuner → tiến độ → tải lại trang: tất cả hiển thị. Precache phải gồm các chunk nạp lười (bài học, hình khắc, tiếng Anh); kiểm tra kích thước precache, ghi con số vào PR.
- **Cập nhật**: bỏ `registerType: 'autoUpdate'` im lặng; dùng `prompt`: khi có bản mới, hiện thông báo nhỏ không chặn "Đã có phiên bản mới — Tải lại" (vi + en, `role="status"`, nút có tên, đóng được). Không tự tải lại khi người học đang ở trình chơi bài tập, Gương, máy đo rung ngón hay đang có micro/camera mở; chỉ hiện nút. E2E giả lập một bản build mới (hai lần build khác nội dung) → thông báo hiện → bấm → chạy bản mới, dữ liệu tiến độ còn nguyên.
  - **Nhiều tab**: chế độ `prompt` của plugin mặc định tải lại MỌI tab đã hiện thông báo khi một tab bấm Tải lại. Ta tự xử lý `onNeedReload`: chỉ tab vừa bấm mới tải lại; tab khác (kể cả đang ở trình chơi bài tập) giữ nguyên và đổi thông báo thành "Phiên bản mới đã chạy ở tab khác — tải lại khi tập xong" (kể cả khi trước đó đã đóng thông báo), nút chỉ tải lại trang. E2E hai trang trong một context.
  - **Di trú một lần từ v0.8 trở xuống** (bản tự cập nhật): service worker v0.9 nạp `sw-migrate.js` (`importScripts`): khi cài đặt mà chưa có cache cờ `vs-prompt-v1` và đã có SW đang chạy thì `skipWaiting()` đúng một lần; khi kích hoạt tạo cờ. Từ đó mọi bản sau chờ người học bấm Tải lại. Kiểm bằng unit test (kịch bản ba trường hợp) và đã chạy thử tay bản dựng thật của thẻ v0.8.0 → v0.9 → bản kế (lần đầu chiếm quyền, lần sau chờ).
  - Vùng `role="status"` của thông báo cập nhật và thông báo âm thanh luôn có sẵn trong DOM, chỉ nội dung bên trong đổi (để trình đọc màn hình đọc được).
- Trang Cài đặt hiện số phiên bản (đã có) và ngày build.

### 15.3 Dữ liệu

- **Nhập dữ liệu từ mọi phiên bản cũ**: thêm vào test các tệp xuất mẫu (fixture) đại diện cho dữ liệu của v0.1, v0.2, v0.3–v0.5 (ProgressV3), v0.6, v0.7, v0.8; mỗi tệp nhập vào → không lỗi, không mất bài đã hoàn thành, chuỗi ngày, lịch sử bài tập; xuất lại rồi nhập lại cho kết quả giống hệt.
- **Lưu trữ bị chặn hoặc đầy**: khi `localStorage` ném lỗi (chế độ riêng tư, bị chặn, hết dung lượng), app vẫn chạy và hiện một dải thông báo bền "Không lưu được tiến độ trên trình duyệt này" kèm gợi ý xuất dữ liệu; không vòng lặp lỗi. Test bằng cách giả `setItem` ném `QuotaExceededError`.
- `navigator.storage.persist()`: xin lưu bền đúng MỘT lần — lúc người học bấm hoàn thành bài đầu tiên (đang trong thao tác của người dùng; không hỏi lúc khởi động), cờ `virtuosolo.persistAsked` lưu lại để không hỏi lại ở các lần tải sau; kết quả không chặn gì.
- **Tệp xuất thật** là `{...dữ liệu, unlockAll}` (cờ ở cấp cao nhất); fixture và test phủ cả `unlockAll` true/false, nhập qua `importFile` (hàm thuần dùng chung với trang Cài đặt).

### 15.4 Trợ năng còn lại

- WCAG 1.4.10/1.4.4: mọi trang dùng được ở 320 px CSS và khi phóng to 200 % (không tràn ngang, không mất chức năng). WCAG 1.4.12: áp CSS khoảng cách chữ chuẩn (line-height 1.5, letter-spacing 0.12em, word-spacing 0.16em, paragraph-spacing 2em) không làm mất nội dung hay chồng chữ. E2E chèn CSS đó và kiểm tra không có phần tử bị cắt/tràn ở các trang chính.
- Tiêu đề tab và `lang` đúng sau khi khởi động offline.

### 15.5 Việc tồn

- Vòng lặp chơi trước bất kỳ lượt đầy đủ nào vẫn góp vào `tendencyAvg` (nit từ v0.8.0).
- Trang 404 và lỗi chung: có tiêu đề, nút về trang chủ, đọc được bằng trình đọc màn hình, cả hai ngôn ngữ; lỗi khi nạp chunk (mất mạng giữa chừng) hiện thông báo thử lại thay vì trang trắng (error boundary quanh các route lazy). "Thử lại" chỉ nạp lại chunk; nếu vẫn lỗi (sau cập nhật chunk cũ đã bị xoá) nút đổi thành "Tải lại trang" (`location.reload()`). Có thêm boundary riêng cho vùng ngoài trang (thanh thông báo, thanh buổi tập).
- Hiệu năng trên máy yếu: Lighthouse (mobile, CPU chậm 4×) cho trang chủ, một bài học và tuner; ghi điểm vào PR; sửa nếu LCP > 2,5 s hoặc tổng JS ban đầu vượt ngân sách hiện có.
  - **Kết quả đo (v0.9.0, Lighthouse mặc định = mô phỏng mobile 4G chậm + CPU 4×, đo trên `pnpm preview` localhost HTTP/1.1)**: trang chủ LCP 0,8 s; các trang nạp chunk lười vẫn 3,3–3,9 s (bài 2.2: 3,3 s; tuner 3,6 s; Cài đặt 3,4 s; metronome 3,8 s) dù LCP đo thật trên máy chỉ ~0,5 s. Đã thử: nạp chunk của trang đang mở song song với từ điển (bài học 3,2 → ~1,6 s ở một lần đo, nhưng các lần đo sau dao động quanh 3,3 s), chèn `modulepreload` ngay trong index.html cho chunk trang + từ điển, tắt phông (không đổi) — mô hình mô phỏng cộng dồn tải index.js (≈109 kB gzip) → từ điển (≈55 kB) → chunk trang qua đường truyền 1,6 Mbps nên không có đòn bẩy nhỏ nào hạ xuống < 2,5 s mà không đổi kiến trúc (vd. dựng sẵn từng trang). **Chấp nhận vượt ngưỡng ở số đo mô phỏng cho các trang lazy; để lại cho sau 1.0** (đo thật 0,5 s; JS ban đầu 161 kB ≤ 200 kB).

### 15.6 Kiểm thử v0.9

- Unit: nhập các fixture §15.3; xử lý lỗi lưu trữ; `tendencyAvg` từ vòng lặp đầu.
- E2E: ba trình duyệt (§15.1); offline (§15.2); thông báo cập nhật; lưu trữ bị chặn; khoảng cách chữ và 320 px (§15.4); lỗi nạp chunk.

## 16. v1.0.0 — thiết kế chi tiết

"Bản 1.0" — không thêm tính năng tập hay nội dung dạy mới. Mục tiêu: hứa ổn định cho người dùng (dữ liệu và đường dẫn không bị phá), nói rõ app là gì và xử lý dữ liệu ra sao, và có giấy phép rõ ràng cho repo công khai.

### 16.1 Hợp đồng công khai (SemVer)

Từ 1.0, những thứ sau là **hợp đồng công khai**; bản 1.x chỉ được **thêm**, không đổi tên, đổi nghĩa hay bỏ. Phá vỡ = 2.0.

1. **Tệp xuất** (`buildExportFile`): mọi tệp xuất từ v0.1 trở đi luôn nhập được (đã có fixture §15.3; thêm fixture **v0.9**). Bản mới chỉ thêm trường tuỳ chọn; trường lạ vẫn bị cắt khi nhập như cũ.
2. **Đường dẫn**: các route trong `App.tsx` (`/`, `/hoc`, `/hoc/:lessonId`, `/cong-cu`, `/cong-cu/*`, `/luyen-tap`, `/luyen-tap/:exerciseId`, `/tien-do`, `/cai-dat`, và `/gioi-thieu` mới), cùng **mọi id bài học và id bài tập** hiện có. Nếu sau này cần đổi, id cũ phải chuyển hướng sang id mới.
3. **Khoá lưu trữ**: `virtuosolo.progress`, `virtuosolo.today`, `virtuosolo.persistAsked` (và khoá thu gọn "Các bước nhanh" §14.4). Định dạng `virtuosolo.progress` chỉ được nâng qua `migrate`.

Thực thi bằng test:
- `src/content/violin/stable-ids.json`: danh sách đóng băng tất cả id bài học và bài tập (vi; bản en phải khớp như đã có). Unit test: mọi id trong tệp vẫn tồn tại (thêm id mới thì được, test nhắc thêm vào tệp). Tệp chỉ được thêm dòng.
- Unit/e2e test: danh sách route đóng băng (mỗi route mở được, không rơi vào 404); deep link tới một bài học và một bài tập ở mỗi chặng.
- Ghi hợp đồng vào §6 (mục "Hợp đồng dữ liệu") và §8.

### 16.2 Trang Giới thiệu (`/gioi-thieu`)

Một trang chữ, đọc tốt ở 320 px, vi + en (chuỗi trong `src/i18n`), các mục có tiêu đề và mục lục neo:

1. **Virtuosolo là gì** — công cụ và giáo trình cho người lớn tự học violin, chạy hoàn toàn trong trình duyệt. **Không thay thế giáo viên**: nên có giáo viên xem tư thế ít nhất vài buổi, nhất là ở Chặng 0–2; giáo trình **chưa được giáo viên violin duyệt** (nói thẳng, khớp §2 v0.4).
2. **An toàn khi tập** — chung, không dạy kỹ thuật mới: nghỉ vài phút sau mỗi 20–30 phút; đau hoặc tê ở cổ, vai, cổ tay, ngón tay thì dừng, không tập qua cơn đau; giữ âm lượng tai nghe vừa phải khi dùng drone/metronome; với trẻ em cần người lớn hướng dẫn.
3. **Quyền riêng tư** — âm thanh micro và hình camera chỉ xử lý trong máy, không ghi lại trừ đoạn tự quay ở Gương (chỉ trong bộ nhớ, mất khi rời trang); tiến độ chỉ nằm trong bộ nhớ trình duyệt (liệt kê khoá §16.1.3); không tài khoản, không cookie, không phân tích, không gọi dịch vụ ngoài lúc chạy; cách xuất và xoá dữ liệu (liên kết tới Cài đặt).
4. **Nguồn và giấy phép** — mã nguồn MIT; nội dung của dự án CC BY-SA 4.0; giai điệu dân gian/cổ điển thuộc phạm vi công cộng (tự chép lại); hình bàn tay/tư thế đồ lại từ bản khắc phạm vi công cộng (Honeyman 1883, Spohr 1832, Schroeder 1920); các hình còn lại do dự án tự vẽ; phông Fraunces và Be Vietnam Pro (SIL OFL 1.1); thư viện chính (React, React Router, Zustand, abcjs, pitchy, Workbox — MIT). Danh sách thư viện sinh từ `package.json` lúc build hoặc viết tay kèm unit test so với `dependencies` (không để lệch).
5. **Góp ý** — liên kết tới trang Issues của repo GitHub (liên kết thường, không gọi mạng lúc chạy).
6. Phiên bản và ngày build (đã có ở Cài đặt; hiện lại ở đây).

Lối vào: mục "Về Virtuosolo" ở Cài đặt thành liên kết tới trang này; một liên kết nhỏ "Giới thiệu" ở cuối trang chủ. Trang có trong precache và chạy offline.

### 16.3 Giấy phép trong repo

- `LICENSE` — MIT, áp dụng cho mã nguồn (mọi thứ trừ phần ghi ở dưới). Chủ thể: "The Virtuosolo authors". `package.json` thêm `"license": "MIT"`.
- `LICENSE-CONTENT.md` — CC BY-SA 4.0 cho `src/content/**` (giáo trình, bài tập, chữ trên sơ đồ) và hình minh hoạ của dự án, kèm liên kết tới văn bản pháp lý chính thức; ghi rõ ngoại lệ: giai điệu và bản khắc thuộc phạm vi công cộng, phông chữ theo OFL, thư viện theo giấy phép riêng.
- README nhắc cả hai.

### 16.4 README và tài liệu

- README hai phần **Tiếng Việt** và **English**: app làm gì, tính năng chính, quyền riêng tư (một đoạn), giấy phép, phát triển, tự host (chung chung: `dist/` là site tĩnh; `VITE_BASE`). Không nêu nơi đang chạy bản công khai.
- `docs/DEVICE-TEST.md`: danh sách kiểm tra trên thiết bị thật (điện thoại Android/iPhone, máy tính; đàn thật): lên dây cả bốn dây; metronome nghe rõ khi đang kéo; một bài tập có chấm điểm với micro (cài đặt "chuẩn/gần" hợp lý); Gương camera trước và sau; cài PWA, dùng offline, nhận bản cập nhật; xuất rồi nhập dữ liệu; xoay ngang. Mỗi mục có cột "kết quả" để điền.

### 16.5 Điểm nhỏ còn lại từ đánh giá v0.9

1. Precache còn 4 mục trùng (manifest và 3 biểu tượng): `includeManifestIcons: false` hoặc bỏ `png`/`webmanifest` khỏi `globPatterns`; `check:size` báo lỗi nếu precache có URL trùng.
2. Error boundary bọc dải thông báo/thanh buổi tập: chữ riêng "Phần này của giao diện gặp lỗi." thay vì "Không mở được trang này.".
3. `e2e/fixtures.ts` lấy `baseURL` từ project đang chạy (`testInfo.project.use.baseURL`), không từ cấu hình chung.

### 16.6 Kiểm thử v1.0

- Unit: `stable-ids.json` (mọi id còn tồn tại); route đóng băng; fixture nhập v0.9; danh sách thư viện ở trang Giới thiệu khớp `dependencies`; precache không trùng.
- E2E: `/gioi-thieu` vi/en, mở từ Cài đặt và trang chủ, axe không lỗi, 320 px không cuộn ngang, chạy offline; deep link mỗi chặng.
- Trước khi phát hành: một lượt **đánh giá toàn bộ app** (không chỉ diff): chữ vi/en lệch nhau, liên kết hỏng, lỗi console trên mọi route, phụ thuộc/export không dùng, nội dung khớp §5.
