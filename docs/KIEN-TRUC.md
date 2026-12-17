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
   │     │  │  ├─ tuyen-dung/              # ISR, [slug] cũng ISR
   │     │  │  └─ [chinhSach]/             # 7 trang chính sách ở footer, ISR 1 ngày; đường dẫn lạ ra 404
   │     │  ├─ sitemap.ts, robots.ts, manifest.ts
   │     │  └─ not-found.tsx, error.tsx
   │     ├─ components/         # thẻ dùng chung, không biết nghiệp vụ
   │     │  ├─ layout/          # Header (MenuNgang, BangMenu), MenuMobile, Footer
   │     │  ├─ ui/              # TieuDeTrang (h1), TieuDeKhoi (h2), Khoi, NutBam, BieuTuong, ThongBao
   │     │  │                   # nền khối tự xen kẽ xám, trắng (class `xen-ke` trong globals.css), không đặt nền tay
   │     │  │                   # trang con: DauTrang (đường dẫn + h1), TheThongTin, DaiBuoc, ThanhTim, PhanTrang, HopThoai, KhoiKeuGoi
   │     │  ├─ slider/          # DaiSlide: mobile slide tự chuyển, web lưới; DaiVuot: mobile vuốt tay kèm chấm, không tự chuyển (trang chính sách); Slider: mobile flex, web Swiper
   │     │  ├─ motion/          # VaoLanLuot, HienKhiCuon, CuonMuot, TheDoChu, KhiHien (hình động chỉ chạy khi nhìn thấy)
   │     │  └─ seo/             # JsonLd
   │     ├─ features/           # khối theo nghiệp vụ: trang-chu, ve-chung-toi, giai-phap, tin-tuc, tuyen-dung, lien-he, dang-nhap, chinh-sach, tim-kiem, video
   │     ├─ hooks/              # useGiaoDien, useLaGiaoDienWeb, useTuChuyenSlide, useVuotNgang (vuốt, kéo chuột để đổi tab), useHoatCanhKhiHien
   │     ├─ lib/                # du-lieu (điểm lấy dữ liệu, server), gui-du-lieu (form gửi đi, client), seo, render, gsap, cn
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
- Form ở trình duyệt (component `"use client"`) gửi qua `guiDuLieu.guiXxx()` (`lib/gui-du-lieu.ts`), KHÔNG import `duLieu`: `nguonTinh` import toàn bộ data tĩnh, kéo theo vào JS của mọi trang có form.
- Có backend: làm API trả đúng kiểu ở `packages/shared/src/types`, envelope `{ data }` hoặc `{ error: { code, message } }`, rồi đổi env. Giao diện không phải sửa.
- Nội dung mẫu đánh dấu `banMau: true` (bài viết, vị trí tuyển dụng): bài mẫu có `noindex` và không vào sitemap. Có nội dung thật thì bỏ cờ này.
- Form chưa có backend: `nguonTinh` trả `chayThu: true`, giao diện phải báo thật là chưa gửi.
- Thêm loại dữ liệu mới: thêm type, data tĩnh, hàm trong `NguonDuLieu`, cài cho cả `nguonTinh` và `nguonApi`.
- Trang chính sách: nội dung ở `data/chinh-sach.ts`, mỗi mục gồm nhiều khối có `kieu` (bảng, các bước, lưới thẻ...), `features/chinh-sach/khoi/KhoiNoiDung.tsx` vẽ theo `kieu`. Chữ trong `[[...]]` là số liệu tạm chờ chốt: web tô vàng, và trang chưa cho Google lập chỉ mục. Chốt xong thì bỏ cặp ngoặc. Link sang chính sách khác viết `{slug|chữ}`.
- Menu header: `lib/menu.ts` ghép `menuChinh` với danh sách con (giải pháp, chủ đề và bài mới, vị trí tuyển dụng, chính sách) lấy qua `duLieu`, nên thêm giải pháp hay bài viết là menu tự có. Danh sách con làm mới theo nhịp ISR của từng trang. Link trong menu tới trang có ô lọc (`/tin-tuc?chuDe=`) khi đang ở chính trang đó: `khiBamLinkLoc`, `ngheLinkLoc` trong `lib/ghi-link.ts`.
- Trang Tìm kiếm: `timTrongWeb` (`packages/shared/src/utils/tim-kiem.ts`) tìm không dấu theo đầu từ, chia 5 nhóm thành 5 tab. Thêm loại nội dung mới thì thêm nhóm ở đó và một tab trong `app/(site)/tim-kiem/page.tsx`.
- Video: `docs/VIDEO.md`.
- `data/chinh-sach.ts` không xuất ở `data/index.ts`: nội dung dài, `nguonTinh` tải động để không lọt vào JS tải đầu.

## Thư viện

| Thư viện | Dùng cho | Chỗ dùng mẫu |
|---|---|---|
| Tailwind CSS v4 | Toàn bộ style, token ở `@theme`, đơn vị rem | `styles/globals.css` |
| GSAP + ScrollTrigger | Tạm không dùng (nặng khoảng 44 KB JS nén ở mọi trang). Cần hoạt cảnh phức tạp thì import ĐỘNG trong effect: `await import("@/lib/gsap")` | `lib/gsap.ts` |
| CSS thuần | Vào trang: các dòng đầu trang, hero trồi lên lần lượt, không chờ JS | `components/motion/VaoLanLuot.tsx` |
| CSS thuần | Thẻ "đổ chữ": rê chuột thì nền xanh dâng lên, thẻ nhích lên; phần `ChuDoLen` trượt lên hiện ra (máy cảm ứng hiện sẵn) | `components/motion/TheDoChu.tsx` |
| Lenis | Cuộn mượt cả trang (máy có chuột), không dùng ScrollSmoother vì nặng. Import động: máy cảm ứng không tải | `components/motion/CuonMuot.tsx` |
| Tự viết (thay thư viện AOS) | Hiện khi cuộn tới: `data-aos="fade-up"`, tuỳ chọn `data-aos-delay` (ms). Một IntersectionObserver, animation ở globals.css | `components/motion/HienKhiCuon.tsx` |
| Swiper | Slider ở giao diện web | `components/slider/Slider.tsx` |
| Zustand | Trạng thái giao diện (hộp đăng nhập, menu, thông báo) | `packages/shared/src/stores` |

## Rem

Mọi kích thước viết rem (Tailwind mặc định là rem; giá trị lẻ dùng `[2.5rem]`, không dùng px).
Cỡ chữ gốc (`globals.css`): mobile 16px ở màn 390px, co theo màn; tablet khoảng 13px; máy tính có chuột từ 1024px: 16px ở màn 1920,
co theo vw, thấp nhất 13px; khung nội dung luôn `85vw`. Đang Ctrl + zoom thì mức 13px chia theo mức zoom (`src/lib/thu-phong.ts`), nên bố cục đứng yên tới 400%.

## Tải JS theo nhu cầu

JS tải lúc vào trang chỉ gồm phần cần ngay. Đo bằng `pnpm build` rồi xem các file `.js` trong HTML của trang (`.next/server/app/*.html`).

- **Hộp thoại, form trong popup: tách khỏi JS lúc vào trang, tải trước khi trình duyệt rảnh** (`lib/khi-ranh.ts`). Đừng để tới lúc bấm mới tải: mạng chậm thì bấm xong không thấy gì. Hộp đăng nhập, popup liên hệ: `components/layout/CacHopTaiSau.tsx` (`taiSau` trong `lib/tai-sau.tsx`, không dùng `next/dynamic` vì React giữ khung chờ 300ms; chỉ gắn từ lần mở đầu). Form ứng tuyển: `HopUngTuyen`. Trợ lý: `KhungTroLy` tải `NoiDungTroLy`.
- **Tải trước khi sắp bấm**: nút mở gọi `taiHopDangNhap()`, `taiHopLienHe()`, `taiFormUngTuyen()` ở `onPointerEnter`, `onFocus` (chạm trên điện thoại cũng có pointerenter trước click), nên lúc bấm code thường đã về.
- **Thư viện nặng**: import động trong effect, đúng chỗ cần (vd Lenis trong `CuonMuot`). Không import tĩnh ở component nằm trong layout, vì layout có mặt ở mọi trang.
- **Hiệu ứng xuất hiện**: CSS (`VaoLanLuot`, `data-aos`), không thêm thư viện.

## Bấm là sang ngay

- **Link sang trang thật: để `prefetch` mặc định**, không đặt `prefetch={false}` (tắt thì bấm xong mới bắt đầu tải, trang đứng im). Chỉ tắt cho link tới khối (`#...`), link mở popup và trang `dangPhatTrien`.
- **Thẻ nhấc lên khi rê chuột mà có trang riêng thì cả thẻ phải bấm được**: thẻ `relative isolate`, link ở tiêu đề `after:absolute after:inset-0 after:z-1`. Thiếu `z-1` thì khối con `relative` đè lên link, bấm không ăn.
- `pnpm dev` không tải trước và dựng trang ở lần vào đầu, nên luôn chậm hơn bản thật. Thử tốc độ bấm bằng `pnpm build` rồi `pnpm start`.
