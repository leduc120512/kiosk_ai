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
- [Chỉ 2 màn: dưới 640px mobile, từ 640px desktop; Swiper và flex](docs/MOBILE.md)
- [Video: đang đặt ở đâu, cách thay video thật](docs/VIDEO.md)
- [Giao diện mobile mới: gom khối dài thành slide tự chuyển 5 giây](docs/MOBILE-GIAO-DIEN-MOI.md)

## Deploy lên Vercel

App Next.js nằm ở `apps/web`, thư mục gốc chỉ là workspace pnpm. Trong Vercel, mục Settings > Build and Deployment:

- **Root Directory**: `apps/web`, bật "Include files outside the root directory" (cần `packages/shared`).
- Framework, lệnh cài và lệnh build đã chốt trong `apps/web/vercel.json`. Output Directory để mặc định, không override.
- Biến môi trường: xem `apps/web/.env.example` (`NEXT_PUBLIC_URL_GOC` = địa chỉ web thật).

Để Root Directory là thư mục gốc sẽ lỗi `No Output Directory named "public"`.
