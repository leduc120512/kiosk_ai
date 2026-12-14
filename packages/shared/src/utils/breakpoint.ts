/**
 * Breakpoint dùng chung, PHẢI khớp với @theme trong apps/web/src/styles/globals.css.
 * Đơn vị rem (1rem = 16px gốc trình duyệt khi so media query).
 *
 *   < xsm   (dưới 480px)  : điện thoại nhỏ
 *   xsm..md (480 đến 767) : điện thoại lớn
 *   < md                  : GIAO DIỆN MOBILE (vuốt bằng flex + scroll-snap, menu thu gọn)
 *   >= md                 : GIAO DIỆN WEB (Swiper, menu ngang)
 */
export const BREAKPOINT_REM = {
  xsm: 30,
  sm: 40,
  md: 48,
  lg: 64,
  xl: 80,
  "2xl": 96,
} as const;

export type TenBreakpoint = keyof typeof BREAKPOINT_REM;

/** Ranh giới mobile và web. Đổi ở đây thì đổi cả `md:` trong CSS các thẻ mobile/web. */
export const MOC_GIAO_DIEN_WEB: TenBreakpoint = "md";

/** Media query "đang là giao diện web", dùng cho matchMedia. */
export const MEDIA_GIAO_DIEN_WEB = `(min-width: ${BREAKPOINT_REM[MOC_GIAO_DIEN_WEB]}rem)`;
