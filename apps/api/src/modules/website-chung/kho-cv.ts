import path from "node:path";
import { Binary } from "mongodb";
import { bang } from "./bang.js";

/*
 * Kho CV ứng viên: tệp lưu ngay trong MongoDB (bảng web_kho_cv), không có đường công khai.
 * Chỉ trang quản trị (đã đăng nhập) tải được, qua backend, mỗi lần tải ghi lịch sử hồ sơ và nhật ký.
 * Khoá của tệp là mã hồ sơ (do backend sinh), không dùng tên tệp ứng viên gửi.
 * Không ghi ổ đĩa nên backend chạy ở máy không giữ ổ đĩa (Render gói miễn phí) vẫn không mất CV.
 */

export type DuoiCv = ".pdf" | ".doc" | ".docx";

/** Tệp CV của một hồ sơ trong bảng web_kho_cv. Thông tin hồ sơ (tên tệp gốc, KB) ở web_ho_so, cùng `_id`. */
export interface TepCvLuu {
  /** Mã hồ sơ (HS-261221-0001). */
  _id: string;
  duoi: DuoiCv;
  du: Binary;
  luc: Date;
}

export const KIEU_CV: Record<DuoiCv, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

/**
 * Đuôi tệp theo NỘI DUNG (vài byte đầu), không tin tên tệp: PDF bắt đầu "%PDF-", DOCX là tệp zip ("PK\x03\x04"),
 * DOC là tệp OLE ("\xD0\xCF\x11\xE0"). Đuôi trong tên phải khớp nội dung. Sai thì null.
 */
export function duoiCv(ten: string, du: Buffer): DuoiCv | null {
  const duoi = path.extname(ten).toLowerCase();
  const dau = (b: number[]) => b.every((x, i) => du[i] === x);
  if (duoi === ".pdf" && du.subarray(0, 5).toString("latin1") === "%PDF-") return ".pdf";
  if (duoi === ".docx" && dau([0x50, 0x4b, 0x03, 0x04])) return ".docx";
  if (duoi === ".doc" && dau([0xd0, 0xcf, 0x11, 0xe0])) return ".doc";
  return null;
}

/** Mã hồ sơ đúng khuôn do backend sinh (HS-261221-0001). */
function kiemMa(ma: string): void {
  if (!/^[A-Z]{2}-\d{6}-\d{4}$/.test(ma)) throw new Error("Mã hồ sơ không hợp lệ");
}

/** Lưu CV của hồ sơ. Không ghi đè: hồ sơ đã có tệp thì báo lỗi (`_id` duy nhất). */
export async function luuCv(ma: string, duoi: DuoiCv, du: Buffer): Promise<void> {
  kiemMa(ma);
  await bang().khoCv.insertOne({ _id: ma, duoi, du: new Binary(du), luc: new Date() });
}

/** Tệp CV của hồ sơ. Null nếu không có. */
export async function docCv(ma: string, duoi: DuoiCv): Promise<Buffer | null> {
  kiemMa(ma);
  const t = await bang().khoCv.findOne({ _id: ma, duoi });
  return t ? Buffer.from(t.du.buffer.subarray(0, t.du.position)) : null;
}
