# Chữ trên web sửa được ở quản trị (`chu()`, `chuNoi()`)

Mọi chữ khách thấy trên web (apps/web) phải sửa được ở trang quản trị, mục **Trang** (nhóm Nội dung web). Cách làm: chữ vẫn viết trong code
(bản gốc), nhưng bọc bằng `chu("...")` hoặc `chuNoi("...")` (`@/lib/chu`). Lúc chạy, hai hàm này tra bảng "chữ gốc → chữ đã sửa"
lấy từ backend (`GET /website/cong/chung`, chỉ gồm ô đã sửa). Ô nào chưa sửa thì hiện chữ gốc.

Script kê chữ (`pnpm --filter @kiosk-ai/api ke-web`) quét chính các lời gọi `chu(...)`/`chuNoi(...)` để dựng danh sách ô chữ
trong quản trị (theo trang, section), nên **chữ nào không bọc thì quản trị không thấy, không sửa được**.

Kiểm còn sót: `node apps/web/scripts/kiem-chu.mjs [tệp hoặc thư mục]` in mọi chữ tiếng Việt chưa bọc. Không còn dòng nào là xong.

## Hai hàm

| Hàm | Trả về | Dùng cho |
|---|---|---|
| `chu("Chữ gốc")` | `string` | Thuộc tính (`alt`, `aria-label`, `placeholder`, `title`), metadata, chữ đưa vào hàm, chữ trong dữ liệu, chữ JSX thường |
| `chu("Có {so} bài", { so: n })` | `string` | Chữ có chỗ điền. Tên trong `{}` khớp khoá đối tượng |
| `chuNoi("Tiêu đề **tô màu**")` | `ReactNode` | Chữ có phần tô màu `**...**` (thành `<span className="text-brand">`), xuống dòng `\n` (thành `<br />`), chỗ điền là phần tử (`{ so: <b>3</b> }`) |
| `chuNoi("...", bien, "text-brand-sang")` | `ReactNode` | Phần tô màu dùng class khác `text-brand` |

## Luật

1. **Đối số đầu là chuỗi viết thẳng** (`"..."` hoặc `` `...` `` không có `${}`), không phải biến: script kê chữ chỉ đọc được chuỗi viết thẳng.
   Sai: `chu(tieuDe)`, `` chu(`Có ${n} bài`) ``. Đúng: `chu("Có {n} bài", { n })`.
2. **Gọi lúc dựng giao diện, không gọi ở đầu module.** Hằng ở đầu tệp chạy một lần lúc nạp module, trước khi có bảng chữ.
   Sai: `const NHAN = chu("Đóng");` ở đầu tệp. Đúng: gọi `chu()` trong thân component, hoặc đổi hằng thành hàm:
   ```ts
   // Trước
   const CHU = { dong: "Đóng", mo: "Mở" };
   // Sau: hàm, gọi trong component: const c = layChu();
   const layChu = () => ({ dong: chu("Đóng"), mo: chu("Mở") });
   ```
   Mảng dữ liệu dài ở tệp .ts (kịch bản demo, câu chuyện, gợi ý tìm kiếm) cũng đổi thành hàm trả mảng, mỗi chuỗi bọc `chu()`.
3. **Một câu là một lời gọi.** Câu bị cắt bởi thẻ tô màu thì gộp lại bằng `**`:
   ```tsx
   // Trước
   <h2>Trợ lý AI <span className="text-brand">trong phần mềm</span> của bạn</h2>
   // Sau
   <h2>{chuNoi("Trợ lý AI **trong phần mềm** của bạn")}</h2>
   ```
   `<br />` giữa câu: viết `\n` trong chuỗi (`chuNoi("Dòng một\nDòng hai")`). `&nbsp;` viết `\u00a0`.
   Câu có link hay phần tử khác ở giữa: dùng chỗ điền, `chuNoi("Xem {link} của chúng tôi", { link: <Link href="/x">{chu("chính sách")}</Link> })`.
4. **Không bọc**: tên class, đường dẫn, id, khoá, giá trị so sánh (`=== "moi"`), chú thích, chữ trong `console`, chữ dữ liệu lấy từ
   backend (bài viết, giải pháp, chính sách, vị trí tuyển dụng, danh sách lặp trang chủ, thông tin chung): những thứ đó sửa ở mục riêng
   của quản trị. Chữ trong `packages/shared/src/data/tro-ly.ts` đi qua `dichSau()` (xem `features/assistant`).
5. **Thông tin chung** (tên công ty, hotline, email, địa chỉ, menu, link chân trang, mạng xã hội): đọc bằng `laySite()`
   (`@kiosk-ai/shared/utils`) lúc dựng, không dùng `CAU_HINH_SITE` (chỉ là bản gốc trong code). Cũng không gọi `laySite()` ở đầu module.
6. **Mọi page và `generateMetadata` gọi `await napChung()`** (`@/lib/du-lieu-chung`) trước khi dựng: layout và page dựng song song.
   `export const metadata = taoMetadata({...})` đổi thành:
   ```ts
   export async function generateMetadata(): Promise<Metadata> {
     await napChung();
     return taoMetadata({ tieuDe: chu("..."), moTa: chu("..."), duongDan: "/..." });
   }
   ```
7. Giữ nguyên giao diện: chỉ bọc chữ, không đổi class, bố cục, câu chữ. Chữ gốc giữ đúng như đang hiện.
8. Hàm `chu`, `chuNoi` không cần `"use client"`: dùng được ở cả component máy chủ lẫn client.

## Gate

- `node apps/web/scripts/kiem-chu.mjs <phần đã làm>` không còn dòng nào.
- `pnpm --filter @kiosk-ai/web typecheck` sạch.
