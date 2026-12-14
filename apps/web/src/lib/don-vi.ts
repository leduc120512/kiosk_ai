/**
 * Đổi rem sang px theo cỡ chữ gốc hiện tại (html co giãn theo màn hình).
 * Dự án viết kích thước bằng rem. Chỉ dùng hàm này ở chỗ API bắt buộc nhận số px
 * (transform bằng Web Animations, gsap.set left/top, ScrollSmoother offset...), để khoảng cách vẫn co theo rem.
 */
export function rem(giaTri: number): number {
  if (typeof window === "undefined") return giaTri * 16;
  return giaTri * parseFloat(getComputedStyle(document.documentElement).fontSize);
}
