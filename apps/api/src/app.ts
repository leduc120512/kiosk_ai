import Fastify, { type FastifyInstance } from "fastify";
import { randomUUID } from "node:crypto";
import multipart from "@fastify/multipart";
import { serializerCompiler, validatorCompiler } from "fastify-type-provider-zod";
import { z } from "zod";
import { env } from "./config/env.js";
import { registerErrorHandler } from "./lib/http.js";
import { moYeuCau } from "./modules/website-chung/nguoi-thao-tac.js";
import { dangKyLamMoiWeb } from "./modules/website-chung/lam-moi-web.js";
import authPlugin from "./plugins/auth.plugin.js";
import dbPlugin from "./plugins/db.plugin.js";
import jwtPlugin from "./plugins/jwt.plugin.js";
import securityPlugin from "./plugins/security.plugin.js";
import { MODULES } from "./modules/index.js";

// Thông báo lỗi kiểm dữ liệu mặc định của Zod bằng tiếng Việt (lỗi nghiệp vụ đã tự viết tiếng Việt).
z.config(z.locales.vi());

/**
 * Dựng app như backend ERP Long Đỗ: logger che dữ liệu nhạy cảm, mã yêu cầu, Zod kiểm dữ liệu vào ra,
 * một bộ xử lý lỗi, rồi plugin chung, rồi các module.
 * Khác ERP một chỗ: module khai trong modules/index.ts thay cho autoload (bản chạy thật đóng gói một tệp).
 * Gộp vào ERP thì chép thư mục modules/website-* sang, autoload của ERP tự nhận các tệp *.route.ts.
 */
export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: {
      level: env.NODE_ENV === "production" ? "warn" : "info",
      redact: ["req.headers.authorization", "req.headers.cookie", "req.body.matKhau", "req.body.matKhauCu", "req.body.matKhauMoi", "*.token", "*.smtpMatKhau"],
      serializers: { req: (req) => ({ method: req.method, url: req.url, remoteAddress: req.ip }) },
    },
    genReqId: () => randomUUID(),
    // Tin đúng N tầng proxy (nginx) đứng trước để req.ip là IP thật của khách (chống spam theo IP). 0 là không tin.
    trustProxy: env.TRUST_PROXY_HOPS > 0 ? (_diaChi: string, tang: number) => tang < env.TRUST_PROXY_HOPS : false,
  });

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  registerErrorHandler(app);

  // Mỗi yêu cầu một ngữ cảnh riêng để nhật ký biết id tài khoản đang thao tác.
  app.addHook("preValidation", (_req, _reply, done) => moYeuCau(done));

  await app.register(dbPlugin);
  await app.register(jwtPlugin);
  await app.register(authPlugin);
  await app.register(securityPlugin);
  // Tải ảnh lên: tối đa 1 MB mỗi tệp (luật ảnh của web), một tệp mỗi lần.
  await app.register(multipart, { limits: { fileSize: 1024 * 1024, files: 1, fields: 10 } });

  dangKyLamMoiWeb(app);

  app.get("/health", async () => ({ data: { ok: true } }));
  for (const m of MODULES) await app.register(m);
  return app;
}
