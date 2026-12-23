import { AsyncLocalStorage } from "node:async_hooks";
import type { FastifyRequest } from "fastify";

/**
 * Tên người thao tác, ghi vào nhật ký. Đọc từ token đã xác minh (requireAuth chạy trước).
 * Gộp vào ERP: đổi thân hàm theo khuôn người dùng của ERP, nơi gọi giữ nguyên.
 */
export const tenNguoi = (req: FastifyRequest): string => req.user?.ten ?? req.user?.sub ?? "Không rõ";

/** Id tài khoản của yêu cầu đang chạy: ghiNhatKy tự lấy, nơi gọi không phải truyền qua từng hàm. */
const dangChay = new AsyncLocalStorage<{ id?: string }>();
/** Bọc một yêu cầu (app.ts gọi ở hook preValidation, sau khi đọc xong thân yêu cầu). */
export const moYeuCau = (tiep: () => void): void => dangChay.run({}, tiep);
/** requireAuth và đăng nhập gọi khi đã biết là ai. */
export const datIdNguoi = (id: string): void => {
  const o = dangChay.getStore();
  if (o) o.id = id;
};
export const idNguoi = (): string | undefined => dangChay.getStore()?.id;
