import { z } from "zod";
import { MOI_TRANG } from "../website-chung/truy-van.js";

/** Đường dẫn web của một ảnh trong thư viện: /images/....webp (không có "..", ký tự lạ). */
export const duongAnh = z
  .string()
  .trim()
  .max(300)
  .regex(/^\/images\/[\w/-]+\.webp$/, "Đường dẫn ảnh không hợp lệ.");

export const locAnhSchema = z.object({
  /** Thư mục con trong public/images ("chung" là ảnh nằm thẳng trong images). Bỏ trống là mọi thư mục. */
  thuMuc: z.string().max(60).default(""),
  q: z.string().max(80).default(""),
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
