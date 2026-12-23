import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { laNgayThat, luuViTriSchema } from "@kiosk-ai/shared/schema";
import { paginated } from "../../lib/http.js";
import { chuTimQuery, trangQuery } from "../website-chung/truy-van.js";
import { nenSchema } from "../website-chung/sua-noi-khac.js";
import { tenNguoi } from "../website-chung/nguoi-thao-tac.js";
import {
  danhDauDaXem,
  demHoSo,
  dsHoSo,
  dsViTri,
  layCvHoSo,
  layEmailHoSo,
  laySoHoSo,
  lichPhongVan,
  luuHoSo,
  luuViTri,
  motHoSo,
  motViTri,
  TT_HO_SO,
} from "./website-tuyen-dung.service.js";

const idSchema = z.object({ id: z.string().trim().min(1).max(80) });
const maSchema = z.object({ ma: z.string().trim().min(1).max(40) });

const luuViTriBody = z.intersection(luuViTriSchema, z.object({ nen: nenSchema }));

const luuHoSoSchema = z.object({
  trangThai: z.enum(TT_HO_SO, { error: "Trạng thái không đúng." }),
  phongVan: z
    .object({
      ngay: z.string().refine((v) => v === "" || laNgayThat(v), "Ngày phỏng vấn không đúng."),
      gio: z.string().regex(/^(|([01]\d|2[0-3]):[0-5]\d)$/, "Giờ phỏng vấn không đúng (HH:MM)."),
      nguoi: z.array(z.string().max(120)).max(20),
      diaDiem: z.string().max(300),
    })
    .nullable(),
  ketQua: z.object({ diem: z.string().max(10), nhanXet: z.string().max(1000), lyDo: z.string().max(300) }),
  nen: nenSchema,
});

/** Tuyển dụng: vị trí, hồ sơ ứng tuyển, lịch phỏng vấn. Mọi đường cần đăng nhập. */
export default async function websiteTuyenDungRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const can = { preHandler: app.requireAuth };

  r.get("/website/tuyen-dung/vi-tri", { ...can, schema: { querystring: z.object(trangQuery) } }, async (req) => {
    const kq = await dsViTri(req.query);
    return paginated(kq.ds, kq.tong, req.query);
  });

  r.get("/website/tuyen-dung/vi-tri/:id", { ...can, schema: { params: idSchema } }, async (req) => ({ data: await motViTri(req.params.id) }));

  r.post("/website/tuyen-dung/vi-tri", { ...can, schema: { body: luuViTriBody } }, async (req, reply) => {
    reply.code(201);
    return { data: await luuViTri(null, req.body, tenNguoi(req)) };
  });

  r.put("/website/tuyen-dung/vi-tri/:id", { ...can, schema: { params: idSchema, body: luuViTriBody } }, async (req) => ({
    data: await luuViTri(req.params.id, req.body, tenNguoi(req)),
  }));

  r.get("/website/tuyen-dung/dem", can, async () => ({ data: await demHoSo() }));

  r.get(
    "/website/tuyen-dung/ho-so",
    {
      ...can,
      schema: { querystring: z.object({ ...trangQuery, viTri: z.string().trim().max(80).default(""), tt: z.enum(TT_HO_SO).optional().catch(undefined), q: chuTimQuery }) },
    },
    async (req) => {
      const { viTri, tt, q, limit, offset } = req.query;
      const kq = await dsHoSo({ viTri, tt, q }, { limit, offset });
      return paginated(kq.ds, kq.tong, { limit, offset });
    },
  );

  r.get("/website/tuyen-dung/ho-so/:ma", { ...can, schema: { params: maSchema } }, async (req) => ({ data: await motHoSo(req.params.ma) }));

  /** Người xử lý mở hồ sơ “Mới”: chuyển “Đã xem” (gọi rõ ràng, không tự đổi khi chỉ đọc). */
  r.post("/website/tuyen-dung/ho-so/:ma/da-xem", { ...can, schema: { params: maSchema } }, async (req) => ({
    data: { daDoi: await danhDauDaXem(req.params.ma, tenNguoi(req)) },
  }));

  r.patch("/website/tuyen-dung/ho-so/:ma", { ...can, schema: { params: maSchema, body: luuHoSoSchema } }, async (req) => ({
    data: { thongBao: await luuHoSo(req.params.ma, req.body, tenNguoi(req)) },
  }));

  /** Tải tệp CV (tệp gốc ứng viên gửi). Tên tệp gửi kèm theo chuẩn RFC 5987 để giữ chữ có dấu. */
  r.get("/website/tuyen-dung/ho-so/:ma/cv", { ...can, schema: { params: maSchema } }, async (req, reply) => {
    const cv = await layCvHoSo(req.params.ma, tenNguoi(req));
    return reply
      .header("Content-Type", cv.kieu)
      .header("Content-Disposition", `attachment; filename="cv${cv.ten.slice(cv.ten.lastIndexOf("."))}"; filename*=UTF-8''${encodeURIComponent(cv.ten)}`)
      .header("Cache-Control", "no-store")
      .send(cv.du);
  });

  /** Số điện thoại, email đầy đủ của ứng viên: đường riêng, mỗi lần gọi đều ghi lại ai đã xem. */
  r.post("/website/tuyen-dung/ho-so/:ma/email", { ...can, schema: { params: maSchema } }, async (req) => ({
    data: { email: await layEmailHoSo(req.params.ma, tenNguoi(req)) },
  }));

  r.post("/website/tuyen-dung/ho-so/:ma/so-dien-thoai", { ...can, schema: { params: maSchema } }, async (req) => ({
    data: { so: await laySoHoSo(req.params.ma, tenNguoi(req)) },
  }));

  r.get("/website/tuyen-dung/lich-phong-van", { ...can, schema: { querystring: z.object(trangQuery) } }, async (req) => {
    const kq = await lichPhongVan(req.query);
    return paginated(kq.ds, kq.tong, req.query);
  });
}
