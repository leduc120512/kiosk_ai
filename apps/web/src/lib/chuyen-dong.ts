/**
 * Điều kiện bật chuyển động (media query), MỘT chỗ cho cả site: đường tiến trình 3 bước, hướng dẫn tự chạy
 * của hình minh hoạ (features/solutions/illustrations/HuongDan), trợ lý, dải slide tự chuyển cùng đọc ở đây.
 * CSS cũng theo: MA_GIAM_CHUYEN_DONG ghi data-giam-chuyen-dong lên <html>, globals.css cho `motion-reduce:` và
 * `motion-safe:` đọc thuộc tính đó, hiệu ứng xuất hiện (`.vao-lan-luot`, `data-aos`) cũng vậy.
 * Chủ site muốn animation chạy trên mọi máy, kể cả máy tắt "Hiệu ứng hoạt ảnh" của Windows
 * (máy đó báo prefers-reduced-motion: reduce), nên dùng "all". Muốn tôn trọng lại cài đặt đó
 * thì đổi thành "(prefers-reduced-motion: no-preference)".
 */
export const CO_CHUYEN_DONG: string = "all";

/** true khi phải tắt chuyển động (máy không khớp CO_CHUYEN_DONG). Chỉ gọi ở client. */
export function nenGiamChuyenDong(): boolean {
  return !window.matchMedia(CO_CHUYEN_DONG).matches;
}

/**
 * Chèn vào <head> (app/layout): máy không khớp CO_CHUYEN_DONG thì ghi data-giam-chuyen-dong lên <html> trước khi vẽ,
 * và đổi theo khi người dùng đổi cài đặt. Với "all" thì không bao giờ ghi, mọi `motion-reduce:` thành vô hiệu.
 */
export const MA_GIAM_CHUYEN_DONG = `(function(){var m=matchMedia(${JSON.stringify(CO_CHUYEN_DONG)}),g=document.documentElement;
function d(){if(m.matches)g.removeAttribute("data-giam-chuyen-dong");else g.setAttribute("data-giam-chuyen-dong","")}
d();m.addEventListener&&m.addEventListener("change",d)})()`;
