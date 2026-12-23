import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { paginated } from "../../lib/http.js";
import { tenNguoi } from "../website-chung/nguoi-thao-tac.js";
import { trangQuery } from "../website-chung/truy-van.js";
import { MAT_KHAU_TOI_DA } from "@kiosk-ai/shared/schema";
import { datLaiMatKhau, doiHoTen, dsTaiKhoan, khoaTaiKhoan, taoTaiKhoan, xoaTaiKhoan } from "./website-tai-khoan.service.js";

const idSchema = z.object({ id: z.string().trim().min(1).max(60) });
const hoTen = z.string().max(120);
const matKhau = z.string().max(MAT_KHAU_TOI_DA);

/** Tài khoản đăng nhập trang quản trị (Cài đặt > Tài khoản). Gộp vào ERP thì bỏ, quản lý tài khoản ở ERP. */
export default async function websiteTaiKhoanRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const can = { preHandler: app.requireAuth };

  r.get("/website/tai-khoan", { ...can, schema: { querystring: z.object(trangQuery) } }, async (req) => {
    const kq = await dsTaiKhoan(req.query);
    return paginated(kq.ds, kq.tong, req.query);
  });

  r.post("/website/tai-khoan", { ...can, schema: { body: z.object({ taiKhoan: z.string().max(100), hoTen, matKhau }) } }, async (req) => {
    const tk = await taoTaiKhoan(req.body, tenNguoi(req));
    return { data: { taiKhoan: tk, thongBao: `Đã tạo tài khoản ${tk.taiKhoan}. Lần đăng nhập đầu sẽ phải đổi mật khẩu.` } };
  });

  r.patch("/website/tai-khoan/:id", { ...can, schema: { params: idSchema, body: z.object({ hoTen }) } }, async (req) => {
    await doiHoTen(req.params.id, req.body.hoTen, tenNguoi(req));
    return { data: { thongBao: "Đã lưu họ tên." } };
  });

  r.post("/website/tai-khoan/:id/dat-lai-mat-khau", { ...can, schema: { params: idSchema, body: z.object({ matKhau }) } }, async (req) => {
    await datLaiMatKhau(req.params.id, req.body.matKhau, tenNguoi(req), req.user.sub);
    return { data: { thongBao: "Đã đặt lại mật khẩu. Người này bị đăng xuất khỏi mọi máy, lần đăng nhập tới phải đổi mật khẩu." } };
  });

  r.post("/website/tai-khoan/:id/khoa", { ...can, schema: { params: idSchema } }, async (req) => {
    await khoaTaiKhoan(req.params.id, true, tenNguoi(req), req.user.sub);
    return { data: { thongBao: "Đã khoá tài khoản và đăng xuất khỏi mọi máy." } };
  });

  r.post("/website/tai-khoan/:id/mo-khoa", { ...can, schema: { params: idSchema } }, async (req) => {
    await khoaTaiKhoan(req.params.id, false, tenNguoi(req), req.user.sub);
    return { data: { thongBao: "Đã mở khoá tài khoản." } };
  });

  r.delete("/website/tai-khoan/:id", { ...can, schema: { params: idSchema } }, async (req) => {
    await xoaTaiKhoan(req.params.id, tenNguoi(req), req.user.sub);
    return { data: { thongBao: "Đã xoá tài khoản." } };
  });
}
