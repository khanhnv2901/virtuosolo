# Virtuosolo

Trang web cho người tự học nhạc cụ (trước mắt: violin). Ứng dụng tĩnh, không backend.

**Đọc `docs/SPEC.md` trước khi làm bất cứ việc gì** — đó là nguồn sự thật về phạm vi, kiến trúc, thiết kế và giáo trình.

## Lệnh

```
pnpm install
pnpm dev          # máy chủ phát triển
pnpm lint         # ESLint
pnpm typecheck    # tsc --noEmit
pnpm test         # Vitest
pnpm build        # build production vào dist/
pnpm e2e          # Playwright (Chromium, micro giả)
```

## Quy ước

- TypeScript strict, không `any`, không `// @ts-ignore`.
- `src/music/` và `src/audio/pitch/` là code thuần (không React/DOM) và phải có unit test.
- `src/features/*` không import lẫn nhau.
- Mọi chuỗi hiển thị cho người dùng nằm trong `src/i18n/` hoặc `src/content/`, ở CẢ HAI ngôn ngữ (`vi` và `en`); không có chữ tiếng Việt cứng ở nơi khác (có test quét mã nguồn). Giáo trình và bài tập tiếng Anh nằm ở `src/content/violin/en/` (chunk riêng, chỉ nạp khi chọn English) và phải khớp cấu trúc với bản tiếng Việt. `t` trong `src/i18n` là proxy tới ngôn ngữ hiện tại: không đọc `t.*` ở cấp module (đọc lúc dựng giao diện).
- Micro luôn mở với `echoCancellation`, `noiseSuppression`, `autoGainControl` = `false`.
- Không dùng ảnh, video, âm thanh, bản nhạc có bản quyền của bên thứ ba. Sơ đồ là SVG tự vẽ; hình bàn tay/tư thế/cây đàn có thể dùng bản khắc **thuộc phạm vi công cộng** (giáo trình violin cũ, ghi nguồn trong file dữ liệu và trên hình) hoặc **hình minh hoạ do dự án tự vẽ**, đồ lại thành vector (`src/content/violin/diagrams/engravings/`).
- Camera/micro: mọi track dừng khi rời màn hình hoặc tab ẩn; đoạn tự quay chỉ nằm trong bộ nhớ (Blob URL, thu hồi khi xoá/rời trang), không lưu, không tải lên.
- Không gọi dịch vụ ngoài lúc chạy (font tự host, không analytics).
- Màu và khoảng cách lấy từ token trong `src/design/tokens.css`, không viết mã màu rời.

## Quy trình

- Không commit thẳng lên `main`. Làm trên nhánh `feat/*` hoặc `fix/*`, mở PR.
- Conventional Commits. Cập nhật `CHANGELOG.md` trong PR.
- Trước khi báo xong: `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` đều xanh, và nói rõ nếu có bước nào chưa chạy được.
- Merge, gắn tag và phát hành do session điều phối quyết định.
