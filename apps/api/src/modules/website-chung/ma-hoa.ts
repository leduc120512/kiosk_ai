import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { env } from "../../config/env.js";
import { AppError } from "../../lib/http.js";

/**
 * Mã hoá mật khẩu SMTP trước khi lưu MongoDB: AES-256-GCM, khoá suy từ biến SMTP_KHOA (sha256).
 * Không có SMTP_KHOA (ít nhất 16 ký tự) thì không cho lưu mật khẩu (không bao giờ lưu chữ trần).
 * Dạng lưu: "iv.tag.duLieu", mỗi phần base64.
 */
function khoa(): Buffer | null {
  const k = env.SMTP_KHOA;
  return k.length >= 16 ? createHash("sha256").update(k).digest() : null;
}

export const coKhoaMaHoa = (): boolean => khoa() !== null;

export function maHoa(chu: string): string {
  const k = khoa();
  if (!k) throw new AppError(400, "THIEU_KHOA_MA_HOA", "Máy chủ chưa khai SMTP_KHOA (ít nhất 16 ký tự), chưa lưu được mật khẩu.");
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", k, iv);
  const ma = Buffer.concat([c.update(chu, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), ma].map((b) => b.toString("base64")).join(".");
}

/** Giải mã (dùng khi gửi thư bằng tài khoản SMTP của phòng ban). Sai khoá hay dữ liệu hỏng thì ném lỗi. */
export function giaiMa(ma: string): string {
  const k = khoa();
  if (!k) throw new AppError(400, "THIEU_KHOA_MA_HOA", "Máy chủ chưa khai SMTP_KHOA.");
  const [iv, tag, du] = ma.split(".").map((x) => Buffer.from(x, "base64"));
  if (!iv || !tag || !du) throw new AppError(500, "INTERNAL", "Mật khẩu SMTP đã lưu bị hỏng.");
  const d = createDecipheriv("aes-256-gcm", k, iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(du), d.final()]).toString("utf8");
}
