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

Ảnh có hai nguồn: ảnh giao diện nằm trong code web (`apps/web/public/images`, theo git); ảnh tải lên ở quản trị lưu ngay trong
MongoDB (bảng `web_kho_anh`, CV ứng viên ở `web_kho_cv`), backend phát ở `<NEXT_PUBLIC_API_URL>/anh/...`.
Backend không ghi ổ đĩa, nên chạy ở máy không giữ ổ đĩa (Render gói miễn phí) vẫn không mất tệp, và web ở máy nào cũng hiện được ảnh.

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
   - `apps/api/.env.local`: `JWT_SECRET`, `CORS_ALLOWLIST=https://kiosk.vn`, `TRUST_PROXY_HOPS=1`,
     `WEB_URL=http://127.0.0.1:3050`, `LAM_MOI_KHOA`, `SMTP_KHOA`.
   - `apps/web/.env.local`: `NEXT_PUBLIC_SITE_URL=https://kiosk.vn`, `NEXT_PUBLIC_API_URL=https://api.kiosk.vn/website/cong`, `LAM_MOI_KHOA` (trùng backend).
   - `apps/admin/.env.local`: `BACKEND_URL=http://127.0.0.1:3070`, `WEB_HOST=kiosk.vn`.
3. Backend trước: `pnpm --filter @kiosk-ai/api build`, `pnpm --filter @kiosk-ai/api db:seed`, rồi chạy `pnpm start:api` (pm2 hoặc systemd).
   Tạo tài khoản quản trị đầu tiên: `pnpm --filter @kiosk-ai/api tai-khoan -- --tai-khoan admin --ho-ten "Họ tên"` (in mật khẩu tạm một lần,
   lần đăng nhập đầu phải đổi). Các tài khoản sau thêm ở Hệ thống > Tài khoản.
4. Web và quản trị: `pnpm --filter @kiosk-ai/web --filter @kiosk-ai/admin build`, rồi `pnpm start:web`, `pnpm start:admin`.
5. nginx theo `deploy/nginx.conf.example`, bật HTTPS. Chỉ mở cổng 80, 443.

Mỗi lần đưa code mới: `git pull`, `pnpm install`, build backend, `db:seed` (thêm chữ, ảnh giao diện mới, giữ mọi chỗ đã sửa), khởi động lại
backend, rồi build và khởi động lại web, quản trị. Sao lưu: MongoDB (`mongodump`), gồm cả ảnh tải lên và CV.

### Gói miễn phí: Render + Vercel + Atlas (đang dùng từ 21/12/2026)

| Phần | Chạy ở | Địa chỉ (ví dụ, đặt tên project như dưới thì ra địa chỉ này nếu tên còn trống) |
|---|---|---|
| MongoDB | Atlas M0, AWS Singapore | chuỗi `mongodb+srv://...` |
| Backend `apps/api` | Render free (`render.yaml`), Singapore | `https://kiosk-ai-api.onrender.com` |
| Quản trị `apps/admin` | Vercel project `kiosk-ai-admin` | `https://kiosk-ai-admin.vercel.app` (khách mở qua web `/quan-tri`) |
| Web `apps/web` | Vercel project `kiosk-ai-web` | `https://kiosk-ai-web.vercel.app` |

Giới hạn của gói miễn phí và cách đã xử lý:

- Render free không giữ ổ đĩa: backend không ghi ổ đĩa, ảnh tải lên và CV lưu trong MongoDB (`web_kho_anh`, `web_kho_cv`).
- Render free ngủ sau khoảng 15 phút không ai gọi (lần gọi sau chờ gần một phút, Vercel build web có thể lỗi vì gọi backend quá lâu):
  đặt lịch gọi `https://<địa chỉ Render>/health` mỗi 10 phút (cron-job.org). 750 giờ miễn phí mỗi tháng đủ cho một server chạy suốt.
- Atlas M0 có 512 MB cho cả dữ liệu, ảnh (tối đa 1 MB mỗi ảnh) và CV (tối đa 5 MB mỗi CV).
- Vercel Hobby chỉ cho dùng cá nhân, không thương mại: web công ty chạy thật nên lên gói Pro hoặc chuyển sang VPS ở trên.

Dựng lần đầu (code phải đã đẩy lên GitHub):

1. **Render**: New > Blueprint, chọn repo, Render đọc `render.yaml`. Điền các biến `sync: false`: `MONGODB_URI` (chuỗi Atlas),
   `WEB_URL` và `CORS_ALLOWLIST` (địa chỉ web Vercel, vd `https://kiosk-ai-web.vercel.app`), `LAM_MOI_KHOA` (chuỗi ngẫu nhiên dài,
   ghi lại để khai ở Vercel). `JWT_SECRET`, `SMTP_KHOA` Render tự sinh.
2. **Atlas**: trang dịch vụ trên Render > Connect > Outbound, chép các dải IP đi ra; Atlas > Network Access > IP Access List thêm từng dải.
   Không mở `0.0.0.0/0`. Mở `https://<địa chỉ Render>/health` thấy `{"data":{"ok":true}}` là backend đã vào được Atlas.
3. **Vercel, quản trị**: Add New > Project, chọn repo, tên `kiosk-ai-admin`, Root Directory `apps/admin`. Biến môi trường:
   `BACKEND_URL` = địa chỉ Render, `WEB_HOST` = host web (vd `kiosk-ai-web.vercel.app`, không có https), `ENABLE_EXPERIMENTAL_COREPACK=1`.
4. **Vercel, web**: project `kiosk-ai-web`, Root Directory `apps/web`. Biến môi trường: `NEXT_PUBLIC_SITE_URL` = địa chỉ web,
   `NEXT_PUBLIC_API_URL` = `<địa chỉ Render>/website/cong`, `LAM_MOI_KHOA` (trùng Render), `QUAN_TRI_URL` = địa chỉ quản trị ở bước 3,
   `ENABLE_EXPERIMENTAL_COREPACK=1`.
5. **cron-job.org**: tạo lịch GET `<địa chỉ Render>/health` mỗi 10 phút.
6. Vào `<địa chỉ web>`, bấm **Đăng nhập** ở đầu trang (hoặc mở `/quan-tri`), đăng nhập bằng tài khoản quản trị trong MongoDB.

Đổi tên miền thật sau này: sửa `WEB_URL`, `CORS_ALLOWLIST` ở Render; `WEB_HOST` ở quản trị; `NEXT_PUBLIC_SITE_URL` ở web.
Thêm chữ, ảnh giao diện mới trong code: chạy `pnpm --filter @kiosk-ai/api db:seed` trên máy (máy có `apps/api/.env.local` trỏ Atlas).

#### Cấu hình Vercel (web và quản trị)

App Next.js nằm ở `apps/web`, `apps/admin`; thư mục gốc chỉ là workspace pnpm. Trong Vercel, mục Settings > Build and Deployment:

- **Root Directory**: `apps/web` (hoặc `apps/admin`), bật "Include files outside the root directory" (cần `packages/shared`).
- Framework, lệnh cài và lệnh build đã chốt trong `vercel.json` của từng app. Output Directory để mặc định, không override.
- `ENABLE_EXPERIMENTAL_COREPACK=1` để Vercel dùng đúng bản pnpm ở `package.json` gốc (`packageManager`).
- Build web gọi backend nên backend phải đang thức lúc build. Quản trị là lần chuyển tiếp thứ hai (web sập là quản trị cũng sập).

Để Root Directory là thư mục gốc sẽ lỗi `No Output Directory named "public"`.
