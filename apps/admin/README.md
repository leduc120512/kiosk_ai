# Trang quản trị web Kiosk AI (`apps/admin`, FE)

Next.js 16 + Tailwind v4. Cổng trong 3060, khách mở qua web: `http://localhost:3050/quan-tri` (`basePath`). **Chỉ là giao diện**: không đọc MongoDB, không đọc đĩa; mọi dữ liệu đọc ghi qua backend
`apps/api` (Fastify, cổng 3070) bằng `src/lib/api.ts`. API, bảng dữ liệu, chống spam: `apps/api/README.md`.
Mô hình (học WordPress ở giao diện, cấu trúc theo ERP Long Đỗ), bảng thanh bên > đường dẫn > module > bảng, việc chưa làm: `docs/BACKEND.md`.

## Chạy

1. Backend đang chạy: ở thư mục gốc repo `pnpm dev:api` (cần MongoDB).
2. Tuỳ chọn: chép `.env.example` thành `.env.local`, điền `BACKEND_URL` (bỏ trống là `http://localhost:3070`).
3. Ở thư mục gốc repo: `pnpm dev:admin`, mở http://localhost:3050, bấm **Đăng nhập** ở đầu trang (hoặc mở thẳng /quan-tri, trang tự về
   hộp đăng nhập), đăng nhập bằng tài khoản thật (luôn hỏi mật khẩu, kể cả máy dev).
   Chưa có tài khoản nào thì hộp đăng nhập báo cách tạo: `pnpm --filter @kiosk-ai/api tai-khoan -- --tai-khoan admin --ho-ten "Họ tên"`.
4. Lần đầu (cơ sở dữ liệu trống): Bảng tin hiện nút **Nạp dữ liệu ban đầu** (hoặc chạy `pnpm --filter @kiosk-ai/api db:seed`). Đã có dữ liệu thì không nạp lại: nội dung đã sửa không bao giờ bị code ghi đè.

## Đăng nhập và gọi API

- Quản trị **không có màn đăng nhập riêng**: đăng nhập ở hộp "Đăng nhập" trên header web khách (`apps/web/src/features/auth/HopDangNhap.tsx`).
  Hộp gửi JSON `{ taiKhoan, matKhau, ghiNho }` tới route `POST /quan-tri/phien` (`src/app/phien/route.ts`, chỉ nhận từ chính host web),
  route này gọi `POST /website/auth/dang-nhap`, nhận JWT, giữ trong cookie `kiosk_qt_phien` (httpOnly, sameSite lax, secure ở bản thật, path
  `/quan-tri`; có "Ghi nhớ đăng nhập" thì hết hạn cùng phiên ở backend, không thì mất khi đóng trình duyệt), trả `{ doiMatKhau }` để hộp chuyển
  vào Bảng tin hay `/doi-mat-khau`. Đăng xuất gọi backend xoá phiên, xoá cookie rồi về trang chủ web.
  Kèm cookie đánh dấu `kiosk_qt_co=1` (path `/`, JS đọc được, không dùng để xác thực): header web thấy dấu thì đổi nút Đăng nhập thành
  **Quản trị** và nút tài khoản, rồi hỏi `GET /quan-tri/phien` để xác nhận (hết phiên thì xoá dấu). `DELETE /quan-tri/phien` là đăng xuất, dùng chung cho header web và quản trị.
- `src/proxy.ts`: không có cookie thì về `/dang-nhap?ve=<trang đang mở>`. Backend trả 401 (hết hạn, đã đăng xuất, tài khoản bị khoá) thì `api.ts`
  chuyển về `/dang-nhap`; 403 `PHAI_DOI_MAT_KHAU` (mật khẩu tạm do người khác đặt) thì chuyển về `/doi-mat-khau`.
  `/dang-nhap` chỉ chuyển trình duyệt sang `/?dang-nhap=<ve>` của web: trang chủ mở sẵn hộp đăng nhập, xong quay lại đúng trang `ve`.
- `/doi-mat-khau` nằm ngoài khung `(panel)` vì tài khoản phải đổi mật khẩu chưa gọi được API nào khác (khung có thanh bên không dựng được).
  Luật tài khoản, phiên, khoá do nhập sai: `apps/api/README.md` mục "Tài khoản, đăng nhập".
- Mỗi khu một thư mục `src/features/<khu>/`: đọc ở `queries.ts` (gọi `api()`, `apiTrang()`), ghi bằng server action ở `actions.ts`
  (gọi `hanhDong()` hoặc `layVe()`, xong thì `revalidatePath`), giao diện ở `components/`. Trang trong `src/app` chỉ ghép các mảnh đó.
- Dùng chung: khung trang `src/components/layout/`, mảnh nhiều khu dùng `src/components/common/`, gọi API và tiện ích `src/lib/`.
  Cây đầy đủ: `docs/KIEN-TRUC.md`.
- Ảnh tải lên (`/kho-anh/...`) hiện qua `/quan-tri/anh-web/kho-anh/*`, route này lấy tệp từ backend `/website/cong/anh/*`.
  Ảnh giao diện (`/images/...`) lấy thẳng từ web (quản trị mở cùng địa chỉ với web). Quản trị không đọc thư mục nào trên đĩa.

## Đang có

Thanh bên chia nhóm Nội dung web, Khách & ứng viên, Hệ thống (chốt 22/12/2026); số cạnh mục chỉ hiện khi có việc cần làm. Icon thanh bên: Phosphor duotone (`components/layout/icon-thanh-ben.tsx`). Font Google Sans như web khách. Còn lại theo màn Đề xuất của ERP Long Đỗ (màu, bảng, tab có số).
Đầu trang: đường dẫn, tiêu đề, nút thao tác, chuông yêu cầu mới, sáng tối. Nút thu cột ở đầu trang, sáng tối nhớ trong trình duyệt. Đường dẫn dưới đây tính sau `/quan-tri`.

| Thanh bên | Đường dẫn | Làm gì |
|---|---|---|
| Bảng tin | `/` | 4 thẻ số (3 thẻ đầu là việc cần xử lý); yêu cầu mới, chờ xuất bản, hoạt động gần đây; rồi tới biểu đồ (chưa có số liệu thì thu thành ô một dòng). Cơ sở dữ liệu trống thì hiện nút nạp lần đầu |
| Bài viết | `/bai-viet[/<id>\|moi]` | Lọc trạng thái, chuyên mục, tìm; chọn nhiều để xuất bản, ẩn, xoá (mềm), khôi phục; ghim Nổi bật; soạn bài (đoạn cách dòng trống), ảnh từ thư viện, alt bắt buộc, video (YouTube hoặc tệp mp4), Ẩn khỏi Google, xem trước Google |
| Thư viện ảnh | `/thu-vien` | Ảnh .webp của web: lọc thư mục, lọc "Thiếu mô tả ảnh", tìm, sửa alt, mở chỗ đang dùng (trên web, màn sửa), "Thêm vào..." bài viết, giải pháp, chính sách, tải nhiều ảnh một lần (.webp, mỗi ảnh dưới 1 MB), xoá mềm khi không còn dùng |
| Trang | `/noi-dung/<trang>` | Mọi chữ trên web theo trang > phần. Phần nào cũng đóng sẵn, mở mấy phần cùng lúc cũng được; khung xem trước bên cạnh theo phần vừa mở hoặc đang sửa (`#sec-<phần>` trên địa chỉ). Rời ô là lưu nháp, Xuất bản (ở đầu trang) mới lên web. Lọc "Đã sửa, chưa xuất bản" (`?loc=da-sua`), tìm chữ toàn web. Nhãn ô: `features/content/nhan-theo-cho.ts` |
| Giải pháp | `/giai-phap[/<slug>]` | Đổi thứ tự; sửa theo nhóm; nháp, xuất bản, phiên bản |
| Chính sách | `/chinh-sach[/<slug>]` | Sửa từng mục, từng khối; đếm chỗ chờ chốt `[[...]]`; mỗi lần xuất bản tăng phiên bản |
| Liên hệ | `/lien-he[/<mã>]`, `?tab=nhan-tin` | Yêu cầu tư vấn (lọc, tìm, số che bớt, chép số có ghi nhật ký, giao người, ghi chú); đăng ký nhận tin (chép email BCC, huỷ thay khách); thống kê chống spam |
| Tuyển dụng | `/tuyen-dung[/<id>\|moi]`, `/tuyen-dung/ho-so/<mã>` | Vị trí (đang tuyển, tạm dừng có lý do, đã đóng; hạn nộp, tuyển gấp, Ẩn khỏi Google); hồ sơ (mở là tự "Đã xem", hẹn phỏng vấn, kết quả); lịch phỏng vấn |
| Menu & Footer | `/menu` | Menu chính (tối đa 8, bật "Đang phát triển"), liên kết chân trang (giữ đủ 7 trang chính sách) |
| Hệ thống > Thông tin & SEO | `/thong-tin` | Tên, mô tả, địa chỉ web (cảnh báo khi là máy nội bộ, không phải https), liên hệ, mạng xã hội, video giới thiệu; phòng ban (thành viên, email nhận thư báo, tài khoản SMTP: mật khẩu mã hoá, chỉ ghi) |
| Hệ thống > Tài khoản | `/tai-khoan` | Tài khoản đăng nhập quản trị: thêm ở ngăn kéo bên phải (mật khẩu tạm, nút Tạo ngẫu nhiên), sửa họ tên, đặt lại mật khẩu, khoá, mở khoá, xoá. Dòng của mình chỉ sửa tên, đổi mật khẩu |
| Hệ thống > Nhật ký | `/nhat-ky` | Ai làm gì, lúc nào (phân trang) |
| Chân thanh bên | `/doi-mat-khau` | Người đang đăng nhập, Đổi mật khẩu, Đăng xuất |

Người phụ trách yêu cầu, người phỏng vấn chọn từ thành viên các phòng ban (Thông tin & SEO > Phòng ban). Số điện thoại khách, ứng viên luôn che; bấm “Hiện số” mới thấy đủ và được ghi nhật ký.

**Lưu dữ liệu**: mọi màn sửa dùng chung `components/common/ThanhLuu.tsx` ở góc trên bên phải, nhãn trạng thái Chưa lưu, Bản nháp, Đã xuất bản; nút Bỏ thay đổi, Lưu nháp, Xuất bản.
Dữ liệu nội bộ (yêu cầu, hồ sơ, phòng ban) chỉ có nút Lưu. Chỗ không có bản nháp mà web đổi ngay (bài đã xuất bản, vị trí tuyển dụng) thì ghi rõ cạnh nút. Rời trang khi còn chỗ chưa lưu thì hỏi lại (`CanhBaoRoi`).

**Xem trước** (`features/content/ban-xem-truoc.ts`, `components/KhungXemTruoc.tsx`): khung mở trang web đang chạy rồi thay chữ nháp ngay trên trình duyệt người sửa, nên khách không thấy bản nháp. Chỉ chạy khi mở quản trị qua `<web>/quan-tri` (cùng địa chỉ với web); mở thẳng cổng admin thì khung chỉ hiện bản đang chạy. Thêm, bớt, đổi thứ tự mục của danh sách thì xuất bản xong mới thấy. Popup, trợ lý, video: bấm nút ngay trong khung để mở ra xem.

**Không mất chữ**: gọi server action ở trình duyệt thì bọc `lib/goi-an-toan.ts` (mất mạng trả lỗi, không sập trang). Màn Trang giữ chữ chưa lưu trong localStorage 7 ngày (`features/content/go-do.ts`), có mạng lại thì tự lưu nháp, mở lại trang thì mời lấy lại. Lỗi khi dựng trang: `app/(panel)/error.tsx`.

**Phím tắt**: Ctrl/Cmd+S lưu ở mọi màn sửa (không bao giờ tự xuất bản); Enter ở ô chữ sang ô kế tiếp.

## Chưa làm

Xem mục 4 "Chưa làm" trong `docs/BACKEND.md` (gửi thư SMTP, đăng nhập LONGDO, hạn lưu dữ liệu khách...).
