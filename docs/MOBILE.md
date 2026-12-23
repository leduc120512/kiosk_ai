# Giao diện mobile và giao diện desktop

"Mobile" ở dự án này là **giao diện màn nhỏ của chính web** (cùng Next.js, cùng URL), không phải app riêng.

## Ranh giới: chỉ có 2 màn

Chốt ngày 15/12/2026: web chỉ thiết kế **2 màn**, không thêm màn trung gian.

| Rộng | Giao diện |
|---|---|
| **dưới 640px** | **Mobile** |
| **từ 640px trở lên** | **Desktop** |

- Mốc duy nhất là **640px = 40rem**, ứng với tiền tố `sm:` của Tailwind.
- **Ctrl + zoom trên máy tính không tính là màn nhỏ** (15/12/2026): bố cục desktop đứng yên tới zoom 400% ở màn 1920, 500% mới thành mobile. `src/lib/thu-phong.ts` nhận mức zoom, `sm:` và `lg:` trong `globals.css` đã tính sẵn. Trong JS gọi `laGiaoDienWeb()` (`src/lib/man-hinh.ts`), không tự viết `matchMedia`. Độ dày nét, bóng, viền sáng viết bằng rem, không dùng px.
- Viết kiểu **mobile trước**: class không tiền tố là mobile, thêm `sm:` cho desktop.
- KHÔNG dùng `xsm:`, `md:`, `lg:`, `xl:`, `2xl:` để đổi bố cục. Desktop rộng hay hẹp thì co giãn bằng `max-w`, `clamp()`, lưới `minmax()`, không tách thêm màn.
- Thiết kế, preview, chụp kiểm: chỉ làm 2 khổ, điện thoại (khoảng 390px) và desktop (khoảng 1440px).

Khai ở 2 chỗ, PHẢI khớp nhau:
- CSS: `@theme` trong `apps/web/src/styles/globals.css`.
- JS: `packages/shared/src/utils/breakpoint.ts` (`MOC_GIAO_DIEN_WEB`, `MEDIA_GIAO_DIEN_WEB`).

Code đã chuyển sang mốc `sm:` (15/12/2026), đã bỏ `xsm`. Còn vài chỗ cũ dùng `lg:` để chia thêm cột hoặc hiện menu ngang từ 1216px, tức `ngang:` vì 7 mục không đủ chỗ ở màn hẹp hơn, Ctrl + zoom dưới 300% vẫn giữ menu ngang (Header, MenuMobile, Footer, KhoiGiaiPhap, KhoiBangGia, KhoiCauHoi), không thêm mới.

Code mới viết từ nay dùng `sm:` theo luật 2 màn.

## Vuốt ngang

| | Mobile (dưới 640px) | Desktop (từ 640px) |
|---|---|---|
| Cách làm | Flex + `scroll-snap` (class `.dai-vuot`) | Swiper (nút, chấm trang, phím mũi tên) |
| Tải JS | Không cần | Có |

Dùng thẻ `Slider` (`src/components/slider/Slider.tsx`): tự chọn bản theo màn. Server luôn render bản mobile (nhẹ, đủ nội dung cho SEO), lên trình duyệt desktop mới đổi sang Swiper.

Khối chỉ cần vuốt ở mobile, còn desktop là lưới tĩnh: dùng CSS thuần, không cần JS, ví dụ `KhoiBangGia.tsx`:
`className="dai-vuot sm:grid sm:grid-cols-3 sm:overflow-visible"`.

## Khi giao diện mobile khác hẳn desktop

Chọn theo thứ tự, cái trên ưu tiên:

1. **Chỉ khác bố cục** (cột, khoảng cách, ẩn hiện): class `sm:` trong cùng một component.
2. **Khác cấu trúc** (vd mobile vuốt, desktop Swiper): hook `useLaGiaoDienWeb()` như `Slider`.
3. **Khác hẳn cả khối**, cần đúng ngay từ khung hình đầu: bọc mỗi bản trong `ChiMobile`, `ChiWeb` (`components/ui/ChiManHinh.tsx`), vd `KhoiCacBuoc.tsx`. Khối nhiều thẻ thành slide thì dùng `DaiSlide`, không phải tách.
4. **Khác hẳn và dài**: tách tệp trong thư mục feature:
   ```
   features/home/
     KhoiGiaiPhap.tsx         # chọn bản, page chỉ import tệp này
     KhoiGiaiPhap.mobile.tsx  # chỉ mobile
     KhoiGiaiPhap.web.tsx     # chỉ web
   ```
   Cả hai bản nhận CÙNG props, dữ liệu lấy một lần ở page. Khối chứa h1 (hero) không được render h1 ở cả hai bản cùng lúc.

Logic không dính giao diện (tính toán, kiểm form, định dạng, gọi dữ liệu) để ở `packages/shared`, hai bản dùng chung.

Thiết kế mobile mới (gom khối dài thành slide, tự chuyển sau 5 giây): xem `MOBILE-GIAO-DIEN-MOI.md`.
