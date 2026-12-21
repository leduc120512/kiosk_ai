# Backend web Kiosk AI (`apps/api`, BE)

Fastify 5 + TypeScript + MongoDB (driver gốc) + Zod. **Cùng khuôn backend ERP Long Đỗ** (`longdo_erp/apps/backend`) để sau gộp:
chép thư mục `src/modules/website-*` sang ERP, thêm `COLLECTIONS` vào `db/collections.ts` của ERP, bỏ module `website-auth` (dùng đăng nhập ERP).

| Phần | Ở đâu | Làm gì |
|---|---|---|
| FE web khách | `apps/web` (Next, cổng 3050) | Web giới thiệu, gửi form về `/website/cong/*` |
| FE trang quản trị | `apps/admin` (Next, cổng 3060) | Giao diện quản trị, chỉ gọi API backend (không đọc MongoDB) |
| **BE** | `apps/api` (Fastify, cổng 3070) | Mọi đọc ghi MongoDB, kiểm dữ liệu, đăng nhập, chống spam |
| Dùng chung | `packages/shared` | Kiểu dữ liệu (`types/website-luu.ts`), luật kiểm form, chống spam, hằng số (`utils/website.ts`) |

## Chạy

1. MongoDB đang chạy (máy dev: cổng 27017, cơ sở dữ liệu `kiosk_web`).
2. Tuỳ chọn: chép `.env.example` thành `.env.local`. Máy dev bỏ trống hết vẫn chạy (vào quản trị không hỏi mật khẩu).
3. Ở thư mục gốc repo: `pnpm dev` (chạy cả backend 3070, quản trị 3060, web 3050); mở web ở http://localhost:3050, quản trị ở http://localhost:3050/quan-tri.
4. Lần đầu (cơ sở dữ liệu trống): `pnpm --filter @kiosk-ai/api db:seed`, hoặc nút "Nạp dữ liệu ban đầu" ở Bảng tin của quản trị.

Bản chạy thật: `pnpm --filter @kiosk-ai/api build` (esbuild đóng gói `dist/server.js`), `pnpm start:api`.
Bắt buộc khai `JWT_SECRET` (không dùng khoá mặc định), `QUAN_TRI_TAI_KHOAN`, `QUAN_TRI_MAT_KHAU`, `CORS_ALLOWLIST`; thiếu thì không khởi động.
Bản đóng gói tự là production khi không khai `NODE_ENV`. Máy dev mặc định nghe ở `localhost`; nghe ra mạng (`SERVER_HOST=0.0.0.0`)
thì cũng bắt buộc tài khoản và khoá riêng (không còn đăng nhập không mật khẩu).

Đặt sau nginx: `TRUST_PROXY_HOPS` = số máy trung gian đứng trước backend (nginx là 1), và đừng mở cổng 3070 ra ngoài
(mở ra thì ai cũng tự đặt `X-Forwarded-For` để né giới hạn theo IP). Trang quản trị gọi backend từ máy chủ Next nên mọi lượt
đăng nhập tính chung IP máy Next: hạn 10 lần sai mỗi 15 phút là chung cho mọi quản trị viên (xem mục Chưa làm).

## Cấu trúc (giống ERP)

```
src/
  server.ts            khởi động, tắt êm
  app.ts               dựng app: logger che dữ liệu nhạy cảm, Zod, bộ xử lý lỗi, plugin, module
  config/env.ts        đọc, kiểm biến môi trường một lần (Zod); nơi khác dùng `env`, không đọc process.env
  db/client.ts         MongoClient dùng chung
  db/collections.ts    tên bảng (tiền tố web_) và `bang()` có kiểu
  db/indexes.ts        chỉ mục (tạo lúc khởi động, lệnh db:indexes)
  lib/http.ts          AppError, notFound/badRequest/..., paginated, bộ xử lý lỗi chung
  lib/nhat-ky.ts       ghiNhatKy(ai, viec)
  lib/chong-spam.ts    đếm lượt theo cổng (MongoDB), ghi lần chặn
  plugins/             db, jwt, auth (requireAuth, requireRoles), security (helmet, CORS, rate-limit)
  modules/website-<khu>/
    website-<khu>.route.ts    đường dẫn, schema Zod của thân, query, params; gọi service; không chạm MongoDB
    website-<khu>.service.ts  nghiệp vụ, đọc ghi MongoDB qua bang(), ném AppError
    website-<khu>.schema.ts   (khi schema dài) schema Zod dùng ở route
  modules/index.ts     danh sách module được đăng ký
```

## Quy ước API

- Đường dẫn: quản trị `/website/<khu>/...` (cần đăng nhập: `preHandler: app.requireAuth`); khách `/website/cong/...` (công khai).
- Thành công: `{ data }`. Danh sách luôn phân trang (`?limit=50&offset=0`): `{ data, meta: { total, limit, offset, hasMore } }` (`paginated()`).
- Lỗi: `{ error: { code, message } }`, `message` tiếng Việt hiện được cho người dùng. Mã: `VALIDATION_ERROR` (400),
  `BAD_REQUEST`, `UNAUTHORIZED` (401), `FORBIDDEN`, `NOT_FOUND`, `CONFLICT` (409), `RATE_LIMITED` (429, có Retry-After), `DB_UNAVAILABLE` (503), `INTERNAL`.
- Kiểm mọi dữ liệu vào bằng Zod ở route (body, query, params), kiểm nghiệp vụ ở service. Không tin dữ liệu từ trình duyệt.
- Người thao tác: `tenNguoi(req)` (plugins/auth.plugin.ts); mọi thao tác sửa ghi `ghiNhatKy(ai, viec)`.
- Ngày giờ trả về dạng chuỗi ISO; trang quản trị tự đổi lại thành Date.
- Luật Long Đỗ: xoá là xoá mềm (`xoaLuc` hoặc trạng thái `da-xoa`), không xoá cứng dữ liệu nghiệp vụ, không đổi `_id` bằng xoá rồi thêm;
  danh sách luôn phân trang; không `any`; không em dash; không đọc giá trị trong `.env*`; dữ liệu thật, không dựng dữ liệu hay chức năng giả.

## Chống spam (theo ERP Long Đỗ)

- Chung: không token thì 30 lần mỗi phút mỗi IP; có token 300 lần mỗi phút mỗi người (`@fastify/rate-limit`). Quá thì 429 `RATE_LIMITED`.
- Riêng cổng (đếm trong MongoDB, giữ qua khởi động lại): liên hệ, nhận tin 5 lần mỗi 10 phút; ứng tuyển 3 lần.
- Ô bẫy `website`, điền form dưới 3 giây (`_moLuc`): trả như đã nhận, không lưu. Cùng số gửi lại trong 24 giờ: gộp. Nội dung giống rác: vào mục Rác.
- Đăng nhập sai 10 lần trong 15 phút mỗi IP: khoá tới hết cửa sổ.
- Lần bị chặn ghi `web_chan_spam` (tự xoá sau 30 ngày) và nhật ký (một lần mỗi phút mỗi IP mỗi cổng), IP che phần cuối, không ghi nội dung.

## Cổng công khai cho web khách (`/website/cong/*`)

Web khách (`apps/web`, `NEXT_PUBLIC_API_URL=http://localhost:3070/website/cong`) đọc mọi nội dung qua đây
và gửi form về đây. Chỉ trả bản **đã xuất bản**, không bao giờ trả nháp, chỉ các trường có trong kiểu của web.

**Đọc** (máy chủ Next gọi lúc dựng trang; giới hạn riêng 600 lần mỗi phút):

| Đường dẫn | Trả về |
|---|---|
| `GET /website/cong/chung` | `{ chu, site }`: bảng chữ đã sửa (chữ gốc → chữ đang chạy, chỉ ô đã sửa) và thông tin chung |
| `GET /website/cong/trang-chu` | `DuLieuTrangChu`: danh sách lặp đã xuất bản ghép với phần không phải chữ trong code, giải pháp nổi bật |
| `GET /website/cong/giai-phap`, `/giai-phap/:slug` | `GiaiPhap[]`, `GiaiPhap` |
| `GET /website/cong/tin-tuc`, `/tin-tuc/:slug` | Bài `da-dang`, chưa xoá, mới nhất trước |
| `GET /website/cong/chinh-sach`, `/chinh-sach/:slug` | `ChinhSach[]`, `ChinhSach` |
| `GET /website/cong/tuyen-dung` | Vị trí `dang-tuyen`, còn hạn nộp (giờ Việt Nam), tuyển gấp lên đầu |

**Gửi** (trình duyệt gọi thẳng; CORS chỉ cho `CORS_ALLOWLIST`, máy dev mở cho localhost):

| Đường dẫn | Thân | Trả về |
|---|---|---|
| `POST /website/cong/lien-he` | JSON `hoTen, soDienThoai, nhuCau, congTy?, moTa?, dongY: true, nguon?, trang?, website, _moLuc` | `{ daNhan, maYeuCau }` |
| `POST /website/cong/nhan-tin` | JSON `email, trang?, website, _moLuc` | `{ daNhan }` |
| `POST /website/cong/tuyen-dung/ho-so` | multipart: `viTri?, hoTen, soDienThoai, email, lienKet?, gioiThieu?, dongY=true, trang?, website, _moLuc`, tệp `cv` | `{ daNhan, maHoSo }` |

- `website` là ô bẫy (ẩn, để trống), `_moLuc` là lúc mở form (`Date.now()`): web có sẵn component `OBay`.
- Bằng chứng đồng ý lưu phiên bản trang "Bảo vệ dữ liệu cá nhân" do backend tự tra (không tin số trình duyệt gửi).
- CV: PDF, DOC, DOCX tối đa 5 MB, kiểm theo **nội dung tệp** (không tin đuôi), lưu ở kho riêng `CV_DIR` (mặc định `storage/cv`,
  không public), tên tệp là mã hồ sơ. Quản trị tải qua `GET /website/tuyen-dung/ho-so/:ma/cv` (cần đăng nhập, ghi lịch sử hồ sơ và nhật ký).
- Vị trí đã tạm dừng, đã đóng: 409 `VI_TRI_DA_DONG`. Tệp sai định dạng: 400 `TEP_KHONG_HOP_LE`. Quá 5 MB: 413 `TEP_QUA_LON`.

**Làm mới web**: sau mọi lần ghi thành công ở quản trị (route `/website/...` trừ cổng khách, đăng nhập), backend gọi
`POST <WEB_URL>/api/lam-moi` (header `x-lam-moi-khoa` = `LAM_MOI_KHOA`), gom các lần sửa liền nhau trong 0,8 giây.
Web làm mới mọi trang ngay, không chờ hết nhịp ISR. Máy dev bỏ trống hai biến thì dùng `http://localhost:3050` và khoá dev.

## Bảng (collection) MongoDB, tiền tố `web_`

| Bảng | Khoá | Nội dung |
|---|---|---|
| `web_trang` | id trang | Tên, đường dẫn, thứ tự, danh sách section |
| `web_chu` | `trang\|section\|số` | Một ô chữ: `goc` (chữ trong code), `giaTri` (đang chạy), `banNhap`, `timKiem` (bỏ dấu) |
| `web_danh_sach` | `trang\|section` | Danh sách lặp: cột, `giaTri`, `banNhap` |
| `web_giai_phap`, `web_chinh_sach` | slug | `giaTri` (đúng type `GiaiPhap`, `ChinhSach`), `banNhap`, `phienBan`, `xuatBanLuc` |
| `web_cau_hinh` | `site` | `giaTri` đúng type `CauHinhSite` (menu, chân trang, liên hệ, SEO chung), nháp, phiên bản |
| `web_bai_viet` | id (cố định, đổi đường dẫn chỉ đổi `slug`) | Trường của `BaiViet` (kể cả `video`, `khongIndex`) + `trangThai` (nhap, da-dang, an, da-xoa), `xoaLuc` |
| `web_vi_tri` | id vị trí | `giaTri` (`ViTriTuyenDung`), `trangThai`, `soLuong`, `lyDo` |
| `web_ho_so` | `HS-...` | Ứng viên, CV (tên, KB, đuôi; tệp ở kho riêng `CV_DIR`), `trangThai`, `phongVan` (`ngay` YYYY-MM-DD, `gio`), `ketQua`, `dongY`, `lichSu` |
| `web_yeu_cau` | `KA-YYMMDD-NNNN` | Khách, nhu cầu, nguồn, trang, `trangThai`, `phuTrach`, `ghiChu`, `dongY`, `lichSu`, `timKiem` |
| `web_nhan_tin` | email | `trangThai` (cho-xac-nhan, dang-nhan, da-huy), nguồn, lúc |
| `web_anh` | đường dẫn web | Tên, thư mục, kích thước, KB, `alt`, `xoaLuc` (xoá mềm) |
| `web_phong_ban` | id | Tên, email nhận thư báo, `thanhVien` (người nhận việc), `smtp` (không có mật khẩu), `smtpMatKhau` (AES-256-GCM, không bao giờ trả ra API) |
| `web_luot_gui`, `web_chan_spam`, `web_bo_dem` | | Đếm lượt gửi (tự xoá 24 giờ), lần bị chặn (tự xoá 30 ngày), bộ đếm mã theo ngày |
| `web_nhat_ky` | | `ai`, `viec`, `luc` |

Người phụ trách yêu cầu, người phỏng vấn chọn từ thành viên các phòng ban. Số điện thoại khách, ứng viên luôn che trong API;
`POST .../so-dien-thoai` trả số đủ và ghi nhật ký (NĐ13).

## Seed dữ liệu, chữ mới trong code web

- **MongoDB là bản thật**, code (`packages/shared/src/data`, chữ bọc `chu()`) chỉ là bản nạp lần đầu.
- `pnpm --filter @kiosk-ai/api db:seed`: cơ sở dữ liệu trống thì nạp đủ nội dung từ code (trang, ô chữ, danh sách lặp, giải pháp,
  chính sách, bài viết, vị trí tuyển dụng, thông tin chung, thư viện ảnh, phòng ban) và tạo chỉ mục. Đã có dữ liệu (chạy mỗi lần đưa code lên)
  thì kê lại ô chữ, **giữ chữ đã sửa**, thêm giải pháp, trang chính sách mới có trong code; không ghi đè gì. Không tạo dữ liệu khách.
- Chữ trên web viết trong code bọc `chu("...")`/`chuNoi("...")` (luật: `docs/CHU-WEB.md`). Thêm, đổi chữ thì chạy
  `pnpm --filter @kiosk-ai/api ke-chu` (Python 3, quét các lời gọi `chu()` ra `data/noi-dung-web.json`), rồi `db:seed`.
  Ô mới khớp ô cũ theo chữ gốc nên chữ đã sửa ở quản trị được giữ; chữ gốc bị đổi trong code thì ô đó là ô mới.
- `POST /website/nap-du-lieu` (nút "Nạp dữ liệu ban đầu" ở Bảng tin) chỉ chạy khi cơ sở dữ liệu trống, đã có thì 409. Quản trị không có
  đường nào nạp lại từ code đè lên nội dung đã sửa.

## Chưa làm

- Gửi thư thật qua SMTP (thư báo phòng ban, xác nhận nhận tin hai bước, hẹn phỏng vấn), nút gửi thử.
- Đăng nhập LONGDO (đang dùng tài khoản ở biến môi trường).
- Việc nghiệp vụ còn thiếu (tuyển dụng, thư viện ảnh, nội dung bài có định dạng): `docs/BACKEND.md` mục 4.
- Khi gộp vào ERP: gắn `requireRoles` cho route dữ liệu cá nhân khách (`website-khach`, `website-tuyen-dung`), SMTP (`website-phong-ban`)
  và nạp lại dữ liệu, để mọi tài khoản ERP không tự động đọc được dữ liệu khách.
- Giới hạn đăng nhập sai theo IP thật của người dùng (Next chuyển IP khách sang backend), thay cho IP máy Next.
- Hạn lưu, tự xoá dữ liệu khách tới hạn; tìm, xuất, xoá theo yêu cầu của khách (docs/BACKEND.md mục 6.2).
