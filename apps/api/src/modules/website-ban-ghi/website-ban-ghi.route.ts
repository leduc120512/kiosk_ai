import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { paginated } from "../../lib/http.js";
import { trangQuery } from "../website-chung/truy-van.js";
import { tenNguoi } from "../website-chung/nguoi-thao-tac.js";
import { nenSchema } from "../website-chung/sua-noi-khac.js";
import { boBanNhap, doiThuTuGiaiPhap, dsBanGhi, LOAI_BAN_GHI, luuBanNhap, motBanGhi, xuatBan } from "./website-ban-ghi.service.js";

const trangSchema = z.object(trangQuery);
const loaiSchema = z.object({ loai: z.enum(LOAI_BAN_GHI, { message: "Loại bản ghi không đúng." }) });
const motSchema = loaiSchema.extend({ slug: z.string().min(1).max(200) });

/**
 * Bản ghi có nháp, phiên bản. `:loai` là giai-phap, chinh-sach hoặc cau-hinh (thông tin chung, menu: một bản ghi slug "site").
 * - GET  /website/ban-ghi/:loai                        danh sách theo thứ tự (phân trang)
 * - GET  /website/ban-ghi/:loai/:slug                  một bản ghi (bản đang chạy, nháp, phiên bản)
 * - PUT  /website/ban-ghi/:loai/:slug/ban-nhap         lưu nháp { giaTri, nen? } (nen: lần sửa cuối của bản đang mở, lệch thì 409)
 * - POST /website/ban-ghi/:loai/:slug/xuat-ban         xuất bản nháp, tăng phiên bản
 * - POST /website/ban-ghi/:loai/:slug/bo-nhap          bỏ nháp, giữ bản đang chạy
 * - POST /website/ban-ghi/giai-phap/:slug/thu-tu       đổi thứ tự { huong: -1 | 1 }
 */
export default async function websiteBanGhiRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const xac = { preHandler: app.requireAuth };

  r.get("/website/ban-ghi/:loai", { ...xac, schema: { params: loaiSchema, querystring: trangSchema } }, async (req) => {
    const { ds, tong } = await dsBanGhi(req.params.loai, req.query);
    return paginated(ds, tong, req.query);
  });

  r.get("/website/ban-ghi/:loai/:slug", { ...xac, schema: { params: motSchema } }, async (req) => ({ data: await motBanGhi(req.params.loai, req.params.slug) }));

  r.put(
    "/website/ban-ghi/:loai/:slug/ban-nhap",
    { ...xac, schema: { params: motSchema, body: z.object({ giaTri: z.record(z.string(), z.unknown()), nen: nenSchema }) }, bodyLimit: 1_000_000 },
    async (req) => {
      const conNhap = await luuBanNhap(req.params.loai, req.params.slug, req.body.giaTri, tenNguoi(req), req.body.nen);
      return { data: { conNhap } };
    },
  );

  r.post("/website/ban-ghi/:loai/:slug/xuat-ban", { ...xac, schema: { params: motSchema, body: z.object({ nen: nenSchema }).nullish() } }, async (req) => ({
    data: { phienBan: await xuatBan(req.params.loai, req.params.slug, tenNguoi(req), req.body?.nen) },
  }));

  r.post("/website/ban-ghi/:loai/:slug/bo-nhap", { ...xac, schema: { params: motSchema } }, async (req) => {
    await boBanNhap(req.params.loai, req.params.slug, tenNguoi(req));
    return { data: { ok: true } };
  });

  r.post(
    "/website/ban-ghi/giai-phap/:slug/thu-tu",
    { ...xac, schema: { params: z.object({ slug: z.string().min(1).max(200) }), body: z.object({ huong: z.union([z.literal(-1), z.literal(1)], { message: "Hướng chỉ là -1 (lên) hoặc 1 (xuống)." }) }) } },
    async (req) => {
      await doiThuTuGiaiPhap(req.params.slug, req.body.huong, tenNguoi(req));
      return { data: { ok: true } };
    },
  );
}
