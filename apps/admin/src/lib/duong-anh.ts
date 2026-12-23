import { TIEN_TO_KHO_ANH, TIEN_TO_KHO_VIDEO } from "@kiosk-ai/shared/utils";
import { DUONG_GOC } from "./duong-goc";

/**
 * Đường dẫn để hiện một ảnh của web trong trang quản trị:
 * - Ảnh tải lên `/kho-anh/x.webp` → `/quan-tri/anh-web/kho-anh/x.webp` (route chuyển tiếp từ backend, quản trị không biết địa chỉ công khai của backend).
 * - Video tải lên `/kho-video/x.mp4`: cũng đi qua route đó.
 * - Ảnh giao diện `/images/x.webp` giữ nguyên: quản trị mở cùng địa chỉ với web (`<web>/quan-tri`), web tự phát ảnh này.
 */
export const anhXem = (duong: string | undefined | null): string => {
  if (!duong || !duong.startsWith("/")) return "";
  return duong.startsWith(TIEN_TO_KHO_ANH) || duong.startsWith(TIEN_TO_KHO_VIDEO) ? `${DUONG_GOC}/anh-web${duong}` : duong;
};
