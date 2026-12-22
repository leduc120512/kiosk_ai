import { unstable_rethrow } from "next/navigation";

/** Câu báo khi không gọi được máy chủ. Chữ đang gõ vẫn nằm trên màn hình nên nói rõ để người dùng khỏi gõ lại. */
export const CHUA_GOI_DUOC = "Mất kết nối tới máy chủ nên chưa lưu được. Chữ vừa gõ vẫn còn ở đây, có mạng thì thử lại.";

/**
 * Gọi một server action từ trình duyệt. Mất mạng, máy chủ không trả lời thì lời gọi NÉM lỗi; để lọt ra trong transition là
 * React gỡ cả trang, mất hết chữ đang gõ. Ở đây đổi thành kết quả lỗi bình thường. Chuyển trang (hết phiên) vẫn đi tiếp.
 */
export async function goiAnToan<T>(viec: () => Promise<T>): Promise<T | { ok: false; loi: string; trung?: undefined }> {
  try {
    return await viec();
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false, loi: CHUA_GOI_DUOC };
  }
}
