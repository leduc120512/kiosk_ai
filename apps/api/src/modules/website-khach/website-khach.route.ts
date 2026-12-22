import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { paginated } from "../../lib/http.js";
import { chuTimQuery, trangQuery } from "../website-chung/truy-van.js";
import { nenSchema } from "../website-chung/sua-noi-khac.js";
import { tenNguoi } from "../website-chung/nguoi-thao-tac.js";
import { demLienHe, dsNhanTin, dsYeuCau, huyNhanTin, layEmailNhanTin, laySoYeuCau, luuYeuCau, motYeuCau, thongKeChan, TT_YEU_CAU } from "./website-khach.service.js";

const maSchema = z.object({ ma: z.string().trim().min(1).max(40) });

const xuLySchema = z.object({
  trangThai: z.enum(TT_YEU_CAU, { error: "Trạng thái không đúng." }),
  phuTrach: z.string().max(120),
  ghiChu: z.string().max(1000, "Ghi chú tối đa 1000 ký tự."),
  nen: nenSchema,
});

/** Khách liên hệ: yêu cầu tư vấn, đăng ký nhận tin, thống kê chặn spam. Mọi đường cần đăng nhập. */
export default async function websiteKhachRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const can = { preHandler: app.requireAuth };

  r.get(
    "/website/khach/yeu-cau",
    { ...can, schema: { querystring: z.object({ ...trangQuery, tt: z.enum(TT_YEU_CAU).optional().catch(undefined), q: chuTimQuery }) } },
    async (req) => {
      const { tt, q, limit, offset } = req.query;
      const kq = await dsYeuCau({ tt, q }, { limit, offset });
      return paginated(kq.ds, kq.tong, { limit, offset });
    },
  );

  r.get("/website/khach/dem", can, async () => ({ data: await demLienHe() }));

  r.get("/website/khach/chan-spam", { ...can, schema: { querystring: z.object({ ngay: z.coerce.number().int().min(1).max(30).default(7) }) } }, async (req) => ({
    data: await thongKeChan(req.query.ngay),
  }));

  r.get("/website/khach/yeu-cau/:ma", { ...can, schema: { params: maSchema } }, async (req) => ({ data: await motYeuCau(req.params.ma) }));

  r.patch("/website/khach/yeu-cau/:ma", { ...can, schema: { params: maSchema, body: xuLySchema } }, async (req) => ({
    data: { thongBao: await luuYeuCau(req.params.ma, req.body, tenNguoi(req)) },
  }));

  /** Số điện thoại đầy đủ: đường riêng, mỗi lần gọi đều ghi lại ai đã xem. */
  r.post("/website/khach/yeu-cau/:ma/so-dien-thoai", { ...can, schema: { params: maSchema } }, async (req) => ({
    data: { so: await laySoYeuCau(req.params.ma, tenNguoi(req)) },
  }));

  r.get("/website/khach/nhan-tin", { ...can, schema: { querystring: z.object(trangQuery) } }, async (req) => {
    const kq = await dsNhanTin(req.query);
    return paginated(kq.ds, kq.tong, req.query);
  });

  /** Chép mọi email đang nhận tin (dán BCC). POST vì có ghi nhật ký. */
  r.post("/website/khach/nhan-tin/chep-email", can, async (req) => ({ data: await layEmailNhanTin(tenNguoi(req)) }));

  r.post("/website/khach/nhan-tin/huy", { ...can, schema: { body: z.object({ email: z.string().trim().min(3).max(200) }) } }, async (req) => ({
    data: { thongBao: await huyNhanTin(req.body.email, tenNguoi(req)) },
  }));
}
