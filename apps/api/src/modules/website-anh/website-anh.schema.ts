import { z } from "zod";
import { DUONG_ANH_HOP_LE } from "../website-chung/kho-anh.js";
import { MOI_TRANG } from "../website-chung/truy-van.js";

/** Đường dẫn một ảnh trong thư viện: ảnh giao diện /images/....webp hoặc ảnh tải lên /kho-anh/....webp (không có "..", ký tự lạ). */
export const duongAnh = z
  .string()
  .trim()
  .max(300)
  .regex(DUONG_ANH_HOP_LE, "Đường dẫn ảnh không hợp lệ.");

export const locAnhSchema = z.object({
  /** Thư mục của ảnh ("chung" là ảnh không nằm trong thư mục con). Bỏ trống là mọi thư mục. */
  thuMuc: z.string().max(60).default(""),
  q: z.string().max(80).default(""),
  /** "1": chỉ lấy ảnh chưa có mô tả (alt trống). */
  thieuMoTa: z.enum(["", "1"]).default(""),
  limit: z.coerce.number().int().min(1).max(200).default(MOI_TRANG),
  offset: z.coerce.number().int().min(0).default(0),
});
export type LocAnh = z.infer<typeof locAnhSchema>;

/** Danh sách gọn cho ô chọn ảnh: trang lớn hơn (ô chọn lọc ngay trên trình duyệt). */
export const trangChonSchema = z.object({
  limit: z.coerce.number().int().min(1).max(500).default(MOI_TRANG),
  offset: z.coerce.number().int().min(0).default(0),
});

export const suaAltSchema = z.object({
  duong: duongAnh,
  alt: z.string().max(500),
});

export const xoaAnhSchema = z.object({ duong: duongAnh });
