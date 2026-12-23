import type { Video } from "../types";

const GHI_CHU = "Hoạt cảnh minh hoạ, dữ liệu mẫu.";

const tao = (ten: string, tep: string, thoiLuong: number): Video => ({
  ten,
  tep: `/video/${tep}-co-tieng.mp4`,
  anhBia: `/images/video/${tep}.webp`,
  thoiLuong,
  ghiChu: GHI_CHU,
});

/*
 * Video mẫu quay từ hoạt cảnh của chính web, có lời đọc và nhạc nền (nguồn tiếng: docs/VIDEO.md). Có video thật thì thay ở đây:
 * file mp4 bỏ vào public/video, hoặc điền `youtube`. Cách làm: docs/VIDEO.md.
 */
export const VIDEO_GIOI_THIEU = tao("Kiosk AI trong một phút", "kiosk-ai-mot-phut", 59);

/** Theo slug giải pháp. */
export const VIDEO_GIAI_PHAP = {
  troLy: tao("Trợ lý AI trong phần mềm", "tro-ly-ai-trong-phan-mem", 13),
  chatbot: tao("Chatbot đa kênh", "chatbot-da-kenh", 13),
  kiosk: tao("Kiosk AI tự phục vụ", "kiosk-ai-tu-phuc-vu", 13),
  chungTu: tao("AI đọc chứng từ", "ai-doc-chung-tu", 13),
  quyTrinh: tao("Tự động hoá quy trình", "tu-dong-hoa-quy-trinh", 11),
  aiRieng: tao("AI riêng trên dữ liệu riêng", "ai-rieng-tren-du-lieu-rieng", 13),
};
