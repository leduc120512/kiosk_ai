# Kích thước ảnh

Bảng ảnh cần làm cho từng trang, đo trên site đang chạy (bề rộng 360 đến 1920px, ngày 16/12/2026). Bản để gửi người làm ảnh: trang tổng hợp "Kích thước ảnh Kiosk AI" (cùng số liệu).

Tổng cộng 60 file. Banner và khối kêu gọi làm 2 bản (web, mobile), 14 chỗ như vậy. Ảnh khác làm 1 bản dùng chung.

## Quy định chung

- **Định dạng gửi:** WebP, mỗi file dưới 1 MB, hệ màu sRGB. Quá 1 MB thì giảm chất lượng nén (khoảng 75 đến 85 là vừa), giữ đúng kích thước.
- **Bề rộng tối đa:** 1920px, kể cả banner web.
- **Banner, khối kêu gọi:** Làm 2 bản: bản web và bản mobile (tên thêm đuôi -mobile). Các ảnh khác làm 1 bản dùng chung.
- **Không chèn chữ:** Chữ, nút, logo do web tự vẽ lên ảnh. Trừ ảnh chia sẻ mạng xã hội.
- **Lớp phủ:** Banner và khối kêu gọi bị phủ lớp tối để chữ trắng dễ đọc: chọn ảnh sáng, rõ hình khối.
- **Vùng an toàn:** Ảnh phủ kín khung nên bị cắt bớt tuỳ màn hình (thường 10 đến 25% mỗi chiều): chủ thể chính đặt trong phần giữa, tránh sát mép.
- **Bản quyền:** Ảnh tự chụp hoặc có quyền dùng thương mại; người trong ảnh đồng ý xuất hiện.

## Trang chủ (`/`)

| Chỗ dùng | Số ảnh | Web (px) | Mobile (px) | Tên file | Đang hiện (px) | Lưu ý |
| --- | --- | --- | --- | --- | --- | --- |
| Ba bước bắt đầu | 3 | 1200 × 900 | dùng chung bản web | `buoc-khao-sat, buoc-huan-luyen, buoc-van-hanh` | web 425 × 147, mobile 356 × 346 | Một ảnh dùng cho cả web và mobile. Web chỉ hiện dải ngang giữa ảnh, mobile cắt gần vuông: đặt chủ thể ở chính giữa. |
| Ảnh đội ngũ (thẻ Trợ lý trong website) | 1 | 1600 × 1200 | dùng chung bản web | `nhom` | web 603 × 267, mobile không hiện | Cùng một ảnh đội ngũ dùng ở Tuyển dụng và Giới thiệu, mỗi chỗ cắt một kiểu (từ vuông đến 2,3 : 1): mọi người đứng gọn ở giữa ảnh. |
| Khối Câu hỏi thường gặp | 1 | 1200 × 500 | dùng chung bản web | `cau-hoi` | web 475 × 200, mobile không hiện | Chỉ hiện trên web. |

## Giải pháp dịch vụ (`/giai-phap`)

| Chỗ dùng | Số ảnh | Web (px) | Mobile (px) | Tên file | Đang hiện (px) | Lưu ý |
| --- | --- | --- | --- | --- | --- | --- |
| Banner đầu trang | 1 | 1600 × 1400 | 1080 × 2400 | `banner-giai-phap` + `-mobile` | web 768–1152 × 738–1004 (chỉ nửa phải), mobile 360–430 × 913–1087 | Web: ảnh nằm 60% bên phải rồi tan vào nền tối, chủ thể ở giữa ảnh. Mobile: phủ tối 70%, chủ thể ở 1/3 phía trên. |
| Ảnh nhỏ từng giải pháp (ô chọn nhanh) | 6 | 600 × 250 | dùng chung bản web | `nho-tro-ly, nho-chatbot, nho-kiosk, nho-chung-tu, nho-quy-trinh, nho-ai-rieng` | web 164–251 × 85–104, mobile không hiện | Ảnh rất nhỏ: một vật hoặc một cảnh rõ, ít chi tiết. |
| Khung hình giải pháp khi chọn Ảnh (quản trị) | tuỳ chọn | 1200 × 900 | dùng chung bản web | tải lên ở Thư viện ảnh | khung 4 : 3 | Dùng cho cả trang chi tiết. Ảnh chờ của video: 1280 × 720. |
| Khối kêu gọi cuối trang | 1 | 1920 × 360 | 1080 × 720 | `keu-goi-giai-phap` + `-mobile` | web 1320 × 197–228, mobile 358 × 253 | Dùng chung cho trang Giải pháp và 6 trang chi tiết. Phủ tối mạnh, chữ bên trái: chọn ảnh sáng, chủ thể nửa phải. |

## Chi tiết giải pháp (6 trang) (`/giai-phap/…`)

| Chỗ dùng | Số ảnh | Web (px) | Mobile (px) | Tên file | Đang hiện (px) | Lưu ý |
| --- | --- | --- | --- | --- | --- | --- |
| Banner: Trợ lý AI trong phần mềm | 1 | 1920 × 800 | 1080 × 2400 | `gp-tro-ly` + `-mobile` | web 1280–1920 × 475–772, mobile 360–430 × 807–1154 | Gợi ý: người dùng làm việc trên laptop, màn hình phần mềm văn phòng. |
| Banner: Chatbot đa kênh | 1 | 1920 × 800 | 1080 × 2400 | `gp-chatbot` + `-mobile` | như trên | Gợi ý: tay cầm điện thoại đang nhắn tin với cửa hàng. |
| Banner: Kiosk AI tự phục vụ | 1 | 1920 × 800 | 1080 × 2400 | `gp-kiosk` + `-mobile` | như trên | Gợi ý: sảnh bệnh viện, ngân hàng hoặc bộ phận một cửa có kiosk màn cảm ứng. Ảnh hiện tại là quầy cửa hàng, nên thay trước. |
| Banner: AI đọc chứng từ | 1 | 1920 × 800 | 1080 × 2400 | `gp-chung-tu` + `-mobile` | như trên | Gợi ý: hoá đơn, phiếu nhập, giấy tờ kế toán cạnh máy tính. |
| Banner: Tự động hoá quy trình | 1 | 1920 × 800 | 1080 × 2400 | `gp-quy-trinh` + `-mobile` | như trên | Gợi ý: bảng quy trình, nhóm điều phối công việc. |
| Banner: AI riêng trên dữ liệu riêng | 1 | 1920 × 800 | 1080 × 2400 | `gp-ai-rieng` + `-mobile` | như trên | Gợi ý: phòng máy chủ, tủ rack, kỹ sư vận hành. |

## Tin tức (`/tin-tuc`)

| Chỗ dùng | Số ảnh | Web (px) | Mobile (px) | Tên file | Đang hiện (px) | Lưu ý |
| --- | --- | --- | --- | --- | --- | --- |
| Banner đầu trang | 1 | 1920 × 640 | 1080 × 1200 | `banner-tin-tuc` + `-mobile` | web 1280–1920 × 416–512, mobile 360–430 × 393–469 | Web: chữ bên trái trên lớp tối, chủ thể nửa phải. Mobile: phủ tối 70%. |
| Ảnh bìa bài viết | 11 | 1600 × 900 | dùng chung bản web | `theo tên bài, vd bai-rag-la-gi` | bài nổi bật 705 × 320, thẻ bài 427 × 267, đầu bài 747 × 420; mobile có chỗ cắt vuông 92 × 92 | Mỗi bài một ảnh, dùng ở nhiều chỗ với nhiều kiểu cắt (có cả vuông): chủ thể ở chính giữa. Không chèn chữ lên ảnh. |
| Khối kêu gọi Nhận bài viết mới | 1 | 1920 × 360 | 1080 × 720 | `keu-goi-tin-tuc` + `-mobile` | web 1320 × 197, mobile 358 × 205 | Phủ tối mạnh: ảnh sáng, chủ thể nửa phải. |

## Tuyển dụng (`/tuyen-dung`)

| Chỗ dùng | Số ảnh | Web (px) | Mobile (px) | Tên file | Đang hiện (px) | Lưu ý |
| --- | --- | --- | --- | --- | --- | --- |
| Banner trang danh sách | 1 | 1920 × 640 | 1080 × 1200 | `banner-tuyen-dung` + `-mobile` | web 1280–1920 × 416–512, mobile 360–430 × 266–318 | Cao bằng banner Tin tức. Web: chữ bên trái trên lớp tối, chủ thể nửa phải. Mobile: phủ tối 70%. |
| Banner trang chi tiết vị trí | 1 | 1920 × 400 | 1080 × 720 | `banner-tuyen-dung-chi-tiet` + `-mobile` | web 1280–1920 × 286–352, mobile 360–430 × 236–282 | Không bắt buộc: chưa có thì dùng chung ảnh trang danh sách (bị cắt còn dải mỏng). |
| Ảnh đội ngũ (khối Vì sao chọn Kiosk AI) | 1 | 1600 × 1200 | dùng chung bản web | `nhom` | web 449 × 354, mobile 358 × 208 | Dùng chung ảnh đội ngũ ở Trang chủ. |
| Khối kêu gọi Quy trình tuyển dụng | 1 | 1920 × 360 | 1080 × 720 | `keu-goi-tuyen-dung` + `-mobile` | web 1320 × 178, mobile 358 × 201 | Phủ tối mạnh: ảnh sáng, chủ thể nửa phải. |

## Giới thiệu (`/ve-chung-toi`)

| Chỗ dùng | Số ảnh | Web (px) | Mobile (px) | Tên file | Đang hiện (px) | Lưu ý |
| --- | --- | --- | --- | --- | --- | --- |
| Ảnh đội ngũ (mở đầu) | 1 | 1600 × 1200 | dùng chung bản web | `nhom` | web 430 × 427, mobile 358 × 224 | Dùng chung ảnh đội ngũ ở Trang chủ. |
| Nền hộp Sứ mệnh, Tầm nhìn | 2 | 1000 × 500 | dùng chung bản web | `su-menh, tam-nhin` | web 387 × 206, mobile 358 × 164 | Phủ màu xanh từ đáy lên, chữ nằm dưới: chủ thể ở nửa trên. |
| Khối Câu chuyện (đổi theo tab) | 3 | 1200 × 720 | dùng chung bản web | `cau-chuyen-1, cau-chuyen-2, cau-chuyen-3` | web 600 × 360, mobile 376 × 235 | Ba chặng: câu hỏi quen của người dùng, nhóm bắt tay làm Kiosk AI, mở rộng giải pháp. |
| Thẻ đội ngũ theo vai trò | 4 | 800 × 400 | dùng chung bản web | `doi-ky-su-ai, doi-ky-su-phan-mem, doi-tu-van, doi-ho-tro` | web 317 × 147, mobile 284 × 160 | Ảnh người thật đúng vai trò, chủ thể ở giữa. |
| Khối kêu gọi cuối trang | 1 | 1920 × 360 | 1080 × 720 | `keu-goi-gioi-thieu` + `-mobile` | web 1320 × 228, mobile 358 × 231 | Phủ tối mạnh: ảnh sáng, chủ thể nửa phải. |

## Chính sách (7 trang ở footer)

Không bắt buộc, chưa tính vào tổng số file ở đầu tài liệu. Đang mượn ảnh trong `images/demo`.

| Chỗ dùng | Số ảnh | Web (px) | Mobile (px) | Tên file | Đang hiện (px) | Lưu ý |
| --- | --- | --- | --- | --- | --- | --- |
| Banner đầu trang | 7 | 1920 × 800 | dùng chung bản web | theo đường dẫn, vd `cs-dieu-khoan-dich-vu` | web 1440 × 364, mobile 390 × 290 | Phủ xanh từ bên trái: chủ thể nửa phải. Đổi ảnh ở `anh` trong `apps/api/src/modules/website-chung/du-lieu-goc/chinh-sach.ts` (cơ sở dữ liệu mới) hoặc ở quản trị. |

## Dùng chung (`mọi trang`)

| Chỗ dùng | Số ảnh | Web (px) | Mobile (px) | Tên file | Đang hiện (px) | Lưu ý |
| --- | --- | --- | --- | --- | --- | --- |
| Ảnh chia sẻ mạng xã hội | 1 | 1200 × 630 | dùng chung bản web | `og-mac-dinh` | hiện khi gửi link web qua Zalo, Facebook | Ảnh duy nhất được phép có logo và một dòng chữ ngắn. |

## Gắn ảnh vào code

1. Ảnh nhận về là WebP dưới 1 MB: đặt thẳng vào `apps/web/public/images/`, đúng tên file trong bảng. Nếu nhận JPG, PNG thì đặt vào `apps/web/assets-src/` rồi chạy `pnpm webp` (ra WebP rộng tối đa 1920px, báo file nào vượt 1 MB). Xong chạy `pnpm --filter @kiosk-ai/api ke-web` rồi `db:seed` để thư viện ảnh ở quản trị thấy ảnh mới.
2. Banner đầu trang: `NoiDungBanner` nhận `anh` (web) và `anhMobile` (mobile). Trang chi tiết giải pháp lấy từ `anhNen`, `anhNenMobile` của giải pháp (sửa ở quản trị; dữ liệu gốc ở `apps/api/src/modules/website-chung/du-lieu-goc/giai-phap.ts`).
3. Khối kêu gọi: `KhoiKeuGoi` nhận `anh` và `anhMobile`.
4. Có `anhMobile` thì `AnhTheoMan` dùng `<picture>`: dưới 640px chỉ tải ảnh mobile, từ 640px chỉ tải ảnh web.
5. Đổi ảnh xong, xem lại điểm giữ khi cắt (`lopAnh`, vd `object-[50%_55%]`) ở web và mobile.
6. Ảnh nội dung (bìa bài viết, ảnh giải pháp, chính sách) không cần sửa code: tải lên ở quản trị (Media), ảnh vào kho của backend
   (`/kho-anh/...`), web lấy từ `<NEXT_PUBLIC_API_URL>/anh/...` qua `next/image`.
