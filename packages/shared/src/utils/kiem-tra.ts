import { NHU_CAU_TU_VAN, type HoSoUngTuyen, type NhuCauTuVan, type YeuCauTuVan } from "../types";

const MAU_SDT = /^(\+?84|0)\d{8,10}$/;
const MAU_EMAIL = /^\S+@\S+\.\S+$/;

export const laSoDienThoai = (v: string): boolean => MAU_SDT.test(v.replace(/\s/g, ""));
/** Hotline đã điền số thật; còn trống hoặc ghi chữ tạm (vd "Điền sau") thì không hiện ra web. */
export const coSoGoi = (v: string): boolean => /\d/.test(v);
export const laEmail = (v: string): boolean => MAU_EMAIL.test(v.trim());

/** Số điện thoại nằm lẫn trong câu chữ (vd khách gõ thẳng vào khung chat), cho phép cách bằng dấu cách, chấm, gạch. */
const MAU_SDT_TRONG_CHU = /(?<![\d+])(?:\+?84|0)(?:[\s.-]?\d){8,10}(?!\d)/g;

/** Tìm số điện thoại hợp lệ đầu tiên trong một đoạn chữ, trả về dạng chỉ có số (giữ dấu + đầu nếu có). Không có thì null. */
export function timSoDienThoai(chu: string): string | null {
  for (const m of chu.matchAll(MAU_SDT_TRONG_CHU)) {
    const so = m[0].replace(/[\s.-]/g, "");
    if (laSoDienThoai(so)) return so;
  }
  return null;
}

const laNhuCau = (v: unknown): v is NhuCauTuVan =>
  typeof v === "string" && (NHU_CAU_TU_VAN as readonly string[]).includes(v);

export type KetQuaKiemTra<T> =
  | { hopLe: true; duLieu: T }
  | { hopLe: false; loi: string; /** Tên ô sai, để đưa con trỏ về đó. */ truong?: string };

/** Kiểm form liên hệ, dùng chung ở client (báo lỗi) và route API (chặn thật). */
export function kiemTraYeuCauTuVan(dauVao: unknown): KetQuaKiemTra<YeuCauTuVan> {
  if (typeof dauVao !== "object" || dauVao === null) return { hopLe: false, loi: "Dữ liệu không hợp lệ." };
  const d = dauVao as Record<string, unknown>;
  const hoTen = typeof d.hoTen === "string" ? d.hoTen.trim() : "";
  const soDienThoai = typeof d.soDienThoai === "string" ? d.soDienThoai.replace(/\s/g, "") : "";
  if (!hoTen) return { hopLe: false, loi: "Bạn nhập họ và tên giúp mình." };
  if (!laSoDienThoai(soDienThoai)) return { hopLe: false, loi: "Số điện thoại chưa đúng, ví dụ 0912 345 678." };
  if (!laNhuCau(d.nhuCau)) return { hopLe: false, loi: "Bạn chọn nhu cầu quan tâm." };
  return {
    hopLe: true,
    duLieu: {
      hoTen,
      soDienThoai,
      nhuCau: d.nhuCau,
      congTy: typeof d.congTy === "string" ? d.congTy.trim() : undefined,
      moTa: typeof d.moTa === "string" ? d.moTa.trim() : undefined,
    },
  };
}

/** CV ứng tuyển: PDF hoặc Word, tối đa 5 MB. */
export const CV_TOI_DA_BYTE = 5 * 1024 * 1024;
export const CV_DUOI_NHAN = [".pdf", ".doc", ".docx"] as const;

/** Trả câu báo lỗi của tệp CV, hoặc null nếu dùng được. */
export function loiTepCv(tep: { name: string; size: number }): string | null {
  if (!CV_DUOI_NHAN.some((d) => tep.name.toLowerCase().endsWith(d))) return "CV nhận tệp PDF hoặc Word.";
  if (tep.size > CV_TOI_DA_BYTE) return "Tệp lớn hơn 5 MB, bạn chọn tệp nhỏ hơn giúp.";
  return null;
}

/** Kiểm form ứng tuyển. Cần CV hoặc một link hồ sơ. */
export function kiemTraHoSoUngTuyen(dauVao: Record<string, unknown>): KetQuaKiemTra<HoSoUngTuyen> {
  const chu = (khoa: string) => {
    const v = dauVao[khoa];
    return typeof v === "string" ? v.trim() : "";
  };
  const hoTen = chu("hoTen");
  const soDienThoai = chu("soDienThoai").replace(/[\s.]/g, "");
  const email = chu("email");
  const lienKet = chu("lienKet");
  // Ô chọn tệp để trống vẫn gửi lên một File rỗng.
  const cv = dauVao.cv instanceof File && dauVao.cv.size > 0 ? dauVao.cv : undefined;
  if (!hoTen) return { hopLe: false, truong: "hoTen", loi: "Bạn nhập họ và tên giúp." };
  if (!laSoDienThoai(soDienThoai)) return { hopLe: false, truong: "soDienThoai", loi: "Số điện thoại chưa đúng, ví dụ 0912 345 678." };
  if (!laEmail(email)) return { hopLe: false, truong: "email", loi: "Email chưa đúng." };
  if (cv) {
    const loi = loiTepCv(cv);
    if (loi) return { hopLe: false, truong: "cv", loi };
  }
  if (!cv && !lienKet) return { hopLe: false, truong: "lienKet", loi: "Bạn gửi kèm CV hoặc một link hồ sơ giúp." };
  if (!dauVao.dongY) return { hopLe: false, truong: "dongY", loi: "Bạn cần đồng ý để chúng tôi lưu hồ sơ." };
  return { hopLe: true, duLieu: { viTri: chu("viTri"), hoTen, soDienThoai, email, cv, lienKet, gioiThieu: chu("gioiThieu") } };
}
