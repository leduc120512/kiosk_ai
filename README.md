# kiosk-ai

Web giới thiệu Kiosk AI và trang quản trị của nó. Workspace pnpm:

Một địa chỉ cho tất cả, như WordPress: web khách ở `http://localhost:3050`, trang quản trị ở `http://localhost:3050/quan-tri`.
Web khách chuyển tiếp mọi đường `/quan-tri/...` sang app quản trị chạy sau lưng; người dùng không cần biết cổng 3060, 3070.

| Phần | Thư mục | Cổng trong | Lệnh chạy riêng |
|---|---|---|---|
| FE web khách (Next.js), cửa vào duy nhất | `apps/web` | 3050 | `pnpm dev:web` |
| FE trang quản trị (Next.js, `basePath` `/quan-tri`, chỉ gọi API) | `apps/admin` | 3060 | `pnpm dev:admin` |
| BE (Fastify + MongoDB, khuôn ERP Long Đỗ) | `apps/api` | 3070 | `pnpm dev:api` |
| Dùng chung FE và BE | `packages/shared` | | |

Mọi nội dung web khách (chữ, giải pháp, bài viết, tuyển dụng, chính sách, thông tin chung) nằm trong MongoDB, sửa ở trang quản trị,
web đọc qua backend. Form liên hệ, nhận tin, ứng tuyển (kèm CV), trợ lý để lại số đều gửi về backend.

## Chạy (máy dev)

Cần MongoDB chạy ở `127.0.0.1:27017` (cơ sở dữ liệu `kiosk_web`), Node 22, pnpm.

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local    # web đọc từ backend (api)
pnpm --filter @kiosk-ai/api db:seed        # lần đầu: nạp nội dung vào MongoDB
pnpm dev          # chạy cả backend, quản trị, web: mở http://localhost:3050 và http://localhost:3050/quan-tri
pnpm typecheck
pnpm webp         # đổi ảnh trong apps/web/assets-src sang webp
pnpm --filter @kiosk-ai/api ke-web    # kê chữ, ảnh giao diện trong code web (sau khi đổi chữ, ảnh) rồi db:seed
```

`pnpm build` của web gọi backend để dựng trang, nên backend phải đang chạy. Sửa ở quản trị thì web tự làm mới (backend gọi `/api/lam-moi` của web).
Chữ trên web: `docs/CHU-WEB.md`.

Ảnh có hai nguồn: ảnh giao diện nằm trong code web (`apps/web/public/images`, theo git); ảnh tải lên ở quản trị nằm ở kho riêng
của backend (`ANH_DIR`, mặc định `apps/api/storage/anh`, không commit), backend phát ở `<NEXT_PUBLIC_API_URL>/anh/...`.
Backend không đọc ghi thư mục của web, nên web chạy ở máy nào cũng hiện được ảnh tải lên.

## Tài liệu

- [Kiến trúc, cây thư mục, luồng dữ liệu](docs/KIEN-TRUC.md)
- [Chọn SSG, ISR, SSR, CSR](docs/RENDERING.md)
- [Luật SEO, một h1 mỗi trang, ảnh webp](docs/SEO.md)
- [Chỉ 2 màn: dưới 640px mobile, từ 640px desktop; Swiper và flex](docs/MOBILE.md)
- [Video: đang đặt ở đâu, cách thay video thật](docs/VIDEO.md)
- [Trang quản trị và backend: mô hình (học WordPress ở giao diện, cấu trúc theo ERP), thanh bên > đường dẫn > module > bảng, việc chưa làm](docs/BACKEND.md)
- [Backend: cách chạy, API, bảng dữ liệu, chống spam](apps/api/README.md)
- [Chữ trên web sửa được ở quản trị: chu(), chuNoi()](docs/CHU-WEB.md)
- [Trang quản trị: cách chạy, đăng nhập, các mục](apps/admin/README.md)
- [Giao diện mobile mới: gom khối dài thành slide tự chuyển 5 giây](docs/MOBILE-GIAO-DIEN-MOI.md)

## Đưa lên máy thật

### Cách nên dùng: một máy (VPS) chạy cả ba phần sau nginx

Backend và MongoDB đằng nào cũng phải tự chạy, nên để web, quản trị chạy cùng máy là gọn nhất: một chỗ deploy, quản trị không đi
vòng qua web, build web gọi backend ngay trong máy. Mẫu nginx: `deploy/nginx.conf.example`.

1. Máy có Node 22, pnpm, MongoDB, nginx. Lấy code về, `pnpm install --frozen-lockfile`.
2. Biến môi trường (chép từ từng `.env.example`):
   - `apps/api/.env.local`: `JWT_SECRET`, `QUAN_TRI_TAI_KHOAN`, `QUAN_TRI_MAT_KHAU`, `CORS_ALLOWLIST=https://kiosk.vn`, `TRUST_PROXY_HOPS=1`,
     `WEB_URL=http://127.0.0.1:3050`, `LAM_MOI_KHOA`, `SMTP_KHOA`; `CV_DIR`, `ANH_DIR` nếu muốn để kho ngoài thư mục code.
   - `apps/web/.env.local`: `NEXT_PUBLIC_URL_GOC=https://kiosk.vn`, `NEXT_PUBLIC_API_URL=https://api.kiosk.vn/website/cong`, `LAM_MOI_KHOA` (trùng backend).
   - `apps/admin/.env.local`: `BACKEND_URL=http://127.0.0.1:3070`, `WEB_HOST=kiosk.vn`.
3. Backend trước: `pnpm --filter @kiosk-ai/api build`, `pnpm --filter @kiosk-ai/api db:seed`, rồi chạy `pnpm start:api` (pm2 hoặc systemd).
4. Web và quản trị: `pnpm --filter @kiosk-ai/web --filter @kiosk-ai/admin build`, rồi `pnpm start:web`, `pnpm start:admin`.
5. nginx theo `deploy/nginx.conf.example`, bật HTTPS. Chỉ mở cổng 80, 443.

Mỗi lần đưa code mới: `git pull`, `pnpm install`, build backend, `db:seed` (thêm chữ, ảnh giao diện mới, giữ mọi chỗ đã sửa), khởi động lại
backend, rồi build và khởi động lại web, quản trị. Sao lưu: MongoDB (`mongodump`) và hai kho `storage/cv`, `storage/anh`.

### Cách khác: web trên Vercel

Chạy được (ảnh tải lên lấy từ backend nên không còn phụ thuộc thư mục web), nhưng vẫn phải tự chạy backend, quản trị, MongoDB ở máy khác:

- Backend phải có địa chỉ công khai còn sống lúc Vercel build (build web gọi backend). Backend khai `WEB_URL` = địa chỉ web trên Vercel,
  `CORS_ALLOWLIST` có địa chỉ đó, `LAM_MOI_KHOA`.
- Quản trị: web khai `QUAN_TRI_URL` = địa chỉ app quản trị, Vercel chuyển tiếp `/quan-tri` sang đó (hai lần chuyển tiếp, web sập là quản trị cũng sập).

#### Cấu hình Vercel

App Next.js nằm ở `apps/web`, thư mục gốc chỉ là workspace pnpm. Trong Vercel, mục Settings > Build and Deployment:

- **Root Directory**: `apps/web`, bật "Include files outside the root directory" (cần `packages/shared`).
- Framework, lệnh cài và lệnh build đã chốt trong `apps/web/vercel.json`. Output Directory để mặc định, không override.
- Biến môi trường: xem `apps/web/.env.example` (`NEXT_PUBLIC_URL_GOC` = địa chỉ web thật, `NEXT_PUBLIC_API_URL` = cổng công khai
  của backend đã đưa lên mạng, `LAM_MOI_KHOA` trùng với backend). Backend phải gọi được từ máy build của Vercel; backend khai
  `WEB_URL` (địa chỉ web), `CORS_ALLOWLIST` (có địa chỉ web), `LAM_MOI_KHOA`.

Để Root Directory là thư mục gốc sẽ lỗi `No Output Directory named "public"`.
