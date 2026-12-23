# Trang quản trị và backend

Cập nhật 21/12/2026. Trang quản trị là một phần bình thường của web Kiosk AI, không còn là bản mẫu.
Chi tiết cách chạy, API, bảng: `apps/api/README.md`, `apps/admin/README.md`. Chữ trên web: `docs/CHU-WEB.md`.

## 1. Mô hình: học WordPress ở giao diện, cấu trúc theo ERP Long Đỗ

| Học từ WordPress (chỉ phần người dùng thấy) | Theo mô hình hiện tại (cấu trúc) |
|---|---|
| Một địa chỉ: web ở `/`, quản trị ở `/quan-tri` (như `/wp-admin`) | Ba phần tách riêng như ERP: FE web khách, FE quản trị (chỉ gọi API), BE Fastify + MongoDB |
| Thanh bên luôn hiện đủ mục, chia nhóm theo việc | Đường dẫn quản trị, module backend, bảng đặt theo loại dữ liệu của Kiosk (bảng dưới) |
| Tên ngắn quen CMS: Bảng tin, Trang, Bài viết, Menu & Footer | Giao diện theo màn Đề xuất của ERP (màu, bảng, tab có số) |
| Nạp lần đầu như bước cài đặt (Bảng tin khi cơ sở dữ liệu trống) | Route `/website/...`, bảng `web_...`: sau này chép `modules/website-*` sang ERP là gộp được |

Không chép của WordPress: trang dựng từ khối tự do, theme, plugin. Trang web Kiosk có section cố định vẽ bằng component; quản trị sửa
**mọi chữ** theo trang > section > ô, và sửa riêng các loại nội dung có cấu trúc (giải pháp, chính sách, bài viết, vị trí tuyển dụng).

### Thanh bên, đường dẫn, thư mục code, module, bảng

Thanh bên chia nhóm Nội dung web, Khách & ứng viên, Hệ thống (chốt 22/12/2026). Có chỗ tên khác đường dẫn (Thư viện ảnh là `/thu-vien`, Trang là `/noi-dung`).
Đường dẫn giữ theo loại dữ liệu, không đổi theo tên hiển thị. Code giao diện của mỗi khu nằm ở `apps/admin/src/features/<thư mục>`
(tên tiếng Anh, chốt 21/12/2026); module backend đặt theo loại dữ liệu, khớp tên bảng.

| Nhóm | Mục | Đường dẫn (sau `/quan-tri`) | Thư mục `features/` | Module backend | Bảng |
|---|---|---|---|---|---|
| | Bảng tin | `/` | `dashboard` | `website-tong-quan` | đọc nhiều bảng |
| Nội dung web | Trang | `/noi-dung`, `/noi-dung/<trang>` | `content` | `website-noi-dung` | `web_trang`, `web_chu`, `web_danh_sach` |
| | Giải pháp | `/giai-phap`, `/giai-phap/<slug>` | `records` | `website-ban-ghi` | `web_giai_phap` |
| | Bài viết | `/bai-viet`, `/bai-viet/moi`, `/bai-viet/<id>` | `posts` | `website-bai-viet` | `web_bai_viet` |
| | Chính sách | `/chinh-sach`, `/chinh-sach/<slug>` | `records` | `website-ban-ghi` | `web_chinh_sach` |
| | Menu & Footer | `/menu` | `records` | `website-ban-ghi` | `web_cau_hinh` |
| | Thư viện ảnh | `/thu-vien` | `media` | `website-anh` | `web_anh`, `web_kho_anh` (tệp ảnh tải lên) |
| Khách & ứng viên | Liên hệ (Yêu cầu tư vấn, Đăng ký nhận tin) | `/lien-he`, `/lien-he/<mã>`, `/lien-he?tab=nhan-tin` | `contacts` | `website-khach` | `web_yeu_cau`, `web_nhan_tin`, `web_chan_spam` |
| | Tuyển dụng (Vị trí tuyển dụng, Hồ sơ ứng tuyển, Lịch phỏng vấn) | `/tuyen-dung[?tab=ho-so\|lich]`, `/tuyen-dung/<id>`, `/tuyen-dung/ho-so/<mã>` | `recruitment` | `website-tuyen-dung` | `web_vi_tri`, `web_ho_so` |
| Hệ thống | Thông tin & SEO, Tài khoản, Nhật ký | `/thong-tin`, `/tai-khoan`, `/nhat-ky` | `settings`, `records`, `accounts`, `dashboard` | `website-ban-ghi`, `website-phong-ban`, `website-auth`, `website-tong-quan` | `web_cau_hinh`, `web_phong_ban`, `web_nguoi_dung`, `web_nhat_ky` |

Cổng công khai cho web khách: `website-cong-doc` (đọc bản đã xuất bản), `website-cong-gui` (form gửi về). Đăng nhập, tài khoản quản trị,
đổi mật khẩu (`/doi-mat-khau`): `website-auth`, bảng `web_nguoi_dung`, `web_phien` (bỏ khi gộp vào ERP, dùng đăng nhập ERP).
Luôn phải đăng nhập bằng tài khoản thật, kể cả máy dev; luật ở `apps/api/README.md` mục "Tài khoản, đăng nhập".
Cửa đăng nhập duy nhất là hộp "Đăng nhập" trên header web khách (chốt 21/12/2026), quản trị không có màn đăng nhập riêng: `apps/admin/README.md`.

## 2. Nội dung đi từ đâu tới đâu

```
code web (chu("...")), dữ liệu gốc (apps/api/src/modules/website-chung/du-lieu-goc)
   │  nạp lần đầu (Bảng tin khi DB trống, hoặc db:seed)
   ▼
MongoDB (bản thật) ── sửa ở /quan-tri: nháp ── Xuất bản ──▶ giaTri
   │  /website/cong/* chỉ trả bản đã xuất bản
   ▼
web khách (lib/du-lieu.ts) ◀── backend gọi /api/lam-moi sau mỗi lần sửa
```

- **MongoDB là bản thật.** Code chỉ là bản nạp lần đầu. Trang quản trị không có đường nào ghi đè nội dung đã sửa bằng bản trong code.
- Web không còn chế độ dữ liệu tĩnh: thiếu `NEXT_PUBLIC_API_URL` thì build dừng ngay, không dựng trang mẫu.
- Đưa code mới lên (có chữ mới, ảnh giao diện mới, giải pháp hay trang chính sách mới): chạy `ke-web` rồi `db:seed`. Lệnh này thêm ô chữ, ảnh, mục mới,
  giữ mọi chỗ đã sửa, không ghi đè gì.
- Phần không phải chữ của danh sách lặp trang chủ (biểu tượng, ảnh của từng thẻ), giải pháp nổi bật ở trang chủ vẫn theo code:
  đổi những thứ đó là đổi giao diện, cần sửa code.

## 3. Luật nghiệp vụ đang chạy

- **Xuất bản**: chữ, danh sách lặp, giải pháp, chính sách, thông tin chung sửa xong là nháp; bấm Xuất bản mới lên web. Chính sách mỗi lần xuất bản
  tăng phiên bản (bằng chứng đồng ý của khách trỏ tới số này). Bài viết: Nháp, Đã đăng, Ẩn, Đã xoá (xoá mềm, khôi phục được).
- **Xuất bản ở mục Trang**: bấm Xuất bản thì mở hộp kê từng chỗ sửa (chữ cũ, chữ mới) theo trang, bỏ chọn được trang chưa muốn đưa lên; backend chỉ
  xuất bản đúng các chỗ đã xem. Còn ô báo lỗi thì khoá nút. Nhật ký giữ chữ cũ, chữ mới từng chỗ, "Khôi phục chữ cũ" đưa về bản nháp để xem lại.
- **Xuất bản giải pháp, chính sách, thông tin chung**: cũng mở hộp kê chỗ đã đổi trước khi đưa lên; nhật ký giữ cả bản cũ (`banCu`) để khôi phục về bản nháp.
- **Hai nơi cùng sửa một chỗ** (tab khác, người khác): nơi lưu sau không ghi đè, được hỏi lấy bản kia hay giữ bản của mình (backend trả 409 `DA_SUA_NOI_KHAC`).
  Áp dụng cho mọi form sửa: mục Trang so chữ lúc bắt đầu sửa; các form còn lại gửi kèm `nen` là lần sửa cuối (`suaLuc`), xem `website-chung/sua-noi-khac.ts`.
  Form mới có lưu thì dùng `useTranhDe` (quản trị) và `kiemNen`, `conNguyen` (backend).
- **Ô mang mã nội bộ** (biểu tượng, màu, mức độ, kênh) luôn là ô chọn có tên tiếng Việt; nhãn, danh sách chọn, luật kiểm ở `packages/shared/src/utils/ban-ghi.ts`.
- **Độ dài ô chữ**: tối đa 2,5 lần chữ gốc (ít nhất 60 ký tự), một từ viết liền tối đa 50 ký tự; danh sách lặp từ 1 đến 30 mục
  (`packages/shared/src/utils/chu-web.ts`, dùng chung cho trang quản trị và backend).
- **Cách viết trong ô** (`docs/CHU-WEB.md`): `**chữ**` là phần tô màu, `{…}` là chỗ web tự điền (giữ đủ), `[[chữ]]` là số liệu chờ chốt
  (web tô vàng, trang chưa cho Google lập chỉ mục).
- **Ẩn khỏi Google** (bài viết, vị trí tuyển dụng): vẫn xem được trên web, có `noindex`, không vào sitemap. Mặc định tắt (hiện
  trên Google). Cơ sở dữ liệu nạp trước 23/12/2026 còn cờ bật từ bộ dữ liệu gốc cũ: chạy một lần `pnpm --filter @kiosk-ai/api hien-google`.
- **Vị trí tuyển dụng**: Đang tuyển, Tạm dừng, Đã đóng; tạm dừng, đóng thì bắt buộc lý do. Web chỉ hiện vị trí đang tuyển còn hạn nộp, tuyển gấp lên đầu.
  Quá hạn nộp thì quản trị xếp nhóm riêng, form trên web không nhận hồ sơ. Đóng vị trí còn hồ sơ chưa có kết quả thì hỏi lại.
- **Hồ sơ**: mở chi tiết là tự "Đã xem"; hẹn phỏng vấn cần ngày giờ và người phỏng vấn (chọn từ thành viên phòng ban); Không đạt cần lý do.
  Lịch đặt mới hoặc dời phải là giờ sắp tới; điểm từ 0 đến 10; đã xem thì không về "Mới". Bỏ qua phỏng vấn hoặc đổi kết quả đã có thì hỏi lại, không chặn.
  Nộp lại cùng vị trí (chung số điện thoại hoặc email) vẫn nhận, danh sách gắn nhãn "Nộp N lần", chi tiết có link sang các hồ sơ kia.
  CV chỉ tải qua backend (cần đăng nhập, ghi nhật ký).
- **Dữ liệu cá nhân** (NĐ 13/2023, Luật Bảo vệ dữ liệu cá nhân 2026): số điện thoại khách, ứng viên luôn che, "Hiện số" ghi nhật ký;
  lưu bằng chứng đồng ý (lúc nào, phiên bản chính sách nào); số để lại để tư vấn không tự vào danh sách bản tin.
- **Chống spam** theo ERP Long Đỗ: `apps/api/README.md`.
- Luật chung: xoá mềm, danh sách phân trang, không `any`, không em dash, không đọc giá trị `.env*`, không dựng dữ liệu hay chức năng giả.

## 4. Chưa làm

| Việc | Ghi chú |
|---|---|
| Gửi thư qua SMTP | Tài khoản SMTP theo phòng ban đã lưu (mật khẩu mã hoá, chỉ ghi). Chưa gửi: thư báo yêu cầu mới, thư mời phỏng vấn, xác nhận nhận tin hai bước |
| Đăng nhập LONGDO | Đang dùng tài khoản riêng của website (`web_nguoi_dung`, Hệ thống > Tài khoản); mọi tài khoản toàn quyền, chưa chia vai trò |
| Phân quyền khi gộp ERP | `requireRoles` cho dữ liệu khách (`website-khach`, `website-tuyen-dung`), SMTP (`website-phong-ban`), nạp dữ liệu |
| Hạn lưu, tự xoá dữ liệu khách | Tìm, xuất, xoá theo yêu cầu của khách; hạn lưu đang là chữ chờ chốt trong trang Bảo vệ dữ liệu cá nhân |
| Tuyển dụng theo BA 17/12 còn thiếu | Đóng vị trí tự chuyển hồ sơ chưa có kết quả sang Không đạt; mở lại khi đã qua hạn nộp thì bắt buộc hạn mới; HR nhập hồ sơ tay |
| Thư viện ảnh | Tải lên chỉ nhận `.webp` dưới 1 MB (chưa tự đổi jpg, png); chưa có "Thay ảnh ở mọi nơi đang dùng" |
| Nội dung bài viết | Đang là các đoạn văn thường; tiêu đề mục, danh sách, ảnh giữa bài cần web có trình đọc định dạng |

## 5. Câu hỏi còn mở

1. Nội dung bài viết: giữ đoạn văn thường hay làm trình soạn có định dạng?
2. Hạn lưu CV, yêu cầu tư vấn bao lâu (đang là `[[...]]` trong trang chính sách)?
3. LONGDO xác thực bằng gì để backend Kiosk kiểm khi gộp?
