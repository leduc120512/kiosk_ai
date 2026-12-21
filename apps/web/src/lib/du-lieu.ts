import { taoNguonApi } from "@kiosk-ai/shared/services";

/** Gốc cổng công khai của backend (apps/api), vd http://localhost:3070/website/cong. Không có "/" cuối. */
const URL_API = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

// Web không còn chế độ dữ liệu tĩnh: thiếu địa chỉ backend thì dừng ngay lúc build, lúc chạy, không dựng trang rỗng hay trang mẫu.
if (!URL_API) throw new Error("Thiếu NEXT_PUBLIC_API_URL (cổng công khai của backend). Chép apps/web/.env.example thành .env.local.");

/**
 * Điểm DUY NHẤT web lấy dữ liệu: `duLieu.layXxx()`. Mọi nội dung nằm ở MongoDB, đọc qua backend
 * (chỉ bản đã xuất bản). Sửa ở trang quản trị thì backend gọi /api/lam-moi để web dựng lại trang.
 */
export const duLieu = taoNguonApi({ urlGoc: URL_API });
