import { DUONG_GOC } from "./duong-goc";

/** Đường dẫn để hiện ảnh của web trong trang quản trị: /images/x.webp → /quan-tri/anh-web/images/x.webp. */
export const anhXem = (duongWeb: string | undefined | null) => (duongWeb && duongWeb.startsWith("/") ? `${DUONG_GOC}/anh-web${duongWeb}` : "");
