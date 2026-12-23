import { z } from "zod";
import { NHU_CAU_TU_VAN, type YeuCauTuVan } from "../types";
import { laSoDienThoai, type KetQuaKiemTra } from "../utils/kiem-tra";
import { LIEN_HE_TOI_DA } from "../utils/lien-he";

/** Luật form liên hệ, dùng chung ở trình duyệt (báo lỗi) và backend (chặn thật). */
export const yeuCauTuVanSchema = z.object({
  hoTen: z.string({ error: "Bạn nhập họ và tên giúp mình." }).trim().min(1, "Bạn nhập họ và tên giúp mình.").max(LIEN_HE_TOI_DA.hoTen, `Họ và tên tối đa ${LIEN_HE_TOI_DA.hoTen} ký tự.`),
  soDienThoai: z
    .string({ error: "Bạn nhập số điện thoại giúp mình." })
    .transform((v) => v.replace(/[\s.-]/g, ""))
    .refine(laSoDienThoai, "Số điện thoại chưa đúng, ví dụ 0912 345 678."),
  nhuCau: z.enum(NHU_CAU_TU_VAN, { error: "Bạn chọn nhu cầu quan tâm." }),
  congTy: z.string().trim().max(LIEN_HE_TOI_DA.congTy, `Tên công ty tối đa ${LIEN_HE_TOI_DA.congTy} ký tự.`).optional(),
  moTa: z.string().trim().max(LIEN_HE_TOI_DA.moTa, `Nhu cầu tối đa ${LIEN_HE_TOI_DA.moTa} ký tự.`).optional(),
  dongY: z.literal(true, { error: "Bạn cần đồng ý để chúng tôi liên hệ lại." }),
});

/** Kiểm form liên hệ, trả câu báo đầu tiên kèm tên ô sai. */
export function kiemTraYeuCauTuVan(dauVao: unknown): KetQuaKiemTra<YeuCauTuVan> {
  const kq = yeuCauTuVanSchema.safeParse(dauVao);
  if (!kq.success) {
    const i = kq.error.issues[0];
    return { hopLe: false, loi: i?.path.length ? i.message : "Dữ liệu không hợp lệ.", truong: i?.path[0]?.toString() };
  }
  const { dongY: _dongY, ...duLieu } = kq.data;
  return { hopLe: true, duLieu };
}
