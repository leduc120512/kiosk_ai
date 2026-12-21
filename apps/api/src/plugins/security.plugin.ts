import fp from "fastify-plugin";
import type { FastifyInstance, FastifyRequest } from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import { LUAT_LUOT, THONG_BAO_QUA_NHANH } from "@kiosk-ai/shared/utils";
import { env } from "../config/env.js";
import { ghiChan } from "../modules/website-chung/chong-spam.js";

/**
 * Bảo vệ chung như ERP Long Đỗ: đầu bảo mật (helmet), CORS theo danh sách, giới hạn lượt gọi.
 * - Có token hợp lệ: tính theo người dùng, 300 lần mỗi phút (trang quản trị gọi nhiều).
 * - Không token (web khách, cổng công khai): tính theo IP, 30 lần mỗi phút.
 * Quá giới hạn trả 429 RATE_LIMITED kèm Retry-After, ghi lần chặn (giảm trùng mỗi phút).
 */
export default fp(
  async function securityPlugin(app: FastifyInstance) {
    await app.register(helmet, {
      contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } },
      // Ảnh tải lên (/website/cong/anh) được trang khác (web khách, quản trị) hiện.
      crossOriginResourcePolicy: { policy: "cross-origin" },
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    });

    const laDev = env.NODE_ENV !== "production";
    const choPhep = env.CORS_ALLOWLIST.split(",")
      .map((s) => s.trim().replace(/\/$/, ""))
      .filter(Boolean);
    const localhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
    await app.register(cors, {
      origin: (origin, cb) => {
        if (!origin) return cb(null, true); // máy chủ gọi máy chủ (trang quản trị), curl
        cb(null, choPhep.includes(origin) || (laDev && localhost.test(origin)));
      },
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      maxAge: 600,
    });

    const khoaLuot = (req: FastifyRequest): string => {
      const h = req.headers.authorization;
      if (typeof h === "string" && h.startsWith("Bearer ")) {
        try {
          return `u:${app.jwt.verify<{ sub: string }>(h.slice(7)).sub}`;
        } catch {
          // Token hỏng thì tính theo IP.
        }
      }
      return `ip:${req.ip}`;
    };

    await app.register(rateLimit, {
      max: (_req, key) => (key.startsWith("u:") ? 300 : LUAT_LUOT.chung.toiDa),
      timeWindow: LUAT_LUOT.chung.cuaSoGiay * 1000,
      keyGenerator: khoaLuot,
      onExceeded: (req) => {
        const duong = req.routeOptions?.url ?? req.url.split("?")[0] ?? "";
        void ghiChan("qua-nhanh", duong, req.ip);
      },
      errorResponseBuilder: (_req, ctx) => ({ statusCode: ctx.statusCode, error: { code: "RATE_LIMITED", message: THONG_BAO_QUA_NHANH } }),
    });
  },
  { name: "security", dependencies: ["jwt"] },
);
