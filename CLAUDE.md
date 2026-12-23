# kiosk-ai: luật cho Claude

Web giới thiệu Kiosk AI và trang quản trị của nó. Workspace pnpm, đọc `docs/*.md` trước khi sửa:

| Phần | Thư mục | Ghi chú |
|---|---|---|
| FE web khách | `apps/web` | Next.js 16 (App Router) + Tailwind v4 + Lenis + Swiper + Zustand, cổng 3050, cửa vào duy nhất. Hiệu ứng xuất hiện là CSS tự viết; GSAP chỉ import động khi thật cần |
| FE quản trị | `apps/admin` | Next.js, cổng 3060, khách mở ở `<web>/quan-tri`. Chỉ gọi API, không đọc MongoDB |
| BE | `apps/api` | Fastify + MongoDB + Zod, cổng 3070, khuôn ERP Long Đỗ (route `/website/...`, bảng `web_...`) |
| Dùng chung | `packages/shared` | Kiểu dữ liệu, kiểm form, tiện ích thuần, nguồn dữ liệu đọc qua backend; dữ liệu gốc web và backend cùng dùng (thông tin chung, chữ trợ lý, video) |

## Cấu trúc (chốt 21/12/2026)

- Quản trị là một phần bình thường của web, không phải bản mẫu. **WordPress chỉ là tham khảo giao diện** (một địa chỉ `/quan-tri`, thanh bên, tên mục ngắn);
  cấu trúc (đường dẫn, module, bảng) theo mô hình ERP Long Đỗ. Bảng thanh bên > đường dẫn > module > bảng: `docs/BACKEND.md`.
- **MongoDB là bản thật**, code chỉ là dữ liệu nạp lần đầu. Không thêm đường nào ghi đè nội dung đã sửa bằng bản trong code; không dựng dữ liệu, chức năng giả.
- Mọi đọc ghi dữ liệu viết ở backend (`apps/api/README.md`). Web không có chế độ dữ liệu tĩnh.
- Chữ mới trên web bọc `chu()`/`chuNoi()` (`docs/CHU-WEB.md`), page/layout mới `await napChung()`; thêm chữ hay ảnh giao diện thì `pnpm --filter @kiosk-ai/api ke-web` và `db:seed`.
- **Ảnh tải lên ở quản trị nằm ở kho của backend** (`/kho-anh/...`, phát ở `<NEXT_PUBLIC_API_URL>/anh/...`); backend không đọc ghi thư mục của web.
- **Phần riêng của website ở backend nằm trong `apps/api/src/modules/website-*`** (dùng chung giữa module: `website-chung`), để gộp ERP chỉ cần chép thư mục.
- **Thư mục đặt tên tiếng Anh** theo khuôn monorepo chung: `apps/web`, `apps/admin`, `apps/api`, `packages/shared`; trong app `features/<khu>`
  (vd `contacts`, `recruitment`), `components/layout`, `components/common`, `lib`. Ngoại lệ: thư mục route trong `src/app` giữ tiếng Việt vì là URL,
  module backend giữ `website-<khu>`. Quản trị: mỗi khu `features/<khu>/queries.ts` (đọc), `actions.ts` (server action), `components/`;
  không dồn file vào `lib/`. Cây đầy đủ: `docs/KIEN-TRUC.md`.

## Luật bắt buộc

1. **Mỗi trang đúng một `<h1>`** qua `TieuDeTrang`. Khối: h2 (`TieuDeKhoi`), thẻ con: h3.
2. **Mỗi page có metadata** qua `taoMetadata()` (`src/lib/seo.ts`), trang `[slug]` dùng `generateMetadata`.
3. **Mỗi page khai kiểu render** (`revalidate`, `dynamic = "force-static"` hoặc `"force-dynamic"`), chọn theo `docs/RENDERING.md`. Mặc định ISR; CSR chỉ cho khối tương tác.
4. **Web lấy dữ liệu chỉ qua `duLieu`** (`src/lib/du-lieu.ts`, đọc từ backend), không import thẳng `@kiosk-ai/shared/data` trong page (trừ chữ gốc của trợ lý). Form ở client gửi qua `guiDuLieu` (`src/lib/gui-du-lieu.ts`).
5. **Ảnh chỉ `.webp`, mỗi file dưới 1 MB** trong `public/images`, qua `next/image`, có `alt`. Kích thước từng chỗ: `docs/ANH.md`.
6. **Chỉ 2 màn, mobile trước**: dưới 640px là mobile (class không tiền tố), từ 640px là desktop (`sm:`). Không dùng `xsm:`, `md:`, `lg:`... để đổi bố cục (chốt 15/12/2026; code cũ còn mốc `md:`, chuyển theo đợt). Vuốt: mobile flex `.dai-vuot`, web Swiper (`Slider`). Xem `docs/MOBILE.md`.
   Riêng quản trị (user chốt 23/12/2026): bố cục cột (thanh bên, các màn sửa nhiều cột) đổi ở `lg:` (1024px); dưới đó thanh bên là ngăn kéo, màn sửa về một cột.
7. **Không hardcode màu**: dùng token ở `@theme` (`text-ink`, `bg-soft`, `text-brand`...). Kích thước bằng rem.
8. `packages/shared` không import React DOM, Next. Logic dùng chung (tính toán, kiểm form) để ở đó.
9. `"use client"` chỉ ở component thật sự cần (state, effect, sự kiện, thư viện chạy trình duyệt).
10. Tiếng Việt có dấu, không em dash, không `any`, không đọc giá trị trong `.env*`.
11. **JS tải đầu chỉ gồm phần cần ngay**: hộp thoại, form trong popup, thư viện nặng thì tải khi dùng (xem "Tải JS theo nhu cầu" trong `docs/KIEN-TRUC.md`).

Dự án Kiosk là dự án RIÊNG, không theo quy ước thư mục, nhánh, deploy của Long Đỗ.

## Gate trước khi báo xong

`pnpm typecheck`, `node apps/web/scripts/kiem-chu.mjs` (0 chữ chưa bọc, 0 chỗ thiếu napChung) và `pnpm build` (xem bảng route đúng kiểu render). Build web gọi backend nên backend phải đang chạy.
