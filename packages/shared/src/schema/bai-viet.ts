import { z } from "zod";
import { SLUG_TOI_DA } from "../utils/website";

/* Luật các ô chữ của bài viết, dùng chung form Viết bài (báo ngay dưới ô) và backend (chặn thật). */

export const TIEU_DE_TOI_DA = 150;
export const TOM_TAT_TOI_DA = 250;
/** Google thường cắt tiêu đề, mô tả dài hơn chừng này: chỉ cảnh báo, không chặn. */
export const TIEU_DE_NEN = 60;
export const MO_TA_NEN = 160;

export const slugSchema = z
  .string()
  .trim()
  .min(1, "Cần đường dẫn.")
  .max(SLUG_TOI_DA, `Đường dẫn tối đa ${SLUG_TOI_DA} ký tự.`)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Đường dẫn chỉ gồm chữ thường không dấu (a-z), số và gạch ngang ở giữa.");

export const chuBaiSchema = z.object({
  tieuDe: z.string().trim().min(1, "Cần tiêu đề bài viết.").max(TIEU_DE_TOI_DA, `Tiêu đề tối đa ${TIEU_DE_TOI_DA} ký tự.`),
  slug: slugSchema,
  tomTat: z.string().trim().max(TOM_TAT_TOI_DA, `Mô tả ngắn tối đa ${TOM_TAT_TOI_DA} ký tự.`),
});
