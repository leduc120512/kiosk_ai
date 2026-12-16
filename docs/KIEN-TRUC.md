# Kiến trúc

## Cây thư mục

```
kiosk-web-fe/
├─ package.json, pnpm-workspace.yaml, tsconfig.base.json
├─ docs/                        # KIEN-TRUC, RENDERING, SEO, MOBILE
├─ packages/
│  └─ shared/                   # @kiosk-web/shared: KHÔNG phụ thuộc React DOM, Next
│     └─ src/
│        ├─ types/              # kiểu dữ liệu nghiệp vụ (hợp đồng với backend sau này)
│        ├─ data/               # DATA TĨNH hiện tại
│        ├─ services/           # NguonDuLieu: nguon-tinh (đang dùng), nguon-api (khung sẵn)
│        ├─ stores/             # zustand: trạng thái giao diện dùng chung
│        └─ utils/              # breakpoint, định dạng, kiểm form, tính toán
└─ apps/
   ├─ web/                      # @kiosk-web/web: Next.js 16 App Router, cổng 3050
   │  ├─ assets-goc/            # ảnh gốc png/jpg (đầu vào pnpm webp)
   │  ├─ public/images/         # CHỈ ảnh .webp
   │  ├─ scripts/chuyen-webp.mjs
   │  └─ src/
   │     ├─ app/
   │     │  ├─ layout.tsx       # html, font, metadata gốc
   │     │  ├─ (site)/          # nhóm trang công khai: header, footer
   │     │  │  ├─ page.tsx                 # trang chủ   ISR 1h
   │     │  │  ├─ ve-chung-toi/            # ISR 10 phút
   │     │  │  ├─ giai-phap/[slug]/        # ISR 1 ngày
   │     │  │  ├─ tin-tuc/[slug]/          # ISR 10 phút
   │     │  │  └─ tuyen-dung/              # SSR, [slug] là ISR
   │     │  ├─ sitemap.ts, robots.ts, manifest.ts
   │     │  └─ not-found.tsx, error.tsx
   │     ├─ components/         # thẻ dùng chung, không biết nghiệp vụ
   │     │  ├─ layout/          # Header, MenuMobile, Footer
   │     │  ├─ ui/              # TieuDeTrang (h1), TieuDeKhoi (h2), Khoi, NutBam, BieuTuong, ThongBao
   │     │  │                   # nền khối tự xen kẽ xám, trắng (class `xen-ke` trong globals.css), không đặt nền tay
   │     │  │                   # trang con: DauTrang (đường dẫn + h1), TheThongTin, DaiBuoc, ThanhTim, PhanTrang, HopThoai, KhoiKeuGoi
   │     │  ├─ slider/          # DaiSlide: mobile slide tự chuyển, web lưới; Slider: mobile flex, web Swiper
   │     │  ├─ motion/          # AosKhoiTao, GsapHienDan, CuonMuot, TheDoChu, KhiHien (hình động chỉ chạy khi nhìn thấy)
   │     │  └─ seo/             # JsonLd
   │     ├─ features/           # khối theo nghiệp vụ: trang-chu, ve-chung-toi, giai-phap, tin-tuc, tuyen-dung, lien-he, dang-nhap
   │     ├─ hooks/              # useGiaoDien, useLaGiaoDienWeb, useTuChuyenSlide, useHoatCanhKhiHien
   │     ├─ lib/                # du-lieu (điểm lấy dữ liệu), seo, render, gsap, cn
   │     └─ styles/globals.css  # Tailwind v4 + token + mốc sm (640px)
   └─ (sau này) backend/        # API thật, trả đúng kiểu ở packages/shared/types
```

## Luồng dữ liệu

```
page.tsx (server) ──> lib/du-lieu.ts ──> NguonDuLieu
                                           ├─ nguonTinh   (NEXT_PUBLIC_NGUON_DU_LIEU=tinh, hiện tại)
                                           └─ nguonApi    (=api + NEXT_PUBLIC_API_URL, khi có backend)
```

- Page và component **không import thẳng** `@kiosk-web/shared/data`, chỉ gọi `duLieu.layXxx()`. Ngoại lệ: `CAU_HINH_SITE` (menu, tên site).
- Có backend: làm API trả đúng kiểu ở `packages/shared/src/types`, envelope `{ data }` hoặc `{ error: { code, message } }`, rồi đổi env. Giao diện không phải sửa.
- Nội dung mẫu đánh dấu `banMau: true` (bài viết, vị trí tuyển dụng): bài mẫu có `noindex` và không vào sitemap. Có nội dung thật thì bỏ cờ này.
- Form chưa có backend: `nguonTinh` trả `chayThu: true`, giao diện phải báo thật là chưa gửi.
- Thêm loại dữ liệu mới: thêm type, data tĩnh, hàm trong `NguonDuLieu`, cài cho cả `nguonTinh` và `nguonApi`.

## Thư viện

| Thư viện | Dùng cho | Chỗ dùng mẫu |
|---|---|---|
| Tailwind CSS v4 | Toàn bộ style, token ở `@theme`, đơn vị rem | `styles/globals.css` |
| GSAP + ScrollTrigger | Hoạt cảnh phức tạp, timeline, cuộn | `lib/gsap.ts`, `components/motion/GsapHienDan.tsx` |
| CSS thuần | Thẻ "đổ chữ": rê chuột thì nền xanh dâng lên, thẻ nhích lên; phần `ChuDoLen` trượt lên hiện ra (máy cảm ứng hiện sẵn) | `components/motion/TheDoChu.tsx` |
| Lenis | Cuộn mượt cả trang (web), không dùng ScrollSmoother vì nặng | `components/motion/CuonMuot.tsx` |
| AOS | Hiệu ứng xuất hiện đơn giản: `data-aos="fade-up"` | `components/motion/AosKhoiTao.tsx` |
| Swiper | Slider ở giao diện web | `components/slider/Slider.tsx` |
| Zustand | Trạng thái giao diện (hộp đăng nhập, menu, thông báo) | `packages/shared/src/stores` |

## Rem

Mọi kích thước viết rem (Tailwind mặc định là rem; giá trị lẻ dùng `[2.5rem]`, không dùng px).
Cỡ chữ gốc (`globals.css`): mobile 16px ở màn 390px, co theo màn; tablet khoảng 13px; máy tính có chuột từ 1024px: 16px ở màn 1920,
co theo vw, thấp nhất 13px; khung nội dung luôn `85vw`. Đang Ctrl + zoom thì mức 13px chia theo mức zoom (`src/lib/thu-phong.ts`), nên bố cục đứng yên tới 400%.
