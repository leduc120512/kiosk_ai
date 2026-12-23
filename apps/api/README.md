# Backend web Kiosk AI (`apps/api`, BE)

Fastify 5 + TypeScript + MongoDB (driver gốc) + Zod. **Cùng khuôn backend ERP Long Đỗ** (`longdo_erp/apps/backend`) để sau gộp
(cách gộp: mục "Gộp vào ERP" cuối tệp).

| Phần | Ở đâu | Làm gì |
|---|---|---|
| FE web khách | `apps/web` (Next, cổng 3050) | Web giới thiệu, gửi form về `/website/cong/*` |
| FE trang quản trị | `apps/admin` (Next, cổng 3060) | Giao diện quản trị, chỉ gọi API backend (không đọc MongoDB) |
| **BE** | `apps/api` (Fastify, cổng 3070) | Mọi đọc ghi MongoDB, kiểm dữ liệu, đăng nhập, chống spam |
| Dùng chung | `packages/shared` | Kiểu dữ liệu (`types/website-luu.ts`), luật kiểm form, chống spam, hằng số (`utils/website.ts`) |

## Chạy

1. MongoDB đang chạy (máy dev: cổng 27017, cơ sở dữ liệu `kiosk_web`).
2. Tuỳ chọn: chép `.env.example` thành `.env.local`. Máy dev bỏ trống hết vẫn chạy.
3. Ở thư mục gốc repo: `pnpm dev` (chạy cả backend 3070, quản trị 3060, web 3050); mở web ở http://localhost:3050, quản trị ở http://localhost:3050/quan-tri.
4. Lần đầu (cơ sở dữ liệu trống): `pnpm --filter @kiosk-ai/api db:seed`, hoặc nút "Nạp dữ liệu ban đầu" ở Bảng tin của quản trị.
5. Chưa có tài khoản quản trị nào thì tạo tài khoản đầu tiên (mục "Tài khoản, đăng nhập" bên dưới). Máy dev hay bản chạy thật đều phải đăng nhập.

Bản chạy thật: `pnpm --filter @kiosk-ai/api build` (esbuild đóng gói `dist/server.js`), `pnpm start:api`.
Bắt buộc khai `JWT_SECRET` (không dùng khoá mặc định), `CORS_ALLOWLIST`; thiếu thì không khởi động.
Bản đóng gói tự là production khi không khai `NODE_ENV`. Máy dev mặc định nghe ở `localhost`; nghe ra mạng (`SERVER_HOST=0.0.0.0`)
thì cũng bắt buộc khoá JWT riêng.

Đặt sau nginx: `TRUST_PROXY_HOPS` = số máy trung gian đứng trước backend (nginx là 1), và đừng mở cổng 3070 ra ngoài
(mở ra thì ai cũng tự đặt `X-Forwarded-For` để né giới hạn theo IP). Trang quản trị gọi backend từ máy chủ Next nên mọi lượt
đăng nhập mang IP máy Next: vì vậy khoá do nhập sai tính theo **tài khoản**, không theo IP (mục "Tài khoản, đăng nhập").

## Tài khoản, đăng nhập

Không có đường vào quản trị nào không cần mật khẩu, kể cả máy dev. Tài khoản lưu ở `web_nguoi_dung`, mật khẩu băm scrypt
(`modules/website-auth/mat-khau.ts`: N=2^15, r=8, p=3, chuỗi lưu ghi kèm thông số), không bao giờ trả ra API.

- **Tài khoản đầu tiên** (hay khi không còn ai vào được): chạy trên máy chủ, không có đường tạo qua web.
  `pnpm --filter @kiosk-ai/api tai-khoan -- --tai-khoan admin --ho-ten "Họ tên"`. Lệnh in mật khẩu tạm ngẫu nhiên một lần
  (hoặc lấy ở biến `MAT_KHAU_MOI`, không in). Thêm `--dat-lai` để đặt lại mật khẩu, mở khoá tài khoản đã có.
- **Mật khẩu do người khác đặt** (lệnh trên, tạo mới hay đặt lại ở quản trị) bắt đổi ở lần đăng nhập tới: tới khi đổi, mọi route
  ngoài `/website/auth/*` trả 403 `PHAI_DOI_MAT_KHAU`, quản trị chuyển sang `/quan-tri/doi-mat-khau`.
- Luật mật khẩu mới: ít nhất 10 ký tự, không chứa tên đăng nhập, không chỉ lặp vài ký tự. Tên đăng nhập: `a-z 0-9 . _ -`, 3 tới 40 ký tự.
- **Phiên** (`web_phien`): mỗi lần đăng nhập một phiên, mã phiên ở claim `sid` của token (cùng tên với ERP), hạn theo `ACCESS_TOKEN_TTL`.
  `requireAuth` kiểm phiên và tài khoản trong MongoDB ở mọi yêu cầu, nên đăng xuất, đổi mật khẩu (đăng xuất các máy khác),
  đặt lại mật khẩu, khoá, xoá tài khoản (đăng xuất mọi máy) có hiệu lực ngay.
- Nhập sai mật khẩu 10 lần trong 15 phút (đăng nhập hay đổi mật khẩu) thì **tài khoản đó** bị khoá tới hết cửa sổ; tài khoản khác vẫn vào.
  Tên không có thật cũng băm một lần và trả cùng câu "Sai tài khoản hoặc mật khẩu", không dò được tên nào có thật.
  Thêm trần chung 30 lần đăng nhập mỗi phút mỗi IP. Đặt lại mật khẩu thì gỡ khoá.
- Không tự khoá, tự xoá, tự đặt lại mật khẩu cho chính mình (người đang thao tác luôn còn hoạt động, hệ thống không mất hết tài khoản).
  Xoá là xoá mềm, tên đăng nhập dùng lại được. Mọi tài khoản đều toàn quyền quản trị website (chưa chia vai trò).

| Đường dẫn | Việc |
|---|---|
| `GET /website/auth/trang-thai` | `{ coTaiKhoan }`: chưa có tài khoản nào thì hộp đăng nhập báo cách tạo |
| `POST /website/auth/dang-nhap` | `{ taiKhoan, matKhau }` → `{ token, hetHan, nguoiDung: { ten, phaiDoiMatKhau } }` |
| `POST /website/auth/dang-xuat` | Xoá phiên hiện tại |
| `GET /website/auth/toi` | `{ id, taiKhoan, ten, role, phaiDoiMatKhau }` |
| `POST /website/auth/doi-mat-khau` | `{ matKhauCu, matKhauMoi }`, đăng xuất các máy khác |
| `GET, POST /website/tai-khoan` | Danh sách (phân trang), tạo `{ taiKhoan, hoTen, matKhau }` |
| `PATCH /website/tai-khoan/:id` | Sửa `{ hoTen }` |
| `POST /website/tai-khoan/:id/dat-lai-mat-khau`, `/khoa`, `/mo-khoa`; `DELETE /website/tai-khoan/:id` | Đặt lại mật khẩu, khoá, mở khoá, xoá mềm |

## Cấu trúc (giống ERP)

```
src/
  server.ts            khởi động, tắt êm
  app.ts               dựng app: logger che dữ liệu nhạy cảm, Zod, bộ xử lý lỗi, plugin, module
  config/env.ts        đọc, kiểm biến môi trường một lần (Zod); nơi khác dùng `env`, không đọc process.env
  db/client.ts         MongoClient dùng chung
  db/nap-du-lieu.ts    lệnh db:seed; db/ensure-indexes.ts: lệnh db:indexes
  lib/http.ts          AppError, notFound/badRequest/..., paginated, bộ xử lý lỗi chung (y như ERP)
  plugins/             db, jwt, auth (requireAuth, requireRoles), security (helmet, CORS, rate-limit)
  modules/website-chung/   phần riêng của website mà nhiều module dùng (không có route, autoload của ERP bỏ qua):
    bang.ts            tên bảng (tiền tố web_, BANG_WEB) và `bang()` có kiểu
    chi-muc.ts         chỉ mục (tạo lúc khởi động, lệnh db:indexes)
    nhat-ky.ts         ghiNhatKy(ai, viec)            nguoi-thao-tac.ts  tenNguoi(req)
    truy-van.ts        MOI_TRANG, trangQuery, thoatRegex
    chong-spam.ts      đếm lượt theo cổng (MongoDB), ghi lần chặn
    kho-cv.ts          kho CV (web_kho_cv)            kho-anh.ts  kho ảnh tải lên (web_kho_anh), danh sách ảnh giao diện
    webp.ts            đọc cỡ ảnh WebP                ma-hoa.ts   mã hoá mật khẩu SMTP
    lam-moi-web.ts     gọi web dựng lại trang          bo-dem-ma.ts, du-lieu-ca-nhan.ts
    du-lieu-goc/       dữ liệu gốc chỉ backend dùng: giải pháp, bài viết, vị trí, chính sách, danh sách lặp trang chủ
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
- Người thao tác: `tenNguoi(req)` (modules/website-chung/nguoi-thao-tac.ts); mọi thao tác sửa ghi `ghiNhatKy(ai, viec)`, hàm này tự kèm id tài khoản đang đăng nhập (`aiId`).
- Ngày giờ trả về dạng chuỗi ISO; trang quản trị tự đổi lại thành Date.
- Luật Long Đỗ: xoá là xoá mềm (`xoaLuc` hoặc trạng thái `da-xoa`), không xoá cứng dữ liệu nghiệp vụ, không đổi `_id` bằng xoá rồi thêm;
  danh sách luôn phân trang; không `any`; không em dash; không đọc giá trị trong `.env*`; dữ liệu thật, không dựng dữ liệu hay chức năng giả.

## Chống spam (theo ERP Long Đỗ)

- Chung: không token thì 30 lần mỗi phút mỗi IP; có token 300 lần mỗi phút mỗi người (`@fastify/rate-limit`). Quá thì 429 `RATE_LIMITED`.
- Riêng cổng (đếm trong MongoDB, giữ qua khởi động lại): liên hệ, nhận tin 5 lần mỗi 10 phút; ứng tuyển 3 lần.
- Ô bẫy `website`, điền form dưới 3 giây (`_moLuc`): trả như đã nhận, không lưu. Cùng số gửi lại trong 24 giờ: gộp. Nội dung giống rác: vào mục Rác.
- Đăng nhập sai 10 lần trong 15 phút mỗi tài khoản: khoá tài khoản đó tới hết cửa sổ.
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
| `GET /website/cong/anh/<thư mục>/<tên>.webp` | Tệp ảnh tải lên ở quản trị (đường dẫn trong dữ liệu là `/kho-anh/...`), giữ một năm (tên tệp không bao giờ bị ghi đè), giới hạn 1200 lần mỗi phút |

Đường dẫn ảnh tải lên trong dữ liệu luôn là `/kho-anh/...` (không ghi tên miền vào MongoDB). Web (`taoNguonApi`) đổi thành
`<NEXT_PUBLIC_API_URL>/anh/...` ngay lúc đọc JSON; quản trị xem qua `/quan-tri/anh-web/kho-anh/...`. Ảnh giao diện `/images/...` do web tự phát.

**Gửi** (trình duyệt gọi thẳng; CORS chỉ cho `CORS_ALLOWLIST`, máy dev mở cho localhost):

| Đường dẫn | Thân | Trả về |
|---|---|---|
| `POST /website/cong/lien-he` | JSON `hoTen, soDienThoai, nhuCau, congTy?, moTa?, dongY: true, nguon?, trang?, website, _moLuc` | `{ daNhan, maYeuCau }` |
| `POST /website/cong/nhan-tin` | JSON `email, trang?, website, _moLuc` | `{ daNhan }` |
| `POST /website/cong/tuyen-dung/ho-so` | multipart: `viTri?, hoTen, soDienThoai, email, lienKet?, gioiThieu?, dongY=true, trang?, website, _moLuc`, tệp `cv` | `{ daNhan, maHoSo }` |

- `website` là ô bẫy (ẩn, để trống), `_moLuc` là lúc mở form (`Date.now()`): web có sẵn component `OBay`.
- Bằng chứng đồng ý lưu phiên bản trang "Bảo vệ dữ liệu cá nhân" do backend tự tra (không tin số trình duyệt gửi).
- CV: PDF, DOC, DOCX tối đa 5 MB, kiểm theo **nội dung tệp** (không tin đuôi), lưu ở bảng `web_kho_cv` (không có
  đường công khai), khoá là mã hồ sơ. Quản trị tải qua `GET /website/tuyen-dung/ho-so/:ma/cv` (cần đăng nhập, ghi lịch sử hồ sơ và nhật ký).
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
| `web_ho_so` | `HS-...` | Ứng viên, CV (tên, KB, đuôi; tệp ở `web_kho_cv`), `trangThai`, `phongVan` (`ngay` YYYY-MM-DD, `gio`), `ketQua`, `dongY`, `lichSu` |
| `web_yeu_cau` | `KA-YYMMDD-NNNN` | Khách, nhu cầu, nguồn, trang, `trangThai`, `phuTrach`, `ghiChu`, `dongY`, `lichSu`, `timKiem` |
| `web_nhan_tin` | email | `trangThai` (cho-xac-nhan, dang-nhan, da-huy), nguồn, lúc |
| `web_anh` | đường dẫn (`/images/...` ảnh giao diện, `/kho-anh/...` ảnh tải lên) | Tên, thư mục, kích thước, KB, `alt`, `xoaLuc` (xoá mềm) |
| `web_kho_anh` | đường dẫn `/kho-anh/...webp` | Tệp ảnh tải lên (`du`, nhị phân), `luc`. Không ghi đè: trùng tên thì thêm -2, -3... Xoá mềm ở `web_anh` giữ nguyên tệp |
| `web_kho_video`, `web_kho_video_phan` | `/kho-video/<tên>.mp4`; phần: `<đường>#<số>` | Video tải lên ở quản trị (module `website-video`): thông tin (`kichThuoc`, `coPhan`, `xong`) và tệp cắt từng phần 768 KB. Tải dở quá một ngày thì tự dọn |
| `web_kho_cv` | mã hồ sơ `HS-...` | Tệp CV (`du`, nhị phân), `duoi`, `luc`. Không có đường công khai |
| `web_phong_ban` | id | Tên, email nhận thư báo, `thanhVien` (người nhận việc), `smtp` (không có mật khẩu), `smtpMatKhau` (AES-256-GCM, không bao giờ trả ra API) |
| `web_luot_gui`, `web_chan_spam`, `web_bo_dem` | | Đếm lượt gửi (tự xoá 24 giờ), lần bị chặn (tự xoá 30 ngày), bộ đếm mã theo ngày |
| `web_nhat_ky` | | `ai`, `viec`, `luc`, `chiTiet` (xuất bản ở mục Trang: từng chỗ đã đổi, chữ cũ, chữ mới), `banCu` (xuất bản giải pháp, chính sách, thông tin chung: cả bản trước đó) |
| `web_nguoi_dung` | mã ngẫu nhiên | `taiKhoan` (duy nhất trong tài khoản chưa xoá), `hoTen`, `matKhauBam` (scrypt, không bao giờ trả ra API), `trangThai` (hoat-dong, da-khoa), `phaiDoiMatKhau`, `dangNhapLuc`, `daXoa`, `xoaLuc` |
| `web_phien` | mã phiên (claim `sid`) | `nguoiDungId`, `taoLuc`, `hetHan` (tự xoá khi hết hạn) |

Người phụ trách yêu cầu, người phỏng vấn chọn từ thành viên các phòng ban. Số điện thoại khách, ứng viên và email ứng viên luôn che trong API;
`POST .../so-dien-thoai`, `POST .../email` trả bản đủ và ghi nhật ký (NĐ13).

## Seed dữ liệu, chữ mới trong code web

- **MongoDB là bản thật**, code (`modules/website-chung/du-lieu-goc`, `packages/shared/src/data`, chữ bọc `chu()`) chỉ là bản nạp lần đầu.
- `pnpm --filter @kiosk-ai/api db:seed`: cơ sở dữ liệu trống thì nạp đủ nội dung từ code (trang, ô chữ, danh sách lặp, giải pháp,
  chính sách, bài viết, vị trí tuyển dụng, thông tin chung, thư viện ảnh, phòng ban) và tạo chỉ mục. Đã có dữ liệu (chạy mỗi lần đưa code lên)
  thì kê lại ô chữ, **giữ chữ đã sửa**, thêm giải pháp, trang chính sách mới có trong code; không ghi đè gì. Không tạo dữ liệu khách.
- Chữ trên web viết trong code bọc `chu("...")`/`chuNoi("...")` (luật: `docs/CHU-WEB.md`). Thêm, đổi chữ thì chạy
  `pnpm --filter @kiosk-ai/api ke-web` (`scripts/ke-web.ts`: quét các lời gọi `chu()` ra `data/noi-dung-web.json`, ảnh trong
  `apps/web/public/images` và chỗ code dùng ảnh ra `data/anh-web.json`), rồi `db:seed`. Backend không đọc thư mục web lúc chạy.
  Ô mới khớp ô cũ theo chữ gốc nên chữ đã sửa ở quản trị được giữ; chữ gốc bị đổi trong code thì ô đó là ô mới.
- `POST /website/nap-du-lieu` (nút "Nạp dữ liệu ban đầu" ở Bảng tin) chỉ chạy khi cơ sở dữ liệu trống, đã có thì 409. Quản trị không có
  đường nào nạp lại từ code đè lên nội dung đã sửa.

## Chưa làm

- Gửi thư thật qua SMTP (thư báo phòng ban, xác nhận nhận tin hai bước, hẹn phỏng vấn), nút gửi thử.
- Đăng nhập LONGDO (đang dùng tài khoản riêng của website trong `web_nguoi_dung`). Chia vai trò (biên tập, xem) nếu cần.
- Việc nghiệp vụ còn thiếu (tuyển dụng, thư viện ảnh, nội dung bài có định dạng): `docs/BACKEND.md` mục 4.
- Khi gộp vào ERP: gắn `requireRoles` cho route dữ liệu cá nhân khách (`website-khach`, `website-tuyen-dung`), SMTP (`website-phong-ban`)
  và nạp lại dữ liệu, để mọi tài khoản ERP không tự động đọc được dữ liệu khách.
- Hạn lưu, tự xoá dữ liệu khách tới hạn; tìm, xuất, xoá theo yêu cầu của khách (docs/BACKEND.md mục 6.2).

## Gộp vào ERP

Mọi thứ riêng của website nằm trong `src/modules/website-*` (kể cả `website-chung`). Ngoài thư mục đó, module chỉ dùng
`lib/http.ts` và `db/client.ts` (y như ERP), `config/env.ts`, plugin `requireAuth`. Gộp:

1. Chép `src/modules/website-*` sang `apps/backend/src/modules` của ERP (autoload của ERP tự nhận các tệp `*.route.ts`,
   bỏ qua `website-chung` vì không có route). Bỏ `website-auth` (đăng nhập, quản lý tài khoản, lệnh `tai-khoan`, bảng
   `web_nguoi_dung`, `web_phien`), dùng đăng nhập ERP; `requireAuth` của ERP thay bản ở `plugins/auth.plugin.ts`.
2. Chép `data/` (noi-dung-web.json, anh-web.json) sang thư mục backend ERP; giữ lệnh `ke-web` ở repo có code web.
3. Đưa `packages/shared` vào workspace ERP (tên `@kiosk-ai/shared` hoặc đổi tên rồi sửa import), module dùng kiểu, luật kiểm form chung với web.
4. Thêm vào `config/env.ts` của ERP: `WEB_URL`, `LAM_MOI_KHOA`, `SMTP_KHOA`. Ảnh tải lên, CV nằm ở bảng `web_kho_anh`, `web_kho_cv` (đi cùng dữ liệu).
5. Đổi thân `tenNguoi()` (`website-chung/nguoi-thao-tac.ts`) và `ghiNhatKy()` (`website-chung/nhat-ky.ts`) theo khuôn người dùng, nhật ký của ERP.
6. Gọi `ensureIndexes()` của `website-chung/chi-muc.ts` trong `db/ensure-indexes.ts` của ERP. Gắn `requireRoles` (mục Chưa làm).
