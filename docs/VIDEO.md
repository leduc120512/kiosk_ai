# Video trên web

Bấm nút là video phát **ngay tại chỗ**, phủ lên khung hình đang có (`features/video/OPhat.tsx`). Chỗ nào không có khung hình, như banner trang Giải pháp, thì mở hộp phát (`HopVideo.tsx`). File video chỉ tải khi đã bấm, nên không làm trang nặng thêm.

Mỗi lúc chỉ một video phát. Hết video, bấm nút đóng hoặc Esc thì hiện lại hình cũ. Cuộn khuất, vuốt sang slide hay tab khác thì video dừng, không tự phát lại.

## Video nằm ở đâu

| Chỗ | Phát ở | Lấy từ |
|---|---|---|
| Trang Giới thiệu: nút giữa ảnh đầu trang | Web: cả khối ảnh đầu trang. Mobile: khung ảnh | `CAU_HINH_SITE.videoGioiThieu` |
| Trang Giải pháp: nút trên banner | Hộp phát | `CAU_HINH_SITE.videoGioiThieu` |
| Trang Giải pháp: nút ở khối từng giải pháp (web) | Khung hình minh hoạ | `video` của giải pháp |
| Trang chi tiết giải pháp: nút trên banner | Khung hình minh hoạ | `video` của giải pháp |
| Trang chủ, khối "Xem AI làm việc ra sao" | Khung hoạt cảnh của thẻ | `video` của giải pháp |
| Bài viết: nút giữa ảnh bìa | Ảnh bìa | `video` của bài |
| Thẻ bài ở mọi danh sách (Tin tức, Giới thiệu, cuối trang chính sách, bài liên quan, tìm kiếm): bấm ảnh thì phát, bấm tiêu đề mới sang bài | Ảnh bìa của thẻ. Ảnh nhỏ thì mở rộng hết thẻ trong lúc phát | `video` của bài |
| Trang Tìm kiếm, tab Video | Ảnh của thẻ | gom từ các chỗ trên, mỗi video một lần |

Không có `video` thì chỗ đó không hiện nút.

## Video tự phát ở khung hình giải pháp

Khung bên cạnh chữ của từng giải pháp (trang Giải pháp, đầu trang chi tiết) chọn ở quản trị, **Giải pháp > Chữ, video hoặc ảnh** (`loaiKhung`):

| Chọn | Web hiện |
|---|---|
| Chữ (mặc định) | Hình minh hoạ có chữ (`illustrations/`) |
| Video | `video` của giải pháp, `features/video/VideoTuPhat.tsx`: hiện ảnh chờ `anhBia`, cuộn tới (thấy nửa khung) thì tự phát, tắt tiếng, lặp lại; cuộn qua thì dừng. Nút "Xem video" cạnh đó ẩn đi |
| Ảnh | `anh`, alt `moTaAnh` |

Trình duyệt chỉ cho tự phát khi tắt tiếng, khách bấm loa để nghe. Tệp video và khung YouTube chỉ tải khi cuộn tới.
Thiếu video, ảnh chờ hoặc alt thì backend không cho xuất bản (`packages/shared/src/utils/giai-phap.ts`).

Video tải lên ở quản trị: MP4 (H.264), tối đa 20 MB, gửi từng phần 768 KB, lưu trong MongoDB (`web_kho_video`, `web_kho_video_phan`),
đường dẫn `/kho-video/<tên>.mp4`, phát ở `<NEXT_PUBLIC_API_URL>/video/<tên>.mp4` có Range. Gói Atlas miễn phí chỉ có 512 MB: video dài thì dùng YouTube.

## Đang dùng video mẫu

7 file `<tên>-co-tieng.mp4` trong `apps/web/public/video`, có lời đọc và nhạc nền (23/12/2026):

- `kiosk-ai-gioi-thieu-co-tieng.mp4`: video giới thiệu chung, 1 phút 50 giây, 1080p, thay video một phút cũ. Ảnh trong video lấy ở Pexels và StockSnap, mã ảnh ghi ở `apps/web/assets-src/README.md`. Màn hình phần mềm, số liệu trong video là minh hoạ.
- 6 video giải pháp quay từ hoạt cảnh của chính web.

Tên cũ được chuyển hướng sang bản đang dùng (`redirects` trong `apps/web/next.config.ts`). Web chạy gói miễn phí (Vercel 100 GB truyền tải mỗi tháng) nên giữ mỗi file dưới 10 MB; bản 2K để ngoài repo. Dòng "Hoạt cảnh minh hoạ, dữ liệu mẫu." (`ghiChu`) hiện ở hộp phát và ở thanh tên phía trên video.

Nguồn tiếng, đều dùng thương mại được:

- Lời đọc: giọng AI "Ngọc Huyền" (video giới thiệu), "Mai Anh" (6 video giải pháp) của [VieNeu-TTS v3 Turbo](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo), giấy phép Apache 2.0. Không dùng giọng nhân bản từ người thật khi chưa có người đó đồng ý.
- Nhạc nền, tiếng động: tự tổng hợp bằng code, không lấy mẫu hay bài có sẵn.

## Thay video thật

Video của giải pháp: sửa ở quản trị (mục trên). Video giới thiệu chung là dữ liệu nạp lần đầu ở `packages/shared/src/data/video.ts`, chọn một cách:

1. **YouTube**: điền `youtube` là mã video (phần sau `v=` trên link). Nên dùng cách này với video dài hoặc nặng.
2. **File mp4**: bỏ vào `apps/web/public/video`, điền `tep`. Mã hoá H.264, 1280x720, dưới 10 MB. Đặt tên file mới, không ghi đè tên cũ: trình duyệt của khách giữ bản cũ tới một năm.

Cả hai cách đều cần `anhBia` (webp 1280x720 trong `public/images/video`), `thoiLuong` tính bằng giây, và sửa hoặc bỏ `ghiChu`.

## Thêm nút ở chỗ khác

`<NutVideo video={...} kieu="phu" | "bia" | "toi" | "nho" />`: phủ lên ảnh, phủ lên ảnh bìa trong danh sách, nút trên nền tối, nút nhỏ trong thẻ. Như vậy là mở hộp phát.

Muốn phát tại chỗ: đặt `<OPhat ten="ten-cho" />` trong khung có `relative`, rồi thêm `tai="ten-cho"` cho nút. Khung không phải 16:9, hoặc video che mất nội dung cần xem lại, thì thêm `coThanh` để có thanh tên và nút đóng. Hai khung cùng tên (một cho web, một cho mobile) thì video phát ở khung đang hiện.
