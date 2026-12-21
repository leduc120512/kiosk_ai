import { taoNguonGui } from "@kiosk-ai/shared/services";

/**
 * Điểm DUY NHẤT form ở trình duyệt (component "use client") gửi dữ liệu đi: `guiDuLieu.guiXxx()`.
 * Gửi thẳng tới cổng công khai của backend; backend kiểm lại mọi ô, chống spam, ghi MongoDB.
 * Cùng biến NEXT_PUBLIC_API_URL với lib/du-lieu.ts (thiếu thì build đã dừng ở đó).
 */
export const guiDuLieu = taoNguonGui({ urlGoc: (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "") });
