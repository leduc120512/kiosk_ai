# Kiến trúc

## Cây thư mục

Chốt 21/12/2026: thư mục đặt tên tiếng Anh theo khuôn monorepo chung (`apps/web`, `apps/admin`, `apps/api`, `packages/shared`).
Riêng thư mục route của Next (`app/...`) giữ tên tiếng Việt vì đó chính là URL (`/tuyen-dung`, `/quan-tri/lien-he`); module backend
giữ `website-<khu>` để sau chép sang ERP Long Đỗ. Tên file, tên hàm vẫn tiếng Việt như cũ.

Thư mục gốc `Documents\Kiosk\` (ngoài repo): `kiosk-ai/` (repo này), `preview-html/` (bản xem trước HTML cũ), `reviews/` (kết quả rà soát),
`backups/` (bản sao lưu), `.claude/skills/` (skill riêng Kiosk).

```
kiosk-ai/
├─ package.json, pnpm-workspace.yaml, tsconfig.base.json
├─ docs/                        # KIEN-TRUC, RENDERING, SEO, MOBILE, BACKEND (quản trị + backend), CHU-WEB
├─ packages/
│  └─ shared/                   # @kiosk-ai/shared: dùng chung web, quản trị, backend. KHÔNG phụ thuộc React DOM, Next
│     └─ src/
│        ├─ types/              # kiểu dữ liệu: web đọc (noi-dung.ts...), bảng MongoDB (website-luu.ts)
│        ├─ data/               # dữ liệu gốc web và backend cùng dùng: CAU_HINH_SITE (chữ gốc, dự phòng SEO), chữ trợ lý, video
│        ├─ services/           # NguonDuLieu: taoNguonApi (đọc, gửi qua backend; đổi /kho-anh/ sang địa chỉ ảnh), trợ lý dò từ khoá
│        ├─ schema/             # luật kiểm dữ liệu bằng zod, form và backend dùng chung (web khách chỉ tải lúc bấm gửi)
│        └─ utils/              # breakpoint, định dạng, kiểm form (web và backend dùng chung), chống spam, tìm kiếm
└─ apps/
   ├─ web/                      # @kiosk-ai/web: Next.js 16 App Router, cổng 3050, cửa vào duy nhất (chuyển /quan-tri sang admin)
   │  ├─ assets-src/            # ảnh gốc png/jpg (đầu vào pnpm webp)
   │  ├─ public/images/         # CHỈ ảnh .webp
   │  ├─ scripts/               # chuyen-webp.mjs (pnpm webp), kiem-chu.mjs (chữ chưa bọc, page thiếu napChung)
   │  └─ src/
   │     ├─ app/
   │     │  ├─ layout.tsx       # html, font, metadata gốc
   │     │  ├─ (site)/          # nhóm trang công khai: header, footer
   │     │  │  ├─ page.tsx                 # trang chủ   ISR 1h
   │     │  │  ├─ ve-chung-toi/            # ISR 10 phút
   │     │  │  ├─ giai-phap/[slug]/        # ISR 1 giờ
   │     │  │  ├─ tin-tuc/[slug]/          # ISR 10 phút
   │     │  │  ├─ tuyen-dung/              # ISR, [slug] cũng ISR
   │     │  │  └─ [chinhSach]/             # 7 trang chính sách ở footer, ISR 1 giờ; đường dẫn lạ ra 404
   │     │  ├─ api/lam-moi/     # backend gọi sau mỗi lần sửa ở quản trị để dựng lại trang
   │     │  ├─ sitemap.ts, robots.ts, manifest.ts
   │     │  └─ global-not-found.tsx, error.tsx   # 404 cho đường dẫn lạ (tự bọc KhungSite); 404 trong trang: (site)/not-found.tsx
   │     ├─ components/         # thẻ dùng chung, không biết nghiệp vụ
   │     │  ├─ layout/          # Header (MenuNgang, BangMenu), MenuMobile, Footer
   │     │  ├─ ui/              # TieuDeTrang (h1), TieuDeKhoi (h2), Khoi, NutBam, BieuTuong, ThongBao
   │     │  │                   # nền khối tự xen kẽ xám, trắng (class `xen-ke` trong globals.css), không đặt nền tay
   │     │  │                   # trang con: DauTrang (đường dẫn + h1), TheThongTin, DaiBuoc, ThanhTim, PhanTrang, HopThoai, KhoiKeuGoi
   │     │  ├─ slider/          # DaiSlide: mobile slide tự chuyển, web lưới; DaiVuot: mobile vuốt tay kèm chấm, không tự chuyển (trang chính sách); Slider: mobile flex, web Swiper
   │     │  ├─ motion/          # VaoLanLuot, HienKhiCuon, CuonMuot, TheDoChu, KhiHien (hình động chỉ chạy khi nhìn thấy)
   │     │  └─ seo/             # JsonLd
   │     ├─ features/           # khối theo nghiệp vụ, mỗi khu một thư mục:
   │     │                      #   home (trang chủ; demo/, animations/), about (Về chúng tôi), solutions (Giải pháp; illustrations/),
   │     │                      #   news (Tin tức), careers (Tuyển dụng), contact (popup, form liên hệ), auth (hộp đăng nhập),
   │     │                      #   policies (trang chính sách; blocks/), search (Tìm kiếm), video, assistant (trợ lý AI)
   │     ├─ stores/             # zustand: trạng thái giao diện (hộp đăng nhập, popup, video, trợ lý)
   │     ├─ hooks/              # useGiaoDien, useLaGiaoDienWeb, useTuChuyenSlide, useVuotNgang (vuốt, kéo chuột để đổi tab), useHoatCanhKhiHien, useKiemForm (kiểm form: báo lỗi dưới từng ô)
   │     ├─ lib/                # du-lieu (điểm lấy dữ liệu), gui-du-lieu (form gửi đi, client), chu (chữ sửa được), seo, render, gsap, cn
   │     └─ styles/globals.css  # Tailwind v4 + token + mốc sm (640px)
   ├─ admin/                    # @kiosk-ai/admin: Next.js, cổng 3060, basePath /quan-tri, chỉ gọi API (apps/admin/README.md)
   │  └─ src/
   │     ├─ app/                # route = URL sau /quan-tri: (panel)/ là nhóm trang có thanh bên; phien/ (hộp đăng nhập của web gửi tới), dang-nhap/ (chuyển về hộp đó), anh-web/ (ảnh tải lên, chuyển tiếp từ backend)
   │     ├─ features/<khu>/     # mỗi khu một thư mục, cùng khuôn features của web ERP Long Đỗ:
   │     │                      #   queries.ts (đọc qua API, chạy ở máy chủ Next), actions.ts (server action ghi), components/
   │     │                      #   dashboard (Bảng tin, Nhật ký), posts (Bài viết), media (Media), content (Trang: chữ trên web),
   │     │                      #   records (giải pháp, chính sách, menu, thông tin: bản ghi có nháp, xuất bản), contacts (Liên hệ),
   │     │                      #   recruitment (Tuyển dụng), settings (Cài đặt: phòng ban, SMTP), accounts (Cài đặt: tài khoản),
   │     │                      #   auth (đăng xuất, đổi mật khẩu; đăng nhập ở hộp của web khách)
   │     ├─ components/layout/  # khung trang quản trị: thanh bên, đầu trang, bảng, biểu tượng
   │     ├─ components/common/  # mảnh dùng chung nhiều khu: nhãn trạng thái, thông báo, lỗi kết nối, không tìm thấy (404 trong khung), lỗi dưới ô, số điện thoại, ui.ts (lớp CSS)
   │     ├─ lib/                # api (gọi backend), trang-thai (nhãn trạng thái), so-dien-thoai, phan-trang, dinh-dang, duong-goc...
   │     └─ proxy.ts            # chưa đăng nhập thì về /dang-nhap (rồi sang hộp đăng nhập ở trang chủ web)
   └─ api/                      # @kiosk-ai/api: Fastify + MongoDB, cổng 3070, khuôn ERP Long Đỗ (apps/api/README.md)
      ├─ src/                   # config, db, lib/http (y như ERP), plugins, modules/website-<khu>/ (route, service, schema)
      │                         # modules/website-chung/: bảng web_, chỉ mục, nhật ký, chống spam, kho CV, kho ảnh, du-lieu-goc/
      ├─ scripts/               # build.mjs (esbuild), ke-web.ts (kê chữ, ảnh giao diện của web)
      └─ data/                  # sinh bằng ke-web: noi-dung-web.json (chữ trên web), anh-web.json (ảnh giao diện, ảnh code dùng)
```

## Luồng dữ liệu

```
page.tsx (server) ──> lib/du-lieu.ts ──> taoNguonApi ──> backend /website/cong/* ──> MongoDB (bản đã xuất bản)
form (client)     ──> lib/gui-du-lieu.ts ──────────────> backend /website/cong/lien-he, nhan-tin, tuyen-dung/ho-so
trang quản trị (/quan-tri) ──> backend /website/* ──> MongoDB ──> gọi web /api/lam-moi
ảnh tải lên ở quản trị     ──> backend, bảng web_kho_anh ──> GET /website/cong/anh/* ──> next/image của web
```

- Mọi nội dung web nằm ở MongoDB, sửa ở trang quản trị (`docs/BACKEND.md`). Web không còn chế độ dữ liệu tĩnh: thiếu `NEXT_PUBLIC_API_URL` thì build dừng.
- Page và component **không import thẳng** `@kiosk-ai/shared/data`, chỉ gọi `duLieu.layXxx()`. Ngoại lệ: chữ gốc của trợ lý (`chuTroLy()`), `CAU_HINH_SITE` làm giá trị dự phòng trong `lib/seo.ts`.
- Form ở trình duyệt (component `"use client"`) gửi qua `guiDuLieu.guiXxx()` (`lib/gui-du-lieu.ts`).
- Backend trả đúng kiểu ở `packages/shared/src/types`, envelope `{ data }` hoặc `{ error: { code, message } }`.
- Bài viết, vị trí tuyển dụng có cờ `khongIndex` (quản trị: "Ẩn khỏi Google"): trang có `noindex`, không vào sitemap.
- Thêm loại dữ liệu mới: thêm type, bảng và module ở backend (`apps/api/README.md`), hàm trong `NguonDuLieu` và `taoNguonApi`, màn quản trị. Dữ liệu ban đầu (nếu có) để ở `apps/api/src/modules/website-chung/du-lieu-goc` (chỉ web cũng cần thì `packages/shared/src/data`), backend nạp lần đầu.
- Ảnh: ảnh giao diện trong `apps/web/public/images` (theo git, web tự phát); ảnh tải lên ở quản trị lưu `/kho-anh/...` trong MongoDB, tệp ở kho
  backend, `taoNguonApi` đổi sang `<NEXT_PUBLIC_API_URL>/anh/...` lúc đọc nên component dùng như mọi ảnh, `next.config.ts` cho `next/image` nhận địa chỉ đó.
- Trang chính sách: nội dung gốc ở `du-lieu-goc/chinh-sach.ts` (backend), mỗi mục gồm nhiều khối có `kieu` (bảng, các bước, lưới thẻ...), `features/policies/blocks/KhoiNoiDung.tsx` vẽ theo `kieu`. Chữ trong `[[...]]` là số liệu tạm chờ chốt: web tô vàng, và trang chưa cho Google lập chỉ mục. Chốt xong thì bỏ cặp ngoặc. Link sang chính sách khác viết `{slug|chữ}`.
- Menu header: `lib/menu.ts` ghép `menuChinh` với danh sách con (giải pháp, chủ đề và bài mới, vị trí tuyển dụng, chính sách) lấy qua `duLieu`, nên thêm giải pháp hay bài viết là menu tự có. Danh sách con làm mới theo nhịp ISR của từng trang. Link trong menu tới trang có ô lọc (`/tin-tuc?chuDe=`) khi đang ở chính trang đó: `khiBamLinkLoc`, `ngheLinkLoc` trong `lib/ghi-link.ts`.
- Trang Tìm kiếm: `timTrongWeb` (`packages/shared/src/utils/tim-kiem.ts`) tìm không dấu theo đầu từ, chia 5 nhóm thành 5 tab. Thêm loại nội dung mới thì thêm nhóm ở đó và một tab trong `app/(site)/tim-kiem/page.tsx`.
- Video: `docs/VIDEO.md`.
- Dữ liệu gốc giải pháp, bài viết, vị trí, chính sách, danh sách lặp trang chủ ở `apps/api/src/modules/website-chung/du-lieu-goc`: chỉ backend dùng.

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
| Zustand | Trạng thái giao diện (hộp đăng nhập, menu, thông báo) | `apps/web/src/stores` |

## Rem

Mọi kích thước viết rem (Tailwind mặc định là rem; giá trị lẻ dùng `[2.5rem]`, không dùng px).
Cỡ chữ gốc (`globals.css`): mobile 16px ở màn 390px, co theo màn; tablet khoảng 13px; máy tính có chuột từ 1024px: 16px ở màn 1920,
co theo vw, thấp nhất 13px; khung nội dung luôn `85vw`. Đang Ctrl + zoom thì mức 13px chia theo mức zoom (`src/lib/thu-phong.ts`), nên bố cục đứng yên tới 400%.
Quản trị (`apps/admin`) dùng cùng công thức cho máy tính có chuột, thấp nhất 14px; điện thoại và màn cảm ứng giữ 16px.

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
