import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { paginated } from "../../lib/http.js";
import { trangQuery } from "../website-chung/truy-van.js";
import { tenNguoi } from "../website-chung/nguoi-thao-tac.js";
import { boNhapNoiDung, dsTrang, hoanTacChu, hoanTacDanhSach, luuChu, luuDanhSach, timChu, trangDayDu, xuatBanNoiDung } from "./website-noi-dung.service.js";

const trangSchema = z.object(trangQuery);
// _id ô chữ dạng "trang|section|số", danh sách "trang|section" (gửi lên đã mã hoá URL).
const idSchema = z.object({ id: z.string().min(1).max(200) });

/**
 * Nội dung web (trang > section > ô chữ, danh sách lặp):
 * - GET  /website/noi-dung/trang                       danh sách trang, số ô chữ, số chỗ sửa (phân trang)
 * - GET  /website/noi-dung/trang/:id                   một trang đủ ô chữ, danh sách lặp
 * - GET  /website/noi-dung/tim?q=                      tìm chữ toàn web (tối đa 80 ô)
 * - PUT  /website/noi-dung/chu/:id                     lưu nháp ô chữ { giaTri }
 * - POST /website/noi-dung/chu/:id/hoan-tac            bỏ nháp ô chữ
 * - PUT  /website/noi-dung/danh-sach/:id               lưu nháp danh sách { dong }
 * - POST /website/noi-dung/danh-sach/:id/hoan-tac      bỏ nháp danh sách
 * - POST /website/noi-dung/xuat-ban                    xuất bản mọi chỗ sửa
 * - POST /website/noi-dung/bo-nhap                     bỏ mọi chỗ sửa
 */
export default async function websiteNoiDungRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const xac = { preHandler: app.requireAuth };

  r.get("/website/noi-dung/trang", { ...xac, schema: { querystring: trangSchema } }, async (req) => {
    const { ds, tong } = await dsTrang(req.query);
    return paginated(ds, tong, req.query);
  });

  r.get("/website/noi-dung/trang/:id", { ...xac, schema: { params: idSchema } }, async (req) => ({ data: await trangDayDu(req.params.id) }));

  r.get("/website/noi-dung/tim", { ...xac, schema: { querystring: z.object({ q: z.string().max(200).default("") }) } }, async (req) => ({ data: await timChu(req.query.q) }));

  r.put(
    "/website/noi-dung/chu/:id",
    { ...xac, schema: { params: idSchema, body: z.object({ giaTri: z.string().max(20_000) }) } },
    async (req) => {
      await luuChu(req.params.id, req.body.giaTri, tenNguoi(req));
      return { data: { ok: true } };
    },
  );

  r.post("/website/noi-dung/chu/:id/hoan-tac", { ...xac, schema: { params: idSchema } }, async (req) => {
    await hoanTacChu(req.params.id);
    return { data: { ok: true } };
  });

  r.put(
    "/website/noi-dung/danh-sach/:id",
    { ...xac, schema: { params: idSchema, body: z.object({ dong: z.array(z.record(z.string(), z.string().max(20_000))).max(200) }) } },
    async (req) => {
      await luuDanhSach(req.params.id, req.body.dong, tenNguoi(req));
      return { data: { ok: true } };
    },
  );

  r.post("/website/noi-dung/danh-sach/:id/hoan-tac", { ...xac, schema: { params: idSchema } }, async (req) => {
    await hoanTacDanhSach(req.params.id);
    return { data: { ok: true } };
  });

  r.post("/website/noi-dung/xuat-ban", xac, async (req) => ({ data: { soCho: await xuatBanNoiDung(tenNguoi(req)) } }));

  r.post("/website/noi-dung/bo-nhap", xac, async (req) => ({ data: { soCho: await boNhapNoiDung(tenNguoi(req)) } }));
}
