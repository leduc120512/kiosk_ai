import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "../../config/env.js";

/*
 * Kho CV ứng viên: thư mục riêng trên máy chủ, KHÔNG nằm trong thư mục public của web, không có đường công khai.
 * Chỉ trang quản trị (đã đăng nhập) tải được, qua backend, mỗi lần tải ghi lịch sử hồ sơ và nhật ký.
 * Tên tệp trong kho là mã hồ sơ (do backend sinh), không dùng tên tệp ứng viên gửi.
 */

const THU_MUC = path.resolve(env.CV_DIR || "storage/cv");

export type DuoiCv = ".pdf" | ".doc" | ".docx";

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

/** Mã hồ sơ chỉ gồm chữ, số, gạch (HS-261221-0001): chặn đi ra ngoài thư mục kho. */
function duongTep(ma: string, duoi: DuoiCv): string {
  if (!/^[A-Z]{2}-\d{6}-\d{4}$/.test(ma)) throw new Error("Mã hồ sơ không hợp lệ");
  return path.join(THU_MUC, `${ma}${duoi}`);
}

export async function luuCv(ma: string, duoi: DuoiCv, du: Buffer): Promise<void> {
  await mkdir(THU_MUC, { recursive: true });
  // flag "wx": không ghi đè tệp đã có.
  await writeFile(duongTep(ma, duoi), du, { flag: "wx" });
}

export async function docCv(ma: string, duoi: DuoiCv): Promise<Buffer | null> {
  try {
    return await readFile(duongTep(ma, duoi));
  } catch {
    return null;
  }
}
