# Chọn kiểu render: SSG, ISR, SSR, CSR

## Bảng so sánh

| Tiêu chí | SSG (tĩnh) | ISR | SSR | CSR |
|---|---|---|---|---|
| Dựng HTML lúc nào | Một lần lúc build | Lúc build, rồi tự dựng lại sau N giây | Mỗi lần có người vào | Ở trình duyệt, sau khi tải JS |
| Tốc độ trang đầu | Nhanh nhất (file tĩnh, CDN) | Nhanh như SSG | Chậm hơn (chờ server) | Chậm nhất (chờ JS rồi mới có nội dung) |
| SEO | Rất tốt | Rất tốt | Rất tốt | Kém (bot thấy khung rỗng) |
| Tải lên host | Gần như 0 | Thấp (chỉ dựng lại theo nhịp) | Cao (mỗi lượt vào một lần dựng) | Thấp ở server, tốn ở máy khách |
| Độ mới dữ liệu | Cũ tới lần build sau | Trễ tối đa N giây | Luôn mới | Luôn mới |
| Dùng khi | Nội dung gần như không đổi | Nội dung đổi định kỳ, cần SEO | Theo từng request: lọc URL, cookie, dữ liệu phải đúng tức thì | Tương tác, dữ liệu riêng từng người, không cần SEO |
| Khai trong code | `export const dynamic = "force-static"` | `export const revalidate = <giây>` (+ `generateStaticParams` với trang [slug]) | `export const dynamic = "force-dynamic"` | `"use client"` + state/effect |

## Áp vào dự án

| Route | Kiểu | Lý do |
|---|---|---|
| `/` trang chủ | ISR 1 giờ | Cần SEO tốt nhất, nội dung đổi ít |
| `/ve-chung-toi` | ISR 10 phút | Giới thiệu cố định, có khối tin tức theo bài mới |
| `/giai-phap`, `/giai-phap/[slug]` | ISR 1 giờ | Trang bán hàng, đổi ít (trước 1 ngày, hạ 22/12/2026 để menu tuyển dụng không lệch lâu); slug mới tự dựng khi có người vào (`dynamicParams = true`) |
| `/tin-tuc`, `/tin-tuc/[slug]` | ISR 10 phút | Bài mới lên mà không phải build lại; ô lọc và số trang ở `/tin-tuc` (`?q=`, `?chuDe=`, `?thang=`, `?trang=`) đọc ở trình duyệt |
| `/tuyen-dung` | ISR 10 phút | Trước là SSR, bấm menu phải chờ server dựng (đổi 17/12/2026). Vị trí quá hạn nộp tự ẩn trong vòng 10 phút; ô lọc trên link (`?q=`, `?nganh=`, `?kinhNghiem=`, `?luong=`, `?trang=`) đọc ở trình duyệt |
| `/tuyen-dung/[slug]` | ISR, 10 phút | Chi tiết một vị trí, slug là `id` của vị trí; quá hạn thì 404 trong vòng 10 phút |
| `/[chinhSach]` (7 trang chính sách, vd `/dieu-khoan-dich-vu`) | ISR 1 giờ | Nội dung đổi rất ít. `dynamicParams = false`: đoạn động nằm ngay ở gốc, đường dẫn lạ phải ra 404 luôn. Thêm chính sách mới thì build lại |
| `/tim-kiem` | SSR | Kết quả theo từ khoá của từng người (`?q=`, `?muc=`, `?trang=`), không cho Google lập chỉ mục |
| `sitemap.xml` | ISR 10 phút | Theo nhịp tin tức |
| Bộ ước tính, form liên hệ, hộp đăng nhập, menu mobile | CSR (khối trong trang) | Tương tác thuần ở trình duyệt; trang chứa chúng vẫn ISR nên SEO không mất |

Nguyên tắc: **mặc định ISR**. Chỉ lên SSR khi phụ thuộc từng request. CSR chỉ cho **khối tương tác**, không cho cả trang công khai.

Kiểm nhanh: `pnpm build`, bảng route in ra ký hiệu `○` (tĩnh/ISR, có cột Revalidate), `●` (SSG theo slug), `ƒ` (SSR).

Thời gian làm mới ghi ở `apps/web/src/lib/render.ts` để tra; Next bắt buộc `revalidate` là số viết thẳng trong page, nên đổi ở page thì sửa cả chú thích ở đó.
