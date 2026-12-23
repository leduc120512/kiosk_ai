import { Readable } from "node:stream";
import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { TIEN_TO_KHO_VIDEO } from "@kiosk-ai/shared/utils";
import { badRequest, paginated } from "../../lib/http.js";
import { docKhoang, docRange, laDuongKhoVideo } from "../website-chung/kho-video.js";
import { tenNguoi } from "../website-chung/nguoi-thao-tac.js";
import { locVideoSchema, moTaiSchema, xongSchema } from "./website-video.schema.js";
import { dsVideo, ghiPhan, motVideo, moTai, xongTai } from "./website-video.service.js";

/**
 * Video tải lên của web (kho /kho-video/... trong MongoDB). Tệp gửi từng phần để qua được giới hạn thân yêu cầu của Vercel:
 * - GET  /website/video        video đã tải xong, mới nhất trước (phân trang)
 * - POST /website/video        mở lần tải { tenTep, kichThuoc }, trả { duong, coPhan }
 * - POST /website/video/phan   một phần (multipart: `duong`, `i`, tệp `tep`), gửi lại được
 * - POST /website/video/xong   { duong }: kiểm đủ phần rồi cho dùng
 * - GET  /website/cong/video/<tên>.mp4   phát công khai, có Range (Safari bắt buộc, tua được)
 */
export default async function websiteVideoRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const can = { preHandler: app.requireAuth };

  r.get("/website/video", { ...can, schema: { querystring: locVideoSchema } }, async (req) => {
    const { ds, tong } = await dsVideo(req.query);
    return paginated(ds, tong, req.query);
  });

  r.post("/website/video", { ...can, schema: { body: moTaiSchema } }, async (req) => ({ data: await moTai(req.body.tenTep, req.body.kichThuoc) }));

  r.post("/website/video/phan", can, async (req) => {
    if (!req.isMultipart()) throw badRequest("Gửi video dạng multipart/form-data.");
    let duong = "";
    let i = -1;
    let du: Buffer = Buffer.alloc(0);
    for await (const phan of req.parts()) {
      if (phan.type === "file") du = await phan.toBuffer();
      else if (typeof phan.value === "string") {
        if (phan.fieldname === "duong") duong = phan.value;
        if (phan.fieldname === "i") i = Number(phan.value);
      }
    }
    if (!laDuongKhoVideo(duong)) throw badRequest("Đường dẫn video không hợp lệ.");
    await ghiPhan(duong, i, du);
    return { data: { ok: true } };
  });

  r.post("/website/video/xong", { ...can, schema: { body: xongSchema } }, async (req) => ({ data: await xongTai(req.body.duong, tenNguoi(req)) }));

  // Tên tệp không bao giờ bị ghi đè nên giữ một năm. Giới hạn lượt rộng: một lần xem là nhiều yêu cầu Range.
  r.get(
    "/website/cong/video/:ten",
    { schema: { params: z.object({ ten: z.string().max(120) }) }, config: { rateLimit: { max: 600, timeWindow: 60_000 } } },
    async (req, reply) => {
      const duong = TIEN_TO_KHO_VIDEO + req.params.ten;
      const v = laDuongKhoVideo(duong) ? await motVideo(duong) : null;
      if (!v) return reply.code(404).send({ error: { code: "NOT_FOUND", message: "Không có video này." } });
      const khoang = docRange(req.headers.range, v.kichThuoc);
      if (khoang === "sai") return reply.code(416).header("Content-Range", `bytes */${v.kichThuoc}`).send();
      const { dau, cuoi } = khoang ?? { dau: 0, cuoi: v.kichThuoc - 1 };
      if (khoang) reply.code(206).header("Content-Range", `bytes ${dau}-${cuoi}/${v.kichThuoc}`);
      return reply
        .header("Content-Type", "video/mp4")
        .header("Accept-Ranges", "bytes")
        .header("Content-Length", cuoi - dau + 1)
        .header("Cache-Control", "public, max-age=31536000, immutable")
        .send(Readable.from(docKhoang(v, dau, cuoi), { objectMode: false }));
    },
  );
}
