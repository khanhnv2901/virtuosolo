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
3. **Metronome**: 30–240 BPM, nhịp 2/4 3/4 4/4 6/8, nhấn phách mạnh, tap tempo, chỉ báo hình ảnh.
4. **Drone**: giữ một nốt nền (chọn nốt + quãng tám, tuỳ chọn thêm quãng 5) để tập cao độ bằng tai.
5. **Bản đồ cần đàn**: thế tay 1, bốn dây, chọn mẫu ngón (2 cao / 2 thấp), bấm vào vị trí để nghe nốt và xem tên nốt + khuông nhạc đơn giản.
6. **Giáo trình**: Chặng 0, 1, 2 đầy đủ nội dung tiếng Việt (xem §5); Chặng 3+ hiện dưới dạng "sắp ra mắt".
7. **Tiến độ**: đánh dấu checklist, hoàn thành bài, mở khoá bài sau, chuỗi ngày tập, tổng phút tập; lưu localStorage; xuất/nhập/xoá dữ liệu.
8. Cài đặt: giao diện sáng/tối/theo hệ thống, A4, ngưỡng cent.
9. CI, quy trình release (`dist/` tĩnh phục vụ được bằng bất kỳ máy chủ tĩnh nào).

### v0.2.0 — "Luyện tập có phản hồi"
- Trình chơi bài tập: bản nhạc (abcjs, nguồn ABC), con trỏ chạy theo nhịp, đếm vào, chấm cao độ từng nốt qua micro, ba chế độ phản hồi, báo cáo sau mỗi lượt (nốt nào hay cao/thấp).
- Giáo trình Chặng 3–4 (ngón tay trái, âm giai La trưởng/Rê trưởng/Sol trưởng, bài dân ca).
- Buổi tập hằng ngày dựng sẵn (khởi động → kỹ thuật → bài) + nhật ký.

### v0.3.0 — "Tự nhìn mình"
- Gương camera với đường gióng tư thế, tự quay & phát lại, so sánh với checklist.
- Tiếng Anh. Âm giai & hợp âm rải. Kho bài mở rộng.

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

- **Màu** (token, có bản sáng & tối): nền *spruce* kem ấm; chữ *ebony* nâu đen; nhấn chính *varnish* hổ phách/nâu đỏ của vecni đàn; nhấn phụ *rosin* vàng mật; trạng thái: chuẩn = xanh rêu, gần = hổ phách, lệch = đỏ gạch. Tương phản đạt WCAG AA.
- **Chữ**: Fraunces cho tiêu đề (có cá tính, hơi cổ điển), Be Vietnam Pro cho nội dung. Cỡ chữ nội dung ≥ 17px; số trên tuner/metronome phải đọc được từ cách 1 m.
- **Bố cục**: mobile-first (điện thoại dựng trên giá nhạc, cả dọc lẫn ngang). Thanh điều hướng dưới trên mobile (Hôm nay · Học · Công cụ · Tiến độ), thanh bên trên desktop. Vùng chạm ≥ 44px.
- **Tuner**: mặt đồng hồ hình cung lấy cảm hứng từ lỗ chữ f / đường cong thân đàn; kim chuyển động mượt; tên nốt rất lớn; mũi tên + chữ "thấp quá — vặn lên" / "cao quá — vặn xuống"; bốn dây hiển thị như bốn chốt, dây đang nhận sáng lên.
- **Sơ đồ**: SVG tự vẽ bằng code (bộ phận đàn, cầm vĩ, vị trí ngón), dùng chung token màu. Không dùng ảnh/video bên thứ ba.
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

### Chặng 3+ (v0.2, v0.1 chỉ hiện đề mục)
- Chặng 3: Ngón tay trái — mẫu ngón "2 sát 3" trên dây A và E, rồi D và G; La trưởng, Rê trưởng một quãng tám; bài đầu tiên.
- Chặng 4: Mẫu ngón "2 thấp", Sol trưởng hai quãng tám, luyến (slur), ngón 4.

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

## 7. Chất lượng

- `pnpm lint` (ESLint + typescript-eslint), `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm e2e` đều phải xanh trước khi merge.
- **Unit**: `music/` (hz↔nốt↔cent, mẫu ngón), `audio/pitch/` với **tín hiệu tổng hợp** (sóng có hoạ âm kiểu violin tại G3/D4/A4/E5 và lệch ±5/±20/±50 cent → sai số < 3 cent; im lặng và nhiễu trắng → không ra nốt; tín hiệu hoạ âm bậc 2 mạnh → không nhảy quãng tám), bộ lập lịch metronome (đồng hồ giả), store migrate, tính chuỗi ngày, hợp lệ nội dung giáo trình.
- **E2E (Playwright, Chromium)**: chạy với `--use-fake-ui-for-media-stream --use-fake-device-for-media-stream --use-file-for-fake-audio-capture=<wav A4 440Hz sinh bằng script>`; kiểm tra tuner hiện "A4" và ~0 cent; điều hướng; hoàn thành một bài rồi tải lại trang vẫn giữ tiến độ; deep link hoạt động.
- Hiệu năng: JS ban đầu ≤ 200 kB gzip; tách chunk theo route cho công cụ.
- Trình duyệt: Chrome/Edge/Firefox/Safari hai bản mới nhất, iOS Safari 16+.

## 8. Quy trình phát hành

- Nhánh `main` luôn phát hành được. Việc làm trên nhánh `feat/*` / `fix/*` → PR → CI xanh → review → merge (squash).
- Commit theo Conventional Commits. Phiên bản theo SemVer; `CHANGELOG.md` cập nhật trong PR.
- CI (`.github/workflows/ci.yml`): lint, typecheck, test, build, e2e trên mọi PR và push `main`.
- Triển khai: chưa gắn với một nhà cung cấp cụ thể; `dist/` là site tĩnh thuần, đặt lên máy chủ tĩnh bất kỳ (nhớ đặt `VITE_BASE` nếu không ở gốc tên miền).
- Release (`release.yml`): tag `v*` → build → GitHub Release kèm `dist` nén và ghi chú từ CHANGELOG.
