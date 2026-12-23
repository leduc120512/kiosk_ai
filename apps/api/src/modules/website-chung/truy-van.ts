import type { Collection } from "mongodb";
import { z } from "zod";

/** Số dòng mặc định một trang (mọi danh sách đều phân trang, luật Long Đỗ). */
export const MOI_TRANG = 50;

/** Tham số phân trang chung của mọi danh sách: ?limit=50&offset=0 (tối đa 200 dòng một lần). */
export const trangQuery = {
  limit: z.coerce.number().int().min(1).max(200).default(MOI_TRANG),
  offset: z.coerce.number().int().min(0).max(1_000_000).default(0),
};

/** Chữ tìm kiếm ngắn, bỏ khoảng trắng hai đầu. */
export const chuTimQuery = z.string().trim().max(80).default("");

/**
 * Biểu thức tìm trong cột `timKiem` từ chữ người dùng gõ (đã bỏ dấu). Gõ số điện thoại có dấu cách, chấm, gạch hay đầu +84
 * thì tìm thêm theo dãy số liền: số lưu trong cơ sở dữ liệu không có dấu cách.
 */
export function mauTim(chu: string): string {
  const goc = thoatRegex(chu);
  if (!/^\+?[\d\s.()-]+$/.test(chu)) return goc;
  const so = chu.replace(/\D/g, "");
  if (so.length < 3) return goc;
  // Số đủ dài: bỏ đầu 0 hoặc 84 để ra cả bản ghi lưu kiểu kia.
  const loi = so.length >= 10 ? so.replace(/^(84|0)/, "") : so;
  return `${goc}|${loi}`;
}

/** Số bản ghi theo từng trạng thái (cho số trên các viên lọc). Trạng thái không có bản ghi nào thì không có khoá. */
export async function demTheoTrangThai<T extends { trangThai: string }>(b: Collection<T>): Promise<Record<string, number>> {
  const ds = await b.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$trangThai", n: { $sum: 1 } } }]).toArray();
  return Object.fromEntries(ds.map((x) => [x._id, x.n]));
}

/** Thoát ký tự đặc biệt để dùng chữ người dùng gõ trong $regex. */
export const thoatRegex = (v: string): string => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
