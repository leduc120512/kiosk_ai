# Video trên web

Bấm nút xem video thì mở hộp phát ngay tại trang (`features/video/HopVideo.tsx`), đóng hộp là video dừng hẳn. File video chỉ tải khi đã bấm, nên không làm trang nặng thêm.

## Video nằm ở đâu

| Chỗ | Lấy từ |
|---|---|
| Trang Giới thiệu: nút giữa ảnh đầu trang | `CAU_HINH_SITE.videoGioiThieu` |
| Trang Giải pháp: nút trên banner | `CAU_HINH_SITE.videoGioiThieu` |
| Trang chủ, khối "Xem AI làm việc ra sao" | `video` của giải pháp |
| Trang Giải pháp: nút ở khối từng giải pháp (web) | `video` của giải pháp |
| Trang chi tiết giải pháp: nút trên banner | `video` của giải pháp |
| Bài viết: nút giữa ảnh bìa (ở danh sách có dấu nhỏ trên ảnh) | `video` của bài |
| Trang Tìm kiếm, tab Video | gom từ các chỗ trên, mỗi video một lần |

Không có `video` thì chỗ đó không hiện nút.

## Đang dùng video mẫu

7 file trong `apps/web/public/video` quay từ hoạt cảnh của chính web, không có tiếng, dòng dưới video ghi "Hoạt cảnh minh hoạ, dữ liệu mẫu.".

## Thay video thật

Sửa ở `packages/shared/src/data/video.ts`, chọn một cách:

1. **YouTube**: điền `youtube` là mã video (phần sau `v=` trên link). Nên dùng cách này với video dài hoặc nặng.
2. **File mp4**: bỏ vào `apps/web/public/video`, điền `tep`. Mã hoá H.264, 1280x720, dưới 10 MB. Đặt tên file mới, không ghi đè tên cũ: trình duyệt của khách giữ bản cũ tới một năm.

Cả hai cách đều cần `anhBia` (webp 1280x720 trong `public/images/video`), `thoiLuong` tính bằng giây, và sửa hoặc bỏ `ghiChu`.

## Thêm nút ở chỗ khác

`<NutVideo video={...} kieu="phu" | "toi" | "nho" />`: phủ lên ảnh, nút trên nền tối, nút nhỏ trong thẻ.
