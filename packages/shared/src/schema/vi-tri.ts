import { z } from "zod";
import { homNayVn } from "../utils/tuyen-dung";
import { KHOA_BIEU_TUONG } from "../utils/website";

/* Luật của vị trí tuyển dụng, dùng chung form quản trị và backend. */

const LOI_SO_LUONG = "Số người cần là số nguyên từ 1 đến 99.";
const LOI_LUONG = "Lương là số từ 0 trở lên (triệu/tháng).";
const dong = z.array(z.string().max(500, "Mỗi dòng tối đa 500 ký tự.")).max(30, "Tối đa 30 dòng.");
const coDong = (ten: string) => dong.refine((ds) => ds.some((x) => x.trim()), `Cần ít nhất một dòng “${ten}”.`);
const luong = z.number({ error: LOI_LUONG }).min(0, LOI_LUONG).max(10_000, "Mức lương quá lớn, đơn vị là triệu/tháng.");

/** Ngày YYYY-MM-DD có thật (không nhận 2026-02-31). */
export const laNgayThat = (v: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};

/** Tin tuyển dụng (đúng các trường web đọc, kiểu ViTriTuyenDung). */
export const viTriSchema = z.object({
  id: z.string().max(80),
  ten: z.string().trim().min(1, "Cần tên vị trí.").max(120, "Tên vị trí tối đa 120 ký tự."),
  bieuTuong: z.enum(KHOA_BIEU_TUONG, { error: "Biểu tượng không đúng." }),
  phongBan: z.string().trim().max(80, "Tối đa 80 ký tự."),
  diaDiem: z.string().trim().max(120, "Tối đa 120 ký tự."),
  hinhThuc: z.enum(["toan-thoi-gian", "ban-thoi-gian", "thuc-tap"], { error: "Hình thức không đúng." }),
  kinhNghiem: z.string().trim().max(80, "Tối đa 80 ký tự."),
  luong: z
    .object({ tu: luong, den: luong.optional() })
    .refine((l) => l.den === undefined || l.den >= l.tu, "Lương “Đến” không nhỏ hơn “Từ”.")
    .optional(),
  hanNop: z.string().refine(laNgayThat, "Chọn hạn nộp."),
  viecLam: coDong("Việc sẽ làm"),
  yeuCau: coDong("Yêu cầu"),
  diemCong: dong,
  tuyenGap: z.boolean().optional(),
  khongIndex: z.boolean().optional(),
});

export const luuViTriSchema = z
  .object({
    giaTri: viTriSchema,
    trangThai: z.enum(["dang-tuyen", "tam-dung", "da-dong"], { error: "Trạng thái không đúng." }),
    soLuong: z.number({ error: LOI_SO_LUONG }).int(LOI_SO_LUONG).min(1, LOI_SO_LUONG).max(99, LOI_SO_LUONG),
    lyDo: z.string().trim().max(300, "Lý do tối đa 300 ký tự.").default(""),
  })
  .superRefine((g, ctx) => {
    // Vị trí đã dừng, đã đóng thì hạn cũ là bình thường; đang tuyển mà quá hạn thì web không hiện và không nhận hồ sơ.
    if (g.trangThai === "dang-tuyen" && g.giaTri.hanNop < homNayVn()) ctx.addIssue({ code: "custom", path: ["giaTri", "hanNop"], message: "Hạn nộp phải từ hôm nay trở đi." });
    if (g.trangThai !== "dang-tuyen" && !g.lyDo) ctx.addIssue({ code: "custom", path: ["lyDo"], message: "Tạm dừng, đóng vị trí thì ghi lý do (để nhóm biết)." });
  });
