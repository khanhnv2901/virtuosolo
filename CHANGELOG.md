# Changelog

Định dạng theo [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/), phiên bản theo [SemVer](https://semver.org/lang/vi/).

## [Chưa phát hành]

## [1.0.0] - 2026-12-16

"Bản 1.0" — v1.0.0 (thiết kế ở `docs/SPEC.md` §16). Không thêm tính năng tập hay nội dung dạy mới.

### Hợp đồng công khai (SemVer)
- Từ 1.0, **tệp xuất, đường dẫn, id bài học/bài tập và khoá lưu trữ** chỉ được thêm, không đổi hay bỏ trước 2.0. Có test khoá: `src/content/violin/stable-ids.json` (mọi id bài học và bài tập), danh sách route đóng băng `src/app/publicRoutes.ts`, fixture tệp xuất **v0.9**; e2e mở từng route và deep link tới một bài học và một bài tập ở mỗi chặng. Ghi vào SPEC §6 ("Hợp đồng dữ liệu") và §8.

### Thêm
- Trang **Giới thiệu** (`/gioi-thieu`, vi + en): app là gì và không là gì (nói thẳng giáo trình chưa được giáo viên violin duyệt), an toàn khi tập, quyền riêng tư (liệt kê khoá lưu trữ), nguồn và giấy phép (danh sách thư viện có test khớp `dependencies`), góp ý (trang Issues của repo), phiên bản và ngày build. Mở từ Cài đặt ("Về Virtuosolo") và từ liên kết nhỏ cuối trang chủ; nằm trong precache và chạy offline.
- **Giấy phép**: `LICENSE` (MIT, mã nguồn), `LICENSE-CONTENT.md` (CC BY-SA 4.0 cho giáo trình, bài tập và hình của dự án; nêu ngoại lệ), `"license": "MIT"` trong `package.json`.
- README hai ngôn ngữ (Tiếng Việt / English) và `docs/DEVICE-TEST.md` — danh sách kiểm tra trên thiết bị thật có cột kết quả.

- `THIRD-PARTY-LICENSES.txt` sinh lúc build vào `dist/` (toàn văn SIL OFL 1.1 của hai phông chữ và thông báo MIT của mọi thư viện runtime), nằm trong precache, liên kết từ trang Giới thiệu; `check:size` kiểm có đủ mọi thư viện.
- `pnpm check:contract` (chạy ở CI, `fetch-depth: 0`): so id bài học/bài tập/mục tự kiểm và route với tag `v*` mới nhất; thiếu mục nào = hợp đồng bị phá. `stable-ids.json` có thêm id các mục tự kiểm (`checks`) vì được lưu trong tệp xuất. Test khoá cứng chuỗi của các khoá lưu trữ.

### Sửa
- "Xoá toàn bộ dữ liệu" nay xoá mọi khoá `virtuosolo.*` (cả sessionStorage) và đặt lại buổi tập hôm nay, trang chủ về trạng thái mới (e2e).
- Chữ quyền riêng tư nói đúng: đoạn tự quay chỉ nằm trong bộ nhớ trừ khi bạn tự tải về; không gì được tải lên.
- `LICENSE` là văn bản MIT nguyên bản; phạm vi CC BY-SA của `LICENSE-CONTENT.md` thu hẹp vào chữ/dữ liệu giáo trình, chữ trên sơ đồ và hình của dự án; README nói rõ zip release dựng cho `/virtuosolo/`.
- Test/fixture dùng id bài tập thật (`open-a-quarters`, `open-strings-up-down`) thay cho `even-bow` (là mục tự kiểm, không phải bài tập) và khẳng định trình chơi thật sự hiện ra.
- Bản tiếng Anh của bài 5.x khớp tiếng Việt; bỏ 9 export và 16 khoá i18n không dùng.
- Precache không còn mục trùng (`includeManifestIcons: false`, bỏ `webmanifest` khỏi `globPatterns`); `pnpm check:size` báo lỗi nếu precache có URL trùng.
- Error boundary của dải thông báo/thanh buổi tập có chữ riêng ("Phần này của giao diện gặp lỗi.") thay vì "Không mở được trang này.".
- `e2e/fixtures.ts` lấy `baseURL` từ project đang chạy thay vì từ cấu hình chung.

## [0.9.0] - 2026-12-12

"Sẵn sàng 1.0" — v0.9.0 (thiết kế ở `docs/SPEC.md` §15). Không thêm tính năng hay nội dung dạy mới.

### Độ tin cậy
- **Nhiều trình duyệt**: Playwright có thêm project `webkit` và `firefox` (CI chạy ba trình duyệt song song, mỗi trình duyệt một job). Test cần micro/camera giả bị `test.skip` kèm lý do ở trình duyệt không hỗ trợ.
- **Offline**: e2e mở app, chờ service worker, tắt mạng rồi đi qua trang chủ → bài 2.2 (có hình) → tuner → tiến độ → tải lại (cả tiếng Việt lẫn tiếng Anh). Precache gồm mọi chunk nạp lười.
- **Cập nhật an toàn**: service worker chuyển sang chế độ `prompt`. Khi có bản mới hiện thông báo nhỏ không chặn (`role="status"`, đóng được) với nút **Tải lại**; không bao giờ tự tải lại, và ở màn hình đang tập chỉ nhắc đừng tải lại lúc này. Cài đặt hiện thêm **ngày build**.
- **Nhiều tab**: bấm Tải lại ở một tab không còn kéo theo tải lại mọi tab khác (đang tập dở); tab kia hiện "Phiên bản mới đã chạy ở tab khác — tải lại khi tập xong".
- **Từ v0.8 lên v0.9**: một đoạn di trú nhỏ trong service worker (`sw-migrate.js`) cho bản v0.9 chiếm quyền đúng một lần, để người đang mở tab cũ không phải đóng hết tab mới nhận được bản mới. Từ đó chỉ cập nhật khi bấm Tải lại. Tab v0.8 còn mở lúc bản v0.9 đến sẽ tự tải lại một lần (do mã cập nhật của chính v0.8).
- **Lưu trữ bị chặn hoặc đầy** (chế độ riêng tư, `QuotaExceededError`): app vẫn chạy, hiện dải thông báo bền "Không lưu được tiến độ trên trình duyệt này" kèm đường dẫn xuất dữ liệu; không vòng lặp lỗi.
- `navigator.storage.persist()` được xin đúng một lần (ghi nhớ qua các lần tải), lúc bấm hoàn thành bài học đầu tiên; không hỏi lúc khởi động.
- **Trang lỗi**: lỗi nạp chunk (mất mạng giữa chừng) hiện thông báo có nút **Thử lại** thay vì trang trắng (error boundary quanh các route lười); thử lại mà vẫn lỗi (chunk cũ đã bị xoá sau khi cập nhật) thì nút thành **Tải lại trang**; trang 404 có e2e cho cả hai ngôn ngữ.

- **Âm thanh không khởi động được** (không có thiết bị âm thanh, bị chặn): `AudioContext.resume()` chỉ chờ tối đa 1,5 s; sau đó giao diện vẫn chạy và hiện thông báo `role="status"` rõ ràng thay vì treo.

### Hiệu năng
- Mọi tệp js/css/woff2 trong `dist/assets` phải nằm trong precache của service worker (kiểm ở `pnpm check:size`, chạy trên CI); bỏ mục favicon bị trùng trong precache.
- Lighthouse mô phỏng (mobile, CPU 4×) cho các trang nạp chunk lười vẫn 3,3–3,9 s LCP (đo thật ~0,5 s); xem `docs/SPEC.md` §15.5.

### Trợ năng
- E2E cho WCAG 1.4.10 (320 px), 1.4.4 (phóng 200 %) và 1.4.12 (khoảng cách chữ) trên các trang chính, ở cả ba trình duyệt.

### Sửa lỗi
- Vòng lặp một đoạn chơi trước lượt đầy đủ đầu tiên của bài vẫn góp vào "nốt hay lệch" (độ lệch được giữ chờ rồi gộp vào lượt đầu).

### Kiểm thử
- Tệp xuất thật `{…, unlockAll}` (true/false) có trong fixture; nhập qua hàm thuần `importFile` dùng chung với trang Cài đặt. `loopPending` đọc lại từ localStorage được làm sạch.
- Test hai tab (tab kia không bị tải lại) và test `sw-migrate.js`; test bàn phím "Bỏ qua" chờ trang dựng xong (hết chập chờn); test cần micro giả dùng `test.skip` có lý do thay vì bị loại lặng lẽ khỏi Firefox/WebKit.
- Lưu ý CI: runner Linux không có thiết bị âm thanh, nên ở Firefox/WebKit các test dùng Web Audio tự bỏ qua nếu `AudioContext` không chạy; phần âm thanh chỉ được kiểm đầy đủ ở Chromium.
- Tệp xuất mẫu của v0.1, v0.2, v0.3–v0.5, v0.6, v0.7, v0.8: nhập không mất bài/chuỗi ngày/lịch sử, xuất lại rồi nhập lại cho kết quả giống hệt.

## [0.8.0] - 2026-12-11

"Tập ở giá nhạc" — v0.8.0 (thiết kế ở `docs/SPEC.md` §14). Không thêm kỹ thuật dạy mới.

### Tính năng mới
- **Chờ trước khi bắt đầu** ở trình chơi bài tập: chọn 0/3/5/10 giây (cũng đổi được ngay trong trình chơi và ở Cài đặt); đếm ngược lớn, đọc qua vùng lịch sự, rồi mới đếm vào.
- **Phím tắt** trên trang Luyện tập (dùng được với bàn đạp lật trang): Space bắt đầu/dừng, Enter chơi lại, PageDown/→ bắt đầu, PageUp/← dừng; không bắt phím khi đang gõ chữ, ở hộp thoại hay nhóm chọn.
- **Lặp một đoạn** ở trình chơi bài tập: chọn "từ ô … đến ô …", tempo riêng (mặc định 80 % tempo hiện tại), đếm vào một ô trước mỗi vòng, phần ngoài đoạn mờ đi, báo cáo ngắn sau mỗi vòng. Vòng lặp không đổi kỷ lục, lịch sử hay lịch ôn nhưng vẫn góp vào "nốt hay lệch" và thời gian tập. Báo cáo có nút **Luyện ô này** (ô nhịp yếu nhất, tempo chậm hơn như gợi ý, tuỳ chọn kèm âm nền chủ âm).
- **"Cent" là gì**: một câu giải thích cùng nội dung ở bài 0.3, Tuner (chế độ Nhìn) và Cài đặt (cạnh ngưỡng "chuẩn/gần"), cả hai ngôn ngữ.
- **Các bước nhanh khi đang cầm đàn** ở các bài Chặng 0–2 có thao tác cầm đàn/vĩ (0.2, 0.3, 1.2–1.4, 2.1–2.5): hộp chữ lớn, thu gọn được (nhớ lựa chọn), và trên điện thoại một nút nổi mở dạng tờ dưới. Mỗi bước chỉ tóm tắt một bước đã có trong bài; không thêm kỹ thuật mới.

### Sửa lỗi giao diện
- **Bản đồ cần đàn**: trên điện thoại, khi chưa chọn nốt chỉ còn câu nhắc (không còn khuông trống và nút "Nghe lại" ép chữ thành 5 dòng); khi đã chọn, nút "Nghe lại" xuống hàng gọn. Trên desktop 1280×800 thẻ "Nốt đã chọn" xếp tên nốt cạnh khuông nên tên nốt, khuông và nút cùng hiện; nhãn "½ cung" cách mép mặt đàn thêm vài điểm ảnh.
- **Trang chủ, giai đoạn nền tảng**: phụ đề buổi tập khớp các bước thật có; bước bài học ghi nhãn "Bài học" (không phải "Bài"); số phút của bước ghi "… phút trong buổi hôm nay", số phút của bài ghi "bài dài khoảng … phút".
- **Bản nhạc bài ngắn** được căn giữa thẻ trên desktop (không kéo giãn nốt).
- **Biểu đồ 14 ngày**: bỏ nhãn tháng đầu khi tháng đó chỉ có dưới 3 ngày trong cửa sổ; trên màn rộng biểu đồ dùng hết bề rộng thẻ; nhãn "5 phút" không còn bị cột che.
- **Nhãn "Đến hạn ôn"** ở thư viện bài tập dùng chung bộ lọc với bước ôn của buổi tập: không còn hiện ở bài của bài học đang dở và bài rung ngón.

### Dữ liệu
- `settings.startDelaySec` (tuỳ chọn, chuẩn hoá khi nhập; thiếu hoặc sai → 0).

## [0.7.0] - 2026-12-11

"Ôn tập" — v0.7.0 (thiết kế ở `docs/SPEC.md` §13). Không thêm nội dung dạy mới.

### Tính năng mới
- **Ôn bài cũ theo lịch giãn cách**: mỗi bài tập có hộp ôn 1–5 (khoảng cách 1, 2, 4, 8, 16 ngày); độ chính xác ≥ 85 % lên hộp, < 60 % về hộp 1, chỉ lượt đầu tiên trong ngày làm đổi hộp. Từ Chặng 4, buổi tập hằng ngày thêm một bước **Ôn** (đặt sau Kỹ thuật, trước Bài, ~15 % buổi) chọn một bài tập đến hạn của các bài học trước — không bao giờ là bài rung ngón. Thẻ bước ghi "Ôn · lần N" bằng chữ; thư viện bài tập hiện nhãn "Đến hạn ôn".
- **Nốt hay lệch qua nhiều lượt**: độ lệch từng nốt (theo dây và ngón) được gộp bằng trung bình trượt mũ; trang Tiến độ và cuối báo cáo sau lượt chơi hiện tối đa 3 nốt thường cao/thấp (mũi tên và chữ) kèm gợi ý dời ngón về phía cuộn xoắn hoặc ngựa đàn, hoặc nhắc kiểm tra lên dây với dây buông. Nút **Luyện nốt này** mở Âm nền đúng nốt (`/cong-cu/drone?not=<midi>`); Âm nền thêm các quãng tám 6–7.
- **So sánh hai đoạn tự quay** trong Gương: phát song song đồng bộ (cạnh nhau ≥ 1024 px, trên/dưới ở màn nhỏ), một nút phát/dừng chung, cùng tốc độ và tua 5 giây, chỉ nghe tiếng của một đoạn; mỗi khung ghi giờ quay. Đoạn quay vẫn chỉ nằm trong bộ nhớ.

### Dữ liệu
- `exercises[id]` có thêm `review` và `tendencyAvg` (tuỳ chọn, không đổi `version`); dữ liệu cũ và dữ liệu hỏng vẫn nhập được.

### Sửa lỗi
- Tiêu đề tab đổi theo ngôn ngữ ngay khi đổi ngôn ngữ.

## [0.6.1] - 2026-12-11

### Trợ năng
- **Rà soát WCAG 2.2 AA lần đầu**: thêm kiểm thử axe (`@axe-core/playwright`, chỉ ở môi trường phát triển) chạy trên mọi trang và công cụ ở tiếng Việt, giao diện sáng, và trên một bộ trang đại diện ở tiếng Anh và giao diện tối, ở 375 px và 1280 px; thêm kiểm thử e2e cho đường đi bằng bàn phím và độ tiết lưu của vùng đọc trực tiếp.
- Mỗi trang có tiêu đề tab riêng (`<title>` theo h1); khi đổi trang bằng điều hướng trong app, tiêu điểm chuyển về tiêu đề trang để trình đọc màn hình đọc trang mới.
- Nút chọn dây của tuner, vị trí trên cần đàn và nút "Nghe" âm mẫu có tên truy cập chứa đúng chữ đang hiện trên nút (WCAG 2.5.3). Chữ trong hình của cần đàn không còn bị đọc đôi.
- Nút bắt đầu/dừng (metronome, drone, tuner, máy đo rung ngón) bỏ `aria-pressed` thừa, vì tên nút đã đổi theo trạng thái.
- Hộp xác nhận nhập/xoá dữ liệu đóng bằng Esc và trả tiêu điểm về nút đã mở; đếm ngược khi quay trong Gương đọc lịch sự thay vì ngắt lời.

## [0.6.0] - 2026-12-10

"Rung ngón" — Chặng 7 (thiết kế ở `docs/SPEC.md` §12).

### Tính năng mới
- **Chặng 7 — Rung ngón**, năm bài học (7.1 rung ngón là gì và động tác không đàn; 7.2 động tác trên đàn ở thế 3, chưa kéo vĩ; 7.3 nhịp rung đều theo metronome; 7.4 rung liên tục, các ngón khác và thế 1; 7.5 rung ngón trong giai điệu), tiếng Việt và tiếng Anh. Dạy rung từ cổ tay và bàn tay, rung đi từ cao độ đúng xuống thấp một chút rồi về; mỗi bài có cảnh báo tập tối đa 5 phút mỗi lượt và dừng khi đau. Sơ đồ mới `vibrato-motion`.
- **Máy đo rung ngón** (`/cong-cu/rung-ngon`, cũng nhúng được trong bài học): vẽ đường cao độ 4 giây gần nhất, đo tần số (Hz), độ rộng (cent) và độ đều, kèm gợi ý theo mốc tham khảo. Chế độ "Theo nhịp" có nhịp đếm (BPM 40–100, 2/3/4 nhịp rung mỗi phách) và báo "Khớp nhịp" khi lệch ≤ 0,4 Hz so với tần số mong muốn. Nhắc nghỉ sau 5 phút micro mở liên tục. Micro tắt xử lý, dừng khi rời trang hoặc tab ẩn.
- **Phân tích rung ngón** thuần (`src/audio/pitch/vibrato.ts`) trên tracker không làm trơn, có unit test bằng tín hiệu tổng hợp.
- Năm bài tập (`vib-pulse-e5`, `vib-long-a-pos3`, `vib-long-d-pos3`, `vib-long-a-pos1`, `song-ode-g-pos3-vib`, bài cuối dùng chung nốt với `song-ode-g-pos3`). Bản nhạc ghi "vib." trên các nốt từ 2 phách.

### Thay đổi
- **Chấm cao độ** hiểu rung ngón ở bài có cờ `vibrato`: khi các khung trong nốt dao động (P90 − P10 ≥ 12 cent) cao độ nốt là phân vị 85 (đỉnh rung) thay vì trung vị. Bài không có cờ chấm như cũ.
- **Buổi tập hằng ngày** từ Chặng 7: khối rung ngón không quá 5 phút (bài nhịp rung trước khi qua 7.3, sau đó luân phiên hai bài rung dài), khối Bài là bản Ode có rung ngón khi đã mở 7.5. Câu hỏi chặng và Cài đặt có Chặng 7 (`startStage` nhận 0–7). Chặng "sắp ra mắt" nay là Chặng 8 "Thêm giọng và giai điệu".
- Trang Công cụ có thẻ Máy đo rung ngón.

### Lưu ý
- Nội dung Chặng 7 chưa được người dạy violin đọc lại. Lựa chọn chấm theo **đỉnh rung** (rung đi xuống từ cao độ đúng) cũng chưa được người dạy violin xác nhận: có trường phái rung quanh tâm cao độ.

## [0.5.2] - 2026-12-10

### Thay đổi
- **Sáu sơ đồ dùng hình minh hoạ nét mực** thay cho hình vẽ bằng code: các bộ phận của cây violin, các bộ phận của cây vĩ (kèm đường nét đứt cho thấy thân vĩ cong), điểm tiếp xúc của lông vĩ (nhìn từ trên: cuối mặt phím, ngựa đàn, vĩ song song với ngựa đàn), độ cao khuỷu tay phải, cổ tay trái thẳng và gập, và góc đặt đàn nhìn từ trên. Nhãn, đường dẫn, vòng, mũi tên và đường tham chiếu vẫn vẽ bằng code và theo giao diện sáng/tối. Mô tả cho trình đọc màn hình được viết lại cho khớp hình, cả hai ngôn ngữ.
- **Độ cao khuỷu tay phải** còn hai hình, dây Sol (khuỷu nâng cao, ngang vai) và dây Mi (khuỷu hạ thấp), chung một thang và một đường vai nét đứt; dây Rê và dây La nằm giữa hai mức, ghi trong chữ. Hình "Cổ tay trái" xếp hai ô trên dưới để hình đủ lớn cho nhãn.
- Hình vẽ nạp riêng khi sơ đồ hiện ra (không nằm trong chunk trang bài học). Quy tắc hình minh hoạ ở `CLAUDE.md` và `docs/SPEC.md` §4 nay cho phép cả hình do dự án tự vẽ.
- Bài kiểm tra bố cục chữ sơ đồ (e2e) có thêm các bài 0.1 và 2.2.

## [0.5.1] - 2026-12-10

### Sửa lỗi
- **Bản đồ cần đàn nhúng trong bài học** (các bài 4.x–6.x) không còn bị bóp ở màn hình ≥ 1024 px: bố cục chuyển sang theo bề rộng của khung chứa, nên trong cột bài học bản đồ và khay điều khiển xếp chồng, nút "Nghe lại" không còn xuống dòng. Trang công cụ riêng và điện thoại giữ nguyên.
- **"1 days"** ở tiếng Anh (thẻ chuỗi ngày ở trang chủ và trang Tiến độ) nay là "1 day"; đơn vị "ngày" tính theo số đếm.

## [0.5.0] - 2026-12-10

"Thế 3" — Chặng 6: thế tay thứ ba và đổi thế (thiết kế ở `docs/SPEC.md` §11).

### Thêm
- **Chặng 6 — Thế 3 và đổi thế**, bốn bài học (6.1 thế tay là gì và tìm thế 3; 6.2 đổi thế trên một ngón; 6.3 âm giai Sol trưởng ở thế 3; 6.4 giai điệu ở thế 3), tiếng Việt và tiếng Anh, mỗi bài có checklist tự kiểm và điều kiện đạt. Chặng "sắp ra mắt" nay là Chặng 7 (rung ngón, thêm giọng). Rung ngón vẫn chưa được dạy.
- Sáu bài tập: `pos3-a-string`, `pos3-d-string`, `shift-1-a`, `shift-2-a`, `scale-g-major-pos3`, `song-ode-g-pos3`. Bài hát dùng chung dữ liệu nốt với `song-ode-g` (đã có test đối chiếu); không thêm giai điệu mới.
- **Mô hình dữ liệu**: `ExerciseNote.position` (1 | 3) và `shift`; hàm thuần `fingerFor(midi, string, position)` cùng bảng cao độ thế 3 trong `src/music/violin.ts`. Test đối chiếu mọi nốt của mọi bài tập với `fingerFor`.
- **Bản nhạc** hiện nhãn "III" ở nốt đầu tiên ở thế 3, "I" khi trở về thế 1, và đường nối ở nốt đến của mỗi lần đổi thế; chấm cao độ không đổi.
- **Bản đồ cần đàn**: chọn thế `Thế 1 | Thế 3` (nút có nhãn chữ); ở thế 3 hiện bốn dây với các nốt của bảng thế 3, vùng chạm ≥ 44 px. Bài 6.1 và 6.2 nhúng sẵn ở thế 3.
- **Buổi tập hằng ngày** từ Chặng 6: khối Kỹ thuật gồm một bài đổi thế (luân phiên theo ngày) và `scale-g-major-pos3`, khối Bài là `song-ode-g-pos3` khi đã mở bài 6.4. Chỉ dùng bài tập đã được giới thiệu. Câu hỏi "Bạn đang ở chặng nào?" và Cài đặt có thêm Chặng 6 (`startStage` nhận 0–6; dữ liệu cũ vẫn hợp lệ).

### Sửa lỗi
- Bản đồ cần đàn nhúng trong bài học không còn làm trang cuộn ngang ở bản tiếng Anh trên điện thoại (360–390 px).

### Lưu ý
- Cao độ, số ngón và kỹ thuật đổi thế của Chặng 6 đã qua một lượt rà soát độc lập, nhưng nội dung chưa được một người dạy violin đọc lại.

## [0.4.1] - 2026-12-10

Hình bàn tay và tư thế dùng bản khắc cũ thuộc phạm vi công cộng.

### Thay đổi
- **Hình bàn tay và tư thế dùng bản khắc cũ thuộc phạm vi công cộng** thay cho hình vẽ tay bằng code: cầm vĩ (Honeyman, 1883: nhìn từ ngoài và từ phía ngón cái), tay trái trên cần đàn (Spohr, 1832), giữ đàn nhìn nghiêng (Schroeder, 1920). Bản khắc được đồ lại thành đường vector, tô bằng màu mực của giao diện (đổi theo sáng/tối), nạp riêng khi cần; nhãn, vòng nét đứt đánh dấu điểm chạm và dòng ghi nguồn vẽ đè lên. "Lỗi thường gặp" khi cầm vĩ chỉ còn chữ (bỏ ba hình minh hoạ vẽ tay). Sơ đồ góc 45° nhìn từ trên, cổ tay trái và mức khuỷu tay vẫn là sơ đồ vẽ bằng code.

## [0.4.0] - 2026-12-10

"Chỉn chu" — giao diện công cụ như mặt đàn, trang học và bố cục tablet, minh hoạ tay và tư thế vẽ lại.

### Sửa lỗi
- Metronome: nhấn giữ `−`/`+` trên màn hình cảm ứng rồi thả tay không còn tăng/giảm thừa một nấc; kích hoạt bằng bàn phím luôn bước đúng một nấc.
- Tuner: đổi Nhìn ↔ Tự nghe khi micro đang bật không còn làm khối bốn dây nhích; bản tiếng Anh vừa màn hình như bản tiếng Việt khi điện thoại nằm ngang và ở 1280×800 (nhãn "Auto-detect" / "Pick string" gọn hơn).
- Bản đồ cần đàn: vùng chạm ≥ 44 px ở mọi cỡ màn hình (trước đây 42 px ở 768 px và 1280 px).
- Padding của các bề mặt được ghi rõ một nơi (không còn chồng prop `padding` với lớp `p-*`), có test chặn tái diễn.

### Thay đổi
- **Hệ bề mặt ba tầng và nhãn luthier** (`src/design/`): thêm token viền *purfling* kép (`--c-purfling-outer`, `--c-purfling-inner`) và các thành phần `PaperSurface`, `InstrumentFaceplate`, `ControlTray`, `LuthierLabel`; áp dụng cho bốn công cụ, trình chơi bài tập, gương camera và thẻ bài học hiện tại ở Trang chủ.
- **Tuner**: thêm xác nhận "đã chuẩn ổn định" khi giữ cao độ trong `±tolGood` liên tục ≥ 0,7 giây, hiển thị tần số Hz và dải ổn định cao độ 3 giây (chỉ hiện ở chế độ Nhìn, ẩn hoàn toàn ở chế độ Tự nghe); ẩn nút âm mẫu 3 giây trên từng dây khi đang ở chế độ Nghe.
- **Metronome**: thanh con lắc và dãy phách phân biệt phách 1 bằng hình thoi (phách phụ hình vuông bo góc, phách thường hình tròn), thêm các mức chọn nhanh `50 · 60 · 76 · 96 · 120` BPM, hỗ trợ nhấn giữ `−`/`+` để chỉnh liên tục và phím tắt `Space` (bật/tắt), `↑`/`↓` (chỉnh BPM) khi tiêu điểm không nằm trong ô điều khiển.
- **Drone**: bố trí bàn phím chọn nốt thành hai tầng kiểu phím đàn (5 nốt thăng lệch vị trí ở hàng trên, 7 nốt tự nhiên ở hàng dưới) và đưa cụm chọn nhanh bốn dây buông lên đầu khay điều khiển.
- **Bản đồ cần đàn**: thêm rãnh dây trên lược đàn (nut) và nhãn "½ cung" ("½ step") tại dải đánh dấu hai ngón sát nhau.
- **Cài đặt**: thêm dải ba vùng `Chuẩn | Gần | Lệch` cập nhật trực tiếp theo hai thanh trượt ngưỡng cent.
- **Trang bài học (`/hoc/:lessonId`)**: thêm mục lục dính bên phải ("Trong bài này") trên desktop (≥ 1024 px) theo dõi mục đang đọc khi cuộn (chậm, mượt sau khi bấm, hay nhảy thẳng xuống cuối) và chuyển tiêu điểm khi bấm (tôn trọng `prefers-reduced-motion`), thanh tiến độ đọc mảnh ở đầu trang trên mobile/tablet (cập nhật qua ref, không re-render toàn trang), và thẻ hoàn thành bài trang trọng nhận tiêu điểm bàn phím kèm danh sách mục tiêu vừa đạt và nút "Sang bài tiếp theo" (hoặc "Về bản đồ giáo trình" ở bài cuối); bấm "Đánh dấu chưa xong" trả tiêu điểm về nút hoàn thành.
- **Trang chủ (`/`)**: giữ `TodaySession` (buổi tập hằng ngày và câu hỏi chọn chặng) ngay đầu trang; đặt dải chuỗi ngày (kèm thanh tiến độ mốc 5 phút và giải thích quy tắc giữ chuỗi) và thẻ bài học hiện tại gọn ngay phía dưới để nằm trong màn hình đầu `1280×800`, giữ nguyên toàn bộ logic `buildSession` và nhật ký.
- **Bản đồ giáo trình (`/hoc`)**: nối các bài trong từng chặng bằng một đường dọc mảnh như dây đàn; ba trạng thái phân biệt bằng hình dạng và nhãn trợ năng (đã xong = chấm đặc có dấu ✓, bài hiện tại = vòng đôi, chưa mở = vòng rỗng nét đứt có ổ khoá).
- **Bố cục tablet (`768–1023 px`)**: thay thanh điều hướng dưới bằng thanh rail dọc ~80 px bên trái (biểu tượng + nhãn ngắn), giữ thanh dưới cho mobile (`< 768 px`), thanh dọc hẹp cho điện thoại nằm ngang (`short:`), và sidebar đầy đủ từ `1024 px`.
- **Minh hoạ tay và tư thế** (`BowHoldDiagram`, `LeftHandFrameDiagram`, `LeftWristDiagram`, `PostureAngleDiagram`, `ElbowLevelsDiagram`): vẽ lại theo phong cách line-art thống nhất (viền ngoài `1,75 px`, nét trong `1 px`, mảng phẳng theo token màu). Bàn tay và cánh tay dựng từ các đường trục mượt (`smoothPath`) và vẽ thành một khối da liền (`SkinShape`), đối chiếu tư thế với các giáo trình violin thuộc phạm vi công cộng (Spohr 1832, Honeyman 1883, Joachim–Moser 1905). Cầm vĩ: ngón cái đối diện ngón giữa ở chỗ nối gốc vĩ – thân vĩ, các ngón đổ nghiêng về phía gốc vĩ, hai góc nhìn dùng chung một bộ toạ độ (lật trái–phải); ba hình "lỗi thường gặp" dùng lại đúng bàn tay đó, chỉ đổi một chi tiết. Unit test kiểm tra các bất biến trên chính bộ toạ độ dùng để vẽ (cầm vĩ, khung tay trái, bốn mức khuỷu tay).
- **Chữ trong sơ đồ không còn tràn khung**: rút gọn vài chuỗi tiếng Anh; e2e `diagram-text-fit` đo hộp bao mọi dòng chữ trong năm sơ đồ ở cả `vi` và `en`.

## [0.3.0] - 2026-12-09

"Tự nhìn mình" — gương camera, tự quay và xem lại, tiếng Anh, Chặng 5.

### Thêm mới
- **Gương camera** (`/cong-cu/guong`, `src/features/mirror/`): hình camera lật như soi gương, đường gióng tư thế kéo và xoay được bằng chuột/chạm **và** bàn phím (mũi tên dịch, Shift + mũi tên xoay, Alt = bước mịn), bốn bộ có sẵn (Chính diện, Nhìn nghiêng, Vĩ thẳng, Tự do), nút đặt lại, đổi camera khi có nhiều hơn một, đủ trạng thái quyền/không thiết bị/không hỗ trợ. Hình học đường gióng là mã thuần có test (`src/geometry/`). Camera dừng khi rời màn hình hoặc tab ẩn; hình ảnh không rời máy.
- **Công cụ nhúng `mirror`** trong bài 1.2, 1.4, 2.1, 2.3 (thay lời khuyên "gương đứng nghiêng") và 3.1.
- **Tự quay và xem lại**: hẹn giờ 3/5/10 giây, đếm ngược lớn, tối đa 60 giây (tự dừng), `mimeType` chọn theo `isTypeSupported` (webm/vp9, vp8, mp4) — không hỗ trợ thì gương vẫn dùng được. Đoạn quay chỉ nằm trong bộ nhớ (Blob URL), tối đa 3 đoạn, có "Tải về máy" và "Xoá", URL thu hồi khi xoá/rời trang; micro mở với ba bộ lọc tắt và đóng ngay khi quay xong. Xem lại lật gương như lúc quay, tốc độ 0,5×/1×, lặp, tua 5 giây, đặt cạnh checklist `selfCheck` của bài (điện thoại: video trên, checklist dưới); đánh dấu ghi vào tiến độ.
- **Tiếng Anh** (giao diện và toàn bộ giáo trình, bài tập, nhãn sơ đồ): `src/i18n/en.ts`, `src/content/violin/en/` (nạp theo ngôn ngữ, JS ban đầu bản tiếng Việt không đổi), test khớp cấu trúc vi/en, ngôn ngữ mặc định theo trình duyệt, đổi trong Cài đặt có hiệu lực ngay (`<html lang>`, `<title>`). Tên nốt: Do-Re-Mi ở tiếng Việt, chữ cái ở tiếng Anh.
- **Chặng 5 — âm giai và hợp âm rải** (5.1–5.5): hợp âm rải La, Rê, Sol (hai quãng tám), Đô trưởng; âm giai Đô trưởng; biến thể luyến 2/luyến 4 của bốn âm giai sinh bằng hàm thuần `slurVariant`; loại bài tập mới `arpeggio`. Chặng 6 hiện "sắp ra mắt".
- **Buổi tập hằng ngày từ Chặng 5**: khối Kỹ thuật xoay giọng mỗi ngày (La → Rê → Sol → Đô).
- **Thư viện bài tập lọc theo loại** (dây buông, mẫu ngón, âm giai, hợp âm rải, giai điệu).
- **Bù trễ micro** chỉnh tay (−100…300 ms, Cài đặt → Âm thanh và cao độ) cộng vào độ trễ khi chấm cao độ.
- **Câu hỏi "Bạn đang ở chặng nào?"** ở màn Hôm nay khi bật mở khoá hết mà chưa hoàn thành bài nào; buổi tập dựng theo chặng đã chọn.

### Thay đổi
- Chấm cao độ: đuôi lượt chơi và thời gian chờ chấm từng nốt ở "Nhìn" dài thêm theo độ trễ (tự tính + bù tay).
- **Tiến độ V3**: `settings.lang`, `settings.latencyOffsetMs`, `settings.startStage`; V1/V2 nâng lên V3 không mất dữ liệu (người dùng cũ giữ tiếng Việt); nhập chấp nhận V1–V3; xuất ra V3.
- `NoteInfo.solfege`, mô tả mẫu ngón và ghi chú nhịp metronome rời khỏi mã thuần vào từ điển; `t` là proxy tới ngôn ngữ hiện tại.
- **Không có giai điệu mới trong bản này.** Mục "kho giai điệu mở rộng" của v0.3.0 chưa được thực hiện: các bài dự kiến (Hänschen klein, Go Tell Aunt Rhody, Long, Long Ago, Oh! Susanna, Amazing Grace, điệp khúc Jingle Bells, Auld Lang Syne, Au clair de la lune trọn bài) chưa được đối chiếu từng nốt và độ dài với một bản gốc đáng tin, nên theo quy tắc "không chắc thì bỏ" (SPEC §5) không bài nào được thêm. Kho giai điệu vẫn như v0.2.0; các bài sẽ vào khi có người biết nhạc đối chiếu.
- Âm giai La và Rê trưởng có thêm bản **nốt đen** (`scale-a-major-1oct-quarters`, `scale-d-major-1oct-quarters`); biến thể luyến của chúng sinh từ bản nốt đen (luyến 4 = 4 phách một đường vĩ, thay vì 8).
- Bản tiếng Việt và tiếng Anh đều là chunk nạp riêng (không bản nào kéo theo bản kia); `pnpm check:size` (chạy trong CI) kiểm tra ngân sách JS ban đầu ≤ 200 kB gzip cho từng ngôn ngữ. Nếu chunk ngôn ngữ không nạp được thì app quay về tiếng Việt thay vì trắng trang.
- Tự quay: micro được mở **trước** khi đếm ngược (hộp xin quyền hiện lúc người học còn ở máy), có pha "đang bật micro", huỷ / rời trang / rời tab ở bất kỳ lúc nào đều trả micro ngay (kể cả khi lời xin micro còn treo); nút Dừng/Huỷ lớn nằm ngay trên video; chạm đúp "Quay" không tự huỷ.
- Chặng đã chọn (`startStage`) áp dụng cho cả bài đang dở: bài chưa hoàn thành đầu tiên tại hoặc sau chặng đó (buổi tập và thẻ "Tiếp tục học").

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
- Mũi tên hướng sửa dùng MỘT quy ước ở tuner, "Nhìn" và báo cáo (thấp → ↑ nâng lên, cao → ↓ hạ xuống, luôn kèm chữ); có test ghim.
- Trình chơi: "Nhìn" đọc đúng tên chế độ cho trình đọc màn hình; bấm Bắt đầu hai lần hay Dừng lúc đang khởi động không còn tạo hai lượt chạy; nút chạy/dừng luôn dính phía trên thanh điều hướng (cả khi điện thoại nằm ngang); tiêu điểm chuyển vào tiêu đề báo cáo.
- Khuynh hướng nhóm theo cao độ + dây + ngón (khoá `"midi:dây:ngón"`, nhập được bản cũ), dây buông không thành khuynh hướng; nhập dữ liệu chặt hơn (ngày có thật, giới hạn nhật ký, bỏ `__proto__`).
- Buổi tập hằng ngày chưa có bước lên dây cho tới khi xong bài 0.3.
- Nội dung: thêm bài tập dây Sol cho bài 3.5; 4.5 nói đúng mẫu ngón mà bài dùng; 4.4 kiểm tra bằng cộng hưởng dây buông thay vì "rung rung"; chỉnh vài câu chưa chính xác.
- Ghi chú nhật ký dài không làm trang Tiến độ rộng ra; nhãn trục biểu đồ không bị cắt.
- Rà soát giao diện v0.1: ô chọn dây buông trên bản đồ cần đàn thấy được; Drone gọn trên 390 px và có bố cục điện thoại nằm ngang (cả bản đồ cần đàn); tuner chỉ phát một âm mẫu một lúc và bấm thẻ dây ở chế độ tự nhận sẽ chuyển sang chọn dây; metronome có "Không nhấn" và phản hồi lần chạm đầu; nút "Dừng" nổi khi công cụ nhúng trong bài học đang phát mà đã cuộn khỏi màn hình; liên kết "← Công cụ"; phím mũi tên trên bản đồ cần đàn; khoá nhạc vẽ lại.
- Bài học: bề rộng đọc ≤ ~68 ký tự, "← Bài trước"/"Bài tiếp theo →" ở mọi bài, ô tự kiểm hình vuông bo góc, chú thích công cụ không viết hoa, trang bài chưa mở rõ ràng hơn; hộp thành công dùng dấu tick; Hôm nay giải thích quy tắc 5 phút, bỏ vòng trang trí; biểu đồ 14 ngày có mốc 5 phút và nhãn tháng; cài đặt thanh trượt ngưỡng cent cùng thang 3–60.
- Vòng rà soát cuối: sơ đồ khung tay trái đúng thứ tự ngón (ngón 1 gần đầu cần) có test toạ độ, sơ đồ cầm vĩ có ngón cái cong rõ và cẳng tay về phía gốc vĩ; bản đồ cần đàn nằm ngang giữ vùng chạm ≥ 44 px (cột bản đồ cuộn dọc); nút "Bắt đầu" của metronome luôn trên thanh điều hướng; nút "Dừng" nổi nói rõ dừng gì; tuner không nhảy bố cục giữa các chế độ; thanh trượt ngưỡng cent lộ giới hạn thật; bài 4.5 ghi đúng "hai dây"; bề rộng đọc bài học ≈ 70 ký tự.
- Sơ đồ: thêm token vật liệu (gỗ mun, gậy vĩ, lông vĩ, vecni) giữ đúng màu ở cả hai giao diện, có viền; vẽ lại sơ đồ cầm vĩ, khung tay trái, tư thế, cổ tay trái, điểm tiếp xúc, mức khuỷu tay; chữ trong sơ đồ ≥ 12 px ở 390 px.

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
