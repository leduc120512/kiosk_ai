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

/** Thoát ký tự đặc biệt để dùng chữ người dùng gõ trong $regex. */
export const thoatRegex = (v: string): string => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
