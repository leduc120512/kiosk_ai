import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { paginated } from "../../lib/http.js";
import { tenNguoi } from "../website-chung/nguoi-thao-tac.js";
import { doiTrangThaiSchema, kiemDuongDanSchema, locBaiSchema, luuBaiSchema, thamIdBai } from "./website-bai-viet.schema.js";
import { demBaiViet, doiTrangThaiBai, dsBaiViet, baiTrungDuongDan, ghimBai, luuBai, motBai } from "./website-bai-viet.service.js";

/** Bài viết (tin tức của web): danh sách, đếm theo trạng thái, soạn, đăng, ẩn, xoá mềm, khôi phục, ghim Nổi bật. */
export default async function websiteBaiVietRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const can = { preHandler: app.requireAuth };

  r.get("/website/bai-viet", { ...can, schema: { querystring: locBaiSchema } }, async (req) => {
    const { ds, tong } = await dsBaiViet(req.query);
    return paginated(ds, tong, req.query);
  });

  r.get("/website/bai-viet/dem", can, async () => ({ data: await demBaiViet() }));

  /** Đường dẫn đã có bài khác dùng chưa: { trung: null | tiêu đề bài đang dùng }. */
  r.get("/website/bai-viet/kiem-duong-dan", { ...can, schema: { querystring: kiemDuongDanSchema } }, async (req) => ({
    data: { trung: (await baiTrungDuongDan(req.query.slug, req.query.bo || null))?.tieuDe ?? null },
  }));

  r.get("/website/bai-viet/:id", { ...can, schema: { params: thamIdBai } }, async (req) => ({ data: await motBai(req.params.id) }));

  r.post("/website/bai-viet", { ...can, schema: { body: luuBaiSchema }, bodyLimit: 300_000 }, async (req) => ({
    data: await luuBai(null, req.body.bai, req.body.dang, tenNguoi(req)),
  }));

  r.put("/website/bai-viet/:id", { ...can, schema: { params: thamIdBai, body: luuBaiSchema }, bodyLimit: 300_000 }, async (req) => ({
    data: await luuBai(req.params.id, req.body.bai, req.body.dang, tenNguoi(req), req.body.nen),
  }));

  r.post("/website/bai-viet/trang-thai", { ...can, schema: { body: doiTrangThaiSchema } }, async (req) => ({
    data: await doiTrangThaiBai(req.body.ds, req.body.viec, tenNguoi(req)),
  }));

  r.post("/website/bai-viet/:id/ghim", { ...can, schema: { params: thamIdBai } }, async (req) => ({ data: await ghimBai(req.params.id, tenNguoi(req)) }));
}
