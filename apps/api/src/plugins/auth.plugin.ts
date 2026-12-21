import fp from "fastify-plugin";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { forbidden, unauthorized } from "../lib/http.js";

/** Vai trò được vào phần quản trị website. Gộp vào ERP thì dùng UserRole của ERP. */
export type VaiTro = "admin" | "super_admin" | "bien-tap";

declare module "fastify" {
  interface FastifyInstance {
    /** preHandler: chặn yêu cầu không có Bearer JWT hợp lệ (cùng tên với ERP). */
    requireAuth: (req: FastifyRequest, reply: FastifyReply) => Promise<void>;
    /** preHandler: có token và đúng một trong các vai trò. */
    requireRoles: (roles: readonly VaiTro[]) => (req: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

async function xacMinh(req: FastifyRequest): Promise<void> {
  try {
    await req.jwtVerify();
  } catch {
    throw unauthorized();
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

/** Tên người thao tác, ghi vào nhật ký. */
export const tenNguoi = (req: FastifyRequest): string => req.user?.ten ?? req.user?.sub ?? "Không rõ";
