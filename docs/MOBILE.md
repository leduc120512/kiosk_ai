# Giao diện mobile và giao diện web

"Mobile" ở dự án này là **giao diện màn nhỏ của chính web** (cùng Next.js, cùng URL), không phải app riêng.

## Ranh giới

| Breakpoint | Rộng | Giao diện |
|---|---|---|
| (mặc định) | dưới 480px | Mobile, điện thoại nhỏ |
| `xsm` | từ 480px | Mobile, điện thoại lớn |
| `sm` | từ 640px | Mobile, điện thoại ngang |
| **`md`** | **từ 768px** | **Web** |
| `lg`, `xl`, `2xl` | 1024, 1280, 1536px | Web màn lớn |

Khai ở 2 chỗ, PHẢI khớp nhau:
- CSS: `@theme` trong `apps/web/src/styles/globals.css` (`--breakpoint-xsm` ...).
- JS: `packages/shared/src/utils/breakpoint.ts` (`BREAKPOINT_REM`, `MEDIA_GIAO_DIEN_WEB`).

Viết theo kiểu **mobile trước**: class không tiền tố là mobile, thêm `xsm:`, `md:`, `lg:` cho màn lớn hơn.

## Vuốt ngang

| | Mobile (dưới `md`) | Web (từ `md`) |
|---|---|---|
| Cách làm | Flex + `scroll-snap` (class `.dai-vuot`) | Swiper (nút, chấm trang, phím mũi tên) |
| Tải JS | Không cần | Có |

Dùng thẻ `Slider` (`src/components/slider/Slider.tsx`): tự chọn bản theo màn. Server luôn render bản mobile (nhẹ, đủ nội dung cho SEO), lên trình duyệt màn lớn mới đổi sang Swiper.

Khối chỉ cần vuốt ở mobile, còn web là lưới tĩnh: dùng CSS thuần, không cần JS, ví dụ `KhoiBangGia.tsx`:
`className="dai-vuot md:grid md:grid-cols-3 md:overflow-visible"`.

## Khi giao diện mobile khác hẳn web

Chọn theo thứ tự, cái trên ưu tiên:

1. **Chỉ khác bố cục** (cột, khoảng cách, ẩn hiện): class `md:` trong cùng một component.
2. **Khác cấu trúc** (vd mobile vuốt, web Swiper): hook `useLaGiaoDienWeb()` như `Slider`.
3. **Khác hẳn cả khối**: tách tệp trong thư mục feature:
   ```
   features/trang-chu/
     KhoiGiaiPhap.tsx         # chọn bản, page chỉ import tệp này
     KhoiGiaiPhap.mobile.tsx  # chỉ mobile
     KhoiGiaiPhap.web.tsx     # chỉ web
   ```
   Cả hai bản nhận CÙNG props, dữ liệu lấy một lần ở page. Khối chứa h1 (hero) không được render h1 ở cả hai bản cùng lúc.

Logic không dính giao diện (tính toán, kiểm form, định dạng, gọi dữ liệu) để ở `packages/shared`, hai bản dùng chung.
