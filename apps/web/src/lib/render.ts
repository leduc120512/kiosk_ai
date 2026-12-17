/**
 * Thời gian làm mới (giây) cho các trang ISR. Next yêu cầu `export const revalidate`
 * là số viết thẳng trong page, nên page ghi số và chú thích tên hằng ở đây để tra.
 * Bảng chọn SSR, ISR, CSR, SSG: docs/RENDERING.md.
 */
export const LAM_MOI = {
  /** Trang chủ: ISR 1 giờ. */
  TRANG_CHU: 3600,
  /** Giải pháp: ISR 1 ngày. */
  GIAI_PHAP: 86400,
  /** Trang chính sách, điều khoản: ISR 1 ngày. */
  CHINH_SACH: 86400,
  /** Tin tức: ISR 10 phút. */
  TIN_TUC: 600,
  /** Tuyển dụng: ISR 10 phút. */
  TUYEN_DUNG: 600,
} as const;
