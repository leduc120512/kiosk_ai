import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { LUAT_LUOT } from "@kiosk-ai/shared/utils";
import { AppError } from "../../lib/http.js";
import { ghiChan, ghiDangNhapSai, khoaDangNhap } from "../website-chung/chong-spam.js";
import { coTaiKhoan, kiemDangNhap } from "./website-auth.service.js";

const dangNhapSchema = z.object({
  taiKhoan: z.string().max(100).default(""),
  matKhau: z.string().max(200).default(""),
});

/**
 * Đăng nhập trang quản trị website. Sai quá 10 lần trong 15 phút mỗi IP thì khoá tới hết cửa sổ (429).
 * Chỉ lần sai bị đếm (đếm trong MongoDB); thêm trần chung 30 lần mỗi phút mỗi IP để chặn dội.
 */
export default async function websiteAuthRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();

  r.get("/website/auth/che-do", async () => ({ data: { canMatKhau: coTaiKhoan() } }));

  r.post(
    "/website/auth/dang-nhap",
    {
      schema: { body: dangNhapSchema },
      config: {
        rateLimit: { max: 30, timeWindow: 60_000, keyGenerator: (req) => `dang-nhap:${req.ip}` },
      },
    },
    async (req, reply) => {
      const cho = await khoaDangNhap(req.ip);
      if (cho) {
        await ghiChan("dang-nhap-sai", "đăng nhập quản trị", req.ip);
        reply.header("Retry-After", String(cho));
        throw new AppError(429, "RATE_LIMITED", `Đăng nhập sai quá ${LUAT_LUOT["dang-nhap-sai"].toiDa} lần. Thử lại sau ${Math.ceil(cho / 60)} phút.`);
      }
      let nguoi;
      try {
        nguoi = kiemDangNhap(req.body.taiKhoan, req.body.matKhau);
      } catch (e) {
        await ghiDangNhapSai(req.ip);
        throw e;
      }
      const token = await app.jwt.sign({ sub: nguoi.sub, ten: nguoi.ten, role: nguoi.role });
      return { data: { token, nguoiDung: { ten: nguoi.ten, role: nguoi.role } } };
    },
  );

  r.get("/website/auth/toi", { preHandler: app.requireAuth }, async (req) => ({ data: { ten: req.user.ten ?? req.user.sub, role: req.user.role ?? "" } }));
}
