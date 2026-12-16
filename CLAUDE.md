# kiosk-web-fe: luật cho Claude

Web giới thiệu Next.js 16 (App Router) + Tailwind v4 + Lenis + Swiper + Zustand. Hiệu ứng xuất hiện là CSS tự viết; GSAP tạm không dùng (chỉ import động khi thật cần). Workspace pnpm: `apps/web`, `packages/shared`. Đọc `docs/*.md` trước khi sửa.

## Luật bắt buộc

1. **Mỗi trang đúng một `<h1>`** qua `TieuDeTrang`. Khối: h2 (`TieuDeKhoi`), thẻ con: h3.
2. **Mỗi page có metadata** qua `taoMetadata()` (`src/lib/seo.ts`), trang `[slug]` dùng `generateMetadata`.
3. **Mỗi page khai kiểu render** (`revalidate`, `dynamic = "force-static"` hoặc `"force-dynamic"`), chọn theo `docs/RENDERING.md`. Mặc định ISR; CSR chỉ cho khối tương tác.
4. **Lấy dữ liệu chỉ qua `duLieu`** (`src/lib/du-lieu.ts`), không import thẳng `@kiosk-web/shared/data` trong page (trừ `CAU_HINH_SITE`). Form ở client gửi qua `guiDuLieu` (`src/lib/gui-du-lieu.ts`), không import `duLieu` trong component client.
5. **Ảnh chỉ `.webp`, mỗi file dưới 1 MB** trong `public/images`, qua `next/image`, có `alt`. Kích thước từng chỗ: `docs/ANH.md`.
6. **Chỉ 2 màn, mobile trước**: dưới 640px là mobile (class không tiền tố), từ 640px là desktop (`sm:`). Không dùng `xsm:`, `md:`, `lg:`... để đổi bố cục (chốt 15/12/2026; code cũ còn mốc `md:`, chuyển theo đợt). Vuốt: mobile flex `.dai-vuot`, web Swiper (`Slider`). Xem `docs/MOBILE.md`.
7. **Không hardcode màu**: dùng token ở `@theme` (`text-ink`, `bg-soft`, `text-brand`...). Kích thước bằng rem.
8. `packages/shared` không import React DOM, Next. Logic dùng chung (tính toán, kiểm form) để ở đó.
9. `"use client"` chỉ ở component thật sự cần (state, effect, sự kiện, thư viện chạy trình duyệt).
10. Tiếng Việt có dấu, không em dash, không `any`, không đọc giá trị trong `.env*`.
11. **JS tải đầu chỉ gồm phần cần ngay**: hộp thoại, form trong popup, thư viện nặng thì tải khi dùng (xem "Tải JS theo nhu cầu" trong `docs/KIEN-TRUC.md`).

Dự án Kiosk là dự án RIÊNG, không theo quy ước thư mục, nhánh, deploy của Long Đỗ.

## Gate trước khi báo xong

`pnpm typecheck` và `pnpm build` (xem bảng route đúng kiểu render).
