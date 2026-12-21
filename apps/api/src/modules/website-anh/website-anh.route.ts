import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { AppError, badRequest, paginated } from "../../lib/http.js";
import { tenNguoi } from "../website-chung/nguoi-thao-tac.js";
import { locAnhSchema, suaAltSchema, trangChonSchema, xoaAnhSchema } from "./website-anh.schema.js";
import { demThuMuc, docTepAnh, dsAnhChon, dsAnhTrang, suaAlt, taiAnh, xoaAnh, type AnhTaiLen } from "./website-anh.service.js";

/** Mã lỗi của @fastify/multipart khi tệp quá giới hạn (1 MB) hoặc gửi nhiều tệp. */
const LOI_QUA_LON = new Set(["FST_REQ_FILE_TOO_LARGE", "FST_FILES_LIMIT", "FST_PARTS_LIMIT", "FST_FIELDS_LIMIT"]);

/**
 * Thư viện ảnh của web (ảnh .webp trong apps/web/public/images): danh sách kèm chỗ đang dùng, sửa mô tả (alt),
 * tải ảnh lên (không ghi đè), xoá mềm. Cộng đường trả tệp ảnh công khai để trang quản trị hiện ảnh xem trước.
 */
export default async function websiteAnhRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const can = { preHandler: app.requireAuth };

  r.get("/website/anh", { ...can, schema: { querystring: locAnhSchema } }, async (req) => {
    const { ds, tong } = await dsAnhTrang(req.query);
    return paginated(ds, tong, req.query);
  });

  r.get("/website/anh/thu-muc", can, async () => ({ data: await demThuMuc() }));

  r.get("/website/anh/chon", { ...can, schema: { querystring: trangChonSchema } }, async (req) => {
    const { ds, tong } = await dsAnhChon(req.query);
    return paginated(ds, tong, req.query);
  });

  r.patch("/website/anh/alt", { ...can, schema: { body: suaAltSchema } }, async (req) => {
    await suaAlt(req.body.duong, req.body.alt, tenNguoi(req));
    return { data: { ok: true } };
  });

  r.delete("/website/anh", { ...can, schema: { querystring: xoaAnhSchema } }, async (req) => {
    await xoaAnh(req.query.duong, tenNguoi(req));
    return { data: { ok: true } };
  });

  /** Tải ảnh lên (multipart): tệp `tep`, ô `thuMuc`, `alt`. Đọc hết các phần, thứ tự nào cũng được. */
  r.post("/website/anh", can, async (req) => {
    if (!req.isMultipart()) throw badRequest("Gửi ảnh dạng multipart/form-data.");
    const t: AnhTaiLen = { tenTep: "", du: Buffer.alloc(0), thuMuc: "", alt: "" };
    try {
      for await (const phan of req.parts()) {
        if (phan.type === "file") {
          if (phan.fieldname !== "tep" || t.tenTep) {
            await phan.toBuffer();
            continue;
          }
          t.tenTep = phan.filename.slice(0, 200);
          t.du = await phan.toBuffer();
        } else if (typeof phan.value === "string") {
          if (phan.fieldname === "thuMuc") t.thuMuc = phan.value.slice(0, 60);
          if (phan.fieldname === "alt") t.alt = phan.value.slice(0, 500);
        }
      }
    } catch (e) {
      const ma = (e as { code?: string }).code ?? "";
      if (LOI_QUA_LON.has(ma)) throw new AppError(413, "TOO_LARGE", "Ảnh quá 1 MB (hoặc gửi nhiều tệp một lần). Nén nhỏ lại rồi tải lên từng ảnh.");
      throw e;
    }
    return { data: await taiAnh(t, tenNguoi(req)) };
  });

  /**
   * Tệp ảnh của web, công khai (ảnh vốn công khai trên web). Chỉ .webp trong thư mục public, chặn đi ra ngoài thư mục.
   * Giới hạn lượt riêng, rộng hơn mức chung: một trang thư viện hiện vài chục ảnh cùng lúc.
   */
  r.get(
    "/website/anh-tep/*",
    { schema: { params: z.object({ "*": z.string().max(300) }) }, config: { rateLimit: { max: 1200, timeWindow: 60_000 } } },
    async (req, reply) => {
      const b = await docTepAnh("/" + req.params["*"]);
      if (!b) return reply.code(404).send({ error: { code: "NOT_FOUND", message: "Không có ảnh này." } });
      return reply.header("Content-Type", "image/webp").header("Cache-Control", "public, max-age=3600").send(b);
    },
  );
}
