# kiosk-web-fe

Web giới thiệu (Kiosk AI) bằng Next.js. Hiện tại chỉ có giao diện, chạy bằng data tĩnh; backend làm sau.

## Chạy

```bash
pnpm install
pnpm dev          # http://localhost:3050
pnpm typecheck
pnpm build && pnpm start
pnpm webp         # đổi ảnh trong apps/web/assets-goc sang webp
```

Biến môi trường: chép `apps/web/.env.example` thành `apps/web/.env.local`.

## Tài liệu

- [Kiến trúc, cây thư mục, luồng dữ liệu](docs/KIEN-TRUC.md)
- [Chọn SSG, ISR, SSR, CSR](docs/RENDERING.md)
- [Luật SEO, một h1 mỗi trang, ảnh webp](docs/SEO.md)
- [Giao diện mobile (xsm) và web, Swiper và flex](docs/MOBILE.md)
