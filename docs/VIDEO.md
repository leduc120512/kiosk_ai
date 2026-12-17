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

## Đang dùng video mẫu

7 file trong `apps/web/public/video` quay từ hoạt cảnh của chính web, không có tiếng. Dòng "Hoạt cảnh minh hoạ, dữ liệu mẫu." (`ghiChu`) hiện ở hộp phát và ở thanh tên phía trên video.

## Thay video thật

Sửa ở `packages/shared/src/data/video.ts`, chọn một cách:

1. **YouTube**: điền `youtube` là mã video (phần sau `v=` trên link). Nên dùng cách này với video dài hoặc nặng.
2. **File mp4**: bỏ vào `apps/web/public/video`, điền `tep`. Mã hoá H.264, 1280x720, dưới 10 MB. Đặt tên file mới, không ghi đè tên cũ: trình duyệt của khách giữ bản cũ tới một năm.

Cả hai cách đều cần `anhBia` (webp 1280x720 trong `public/images/video`), `thoiLuong` tính bằng giây, và sửa hoặc bỏ `ghiChu`.

## Thêm nút ở chỗ khác

`<NutVideo video={...} kieu="phu" | "bia" | "toi" | "nho" />`: phủ lên ảnh, phủ lên ảnh bìa trong danh sách, nút trên nền tối, nút nhỏ trong thẻ. Như vậy là mở hộp phát.

Muốn phát tại chỗ: đặt `<OPhat ten="ten-cho" />` trong khung có `relative`, rồi thêm `tai="ten-cho"` cho nút. Khung không phải 16:9, hoặc video che mất nội dung cần xem lại, thì thêm `coThanh` để có thanh tên và nút đóng. Hai khung cùng tên (một cho web, một cho mobile) thì video phát ở khung đang hiện.
