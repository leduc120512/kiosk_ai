import type { FastifyRequest } from "fastify";

/**
 * Tên người thao tác, ghi vào nhật ký. Đọc từ token đã xác minh (requireAuth chạy trước).
 * Gộp vào ERP: đổi thân hàm theo khuôn người dùng của ERP, nơi gọi giữ nguyên.
 */
export const tenNguoi = (req: FastifyRequest): string => req.user?.ten ?? req.user?.sub ?? "Không rõ";
