import fp from "fastify-plugin";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { AppError, forbidden, unauthorized } from "../lib/http.js";
import { datIdNguoi } from "../modules/website-chung/nguoi-thao-tac.js";
import { kiemPhien } from "../modules/website-auth/website-auth.service.js";

/** Vai trò được vào phần quản trị website. Gộp vào ERP thì dùng UserRole của ERP. */
export type VaiTro = "admin" | "super_admin" | "bien-tap";

declare module "fastify" {
  interface FastifyInstance {
    /** preHandler: chặn yêu cầu không có Bearer JWT hợp lệ, phiên đã đăng xuất, tài khoản bị khoá (cùng tên với ERP). */
    requireAuth: (req: FastifyRequest, reply: FastifyReply) => Promise<void>;
    /** preHandler: như requireAuth và đúng một trong các vai trò. */
    requireRoles: (roles: readonly VaiTro[]) => (req: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

/**
 * Kiểm chữ ký, hạn token rồi kiểm phiên trong MongoDB (đăng xuất, đổi mật khẩu, khoá tài khoản có hiệu lực ngay).
 * Tên người lấy theo tài khoản hiện tại (sửa họ tên thì nhật ký ghi tên mới, không đợi đăng nhập lại).
 * Tài khoản phải đổi mật khẩu (mật khẩu do người khác đặt) chỉ gọi được /website/auth/*, chỗ khác trả 403 PHAI_DOI_MAT_KHAU.
 */
async function xacMinh(req: FastifyRequest): Promise<void> {
  try {
    await req.jwtVerify();
  } catch {
    throw unauthorized();
  }
  const nd = await kiemPhien(req.user.sid, req.user.sub);
  req.user.ten = nd.hoTen;
  datIdNguoi(req.user.sub);
  if (nd.phaiDoiMatKhau && !(req.routeOptions.url ?? "").startsWith("/website/auth/")) {
    throw new AppError(403, "PHAI_DOI_MAT_KHAU", "Cần đổi mật khẩu trước khi dùng trang quản trị.");
  }
}

export default fp(
  async function authPlugin(app: FastifyInstance) {
    app.decorate("requireAuth", async function requireAuth(req: FastifyRequest) {
      await xacMinh(req);
    });
    app.decorate("requireRoles", function requireRoles(roles: readonly VaiTro[]) {
      return async function kiem(req: FastifyRequest) {
        await xacMinh(req);
        const vt = req.user.role ?? "";
        if (vt !== "super_admin" && !roles.includes(vt as VaiTro)) throw forbidden();
      };
    });
  },
  { name: "auth", dependencies: ["jwt"] },
);
