import { z } from "zod";
import { slugSchema } from "@kiosk-ai/shared/schema";
import { DUONG_ANH_HOP_LE } from "../website-chung/kho-anh.js";
import { nenSchema } from "../website-chung/sua-noi-khac.js";
import { MOI_TRANG } from "../website-chung/truy-van.js";

/** Id bài: chính là đường dẫn lúc tạo (chữ thường, số, gạch ngang). */
export const idBai = z.string().trim().min(1).max(100).regex(/^[a-z0-9-]+$/, "Mã bài không hợp lệ.");

export const thamIdBai = z.object({ id: idBai });

export const locBaiSchema = z.object({
  /** Trạng thái; "tat-ca" (mặc định) là mọi bài chưa xoá. */
  trangThai: z.enum(["tat-ca", "nhap", "da-dang", "an", "da-xoa"], { error: "Trạng thái bài không đúng." }).default("tat-ca"),
  chuDe: z.string().max(80).default(""),
  q: z.string().max(80).default(""),
  limit: z.coerce.number().int().min(1).max(200).default(MOI_TRANG),
  offset: z.coerce.number().int().min(0).default(0),
});
export type LocBai = z.infer<typeof locBaiSchema>;

/** Video của bài: tệp mp4 trong public/video của web hoặc mã YouTube; ảnh chờ là một ảnh .webp của web. */
export const videoBaiSchema = z
  .object({
    ten: z.string().trim().min(1, "Video cần tên.").max(150),
    tep: z.string().trim().max(200).regex(/^(\/video\/[a-z0-9-]+\.mp4)?$/, "Tệp video viết dạng /video/ten-tep.mp4.").default(""),
    youtube: z.string().trim().max(20).regex(/^([A-Za-z0-9_-]{11})?$/, "Mã YouTube gồm 11 ký tự (phần sau v=).").default(""),
    anhBia: z.string().trim().max(300).regex(DUONG_ANH_HOP_LE, "Video cần ảnh chờ (ảnh .webp trong thư viện)."),
    thoiLuong: z.number().int("Thời lượng là số giây.").min(1, "Thời lượng là số giây.").max(36_000),
    ghiChu: z.string().trim().max(200).default(""),
  })
  .refine((v) => v.tep || v.youtube, "Video cần tệp mp4 hoặc mã YouTube.");

/** Phần người sửa gửi lên (mọi thứ khác máy chủ tự điền). Kiểm nghiệp vụ chi tiết ở service để có câu báo dễ hiểu. */
export const baiGuiSchema = z.object({
  tieuDe: z.string().max(500),
  slug: z.string().max(200).default(""),
  tomTat: z.string().max(1000).default(""),
  /** Các đoạn cách nhau một dòng trống. */
  noiDung: z.string().max(100_000).default(""),
  chuDe: z.string().max(80),
  anh: z.string().max(300).default(""),
  moTaAnh: z.string().max(300).default(""),
  bieuTuong: z.string().max(40),
  mauBia: z.string().max(40),
  noiBat: z.boolean().default(false),
  khongIndex: z.boolean().default(false),
  video: videoBaiSchema.nullable().default(null),
  tacGia: z.string().max(120).default(""),
});
/** Kiểm trước một đường dẫn trong lúc soạn. `bo`: id bài đang sửa (không tính chính nó). */
export const kiemDuongDanSchema = z.object({ slug: slugSchema, bo: z.string().max(100).default("") });
export type BaiGui = z.infer<typeof baiGuiSchema>;

export const luuBaiSchema = z.object({
  bai: baiGuiSchema,
  /** true: đăng (hoặc cập nhật bài đang đăng); false: lưu nháp. */
  dang: z.boolean().default(false),
  nen: nenSchema,
});

export const viecBai = z.enum(["dang", "an", "xoa", "khoi-phuc"], { error: "Việc không đúng." });
export type ViecBai = z.infer<typeof viecBai>;

export const doiTrangThaiSchema = z.object({
  ds: z.array(idBai).min(1, "Chọn ít nhất một bài.").max(200, "Mỗi lần tối đa 200 bài."),
  viec: viecBai,
});
