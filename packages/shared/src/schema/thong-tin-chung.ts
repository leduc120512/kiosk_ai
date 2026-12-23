import { z } from "zod";
import { laDiaChiNoiBo, loiUrlGoc } from "../utils/dia-chi-web";
import { coGiaTri } from "../utils/kiem-tra";
import type { LoiO } from "./chung";

/* Luật của Thông tin & SEO, Menu & Footer (một bản ghi), dùng chung form quản trị và backend. */

const LINK_NGOAI = z.url({ protocol: /^https$/, hostname: z.regexes.domain });
/** Trang trong web: một dấu "/" ở đầu ("//..." là sang trang khác), không có khoảng trắng, chữ lạ. */
const LINK_TRONG = /^\/(?!\/)[\w\-/#?=&.%]*$/;

/** Đường dẫn của menu, chân trang: "/..." hoặc "https://...". javascript:, data:, http: đều không nhận. */
export const laLinkMenu = (v: string): boolean => LINK_TRONG.test(v) || (!/\s/.test(v) && LINK_NGOAI.safeParse(v).success);

const mucMenuSchema = z.looseObject({
  nhan: z.string().trim().min(1, "Nhãn không để trống."),
  duongDan: z
    .string()
    .trim()
    .min(1, "Cần đường dẫn.")
    .refine(laLinkMenu, "Đường dẫn phải bắt đầu bằng / (trang trong web) hoặc https://."),
});

const linkMang = z.string().refine((v) => !v || LINK_NGOAI.safeParse(v).success, "Link phải bắt đầu bằng https://.");

/** Ô để trống hoặc còn chữ tạm của bộ dữ liệu gốc. */
const chuaDien = (v: unknown): boolean => !coGiaTri(v);

/** Đường dẫn của dòng Trang chủ trong menu chính. */
export const DUONG_TRANG_CHU = "/";

/** Luật khi lưu nháp: địa chỉ web còn được là máy thử (http://localhost...). */
export const thongTinChungSchema = z.looseObject({
  ten: z.string().trim().min(1, "Cần tên ngắn."),
  tenDayDu: z.string().trim().min(1, "Cần tên đầy đủ."),
  moTa: z.string().max(160, "Mô tả chung (Google) tối đa 160 ký tự."),
  urlGoc: z.string().regex(/^https?:\/\/[^/\s]+$/, "Địa chỉ web phải dạng https://ten-mien.vn, không có dấu / ở cuối."),
  menuChinh: z
    .array(mucMenuSchema)
    .max(8, "Menu chính tối đa 8 mục (dài hơn sẽ tràn trên máy tính).")
    .refine((ds) => ds.some((m) => m.duongDan === DUONG_TRANG_CHU), "Menu chính phải còn dòng Trang chủ (đường dẫn /)."),
  chinhSach: z.array(mucMenuSchema),
  lienHe: z.looseObject({
    // "Điền sau" là chữ tạm từ bộ dữ liệu gốc: lưu được, lúc xuất bản thì cảnh báo.
    email: z.string().refine((v) => chuaDien(v) || /^\S+@\S+\.\S+$/.test(v), "Email liên hệ chưa đúng."),
    zalo: z.string().refine((v) => chuaDien(v) || /^\d{9,11}$/.test(v), "Số Zalo chỉ gồm 9 đến 11 chữ số."),
    mangXaHoi: z.record(z.string(), linkMang),
  }),
});

/** Luật khi xuất bản: tên miền thật thì phải https. Địa chỉ máy nội bộ không chặn (đang chạy thử), xem `canhBaoThongTin`. */
export const thongTinChungXuatBanSchema = thongTinChungSchema.superRefine((c, ctx) => {
  const loi = loiUrlGoc(c.urlGoc);
  if (loi && !laDiaChiNoiBo(c.urlGoc)) ctx.addIssue({ code: "custom", path: ["urlGoc"], message: loi });
});

/** Chỗ nên điền trước khi web chạy thật, theo từng ô: hiện cảnh báo vàng, không tính là lỗi, không khoá Xuất bản. */
export function canhBaoThongTin(giaTri: unknown): LoiO {
  const c = z.object({ urlGoc: z.string().catch(""), lienHe: z.record(z.string(), z.unknown()).catch({}) }).safeParse(giaTri);
  if (!c.success) return {};
  const { urlGoc, lienHe } = c.data;
  const ra: LoiO = {};
  if (laDiaChiNoiBo(urlGoc)) ra.urlGoc = "Đang là địa chỉ máy nội bộ, Google và khách không mở được. Vẫn xuất bản được, web tạm dùng địa chỉ khai trên máy chủ. Đổi sang tên miền thật khi chạy chính thức.";
  for (const [khoa, ten] of [
    ["hotline", "hotline"],
    ["email", "email liên hệ"],
    ["maSoDoanhNghiep", "mã số doanh nghiệp"],
  ] as const)
    if (chuaDien(lienHe[khoa])) ra[`lienHe.${khoa}`] = `Chưa điền ${ten}. Vẫn xuất bản được.`;
  return ra;
}
