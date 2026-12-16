/**
 * Ghi các ô lọc lên link mà không tải lại trang, bỏ ô trống. Gửi link hoặc bấm Quay lại là mở đúng kết quả.
 * Trang 1 là mặc định nên không ghi.
 */
export function ghiLink(duongDan: string, oLoc: Record<string, string>, trang = 1) {
  const tham = new URLSearchParams(Object.entries(oLoc).filter(([, v]) => v.trim()));
  if (trang > 1) tham.set("trang", String(trang));
  history.replaceState(history.state, "", tham.size > 0 ? `${duongDan}?${tham}` : duongDan);
}

/** Số trang đọc từ link. Không phải số nguyên dương thì về trang 1. */
export const docTrang = (v: string | null | undefined): number => (v && /^[1-9]\d{0,3}$/.test(v) ? Number(v) : 1);
