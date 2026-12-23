# Luật SEO

## Mỗi trang (bắt buộc)

1. **Đúng một `<h1>`**, dùng thẻ `TieuDeTrang` (`src/components/ui/TieuDeTrang.tsx`). Khối bên dưới: `h2` (`TieuDeKhoi`), thẻ con: `h3`. Không nhảy cấp (h2 xong xuống h4).
   - Hộp thoại, footer, menu không được chứa h1. Footer dùng `<p>` đậm.
   - Bản mobile và bản web của cùng một khối KHÔNG được cùng render h1 (xem `MOBILE.md`).
2. **Metadata qua `taoMetadata()`** (`src/lib/seo.ts`): title (50 đến 60 ký tự, template tự thêm `| Kiosk AI`), description (120 đến 160 ký tự), canonical, Open Graph, Twitter, robots.
   - Trang `[slug]`: dùng `generateMetadata`; không tìm thấy thì `khongIndex: true` rồi `notFound()`.
3. **Ảnh**: chỉ `.webp`, qua `next/image`, luôn có `alt` mô tả (ảnh trang trí: `alt=""`). Ảnh trên màn đầu (hero, logo header) thêm `preload` (Next 16 bỏ `priority`).
4. **Link nội bộ** dùng `next/link`.

## Toàn site (đã có sẵn)

| Mục | Tệp |
|---|---|
| `<html lang="vi">`, font tự host | `src/app/layout.tsx` |
| `metadataBase`, title template | `src/app/layout.tsx` |
| `sitemap.xml` tự sinh từ dữ liệu | `src/app/sitemap.ts` |
| `robots.txt` | `src/app/robots.ts` |
| `manifest.webmanifest` | `src/app/manifest.ts` |
| JSON-LD Organization | `src/app/(site)/layout.tsx` |
| JSON-LD FAQPage, Article | `KhoiCauHoi.tsx`, `tin-tuc/[slug]/page.tsx` |
| Trang 404 `noindex` | `src/app/global-not-found.tsx` (đường dẫn lạ), `src/app/(site)/not-found.tsx` (bài, vị trí không còn); cùng nội dung `NoiDung404` |
| Trang chính sách còn số liệu tạm `[[...]]`: `noindex`, không vào sitemap; bỏ hết ngoặc là tự vào lại | `src/app/(site)/[chinhSach]/page.tsx`, `src/app/sitemap.ts` |
| Link "Bỏ qua menu" | `src/app/(site)/layout.tsx` |

## Biến môi trường

Địa chỉ gốc (canonical, sitemap, robots, OG) lấy qua `urlGoc()` ở `src/lib/seo.ts`, gọi sau `await napChung()`. Thứ tự: ô "Địa chỉ web" đã xuất bản
(quản trị > Thông tin & SEO), `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_URL_GOC` (tên cũ), tên miền Vercel. Địa chỉ không phải https hoặc là máy nội bộ
(localhost, IP trong mạng) bị bỏ qua. Xuất bản Thông tin chung mà địa chỉ web chưa đạt thì backend chặn (`loiUrlGoc`, `packages/shared/src/utils/dia-chi-web.ts`).

## Ảnh webp

Ảnh gốc bỏ vào `apps/web/assets-src/`, chạy `pnpm webp`, ảnh ra `apps/web/public/images/*.webp`. `next.config.ts` đặt `images.formats = ["image/webp"]`.
Ảnh `og-mac-dinh.webp` hiện là ảnh giữ chỗ, thay khi chốt giao diện. Logo: `logo-kiosk-ai.webp` (nền sáng), `logo-kiosk-ai-nen-toi.webp` (nền tối); ảnh cache 1 ngày nên thay logo thì đổi tên tệp. Quản trị giữ bản riêng ở `apps/admin/src/assets`, thay logo thì thay cả hai nơi.
