import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { bang } from "../website-chung/bang.js";
import { MAT_KHAU_TOI_DA } from "@kiosk-ai/shared/schema";
import { coTaiKhoan, dangNhap, dangXuat, doiMatKhau, GIAY_PHIEN } from "./website-auth.service.js";

const dangNhapSchema = z.object({
  taiKhoan: z.string().trim().min(1, "Nhập tên đăng nhập.").max(100),
  matKhau: z.string().min(1, "Nhập mật khẩu.").max(MAT_KHAU_TOI_DA),
});

const doiMatKhauSchema = z.object({
  matKhauCu: z.string().min(1, "Nhập mật khẩu hiện tại.").max(MAT_KHAU_TOI_DA),
  matKhauMoi: z.string().max(MAT_KHAU_TOI_DA),
});

/**
 * Đăng nhập trang quản trị website bằng tài khoản trong MongoDB. Không có đường vào nào không cần mật khẩu.
 * Sai quá 10 lần trong 15 phút mỗi tài khoản thì khoá tài khoản đó tới hết cửa sổ (429); thêm trần 30 lần mỗi phút mỗi IP để chặn dội.
 */
export default async function websiteAuthRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();

  /** Đã có tài khoản nào chưa: chưa có thì màn đăng nhập hướng dẫn tạo tài khoản đầu tiên bằng lệnh. */
  r.get("/website/auth/trang-thai", async () => ({ data: { coTaiKhoan: await coTaiKhoan() } }));

  r.post(
    "/website/auth/dang-nhap",
    {
      schema: { body: dangNhapSchema },
      config: {
        rateLimit: { max: 30, timeWindow: 60_000, keyGenerator: (req) => `dang-nhap:${req.ip}` },
      },
    },
    async (req) => {
      const { nd, sid, hetHan } = await dangNhap(req.body.taiKhoan, req.body.matKhau, req.ip);
      const token = await app.jwt.sign({ sub: nd._id, ten: nd.hoTen, role: "admin", sid }, { expiresIn: GIAY_PHIEN });
      return { data: { token, hetHan, nguoiDung: { ten: nd.hoTen, phaiDoiMatKhau: nd.phaiDoiMatKhau } } };
    },
  );

  r.post("/website/auth/dang-xuat", { preHandler: app.requireAuth }, async (req) => {
    await dangXuat(req.user.sid);
    return { data: { ok: true } };
  });

  r.get("/website/auth/toi", { preHandler: app.requireAuth }, async (req) => {
    const nd = await bang().nguoiDung.findOne({ _id: req.user.sub }, { projection: { taiKhoan: 1, hoTen: 1, phaiDoiMatKhau: 1 } });
    return { data: { id: req.user.sub, taiKhoan: nd?.taiKhoan ?? "", ten: nd?.hoTen ?? req.user.ten ?? "", role: req.user.role ?? "", phaiDoiMatKhau: nd?.phaiDoiMatKhau ?? false } };
  });

  r.post("/website/auth/doi-mat-khau", { preHandler: app.requireAuth, schema: { body: doiMatKhauSchema } }, async (req) => {
    await doiMatKhau(req.user.sub, req.user.sid, req.body.matKhauCu, req.body.matKhauMoi);
    return { data: { thongBao: "Đã đổi mật khẩu. Các máy khác đang đăng nhập tài khoản này đã bị đăng xuất." } };
  });
}
