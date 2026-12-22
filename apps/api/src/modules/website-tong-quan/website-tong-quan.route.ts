import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { paginated } from "../../lib/http.js";
import { trangQuery } from "../website-chung/truy-van.js";
import { chiTietNhatKy, dsNhatKy, khung, soDem, tongQuan } from "./website-tong-quan.service.js";

const trangSchema = z.object(trangQuery);

/**
 * Tổng quan, số đếm cột trái, nhật ký.
 * - GET /website/tong-quan/so-dem   số đếm (nháp, khách mới, hồ sơ mới...) cho cột trái, đầu trang
 * - GET /website/tong-quan/khung    tên miền, địa chỉ web, lần xuất bản gần nhất
 * - GET /website/tong-quan          mọi số liệu trang Tổng quan (số đếm, chờ xuất bản, biểu đồ, hoạt động gần đây)
 * - GET /website/nhat-ky            nhật ký, mới nhất trước, phân trang
 * - GET /website/nhat-ky/:id        từng chỗ đã đổi của một lần xuất bản ở mục Trang
 */
export default async function websiteTongQuanRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const xac = { preHandler: app.requireAuth };

  r.get("/website/tong-quan/so-dem", xac, async () => ({ data: await soDem() }));

  r.get("/website/tong-quan/khung", xac, async () => ({ data: await khung() }));

  r.get(
    "/website/tong-quan",
    { ...xac, schema: { querystring: z.object({ soNgay: z.coerce.number().int().min(7).max(90).default(30) }) } },
    async (req) => ({ data: await tongQuan(req.query.soNgay) }),
  );

  r.get("/website/nhat-ky", { ...xac, schema: { querystring: trangSchema } }, async (req) => {
    const { ds, tong } = await dsNhatKy(req.query);
    return paginated(ds, tong, req.query);
  });

  r.get("/website/nhat-ky/:id", { ...xac, schema: { params: z.object({ id: z.string().regex(/^[a-f\d]{24}$/, "Mã không hợp lệ.") }) } }, async (req) => ({ data: await chiTietNhatKy(req.params.id) }));
}
