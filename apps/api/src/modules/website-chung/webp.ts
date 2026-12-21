/*
 * Đọc ảnh WebP không cần thư viện. Tệp thuần (không đọc env, không chạm đĩa) để script kê ảnh (scripts/ke-web.ts) dùng chung.
 */

/** Đầu tệp đúng WebP chưa (RIFF....WEBP). */
export const laWebp = (b: Buffer): boolean => b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP";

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
