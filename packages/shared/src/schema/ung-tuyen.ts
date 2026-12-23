import { z } from "zod";
import { laEmail, loiTepCv } from "../utils/kiem-tra";
import { UNG_TUYEN_TOI_DA } from "../utils/lien-he";
import { kiemMoiO, type KetQuaO } from "./chung";
import { oSoDienThoai } from "./lien-he";

/** Tệp CV: trình duyệt đưa File, backend đưa tên và cỡ tệp đã nhận (nội dung tệp backend kiểm riêng). */
const oCv = z.custom<{ name: string; size: number }>().optional().superRefine((tep, ctx) => {
  const loi = tep ? loiTepCv(tep) : null;
  if (loi) ctx.addIssue({ code: "custom", message: loi });
});

/** Luật form ứng tuyển, dùng chung ở trình duyệt (báo lỗi từng ô) và backend (chặn thật). Cần CV hoặc một link hồ sơ. */
export const hoSoUngTuyenSchema = z
  .object({
    /** id vị trí, rỗng là gửi hồ sơ chung. */
    viTri: z.string().trim().max(80).default(""),
    hoTen: z
      .string({ error: "Bạn nhập họ và tên giúp mình." })
      .trim()
      .min(1, "Bạn nhập họ và tên giúp mình.")
      .max(UNG_TUYEN_TOI_DA.hoTen, `Họ và tên tối đa ${UNG_TUYEN_TOI_DA.hoTen} ký tự.`),
    soDienThoai: oSoDienThoai,
    email: z
      .string({ error: "Bạn nhập email giúp mình." })
      .trim()
      .min(1, "Bạn nhập email giúp mình.")
      .max(UNG_TUYEN_TOI_DA.email, `Email tối đa ${UNG_TUYEN_TOI_DA.email} ký tự.`)
      .refine(laEmail, "Email chưa đúng, ví dụ ban@email.com."),
    cv: oCv,
    lienKet: z
      .string()
      .trim()
      .max(UNG_TUYEN_TOI_DA.lienKet, `Link hồ sơ tối đa ${UNG_TUYEN_TOI_DA.lienKet} ký tự.`)
      .refine((v) => !v || /^https?:\/\/\S+$/i.test(v), "Link hồ sơ cần bắt đầu bằng https://.")
      .default(""),
    gioiThieu: z.string().trim().max(UNG_TUYEN_TOI_DA.gioiThieu, `Giới thiệu tối đa ${UNG_TUYEN_TOI_DA.gioiThieu} ký tự.`).default(""),
    dongY: z.literal(true, { error: "Bạn cần đồng ý để gửi hồ sơ." }),
  })
  .refine((h) => Boolean(h.cv || h.lienKet), {
    path: ["cv"],
    error: "Bạn gửi kèm CV hoặc một link hồ sơ giúp mình.",
    // Mặc định zod bỏ qua luật này khi có ô khác sai; ở đây cần báo hết lỗi một lượt.
    when: () => true,
  });

export type HoSoDaKiem = z.infer<typeof hoSoUngTuyenSchema>;

/** Kiểm form ứng tuyển, trả câu báo của mọi ô sai. */
export const kiemHoSoUngTuyen = (dauVao: unknown): KetQuaO<HoSoDaKiem> => kiemMoiO(hoSoUngTuyenSchema, dauVao);
