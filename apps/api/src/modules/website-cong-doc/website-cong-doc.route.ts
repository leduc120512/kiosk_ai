import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { notFound } from "../../lib/http.js";
import { demLuotXem, dsBaiViet, dsChinhSach, dsGiaiPhap, dsViTri, duLieuChung, motBaiViet, motChinhSach, motGiaiPhap, trangChu } from "./website-cong-doc.service.js";

/*
 * Cổng ĐỌC công khai cho web khách, khớp NguonDuLieu (packages/shared/services/nguon-api.ts).
 * Web gọi từ máy chủ Next lúc dựng trang (ISR) nên mọi lượt đến từ một IP: giới hạn riêng rộng hơn mức chung 30 lần mỗi phút.
 * Danh sách ở đây là nội dung công khai của cả web (vài chục mục), web cần đủ để dựng trang nên trả hết, không phân trang.
 */

const slugSchema = z.object({ slug: z.string().trim().min(1).max(160) });
const GIOI_HAN_DOC = { rateLimit: { max: 600, timeWindow: 60_000 } };

export default async function websiteCongDocRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const c = { config: GIOI_HAN_DOC };
  const cSlug = { config: GIOI_HAN_DOC, schema: { params: slugSchema } };

  r.get("/website/cong/chung", c, async () => ({ data: await duLieuChung() }));
  r.get("/website/cong/trang-chu", c, async () => ({ data: await trangChu() }));

  r.get("/website/cong/giai-phap", c, async () => ({ data: await dsGiaiPhap() }));
  r.get("/website/cong/giai-phap/:slug", cSlug, async (req) => {
    const g = await motGiaiPhap(req.params.slug);
    if (!g) throw notFound("Không có giải pháp này.");
    return { data: g };
  });

  r.get("/website/cong/tin-tuc", c, async () => ({ data: await dsBaiViet() }));
  r.get("/website/cong/tin-tuc/:slug", cSlug, async (req) => {
    const b = await motBaiViet(req.params.slug);
    if (!b) throw notFound("Không có bài viết này.");
    return { data: b };
  });

  /** Trình duyệt báo đã mở bài: cộng lượt xem (mỗi IP một lần mỗi 6 giờ). Giới hạn chung 30 lần mỗi phút mỗi IP. */
  r.post("/website/cong/tin-tuc/:slug/xem", { schema: { params: slugSchema } }, async (req) => ({ data: { daDem: await demLuotXem(req.params.slug, req.ip) } }));

  r.get("/website/cong/chinh-sach", c, async () => ({ data: await dsChinhSach() }));
  r.get("/website/cong/chinh-sach/:slug", cSlug, async (req) => {
    const cs = await motChinhSach(req.params.slug);
    if (!cs) throw notFound("Không có trang này.");
    return { data: cs };
  });

  r.get("/website/cong/tuyen-dung", c, async () => ({ data: await dsViTri() }));
}
