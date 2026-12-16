/**
 * Điều kiện bật chuyển động (media query), MỘT chỗ cho cả site: gsap.matchMedia (lib/gsap) và hướng dẫn tự chạy
 * của hình minh hoạ (features/giai-phap/hinh/HuongDan) cùng đọc ở đây. Tách khỏi lib/gsap để hình minh hoạ không kéo gsap theo.
 * Chủ site muốn animation chạy trên mọi máy, kể cả máy tắt "Hiệu ứng hoạt ảnh" của Windows
 * (máy đó báo prefers-reduced-motion: reduce), nên dùng "all". Muốn tôn trọng lại cài đặt đó
 * thì đổi thành "(prefers-reduced-motion: no-preference)".
 */
export const CO_CHUYEN_DONG: string = "all";

/** true khi phải tắt chuyển động (máy không khớp CO_CHUYEN_DONG). Chỉ gọi ở client. */
export function nenGiamChuyenDong(): boolean {
  return !window.matchMedia(CO_CHUYEN_DONG).matches;
}
