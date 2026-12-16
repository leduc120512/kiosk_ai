/**
 * Breakpoint dùng chung, PHẢI khớp với @theme trong apps/web/src/styles/globals.css.
 * Đơn vị rem (1rem = 16px gốc trình duyệt khi so media query).
 *
 * Web chỉ có 2 màn (docs/MOBILE.md):
 *   < sm  (dưới 640px)     : GIAO DIỆN MOBILE (vuốt bằng flex + scroll-snap, menu thu gọn)
 *   >= sm (từ 640px)       : GIAO DIỆN WEB
 * Các mốc còn lại chỉ để code cũ chạy, không dùng để đổi bố cục trong code mới.
 */
export const BREAKPOINT_REM = {
  sm: 40,
  md: 48,
  lg: 64,
  xl: 80,
  "2xl": 96,
} as const;

export type TenBreakpoint = keyof typeof BREAKPOINT_REM;

/** Ranh giới mobile và web. Đổi ở đây thì đổi cả `sm:` trong CSS các thẻ mobile/web. */
export const MOC_GIAO_DIEN_WEB: TenBreakpoint = "sm";

/** Media query "đang là giao diện web", dùng cho matchMedia. Trong apps/web gọi laGiaoDienWeb() (src/lib/man-hinh.ts) để tính cả lúc zoom. */
export const MEDIA_GIAO_DIEN_WEB = `(min-width: ${BREAKPOINT_REM[MOC_GIAO_DIEN_WEB]}rem)`;
