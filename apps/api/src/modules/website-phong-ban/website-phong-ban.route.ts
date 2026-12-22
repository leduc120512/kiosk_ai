import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { paginated } from "../../lib/http.js";
import { trangQuery } from "../website-chung/truy-van.js";
import { nenSchema } from "../website-chung/sua-noi-khac.js";
import { tenNguoi } from "../website-chung/nguoi-thao-tac.js";
import { dsPhongBan, luuPhongBan, nguoiNhanViec, trangThaiMaHoa } from "./website-phong-ban.service.js";

const idSchema = z.object({ id: z.string().trim().min(1).max(60) });

const luuSchema = z.object({
  ten: z.string().max(120),
  email: z.string().max(200),
  thanhVien: z.array(z.string().max(200)).max(200),
  smtp: z
    .object({
      may: z.string().max(200),
      cong: z.number().int(),
      baoMat: z.enum(["ssl", "starttls"]),
      taiKhoan: z.string().max(200),
    })
    .nullable(),
  matKhauMoi: z.string().max(500).default(""),
  nen: nenSchema,
});

/** Phòng ban nhận yêu cầu, thành viên (người nhận việc), tài khoản gửi thư SMTP (mật khẩu chỉ ghi). */
export default async function websitePhongBanRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const can = { preHandler: app.requireAuth };

  r.get("/website/phong-ban", { ...can, schema: { querystring: z.object(trangQuery) } }, async (req) => {
    const kq = await dsPhongBan(req.query);
    return paginated(kq.ds, kq.tong, req.query);
  });

  /** Máy chủ có khoá mã hoá mật khẩu SMTP chưa (không có thì giao diện khoá ô mật khẩu). */
  r.get("/website/phong-ban/ma-hoa", can, async () => ({ data: trangThaiMaHoa() }));

  /** Người nhận việc: gộp thành viên mọi phòng ban (ô chọn người phụ trách, người phỏng vấn). */
  r.get("/website/phong-ban/nguoi", { ...can, schema: { querystring: z.object(trangQuery) } }, async (req) => {
    const ds = await nguoiNhanViec();
    return paginated(ds.slice(req.query.offset, req.query.offset + req.query.limit), ds.length, req.query);
  });

  r.put("/website/phong-ban/:id", { ...can, schema: { params: idSchema, body: luuSchema } }, async (req) => {
    const thongBao = await luuPhongBan(req.params.id, req.body, tenNguoi(req));
    return { data: { thongBao } };
  });
}
