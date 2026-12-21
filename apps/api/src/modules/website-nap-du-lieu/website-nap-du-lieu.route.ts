import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { ghiNhatKy } from "../website-chung/nhat-ky.js";
import { tenNguoi } from "../website-chung/nguoi-thao-tac.js";
import { napDuLieuGoc } from "./website-nap-du-lieu.service.js";

/**
 * POST /website/nap-du-lieu: nạp lần đầu từ code vào MongoDB, chỉ khi cơ sở dữ liệu còn trống (đã có thì 409).
 * Không có đường làm lại từ đầu: nội dung đã sửa ở quản trị không bao giờ bị code ghi đè.
 */
export default async function websiteNapDuLieuRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();

  r.post("/website/nap-du-lieu", { preHandler: app.requireAuth }, async (req) => {
    const kq = await napDuLieuGoc();
    await ghiNhatKy(
      tenNguoi(req),
      `nạp dữ liệu lần đầu từ code: ${kq.chu} ô chữ, ${kq.giaiPhap} giải pháp, ${kq.chinhSach} chính sách, ${kq.baiViet} bài viết, ${kq.viTri} vị trí, ${kq.anh} ảnh`,
    );
    return { data: kq };
  });
}
