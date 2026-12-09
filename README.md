# Virtuosolo

Trang web cho người **tự học violin**: lên dây, giữ nhịp, luyện cao độ bằng micro và một giáo trình đi từ con số không — tất cả chạy ngay trong trình duyệt, âm thanh không rời khỏi máy bạn.

- Đặc tả sản phẩm và kiến trúc: [docs/SPEC.md](docs/SPEC.md)
- Quy ước phát triển: [CLAUDE.md](CLAUDE.md)
- Lịch sử thay đổi: [CHANGELOG.md](CHANGELOG.md)

## Phát triển

```
pnpm install
pnpm dev          # máy chủ phát triển
pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm e2e
```

`pnpm build` tạo `dist/` — site tĩnh thuần, phục vụ được bằng bất kỳ máy chủ tĩnh nào; nếu đặt dưới đường dẫn con thì build với `VITE_BASE=/duong-dan/ pnpm build`. Biểu tượng PWA sinh bằng `node scripts/gen-icons.mjs`.
