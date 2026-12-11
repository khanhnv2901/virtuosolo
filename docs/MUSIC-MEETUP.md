# Music Meetup — thiết kế sơ bộ

Trạng thái: **đã chốt hướng, chưa xây**. Làm sau khi Virtuosolo đạt v1.0. Khi bắt đầu, phần này được chuyển thành một mục thiết kế chi tiết trong `docs/SPEC.md` như các phiên bản trước.

## 1. Mục đích

Người lớn tự học nhạc cụ thường thiếu bạn tập và thiếu người nghe. Music Meetup cho người dùng có hồ sơ đầy đủ ghim mình lên bản đồ với vai trò **người học**, **giáo viên** hoặc **bạn tập**, và lập **nhóm nhỏ** có thời gian, địa điểm rõ ràng để cùng đến tập và chơi nhạc. Mở cho **mọi nhạc cụ**, không chỉ violin.

## 2. Quyết định đã chốt

| # | Chủ đề | Quyết định |
|---|---|---|
| 1 | Tên | Music Meetup (vi và en dùng chung tên) |
| 2 | Nhạc cụ | Mọi nhạc cụ |
| 3 | Máy chủ | PocketBase (Go + SQLite) tự quản, một container cạnh container web; chuyển sang máy chủ riêng ổn định hơn khi cần |
| 4 | Đăng nhập | Tài khoản Google (OAuth2 qua PocketBase) |
| 5 | Ai được vào | Công khai, không cần mã mời |
| 6 | Pháp lý | Ghi rõ trong Điều khoản sử dụng và Chính sách quyền riêng tư; để sẵn chỗ bật xác thực số điện thoại nếu cần (xem §7) |
| 7 | Kiểm duyệt | Chủ dự án là quản trị viên |
| 8 | Thứ tự | Sau v1.0 |

## 3. Kiến trúc

- **Phần học giữ nguyên**: trang tĩnh, chạy offline, tiến độ chỉ nằm trên máy người học, không bắt đăng nhập. Mục Music Meetup là một vùng riêng, nạp lười (lazy chunk), chỉ chạy khi có mạng; máy chủ cộng đồng gặp sự cố thì phần học và công cụ vẫn chạy bình thường, mục Meetup hiện "tạm thời không kết nối được".
- **Ngoại lệ có chủ đích với quy ước "không gọi dịch vụ ngoài lúc chạy"**: chỉ trong mục Meetup, và chỉ hai thứ: máy chủ của chính dự án, và Google cho bước đăng nhập. Không analytics, không bản đồ hay phông chữ từ bên ngoài. `CLAUDE.md` và `docs/SPEC.md` sẽ ghi ngoại lệ này khi bắt đầu làm.
- **PocketBase**: có sẵn xác thực (OAuth2 Google), quy tắc phân quyền theo từng collection, cập nhật thời gian thực (SSE), lưu ảnh đại diện, trang quản trị. Chưa đạt 1.0 nên ghim phiên bản và thử trước khi nâng cấp. Sao lưu thư mục dữ liệu hằng ngày, có mã hoá, thử khôi phục định kỳ.
- **Bí mật và cấu hình máy chủ** (OAuth client secret, khoá SMTP…) nằm ngoài repo công khai.

## 4. Bản đồ

- **MapLibre GL JS** + một tệp **PMTiles** (dữ liệu OpenStreetMap, nền Protomaps) cắt riêng vùng Việt Nam, phục vụ từ máy chủ của dự án. Không dùng máy chủ ô bản đồ công cộng của OpenStreetMap (chính sách của OSM Foundation không cho dùng làm nền ứng dụng). Bắt buộc ghi công "© OpenStreetMap contributors".
- Giới hạn zoom tối đa (vd 14) để tệp nhỏ; đo kích thước khi cắt.
- **Không geocoding công cộng**: chọn tỉnh/thành và quận/huyện từ danh sách có sẵn trong app, rồi chạm bản đồ để chọn chỗ.
- Có **dạng danh sách** song song với bản đồ (trợ năng, máy yếu, người không dùng bản đồ được).

## 5. Dữ liệu (phác thảo collections)

| Collection | Trường chính | Ai đọc / ghi |
|---|---|---|
| `users` (auth) | Google id, email (không công khai) | chỉ chủ tài khoản và quản trị viên |
| `profiles` | tên hiển thị, ảnh (tuỳ chọn), nhạc cụ[], trình độ, vai trò (người học / giáo viên tự khai / bạn tập), giới thiệu ngắn, ngày sinh (chỉ để kiểm tra 18+, không hiện), `complete` | mọi người đăng nhập đọc phần công khai; chỉ chủ sửa |
| `pins` | profile, ô lưới đã làm tròn (không lưu toạ độ gốc), khu vực (tỉnh/quận) | đọc: người đăng nhập; ghi: chủ, chỉ khi hồ sơ đủ |
| `groups` | người tạo, tiêu đề, nhạc cụ, trình độ, bắt đầu/kết thúc, tên nơi công cộng, địa chỉ, toạ độ nơi hẹn, khu vực, số người tối đa (2–8), ghi chú | khu vực và thông tin chung: người đăng nhập; **địa chỉ và toạ độ cụ thể: chỉ thành viên**; ghi: người tạo |
| `memberships` | group, profile, trạng thái | thành viên nhóm và người tạo |
| `reports` | người báo, đối tượng (hồ sơ/nhóm), lý do, ghi chú, trạng thái | người báo (của mình) và quản trị viên |
| `blocks` | người chặn, người bị chặn | chỉ người chặn |

Nhóm quá thời gian kết thúc thì tự đóng, và tự xoá sau một thời gian (vd 30 ngày). Xoá tài khoản là xoá ngay hồ sơ, ghim, tư cách thành viên.

## 6. An toàn (mặc định, không tuỳ chọn)

1. **Không bao giờ lộ vị trí chính xác của một người**: ghim cá nhân làm tròn về ô lưới khoảng 2 km tại máy chủ trước khi lưu; không dùng GPS tự động.
2. **Chỉ hẹn ở nơi công cộng** (quán cà phê, cửa hàng nhạc cụ, nhà văn hoá, công viên…); người tạo xác nhận. Địa chỉ cụ thể chỉ hiện với người đã vào nhóm.
3. **Chỉ người từ 18 tuổi** (khai ngày sinh khi tạo hồ sơ).
4. **Không có tin nhắn riêng 1–1** ở bản đầu; trao đổi trong trang nhóm.
5. **Báo cáo và chặn** ở mọi hồ sơ, nhóm; hàng chờ kiểm duyệt; đối tượng bị báo cáo nhiều lần bị ẩn tạm thời chờ xem xét; giới hạn tần suất tạo nhóm, tham gia, gửi nội dung.
6. **"Giáo viên" là tự khai**, hiển thị rõ "tự giới thiệu, chưa xác minh". Dự án không đứng ra bảo đảm, không nhận thanh toán.
7. **Lời nhắc an toàn** trước lần gặp đầu (gặp nơi đông người, báo người thân, tự đi lại, cân nhắc không mang nhạc cụ đắt tiền đến buổi đầu).
8. Quản trị viên dùng MFA; phiên đánh giá độc lập thử vượt quyền (đọc địa chỉ nhóm khi không phải thành viên, sửa hồ sơ người khác…) trước mỗi lần phát hành.

## 7. Pháp lý (ghi nhận, chưa có ý kiến luật sư)

- **Nghị định 147/2024/NĐ-CP** (hiệu lực 25/12/2024): mạng xã hội phải xác thực tài khoản bằng số điện thoại di động Việt Nam (hoặc số định danh cá nhân), chỉ tài khoản đã xác thực mới được đăng nội dung. Music Meetup có hồ sơ công khai và nhóm nên có thể thuộc diện này. Quyết định hiện tại: chưa xác thực số điện thoại ở bản đầu; kiến trúc để sẵn chỗ bật (trường `phoneVerified`, bước xác thực trước khi tạo nhóm) nếu cần.
- **Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15** (hiệu lực 1/1/2026) và **Nghị định 356/2025/NĐ-CP**: dữ liệu vị trí là dữ liệu nhạy cảm. Cần: Chính sách quyền riêng tư (vi + en), đồng ý rõ ràng cho từng mục đích (hồ sơ công khai, ghim vị trí), quyền xem/sửa/xoá và xoá tài khoản, thu thập tối thiểu.
- **Điều khoản sử dụng** (vi + en) nêu: chỉ người từ 18 tuổi, nội dung bị cấm, quyền gỡ nội dung và khoá tài khoản, dự án không chịu trách nhiệm về các buổi gặp, vai trò "giáo viên" là tự khai.

## 8. Phạm vi bản đầu

- Đăng nhập Google; hồ sơ bắt buộc (§5); chỉ khi hồ sơ đủ mới được ghim và lập/tham gia nhóm.
- Bản đồ + danh sách: ghim người (làm tròn) và nhóm; lọc theo vai trò, nhạc cụ, trình độ, khu vực, thời gian.
- Nhóm: tạo, sửa, huỷ; tham gia, rời; danh sách thành viên; ghi chú của người tạo; tự đóng khi qua giờ.
- An toàn và quản trị theo §6; Điều khoản và Chính sách theo §7.
- vi + en, trợ năng như phần còn lại của app (axe trong e2e).

Để sau: trò chuyện trong nhóm, nhắc lịch qua email, nhóm định kỳ, đánh giá sau buổi tập, tin nhắn riêng có đồng ý hai chiều, liên kết trình độ với chặng đang học trên Virtuosolo (chỉ khi người dùng đồng ý).

## 9. Nguồn tham khảo

- Nghị định 147: [VOV](https://vov.vn/xa-hoi/tu-ngay-2512-nguoi-dung-mang-xa-hoi-can-luu-y-gi-ve-xac-thuc-tai-khoan-post1141133.vov), [Nhân Dân](https://nhandan.vn/quy-dinh-moi-ve-tai-khoan-mang-xa-hoi-post845059.html), [LuatVietnam](https://luatvietnam.vn/tin-van-ban-moi/tu-25-12-2024-tai-khoan-mang-xa-hoi-da-xac-thuc-bang-so-dien-thoai-moi-duoc-dang-bai-186-99855-article.html)
- Bảo vệ dữ liệu cá nhân: [KPMG — Luật 2025](https://kpmg.com/vn/vi/home/phan-tich-chuyen-sau/2025/06/vietnam-new-personal-data-protection-law.html), [EY — Nghị định 356/2025](https://www.ey.com/vi_vn/technical/tax/tax-and-law-updates/nghi-dinh-so-356-2025-nd-cp-quy-dinh-chi-tiet-mot-so-dieu-va-bien-phap-thi-hanh-luat-bao-ve-du-lieu-ca-nhan), [KPMG — Nghị định 13](https://kpmg.com/vn/vi/home/phan-tich-chuyen-sau/2023/04/nghi-dinh-13-ve-bao-ve-du-lieu-ca-nhan.html)
- Bản đồ: [Chính sách ô bản đồ OSMF](https://operations.osmfoundation.org/policies/tiles/), [Protomaps FAQ](https://protomaps.com/faq)
- Máy chủ: [PocketBase và Supabase](https://dev.to/selfhostingsh/pocketbase-vs-supabase-h1l)
