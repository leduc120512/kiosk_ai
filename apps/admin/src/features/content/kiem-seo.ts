/*
 * Chấm độ dài tiêu đề, mô tả trên Google cho các ô "SEO của trang".
 * Đếm như công cụ kiểm SEO trên trình duyệt: tiêu đề tính cả đuôi " | Kiosk AI" mà web tự thêm (template ở apps/web layout.tsx).
 */
export const DUOI_TIEU_DE = " | Kiosk AI";

const LUAT = {
  "Tiêu đề trên Google": { tu: 30, den: 65, duoi: DUOI_TIEU_DE },
  "Mô tả trên Google": { tu: 120, den: 160, duoi: "" },
} as const;

export interface KetQuaSeo {
  so: number;
  dat: boolean;
  /** Câu nhắc khi chưa đạt. */
  nhac: string;
  coDuoi: boolean;
}

/** null: ô không phải SEO, hoặc là trang báo lỗi "Không tìm thấy..." (web không cho Google lập chỉ mục nên không cần chấm). */
export function kiemSeo(nhan: string, goc: string, chu: string): KetQuaSeo | null {
  if (!(nhan in LUAT) || goc.startsWith("Không tìm thấy")) return null;
  const { tu, den, duoi } = LUAT[nhan as keyof typeof LUAT];
  const viet = chu.trim().normalize("NFC");
  const so = viet ? [...(viet + duoi)].length : 0;
  const nhac = so < tu ? `Ngắn, nên ${tu}-${den}` : so > den ? `Dài, nên ${tu}-${den}` : "";
  return { so, dat: !nhac, nhac, coDuoi: duoi !== "" };
}
