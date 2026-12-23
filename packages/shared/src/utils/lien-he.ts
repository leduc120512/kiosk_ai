import type { ThongTinLienHe } from "../types";
import { laySite } from "./chu-chay";
import { coGiaTri, laEmail } from "./kiem-tra";

/** Số ký tự tối đa các ô form liên hệ (đặt `maxLength` cho ô và kiểm ở schema/lien-he.ts). Số điện thoại tính cả dấu cách, chấm. */
export const LIEN_HE_TOI_DA = { hoTen: 100, soDienThoai: 20, congTy: 150, moTa: 2000 } as const;

/** Số ký tự tối đa các ô form ứng tuyển (đặt `maxLength` cho ô và kiểm ở schema/ung-tuyen.ts). */
export const UNG_TUYEN_TOI_DA = { hoTen: 120, soDienThoai: 20, email: 200, lienKet: 300, gioiThieu: 2000 } as const;

/** Bỏ mọi ô liên hệ chưa có giá trị thật (trống, chữ tạm, số không có chữ số, email sai dạng): ô đó thành rỗng. */
export function locLienHe(l: ThongTinLienHe): ThongTinLienHe {
  const giu = (v: string, dung: (v: string) => boolean = () => true) => (coGiaTri(v) && dung(v) ? v.trim() : "");
  const coSo = (v: string) => /\d/.test(v);
  return {
    tenPhapLy: giu(l.tenPhapLy),
    maSoDoanhNghiep: giu(l.maSoDoanhNghiep),
    hotline: giu(l.hotline, coSo),
    email: giu(l.email, laEmail),
    diaChi: giu(l.diaChi),
    zalo: giu(l.zalo, coSo),
    messenger: giu(l.messenger),
    gioLamViec: l.gioLamViec.filter(coGiaTri),
    mangXaHoi: { facebook: giu(l.mangXaHoi.facebook), youtube: giu(l.mangXaHoi.youtube), tiktok: giu(l.mangXaHoi.tiktok), linkedin: giu(l.mangXaHoi.linkedin) },
  };
}

/** Thông tin liên hệ để HIỆN RA WEB: ô nào rỗng nghĩa là chưa có, chỗ hiện phải ẩn kênh đó. Mọi nơi vẽ dùng hàm này, không đọc thẳng `laySite().lienHe`. */
export const layLienHe = (): ThongTinLienHe => locLienHe(laySite().lienHe);
