import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { laNgayThat } from "@kiosk-ai/shared/schema";
import { laLoaiNhatKy, type LoaiNhatKy } from "@kiosk-ai/shared/utils";
import { paginated } from "../../lib/http.js";
import { trangQuery } from "../website-chung/truy-van.js";
import { chiTietNhatKy, dsNhatKy, khung, nguoiNhatKy, soDem, tongQuan } from "./website-tong-quan.service.js";

const ngay = z.string().refine((v) => !v || laNgayThat(v), "Ngày không đúng.").default("");
const nhatKySchema = z.object({
  ...trangQuery,
  nguoi: z.string().max(100).default(""),
  loai: z.custom<LoaiNhatKy | "">((v) => v === "" || laLoaiNhatKy(v), "Loại hoạt động không đúng.").default(""),
  tu: ngay,
  den: ngay,
});

/**
 * Tổng quan, số đếm cột trái, nhật ký.
 * - GET /website/tong-quan/so-dem   số đếm (nháp, khách mới, hồ sơ mới...) cho cột trái, đầu trang
 * - GET /website/tong-quan/khung    tên miền, địa chỉ web, lần xuất bản gần nhất
 * - GET /website/tong-quan          mọi số liệu trang Tổng quan (số đếm, chờ xuất bản, biểu đồ, hoạt động gần đây)
 * - GET /website/nhat-ky            nhật ký, mới nhất trước, phân trang, lọc ?nguoi=<id>&loai=&tu=&den=
 * - GET /website/nhat-ky/nguoi      những người có trong nhật ký, { id, ten } (cho ô lọc)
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

  r.get("/website/nhat-ky", { ...xac, schema: { querystring: nhatKySchema } }, async (req) => {
    const { ds, tong } = await dsNhatKy(req.query, req.query);
    return paginated(ds, tong, req.query);
  });

  r.get("/website/nhat-ky/nguoi", xac, async () => ({ data: await nguoiNhatKy() }));

  r.get("/website/nhat-ky/:id", { ...xac, schema: { params: z.object({ id: z.string().regex(/^[a-f\d]{24}$/, "Mã không hợp lệ.") }) } }, async (req) => ({ data: await chiTietNhatKy(req.params.id) }));
}
