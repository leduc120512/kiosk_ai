import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { env } from "../../config/env.js";

/**
 * Ảnh của web nằm ở apps/web/public (đường dẫn web /images/...). Backend đọc, ghi thẳng thư mục đó
 * (WEB_PUBLIC_DIR, mặc định ../web/public tính từ apps/api) để kê thư viện ảnh, nhận ảnh tải lên và trả ảnh xem trước.
 * Khi web, backend chạy ở hai máy riêng thì đổi sang kho lưu tệp chung.
 */
export const THU_MUC_PUBLIC = path.resolve(env.WEB_PUBLIC_DIR || path.resolve(process.cwd(), "../web/public"));

/** Thư mục code của web (WEB_SRC_DIR, mặc định ../web/src): tìm ảnh nào đang được code dùng thẳng. */
export const THU_MUC_CODE_WEB = path.resolve(env.WEB_SRC_DIR || path.resolve(process.cwd(), "../web/src"));

/** Đường dẫn tệp thật của một đường dẫn web, null nếu ra ngoài thư mục public. */
export function tepCua(duongWeb: string): string | null {
  const tep = path.resolve(THU_MUC_PUBLIC, "." + path.posix.normalize("/" + duongWeb));
  return tep.startsWith(THU_MUC_PUBLIC + path.sep) ? tep : null;
}

/** Kích thước ảnh WebP đọc từ phần đầu tệp (VP8, VP8L, VP8X). */
export function kichThuocWebp(b: Buffer): { rong: number; cao: number } {
  if (b.length < 30 || b.toString("ascii", 0, 4) !== "RIFF" || b.toString("ascii", 8, 12) !== "WEBP") return { rong: 0, cao: 0 };
  const loai = b.toString("ascii", 12, 16);
  if (loai === "VP8X") return { rong: 1 + b.readUIntLE(24, 3), cao: 1 + b.readUIntLE(27, 3) };
  if (loai === "VP8L") {
    const v = b.readUInt32LE(21);
    return { rong: 1 + (v & 0x3fff), cao: 1 + ((v >> 14) & 0x3fff) };
  }
  if (loai === "VP8 ") return { rong: b.readUInt16LE(26) & 0x3fff, cao: b.readUInt16LE(28) & 0x3fff };
  return { rong: 0, cao: 0 };
}

export interface TepAnh {
  duong: string;
  ten: string;
  thuMuc: string;
  rong: number;
  cao: number;
  kb: number;
}

/** Kê mọi ảnh .webp trong public/images (cả thư mục con). */
export async function keAnhWeb(): Promise<TepAnh[]> {
  const goc = path.join(THU_MUC_PUBLIC, "images");
  const ra: TepAnh[] = [];
  async function duyet(thuMuc: string) {
    for (const muc of await readdir(thuMuc, { withFileTypes: true })) {
      const day = path.join(thuMuc, muc.name);
      if (muc.isDirectory()) await duyet(day);
      else if (muc.name.endsWith(".webp")) {
        const [b, st] = await Promise.all([readFile(day), stat(day)]);
        const tuongDoi = path.relative(THU_MUC_PUBLIC, day).split(path.sep).join("/");
        const thuMucCon = path.relative(goc, thuMuc).split(path.sep).join("/");
        ra.push({ duong: "/" + tuongDoi, ten: muc.name, thuMuc: thuMucCon || "chung", ...kichThuocWebp(b), kb: Math.round(st.size / 1024) });
      }
    }
  }
  await duyet(goc);
  return ra.sort((a, c) => a.duong.localeCompare(c.duong));
}

/** Thư mục code web và gói dùng chung (packages/shared/src, tính từ code web). */
const THU_MUC_CODE = [THU_MUC_CODE_WEB, path.join(THU_MUC_CODE_WEB, "..", "..", "..", "packages", "shared", "src")];
let boNhoCode: { luc: number; chu: string } | null = null;

/** Gộp chữ của mọi tệp .ts, .tsx, .css trong code web (giữ 60 giây). */
export async function chuTrongCode(): Promise<string> {
  if (boNhoCode && Date.now() - boNhoCode.luc < 60_000) return boNhoCode.chu;
  const phan: string[] = [];
  async function duyet(d: string) {
    const ds = await readdir(d, { withFileTypes: true }).catch(() => []);
    for (const m of ds) {
      const day = path.join(d, m.name);
      if (m.isDirectory()) {
        if (m.name !== "node_modules" && !m.name.startsWith(".")) await duyet(day);
      } else if (/\.(tsx?|css)$/.test(m.name)) phan.push(await readFile(day, "utf8"));
    }
  }
  for (const d of THU_MUC_CODE) await duyet(d);
  boNhoCode = { luc: Date.now(), chu: phan.join("\n") };
  return boNhoCode.chu;
}

/** Đầu tệp đúng WebP chưa (RIFF....WEBP). */
export const laWebp = (b: Buffer) => b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP";
