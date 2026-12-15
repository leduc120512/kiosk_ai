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
   │     │  │  ├─ ve-chung-toi/            # SSG
   │     │  │  ├─ giai-phap/[slug]/        # ISR 1 ngày
   │     │  │  ├─ tin-tuc/[slug]/          # ISR 10 phút
   │     │  │  └─ tuyen-dung/              # SSR
   │     │  ├─ sitemap.ts, robots.ts, manifest.ts
   │     │  └─ not-found.tsx, error.tsx
   │     ├─ components/         # thẻ dùng chung, không biết nghiệp vụ
   │     │  ├─ layout/          # Header, MenuMobile, Footer
   │     │  ├─ ui/              # TieuDeTrang (h1), TieuDeKhoi (h2), Khoi, NutBam, BieuTuong, ThongBao
   │     │  ├─ slider/          # Slider: mobile flex, web Swiper
   │     │  ├─ motion/          # AosKhoiTao, GsapHienDan, CuonMuot, TheNghieng
   │     │  └─ seo/             # JsonLd
   │     ├─ features/           # khối theo nghiệp vụ: trang-chu, lien-he, dang-nhap
   │     ├─ hooks/              # useLaGiaoDienWeb
   │     ├─ lib/                # du-lieu (điểm lấy dữ liệu), seo, render, gsap, cn
   │     └─ styles/globals.css  # Tailwind v4 + token + breakpoint xsm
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
- Thêm loại dữ liệu mới: thêm type, data tĩnh, hàm trong `NguonDuLieu`, cài cho cả `nguonTinh` và `nguonApi`.

## Thư viện

| Thư viện | Dùng cho | Chỗ dùng mẫu |
|---|---|---|
| Tailwind CSS v4 | Toàn bộ style, token ở `@theme`, đơn vị rem | `styles/globals.css` |
| GSAP + ScrollTrigger | Hoạt cảnh phức tạp, timeline, cuộn | `lib/gsap.ts`, `components/motion/GsapHienDan.tsx` |
| GSAP quickTo | Thẻ nghiêng 3D theo chuột; con nổi lên bằng class `noi-3d`, `noi-3d-cao` | `components/motion/TheNghieng.tsx` |
| Lenis | Cuộn mượt cả trang (web), không dùng ScrollSmoother vì nặng | `components/motion/CuonMuot.tsx` |
| AOS | Hiệu ứng xuất hiện đơn giản: `data-aos="fade-up"` | `components/motion/AosKhoiTao.tsx` |
| Swiper | Slider ở giao diện web | `components/slider/Slider.tsx` |
| Zustand | Trạng thái giao diện (hộp đăng nhập, menu, thông báo) | `packages/shared/src/stores` |

## Rem

Mọi kích thước viết rem (Tailwind mặc định là rem; giá trị lẻ dùng `[2.5rem]`, không dùng px).
Cỡ chữ gốc: mobile 16px; từ `lg` giãn theo chiều rộng màn, tối đa 18px, nên cả giao diện phóng to đều trên màn lớn.
