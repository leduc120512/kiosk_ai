import type { FastifyError, FastifyInstance } from "fastify";
import { hasZodFastifySchemaValidationErrors } from "fastify-type-provider-zod";

/*
 * Cách trả lời chung, giống backend ERP Long Đỗ:
 * - Thành công: `{ data }`; danh sách: `{ data, meta: { total, limit, offset, hasMore } }`.
 * - Lỗi: `{ error: { code, message, details? } }` với mã ổn định (VALIDATION_ERROR, NOT_FOUND, RATE_LIMITED...).
 */

/** Lỗi nghiệp vụ có mã HTTP và mã máy đọc. Service ném lỗi này, bộ xử lý lỗi chung đổi thành phản hồi. */
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const notFound = (msg = "Không tìm thấy dữ liệu") => new AppError(404, "NOT_FOUND", msg);
export const badRequest = (msg = "Yêu cầu không hợp lệ") => new AppError(400, "BAD_REQUEST", msg);
export const unauthorized = (msg = "Chưa đăng nhập hoặc phiên đã hết hạn") => new AppError(401, "UNAUTHORIZED", msg);
export const forbidden = (msg = "Bạn không có quyền thực hiện thao tác này") => new AppError(403, "FORBIDDEN", msg);
export const conflict = (msg = "Dữ liệu bị xung đột") => new AppError(409, "CONFLICT", msg);

/** Phân trang chung (mọi danh sách đều phân trang, luật Long Đỗ). Mặc định 50 dòng. */
export const MOI_TRANG = 50;
export function paginated<T>(items: T[], total: number, page: { limit: number; offset: number }) {
  return { data: items, meta: { total, limit: page.limit, offset: page.offset, hasMore: page.offset + items.length < total } };
}

export function registerErrorHandler(app: FastifyInstance): void {
  app.setErrorHandler((err: FastifyError, req, reply) => {
    if (hasZodFastifySchemaValidationErrors(err)) {
      const issues = err.validation as Array<{ message?: string; instancePath?: string }>;
      const details = issues.map((i) => ({ field: i.instancePath?.replace(/^\//, "").replace(/\//g, ".") || undefined, message: i.message }));
      return reply.code(400).send({ error: { code: "VALIDATION_ERROR", message: issues[0]?.message ?? "Dữ liệu gửi lên không hợp lệ", details } });
    }
    if (err instanceof AppError) return reply.code(err.statusCode).send({ error: { code: err.code, message: err.message } });

    if (["MongoServerSelectionError", "MongoNetworkTimeoutError", "MongoTopologyClosedError"].includes(err.name)) {
      req.log.error({ err }, "mongo unavailable");
      return reply.code(503).header("Retry-After", "10").send({ error: { code: "DB_UNAVAILABLE", message: "Hệ thống đang bận, vui lòng thử lại sau ít phút." } });
    }
    const status = typeof err.statusCode === "number" && err.statusCode >= 400 ? err.statusCode : 500;
    if (status >= 500) {
      req.log.error({ err }, "unhandled error");
      return reply.code(500).send({ error: { code: "INTERNAL", message: "Lỗi máy chủ, vui lòng thử lại sau." } });
    }
    if (status === 429) return reply.code(429).send({ error: { code: "RATE_LIMITED", message: "Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút." } });
    return reply.code(status).send({ error: { code: err.code ?? "ERROR", message: status === 413 ? "Dữ liệu gửi lên quá lớn." : "Yêu cầu không hợp lệ." } });
  });
  app.setNotFoundHandler((_req, reply) => reply.code(404).send({ error: { code: "NOT_FOUND", message: "Không có đường dẫn này." } }));
}
